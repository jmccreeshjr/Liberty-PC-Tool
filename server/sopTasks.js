// Master SOP task definitions for all 11 phases of the Master Project Lifecycle.
// This is the single source of truth on the server — it seeds SopTemplate on
// first run and seeds a fresh project's sopTasks array on creation.
// `role` values are directory role slugs (liberty-core.users.roles vocabulary),
// not display strings — the UI maps them via src/utils/directoryRole.js.

const SOP_TASKS = {
  1: [
    { id: '1-1', phase: 1, role: 'pc',             task: 'Log new opportunity in Estimating Calendar with GC, bid date, and scope classification', required: true },
    { id: '1-2', phase: 1, role: 'lead_estimator', task: 'Assign Sales Rep as opportunity owner', required: true },
    { id: '1-3', phase: 1, role: 'lead_estimator', task: 'Confirm union jurisdiction and manpower availability with Ops Manager', required: true },
    { id: '1-4', phase: 1, role: 'lead_estimator', task: 'Complete Bid/No-Bid qualification summary and record decision', required: true },
    { id: '1-5', phase: 1, role: 'sales_rep',      task: 'Notify GC/Owner of intent to bid or decline', required: true },
    { id: '1-6', phase: 1, role: 'pc',             task: 'Submit prequalification package if required', required: false },
  ],
  2: [
    { id: '2-1', phase: 2, role: 'pc', task: 'Create bid record in Project HQ with GC, bid date, and team assigned', required: true },
    { id: '2-2', phase: 2, role: 'pc', task: 'Download plans, specs, and issued addenda into the project folder', required: true },
    { id: '2-3', phase: 2, role: 'pc', task: 'Create Accubid job file and add trade drawings', required: true },
    { id: '2-4', phase: 2, role: 'pc', task: 'Update Estimating Calendar with the new bid entry', required: true },
    { id: '2-5', phase: 2, role: 'pc', task: 'Notify the assigned team that the bid is in system and ready to be priced', required: true },
  ],
  3: [
    { id: '3-1', phase: 3, role: 'estimator',      task: 'Confirm scope, submission format, and bid-list status with the GC', required: true },
    { id: '3-2', phase: 3, role: 'estimator',      task: 'Attend pre-bid meeting or job walk and document site conditions, if required', required: false },
    { id: '3-3', phase: 3, role: 'estimator',      task: 'Complete quantity takeoff by cost code in Accubid', required: true },
    { id: '3-4', phase: 3, role: 'estimator',      task: 'Apply current union labor rates and full labor burden in Accubid pricing', required: true },
    { id: '3-5', phase: 3, role: 'estimator',      task: 'Issue RFQs to subcontractors and level sub quotes', required: true },
    { id: '3-6', phase: 3, role: 'lead_estimator', task: 'Conduct internal estimate review and apply final markup', required: true },
    { id: '3-7', phase: 3, role: 'pc',             task: 'Submit proposal by deadline and log submission in Project HQ', required: true },
  ],
  4: [
    { id: '4-1', phase: 4, role: 'sales_rep',      task: 'Notify Sales Rep and PM of proposal submission', required: true },
    { id: '4-2', phase: 4, role: 'sales_rep',      task: 'Contact the GC within 2 business days to confirm receipt and continued interest', required: true },
    { id: '4-3', phase: 4, role: 'sales_rep',      task: 'Maintain GC engagement cadence (every 5-10 business days) until an award decision is received', required: true },
    { id: '4-4', phase: 4, role: 'pc',             task: 'Log all award status updates in the Project HQ pipeline', required: true },
    { id: '4-5', phase: 4, role: 'lead_estimator', task: 'Re-confirm scope and pricing are still valid if award is delayed beyond 30 days', required: false },
  ],
  5: [
    { id: '5-1', phase: 5, role: 'pc',         task: 'Receive award notification in writing and confirm scope/value match the bid', required: true },
    { id: '5-2', phase: 5, role: 'pc',         task: 'Create the job record in Project HQ; link bid number to new job number', required: true },
    { id: '5-3', phase: 5, role: 'pm',         task: 'Review contract scope, schedule, and payment terms', required: true },
    { id: '5-4', phase: 5, role: 'accounting', task: 'Request Certificate of Insurance and confirm bonding requirements', required: true },
    { id: '5-5', phase: 5, role: 'pm',         task: 'Provide written approval before Foundation job setup proceeds', required: true },
    { id: '5-6', phase: 5, role: 'accounting', task: 'Set up job in Foundation: job number, payroll tax group, and JIS', required: true },
    { id: '5-7', phase: 5, role: 'president',  task: 'Obtain President/Owner signature on the executed contract', required: true },
  ],
  6: [
    { id: '6-1', phase: 6, role: 'pc',             task: 'Schedule the Estimating Turnover meeting and distribute the Ops Budget workbook', required: true },
    { id: '6-2', phase: 6, role: 'lead_estimator', task: 'Present scope of work and walk through the Accubid estimate at turnover', required: true },
    { id: '6-3', phase: 6, role: 'superintendent', task: 'Assign a Foreman to run the job', required: true },
    { id: '6-4', phase: 6, role: 'pm',             task: 'Fill in Ops Budget Hours by cost code with the team at turnover', required: true },
    { id: '6-5', phase: 6, role: 'apm',            task: 'Confirm UPC numbers and send the Ops Budget Export to Purchasing', required: true },
    { id: '6-6', phase: 6, role: 'pm',             task: 'Transfer Ops Budget labor totals into the Foundation budget', required: true },
    { id: '6-7', phase: 6, role: 'pm',             task: 'Update Project HQ status to reflect turnover complete', required: true },
  ],
  7: [
    { id: '7-1', phase: 7, role: 'pm',             task: 'Finalize the Schedule of Values and submit to GC/Owner for approval', required: true },
    { id: '7-2', phase: 7, role: 'apm',            task: 'Finalize the 100% materials list and confirm PM/Foreman approval', required: true },
    { id: '7-3', phase: 7, role: 'superintendent', task: 'Confirm crew plan and dispatch with the union hall', required: true },
    { id: '7-4', phase: 7, role: 'pm',             task: 'Publish the baseline schedule in Project HQ', required: true },
    { id: '7-5', phase: 7, role: 'purchasing',     task: 'Issue purchase orders separated by cost code', required: true },
    { id: '7-6', phase: 7, role: 'safety',         task: 'Create the Safety HQ job file and site-specific safety plan', required: true },
  ],
  8: [
    { id: '8-1', phase: 8, role: 'superintendent', task: 'Confirm site badging, check-in procedure, and crew clearances', required: true },
    { id: '8-2', phase: 8, role: 'foreman',        task: 'Coordinate crew arrival and confirm mobilization date with the GC', required: true, auto_evidence: 'crew.assigned' },
    { id: '8-3', phase: 8, role: 'foreman',        task: 'Conduct Day 1 site orientation and the first toolbox talk', required: true },
    { id: '8-4', phase: 8, role: 'foreman',        task: 'Verify tool and material deliveries against the Tool Takeoff Sheet and POs', required: true },
  ],
  9: [
    // Gate-relevant (phase-advance) tasks
    { id: '9-1', phase: 9, role: 'foreman', task: 'Complete the daily field log: manpower, work performed, deliveries', required: true },
    { id: '9-2', phase: 9, role: 'pm',      task: 'Submit RFIs within 24 hours of identifying field questions', required: true },
    { id: '9-3', phase: 9, role: 'pm',      task: 'Create an RFC in Project HQ within 24 hours of identifying a change', required: true },
    { id: '9-4', phase: 9, role: 'pm',      task: 'Hold a weekly project update meeting and update the Project HQ schedule', required: true },
    { id: '9-5', phase: 9, role: 'pm',      task: 'Coordinate subcontractor sequencing and verify sub certifications', required: true },
    // Recurring workstreams — ongoing during execution, excluded from the phase gate
    { id: '9-r1', phase: 9, role: 'foreman',        task: 'Conduct weekly Toolbox Talk', required: false, recurring: 'weekly', recurringCategory: 'safety' },
    { id: '9-r2', phase: 9, role: 'superintendent', task: 'Conduct weekly safety inspection of the site', required: false, recurring: 'weekly', recurringCategory: 'safety' },
    { id: '9-r3', phase: 9, role: 'foreman',        task: 'Complete JHA/JSA log before the start of each workday', required: false, recurring: 'daily', recurringCategory: 'safety' },
    { id: '9-r4', phase: 9, role: 'pm',             task: 'Identify projects ready to bill during the weekly PM meeting', required: false, recurring: 'weekly', recurringCategory: 'billing' },
    { id: '9-r5', phase: 9, role: 'accounting',     task: 'Enter approved invoice in Foundation AR', required: false, recurring: 'weekly', recurringCategory: 'billing' },
    { id: '9-r6', phase: 9, role: 'accounting',     task: 'Submit certified payroll on the required schedule if prevailing wage applies', required: false, recurring: 'weekly', recurringCategory: 'billing' },
  ],
  10: [
    { id: '10-0', phase: 10, role: 'pm',         task: 'Confirm field work complete and crew demobilized', required: true, auto_evidence: 'manpower.job_completed' },
    { id: '10-1', phase: 10, role: 'pm',         task: 'Prepare final billing and confirm the final contract amount', required: true },
    { id: '10-2', phase: 10, role: 'accounting', task: 'Enter the final invoice and release the unconditional lien waiver upon payment', required: true },
    { id: '10-3', phase: 10, role: 'pm',         task: 'Manage the punch list to 100% completion and GC sign-off', required: true },
    { id: '10-4', phase: 10, role: 'apm',        task: 'Compile and submit the closeout package: as-builts, O&M manuals, warranties', required: true },
    { id: '10-5', phase: 10, role: 'accounting', task: 'Confirm all subcontractor scopes are complete and process final sub payments', required: true },
    { id: '10-6', phase: 10, role: 'accounting', task: 'Formally close the job in Foundation with a zero open balance', required: true },
  ],
  11: [
    { id: '11-1', phase: 11, role: 'pm',             task: 'Schedule the internal Lessons Learned meeting within 30 days of completion', required: true },
    { id: '11-2', phase: 11, role: 'accounting',     task: 'Pull the final job financial summary and compare margin to the original bid', required: true },
    { id: '11-3', phase: 11, role: 'pm',             task: 'Compare estimate vs. actual cost by cost code and identify root causes', required: true },
    { id: '11-4', phase: 11, role: 'lead_estimator', task: 'Compare estimate vs. actual labor hours and productivity', required: true },
    { id: '11-5', phase: 11, role: 'lead_estimator', task: 'Update Accubid labor productivity factors from actual performance data', required: true },
    { id: '11-6', phase: 11, role: 'president',      task: 'Review and approve the final Lessons Learned report for distribution', required: true },
  ],
}

// Flatten all phases into a single array for seeding a new project
function getAllTasks() {
  return Object.values(SOP_TASKS).flat().map(t => ({
    ...t,
    done: false,
    completedBy: null,
    completedAt: null,
  }))
}

// Get required tasks for a specific phase (used for phase gate validation).
// Recurring workstream tasks never gate phase advancement.
function getRequiredTasksForPhase(phase) {
  return (SOP_TASKS[phase] || []).filter(t => t.required && !t.recurring)
}

module.exports = { SOP_TASKS, getAllTasks, getRequiredTasksForPhase }
