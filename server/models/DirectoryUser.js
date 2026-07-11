// server/models/DirectoryUser.js
// The shared Liberty directory (`liberty-core.users`) — one connection,
// separate from the PC tool's own `pc_tool` database. This app never writes
// a local user store; identity always comes from here.
const mongoose = require('mongoose')

const directoryConnection = mongoose.createConnection(process.env.MONGO_URI, { dbName: 'liberty-core' })
directoryConnection.on('error', err => console.error('liberty-core connection error:', err))

const userSchema = new mongoose.Schema({
  ms_oid:       { type: String, index: { unique: true, sparse: true } },
  email:        { type: String, required: true, lowercase: true, trim: true, unique: true },
  display_name: { type: String, required: true },
  initials:     { type: String, uppercase: true, default: '' },
  roles:        { type: [String], default: [] },
  apps:         { type: [String], default: [] },
  active:       { type: Boolean, default: true },
  notes:        { type: String, default: '' },
}, { timestamps: true, collection: 'users' })

module.exports = directoryConnection.model('User', userSchema)
