require('dotenv').config({ path: require('node:path').join(__dirname, '..', '.env') })
const { createHash, randomBytes, timingSafeEqual } = require('node:crypto')
const express = require('express')
const mongoose = require('mongoose')
const helmet = require('helmet')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const rateLimit = require('express-rate-limit')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const app = express()
mongoose.set('sanitizeFilter', true)
mongoose.set('strictQuery', true)
app.disable('x-powered-by')
app.use(helmet())
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean)
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.includes(origin))
  },
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json({ limit: '16kb' }))
app.use(cookieParser())
app.use('/api/v1', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }))

const authLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many sign-in attempts. Try again later.' },
})
const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many enquiries. Please try again later.' },
})
const subscriberLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 3, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many subscription attempts. Try again later.' },
})

const enquirySchema = new mongoose.Schema({
  enquiryNumber: { type: String, required: true, unique: true },
  customerName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  companyName: { type: String, trim: true, maxlength: 150 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254, index: true },
  phone: { type: String, required: true, trim: true, maxlength: 24 },
  country: { type: String, trim: true, maxlength: 80 },
  industry: { type: String, trim: true, maxlength: 100 },
  product: { type: String, trim: true, maxlength: 150 },
  quantity: { type: String, trim: true, maxlength: 100 },
  message: { type: String, trim: true, maxlength: 3000 },
  attachments: [{ fileName: String, fileUrl: String }],
  status: { type: String, enum: ['New', 'Contacted', 'Qualified', 'Quotation Sent', 'Converted', 'Closed'], default: 'New' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  internalNotes: [{ text: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true })

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, index: true },
  category: { type: String, trim: true },
  shortDescription: { type: String, trim: true },
  description: { type: String, trim: true },
  images: [{ type: String }],
  specifications: { type: Map, of: String },
  sizes: [{ type: String }],
  applications: [{ type: String }],
  benefits: [{ type: String }],
  documents: [{ name: String, url: String }],
  seo: { title: String, description: String },
  isPublished: { type: Boolean, default: false },
}, { timestamps: true })

const categorySchema = new mongoose.Schema({ name: String, slug: { type: String, unique: true }, description: String, image: String, isActive: { type: Boolean, default: true } }, { timestamps: true })
const blogSchema = new mongoose.Schema({ title: String, slug: { type: String, unique: true }, excerpt: String, content: String, featuredImage: String, category: String, author: String, tags: [String], seo: { title: String, description: String }, status: { type: String, enum: ['draft', 'published'], default: 'draft' }, publishedAt: Date }, { timestamps: true })
const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254, index: true },
  status: { type: String, enum: ['subscribed', 'unsubscribed'], default: 'subscribed' },
}, { timestamps: true })
const adminSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['Super Admin', 'Admin', 'Editor'], default: 'Admin' },
  isActive: { type: Boolean, default: true },
  lastLogin: Date,
  refreshTokenHash: { type: String, select: false },
}, { timestamps: true })

const Enquiry = mongoose.model('Enquiry', enquirySchema)
const Product = mongoose.model('Product', productSchema)
const Category = mongoose.model('Category', categorySchema)
const Blog = mongoose.model('Blog', blogSchema)
const Subscriber = mongoose.model('Subscriber', subscriberSchema)
const Admin = mongoose.model('Admin', adminSchema)
const dummyPasswordHash = bcrypt.hash(randomBytes(32).toString('hex'), 12)

function validateEnquiryPayload(body) {
  const errors = []
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { data: {}, errors: ['Request body must be a JSON object'] }
  }

  const fields = {
    customerName: { required: true, maxLength: 100 },
    companyName: { maxLength: 150 },
    email: { required: true, maxLength: 254 },
    phone: { required: true, maxLength: 24 },
    country: { maxLength: 80 },
    industry: { maxLength: 100 },
    product: { maxLength: 150 },
    quantity: { maxLength: 100 },
    message: { maxLength: 3000 },
  }
  const data = {}

  for (const [field, rules] of Object.entries(fields)) {
    const rawValue = body[field]
    if (rawValue === undefined || rawValue === null) {
      if (rules.required) errors.push(`${field} is required`)
      continue
    }
    if (typeof rawValue !== 'string') {
      errors.push(`${field} must be a string`)
      continue
    }
    const value = rawValue.trim()
    if (rules.required && !value) errors.push(`${field} is required`)
    else if (value.length > rules.maxLength) errors.push(`${field} must be ${rules.maxLength} characters or fewer`)
    else if (value) data[field] = field === 'email' ? value.toLowerCase() : value
  }

  if (data.customerName && data.customerName.length < 2) errors.push('customerName must be at least 2 characters')
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.push('email must be a valid email address')
  if (data.phone && (!/^[+0-9().\-\s]+$/.test(data.phone) || data.phone.replace(/\D/g, '').length < 7)) {
    errors.push('phone must contain at least 7 digits and only valid phone characters')
  }
  return { data, errors }
}

app.get('/api/v1/health', (_req, res) => {
  const ready = mongoose.connection.readyState === 1
  res.status(ready ? 200 : 503).json({ success: ready, data: { status: ready ? 'ok' : 'database unavailable' } })
})

const tokenClaims = { issuer: 'irrigate-porous-api', audience: 'irrigate-porous-admin' }
const tokenSignOptions = { ...tokenClaims, algorithm: 'HS256' }
const tokenVerifyOptions = { ...tokenClaims, algorithms: ['HS256'] }
const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/v1',
}

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 })
  res.cookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 })
}

function clearAuthCookies(res) {
  res.clearCookie('accessToken', cookieOptions)
  res.clearCookie('refreshToken', cookieOptions)
}

function createTokenHash(token) {
  return createHash('sha256').update(token).digest('hex')
}

function sameTokenHash(left, right) {
  if (!left || !right) return false
  const leftBuffer = Buffer.from(left, 'hex')
  const rightBuffer = Buffer.from(right, 'hex')
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

async function requireAdmin(req, res, next) {
  const token = req.cookies?.accessToken || req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required' })
  try {
    const claims = jwt.verify(token, process.env.JWT_ACCESS_SECRET, tokenVerifyOptions)
    const admin = await Admin.findById(claims.sub).select('name email role isActive')
    if (!admin || !admin.isActive) {
      clearAuthCookies(res)
      return res.status(401).json({ success: false, message: 'Session expired' })
    }
    req.admin = admin
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      clearAuthCookies(res)
      return res.status(401).json({ success: false, message: 'Session expired' })
    }
    next(error)
  }
}

function requireAdminRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to view this information' })
    }
    next()
  }
}

app.post('/api/v1/auth/login', authLoginLimiter, async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!email || email.length > 254 || !password || password.length > 1024) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }
    const admin = await Admin.findOne({ email, isActive: true })
    const passwordHash = admin ? admin.passwordHash : await dummyPasswordHash
    const passwordMatches = await bcrypt.compare(password, passwordHash)
    if (!admin || !passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }
    const accessToken = jwt.sign({ role: admin.role }, process.env.JWT_ACCESS_SECRET, { ...tokenSignOptions, subject: String(admin._id), expiresIn: '15m' })
    const refreshToken = jwt.sign({}, process.env.JWT_REFRESH_SECRET, { ...tokenSignOptions, subject: String(admin._id), expiresIn: '7d' })
    admin.refreshTokenHash = createTokenHash(refreshToken)
    admin.lastLogin = new Date()
    await admin.save()
    setAuthCookies(res, accessToken, refreshToken)
    res.json({ success: true, data: { admin: { name: admin.name, email: admin.email, role: admin.role } } })
  } catch (error) { next(error) }
})

app.get('/api/v1/auth/me', requireAdmin, (req, res) => {
  res.json({ success: true, data: { admin: { name: req.admin.name, email: req.admin.email, role: req.admin.role } } })
})

app.post('/api/v1/auth/refresh', async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken
    if (!token) return res.status(401).json({ success: false, message: 'Authentication required' })
    let claims
    try {
      claims = jwt.verify(token, process.env.JWT_REFRESH_SECRET, tokenVerifyOptions)
    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        clearAuthCookies(res)
        return res.status(401).json({ success: false, message: 'Session expired' })
      }
      throw error
    }
    const admin = await Admin.findById(claims.sub).select('+refreshTokenHash')
    const currentHash = createTokenHash(token)
    if (!admin || !admin.isActive || !sameTokenHash(admin.refreshTokenHash, currentHash)) {
      clearAuthCookies(res)
      return res.status(401).json({ success: false, message: 'Session expired' })
    }
    const accessToken = jwt.sign({ role: admin.role }, process.env.JWT_ACCESS_SECRET, { ...tokenSignOptions, subject: String(admin._id), expiresIn: '15m' })
    const refreshToken = jwt.sign({}, process.env.JWT_REFRESH_SECRET, { ...tokenSignOptions, subject: String(admin._id), expiresIn: '7d' })
    const rotated = await Admin.updateOne(
      { _id: admin._id, refreshTokenHash: currentHash, isActive: true },
      { $set: { refreshTokenHash: createTokenHash(refreshToken) } },
    )
    if (!rotated.modifiedCount) {
      clearAuthCookies(res)
      return res.status(401).json({ success: false, message: 'Session expired' })
    }
    setAuthCookies(res, accessToken, refreshToken)
    res.json({ success: true, data: { admin: { name: admin.name, email: admin.email, role: admin.role } } })
  } catch (error) { next(error) }
})

app.post('/api/v1/auth/logout', async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken
    if (token) {
      try {
        const claims = jwt.verify(token, process.env.JWT_REFRESH_SECRET, tokenVerifyOptions)
        await Admin.updateOne({ _id: claims.sub, refreshTokenHash: createTokenHash(token) }, { $unset: { refreshTokenHash: 1 } })
      } catch (error) {
        if (error.name !== 'JsonWebTokenError' && error.name !== 'TokenExpiredError') throw error
      }
    }
    clearAuthCookies(res)
  res.json({ success: true, message: 'Logged out' })
  } catch (error) { next(error) }
})

app.get('/api/v1/products', async (req, res, next) => {
  try {
    const page = req.query.page === undefined ? 1 : Number(req.query.page)
    const requestedLimit = req.query.limit === undefined ? 12 : Number(req.query.limit)
    if (!Number.isSafeInteger(page) || page < 1 || page > 10000 || !Number.isSafeInteger(requestedLimit) || requestedLimit < 1) {
      return res.status(400).json({ success: false, message: 'Page and limit must be positive integers' })
    }
    const limit = Math.min(50, requestedLimit)
    const filter = { isPublished: true }
    if (typeof req.query.category === 'string') filter.category = req.query.category.slice(0, 100)
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const search = req.query.search.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      filter.name = mongoose.trusted({ $regex: search, $options: 'i' })
    }
    const [items, total] = await Promise.all([Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), Product.countDocuments(filter)])
    res.json({ success: true, data: items.map((item) => item.toObject()), pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
})

app.get('/api/v1/products/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isPublished: true })
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
    res.json({ success: true, data: product })
  } catch (error) { next(error) }
})

app.post('/api/v1/enquiries', enquiryLimiter, async (req, res, next) => {
  try {
    const { data, errors } = validateEnquiryPayload(req.body)
    if (errors.length) return res.status(400).json({ success: false, message: 'Please check the enquiry details', errors })
    const existing = await Enquiry.findOne({
      email: data.email,
      phone: data.phone,
      createdAt: mongoose.trusted({ $gt: new Date(Date.now() - 10 * 60 * 1000) }),
    })
    if (existing) return res.status(429).json({ success: false, message: 'A recent enquiry from these details already exists' })
    const enquiryNumber = `IP-${Date.now().toString().slice(-8)}-${randomBytes(5).toString('hex').toUpperCase()}`
    const enquiry = await Enquiry.create({ ...data, enquiryNumber })
    res.status(201).json({ success: true, data: { enquiryNumber: enquiry.enquiryNumber }, message: 'Enquiry submitted successfully' })
  } catch (error) { next(error) }
})

app.get('/api/v1/enquiries', requireAdmin, requireAdminRoles('Super Admin', 'Admin'), async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1)
    const limit = Number(req.query.limit || 25)
    if (!Number.isSafeInteger(page) || page < 1 || page > 10000 || !Number.isSafeInteger(limit) || limit < 1) {
      return res.status(400).json({ success: false, message: 'Page and limit must be positive integers' })
    }
    const safeLimit = Math.min(50, limit)
    const [items, total] = await Promise.all([
      Enquiry.find().select('enquiryNumber customerName companyName email phone country industry product quantity message status createdAt')
        .sort({ createdAt: -1 }).skip((page - 1) * safeLimit).limit(safeLimit).lean(),
      Enquiry.countDocuments(),
    ])
    res.json({
      success: true,
      data: items,
      pagination: { page, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) },
    })
  } catch (error) { next(error) }
})

app.get('/api/v1/blogs', async (_req, res, next) => {
  try { res.json({ success: true, data: await Blog.find({ status: 'published' }).sort({ publishedAt: -1 }) }) } catch (error) { next(error) }
})

app.post('/api/v1/subscribers', subscriberLimiter, async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ success: false, message: 'A valid email address is required' })
    }
    await Subscriber.findOneAndUpdate(
      { email },
      { $set: { status: 'subscribed' } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    )
    res.status(201).json({ success: true, message: 'Subscription saved' })
  } catch (error) { next(error) }
})

app.get('/api/v1/admin/dashboard/stats', requireAdmin, async (_req, res, next) => {
  try {
    const [products, enquiries, newLeads, convertedLeads, blogs] = await Promise.all([
      Product.countDocuments(), Enquiry.countDocuments(), Enquiry.countDocuments({ status: 'New' }), Enquiry.countDocuments({ status: 'Converted' }), Blog.countDocuments({ status: 'published' }),
    ])
    res.json({ success: true, data: { products, enquiries, newLeads, convertedLeads, blogs } })
  } catch (error) { next(error) }
})

app.get('/api/v1/admin/dashboard/enquiry-chart', requireAdmin, async (_req, res, next) => {
  try {
    const now = new Date()
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1))
    const counts = await Enquiry.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, enquiries: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])
    const countByMonth = new Map(counts.map((item) => [item._id, item.enquiries]))
    const data = Array.from({ length: 6 }, (_value, offset) => {
      const monthDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + offset, 1))
      const key = `${monthDate.getUTCFullYear()}-${String(monthDate.getUTCMonth() + 1).padStart(2, '0')}`
      return { month: monthDate.toLocaleString('en', { month: 'short', timeZone: 'UTC' }), enquiries: countByMonth.get(key) || 0 }
    })
    res.json({ success: true, data })
  } catch (error) { next(error) }
})

app.use('/api/v1', (_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' })
})

app.use((error, req, res, _next) => {
  const isJsonError = error instanceof SyntaxError && Object.prototype.hasOwnProperty.call(error, 'body')
  const status = error.type === 'entity.too.large' ? 413
    : isJsonError ? 400
      : error.name === 'ValidationError' || error.name === 'CastError' ? 400
        : error.code === 11000 ? 409
          : error.status || error.statusCode || 500
  if (status >= 500) {
    console.error('API request failed', { method: req.method, path: req.path, name: error.name, code: error.code })
  }
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'Request could not be completed'
    : error.code === 11000 ? 'A record with these details already exists' : error.message
  res.status(status).json({
    success: false,
    message,
  })
})

function validateConfig() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required')
  const accessSecret = process.env.JWT_ACCESS_SECRET || ''
  const refreshSecret = process.env.JWT_REFRESH_SECRET || ''
  if (accessSecret.length < 32 || refreshSecret.length < 32 || accessSecret.startsWith('replace-with') || refreshSecret.startsWith('replace-with')) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be unique random values of at least 32 characters')
  }
  if (accessSecret === refreshSecret) throw new Error('JWT access and refresh secrets must be different')
  if (process.env.NODE_ENV === 'production' && !process.env.CLIENT_URL) {
    throw new Error('CLIENT_URL must be configured in production')
  }
  for (const origin of allowedOrigins) {
    let parsedOrigin
    try { parsedOrigin = new URL(origin) } catch { throw new Error(`CLIENT_URL contains an invalid origin: ${origin}`) }
    if (parsedOrigin.origin !== origin || (process.env.NODE_ENV === 'production' && parsedOrigin.protocol !== 'https:')) {
      throw new Error(`CLIENT_URL must contain exact origins${process.env.NODE_ENV === 'production' ? ' using HTTPS' : ''}`)
    }
  }
}

async function start() {
  validateConfig()
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  const port = process.env.PORT || 5000
  app.listen(port, () => console.log(`Irrigate Porous API listening on port ${port}`))
}

if (require.main === module) {
  start().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}

module.exports = { app, start, validateEnquiryPayload }
