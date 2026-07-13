// server/migrateAutoEvidence.js
// BOARD_TO_PC_EVENTS_PLAN.md Part B: tags the two SOP template tasks that get
// auto-checked by Manpower Board evidence. Additive only (no deletes) — safe
// to run against a database with real projects already in it, unlike
// reseed.js. Upserts into SopTemplate only; run "Push Template to All
// Projects" in SOP Governance afterward to propagate to existing projects.
//
// Usage:
//   node migrateAutoEvidence.js --dry     — reports what would change
//   node migrateAutoEvidence.js --write   — applies it
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') })
const mongoose = require('mongoose')
const SopTemplate = require('./models/SopTemplate')
const { SOP_TASKS } = require('./sopTasks')

const TASKS_TO_SYNC = ['8-2', '10-0']

async function main() {
  const write = process.argv.includes('--write')

  await mongoose.connect(process.env.MONGO_URI, { dbName: 'pc_tool' })
  console.log(`Connected to pc_tool database${write ? ' — WRITE MODE' : ' — dry run'}`)

  for (const id of TASKS_TO_SYNC) {
    const source = Object.values(SOP_TASKS).flat().find(t => t.id === id)
    if (!source) { console.log(`  ${id}: not found in sopTasks.js — skipping`); continue }

    const existing = await SopTemplate.findOne({ id })
    if (existing) {
      console.log(`  ${id}: exists in SopTemplate (auto_evidence currently "${existing.auto_evidence || null}") → will set to "${source.auto_evidence}"`)
      if (write) {
        existing.auto_evidence = source.auto_evidence
        await existing.save()
      }
    } else {
      const maxOrder = await SopTemplate.findOne({ phase: source.phase }).sort({ order: -1 }).lean()
      const order = maxOrder ? maxOrder.order + 1 : 0
      console.log(`  ${id}: not in SopTemplate yet → will insert (phase ${source.phase}, order ${order})`)
      if (write) {
        await SopTemplate.create({ ...source, order, addedBy: 'system (migrateAutoEvidence)' })
      }
    }
  }

  if (!write) {
    console.log('\nDry run only — nothing changed. Re-run with --write to apply.')
  } else {
    console.log('\nDone. Now click "Push Template to All Projects" in SOP Governance to propagate to existing projects.')
  }

  await mongoose.disconnect()
}

main().catch(err => {
  console.error('Migration failed:', err)
  process.exit(1)
})
