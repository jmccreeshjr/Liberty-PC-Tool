// server/eventsConsumer.js
// Stage C — consumes liberty-core.events (emitted by the Estimating Calendar,
// see app/v2/events.js and app/v2/db.js in that repo) and drives phases 1-5
// automatically. Consume-only: this app never writes to the events collection.
//
// Unlike the Manpower Board's consumer, there is NO first-run cutoff — every
// event in history is processed, ordered by `at` ascending, so the PC tool
// bootstraps itself from the calendar's full backlog of projects/jobs on
// first boot rather than only reacting to events from here forward.
const mongoose = require('mongoose')
const Project = require('./models/Project')
const ActionItem = require('./models/ActionItem')
const TimelineEntry = require('./models/TimelineEntry')
const DirectoryUser = require('./models/DirectoryUser')
const { getAllTasks } = require('./sopTasks')

const EVENT_TYPES = [
  'project.created', 'bid.created', 'bid.stage_changed', 'bid.awarded',
  'job.created', 'job.number_assigned', 'job.number_changed', 'job.pm_assigned',
  'co.created', 'co.stage_changed',
]

let _eventsConn = null
function getEventsCollection() {
  if (!_eventsConn) {
    _eventsConn = mongoose.createConnection(process.env.MONGO_URI, { dbName: 'liberty-core' })
    _eventsConn.on('error', err => console.error('[events] liberty-core connection error:', err))
  }
  return _eventsConn.collection('events')
}

// ─── Human-readable timeline text ──────────────────────────────────────────
function describeEvent(ev) {
  const p = ev.payload || {}
  switch (ev.type) {
    case 'project.created':     return `New project — ${p.name || 'Unnamed'} (from Estimating Calendar)`
    case 'bid.created':         return `Bid created — ${p.project_name || 'Unnamed'} (from Estimating Calendar)`
    case 'bid.stage_changed':   return `Bid ${p.from} → ${p.to} (from Estimating Calendar)`
    case 'bid.awarded':         return `Bid awarded — ${p.company_name || 'Unknown company'}${p.amount ? `, $${Number(p.amount).toLocaleString()}` : ''} (from Estimating Calendar)`
    case 'job.created':         return `Job created${p.company_name ? ` — ${p.company_name}` : ''} (from Estimating Calendar)`
    case 'job.number_assigned': return `Job number assigned: ${ev.job_number || ''} (from Estimating Calendar)`
    case 'job.number_changed':  return `Job number changed: ${p.previous || '?'} → ${ev.job_number || ''} (from Estimating Calendar)`
    case 'job.pm_assigned':     return `PM assigned: ${p.pm_name || 'Unknown'} (from Estimating Calendar)`
    case 'co.created':          return `Change order created — ${[p.co_number, p.name].filter(Boolean).join(' ')} (from Estimating Calendar)`
    case 'co.stage_changed':    return `Change order ${p.co_number || ''}: ${p.from} → ${p.to} (from Estimating Calendar)`
    default:                    return `${ev.type} (from Estimating Calendar)`
  }
}

async function addTimelineEntry(projectId, ev, text) {
  await TimelineEntry.create({
    project_id: projectId,
    at: ev.at || new Date(),
    source: 'estimating',
    type: ev.type,
    text,
    payload: ev.payload || {},
  })
}

// ─── Project linkage — never duplicate a project for the same estimating id ─
async function getOrCreateProject(estimatingProjectId, projectName) {
  let project = await Project.findOne({ estimating_project_id: estimatingProjectId })
  if (project) return project
  project = new Project({
    name: projectName || '(untitled project)',
    number: `EC-${estimatingProjectId}`,
    phase: 1,
    lifecycle_status: 'pipeline',
    status: 'On Track',
    estimating_project_id: estimatingProjectId,
    sopTasks: getAllTasks(),
    phaseStartDate: new Date(),
    lastBillingUpdate: new Date(),
    lastStatusUpdate: new Date(),
    lastCOUpdate: new Date(),
  })
  await project.save()
  return project
}

const STAGE_TO_PHASE = { active_bid: 2, submitted: 4 }
const LOST_STAGES = new Set(['closed', 'not_awarded'])
const CO_TERMINAL_STAGES = new Set(['approved', 'not_approved', 'voided'])
const AWAITING_JOB_NUMBER_TITLE = 'Awaiting job number from Accounting'

async function handleEvent(ev) {
  const p = ev.payload || {}

  switch (ev.type) {
    case 'project.created':
    case 'bid.created': {
      if (ev.project_id == null) throw new Error(`${ev.type} event missing project_id`)
      const project = await getOrCreateProject(ev.project_id, p.name || p.project_name)
      await addTimelineEntry(project._id, ev, describeEvent(ev))
      return
    }

    case 'bid.stage_changed': {
      if (ev.project_id == null) throw new Error('bid.stage_changed event missing project_id')
      const project = await Project.findOne({ estimating_project_id: ev.project_id })
      if (!project) return // not linked yet — nothing to advance
      if (LOST_STAGES.has(p.to)) {
        if (project.lifecycle_status === 'pipeline') project.lifecycle_status = 'lost'
      } else {
        const targetPhase = STAGE_TO_PHASE[p.to]
        // Forward-only, and only within phases 1-4 — never regress, never auto-advance past 5.
        if (targetPhase && project.phase < 5 && targetPhase > project.phase) {
          project.phase = targetPhase
        }
      }
      await project.save()
      await addTimelineEntry(project._id, ev, describeEvent(ev))
      return
    }

    case 'bid.awarded':
    case 'job.created': {
      if (ev.project_id == null || ev.job_id == null) throw new Error(`${ev.type} event missing project_id/job_id`)
      const project = await getOrCreateProject(ev.project_id, p.project_name)
      project.estimating_job_id = ev.job_id
      project.lifecycle_status = 'job'
      if (project.phase < 5) project.phase = 5
      // Live-emitted job.created never carries a number (accounting assigns it later
      // via a separate job.number_assigned event) — but backfilled historical events
      // can carry it directly. Pick it up here so we don't open a stale action item.
      if (ev.job_number && !project.job_number) project.job_number = ev.job_number
      await project.save()
      await addTimelineEntry(project._id, ev, describeEvent(ev))

      if (!project.job_number) {
        const existing = await ActionItem.findOne({
          projectId: project._id, title: AWAITING_JOB_NUMBER_TITLE, status: { $ne: 'Resolved' },
        })
        if (!existing) {
          await ActionItem.create({
            projectId: project._id, projectName: project.name, projectNumber: project.number,
            title: AWAITING_JOB_NUMBER_TITLE, assignedRole: 'pc', priority: 'High',
            createdBy: 'Estimating Calendar events consumer',
          })
        }
      }
      return
    }

    case 'job.number_assigned':
    case 'job.number_changed': {
      if (ev.project_id == null) throw new Error(`${ev.type} event missing project_id`)
      const project = await Project.findOne({ estimating_project_id: ev.project_id })
      if (!project) return
      project.job_number = ev.job_number || null
      await project.save()
      await addTimelineEntry(project._id, ev, describeEvent(ev))

      if (ev.type === 'job.number_assigned') {
        await ActionItem.updateMany(
          { projectId: project._id, title: AWAITING_JOB_NUMBER_TITLE, status: { $ne: 'Resolved' } },
          { $set: { status: 'Resolved' } }
        )
      }
      return
    }

    case 'job.pm_assigned': {
      if (ev.project_id == null) throw new Error('job.pm_assigned event missing project_id')
      const project = await Project.findOne({ estimating_project_id: ev.project_id })
      if (!project) return
      const pmName = (p.pm_name || '').trim()
      if (pmName) {
        const directoryUser = await DirectoryUser.findOne({ display_name: pmName, active: true })
        if (directoryUser && !project.team.some(t => t.name === directoryUser.display_name)) {
          project.team.push({ name: directoryUser.display_name, role: 'PM' })
          await project.save()
        }
        // Unmatchable name — timeline entry only, per plan; never invent a team member.
      }
      await addTimelineEntry(project._id, ev, describeEvent(ev))
      return
    }

    case 'co.created':
    case 'co.stage_changed': {
      if (ev.project_id == null) throw new Error(`${ev.type} event missing project_id`)
      const project = await Project.findOne({ estimating_project_id: ev.project_id })
      if (!project) return
      if (ev.type === 'co.created') {
        project.openCOs = (project.openCOs || 0) + 1
      } else if (CO_TERMINAL_STAGES.has(p.to)) {
        project.openCOs = Math.max(0, (project.openCOs || 0) - 1)
      }
      if (ev.job_number && !project.job_number) project.job_number = ev.job_number
      project.lastCOUpdate = new Date()
      await project.save()
      await addTimelineEntry(project._id, ev, describeEvent(ev))
      return
    }

    default:
      return // unreachable — the query only fetches EVENT_TYPES
  }
}

async function pollEstimatingEvents() {
  try {
    const events = await getEventsCollection().find({
      source: 'estimating',
      type: { $in: EVENT_TYPES },
      'processed.pc_tool': { $exists: false },
    }).sort({ at: 1 }).limit(50).toArray()

    for (const ev of events) {
      try {
        await handleEvent(ev)
        await getEventsCollection().updateOne(
          { _id: ev._id }, { $set: { 'processed.pc_tool': new Date() } })
      } catch (err) {
        console.error(`[events] FAILED ${ev.type} ${ev._id} ${err.message}`)
        await getEventsCollection().updateOne(
          { _id: ev._id },
          { $set: { 'processed.pc_tool': new Date(), 'processed.pc_tool_error': err.message } }
        ).catch(() => {}) // even the failure-stamp must not be able to wedge the loop
      }
    }
    if (events.length) console.log(`[events] processed ${events.length} estimating event(s)`)
  } catch (err) {
    console.error('[events] poll failed:', err.message)
  }
}

function startEventsConsumer() {
  pollEstimatingEvents()
  setInterval(pollEstimatingEvents, 60 * 1000)
  console.log('[events] Estimating Calendar events consumer started (every 60s, full history — no first-run cutoff)')
}

module.exports = { startEventsConsumer, pollEstimatingEvents, handleEvent, describeEvent }
