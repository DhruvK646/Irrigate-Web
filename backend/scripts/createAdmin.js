require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

async function createAdmin() {
  const [, , rawName, rawEmail, password, role = 'Super Admin'] = process.argv
  const name = rawName?.trim()
  const email = rawEmail?.trim().toLowerCase()
  if (!name || !email || !password) {
    throw new Error('Usage: npm run create-admin -- "Admin Name" "admin@example.com" "A-strong-password" "Super Admin"')
  }
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required in backend/.env')
  if (name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    throw new Error('Provide a valid name and email address')
  }
  if (password.length < 12 || password.length > 1024) throw new Error('Admin password must be between 12 and 1024 characters')
  if (!['Super Admin', 'Admin', 'Editor'].includes(role)) throw new Error('Role must be Super Admin, Admin, or Editor')

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  try {
    const Admin = mongoose.model('Admin', new mongoose.Schema({
      name: { type: String, required: true, trim: true, maxlength: 100 },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      passwordHash: { type: String, required: true },
      role: { type: String, enum: ['Super Admin', 'Admin', 'Editor'], default: 'Admin' },
      isActive: { type: Boolean, default: true },
      lastLogin: Date,
      refreshTokenHash: String,
    }, { timestamps: true }))
    await Admin.findOneAndUpdate(
      { email },
      { $set: { name, email, passwordHash: await bcrypt.hash(password, 12), role, isActive: true }, $unset: { refreshTokenHash: 1 } },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
    )
    console.log(`Admin account ready: ${email}`)
  } finally {
    await mongoose.disconnect()
  }
}

createAdmin().catch((error) => { console.error(error.message); process.exitCode = 1 })
