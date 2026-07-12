// server/reseed.js
// Stage B: wipes the prototype's 9-phase test data so the app reseeds fresh
// under the new 11-phase Master Lifecycle model on next request.
//
// Confirmed disposable (not real production data) before running --write.
//
// Usage:
//   node reseed.js --dry     — reports what would be deleted, changes nothing
//   node reseed.js --write   — actually deletes projects + soptemplates
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') })
const mongoose = require('mongoose')
const Project = require('./models/Project')
const SopTemplate = require('./models/SopTemplate')

async function main() {
  const write = process.argv.includes('--write')

  await mongoose.connect(process.env.MONGO_URI, { dbName: 'pc_tool' })
  console.log(`Connected to pc_tool database${write ? ' — WRITE MODE' : ' — dry run'}`)

  const projectCount = await Project.countDocuments()
  const templateCount = await SopTemplate.countDocuments()
  const phaseBreakdown = await Project.aggregate([
    { $group: { _id: '$phase', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ])

  console.log(`\nProjects to delete:      ${projectCount}`)
  console.log('  By phase:', phaseBreakdown.map(p => `phase ${p._id}: ${p.count}`).join(', ') || '(none)')
  console.log(`SOP template tasks to delete: ${templateCount} (will reseed with 11-phase content on next request)`)

  if (!write) {
    console.log('\nDry run only — nothing deleted. Re-run with --write to apply.')
    await mongoose.disconnect()
    return
  }

  const projectResult = await Project.deleteMany({})
  const templateResult = await SopTemplate.deleteMany({})
  console.log(`\nDeleted ${projectResult.deletedCount} project(s) and ${templateResult.deletedCount} SOP template task(s).`)
  console.log('The SOP template will reseed automatically (11 phases) the next time the app requests it.')

  await mongoose.disconnect()
}

main().catch(err => {
  console.error('Reseed failed:', err)
  process.exit(1)
})
