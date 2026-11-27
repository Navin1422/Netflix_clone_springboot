import { Router } from 'express'
import bcrypt from 'bcryptjs'
import db from '../db.js'
import { requireAuth, signToken } from '../middleware/auth.js'

const router = Router()

const VALID_PLANS = new Set(['mobile', 'basic', 'standard', 'premium'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function formatUser(row) {
  return {
    id: row.id,
    email: row.email,
    plan: row.plan,
    paymentMethod: row.payment_method,
    createdAt: row.created_at,
  }
}

function getProfilesForUser(userId) {
  return db
    .prepare(
      'SELECT id, user_id AS userId, name, color, initial, is_kids AS isKids FROM profiles WHERE user_id = ? ORDER BY id ASC'
    )
    .all(userId)
    .map((p) => ({ ...p, isKids: Boolean(p.isKids) }))
}

router.post('/signup', async (req, res) => {
  const { email, password, plan = 'standard', paymentMethod = 'card' } = req.body || {}
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (!EMAIL_RE.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' })
  }
  if (typeof password !== 'string' || password.length < 4 || password.length > 60) {
    return res.status(400).json({ error: 'Password must be between 4 and 60 characters.' })
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail)
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' })
  }

  const chosenPlan = VALID_PLANS.has(plan) ? plan : 'standard'
  const passwordHash = await bcrypt.hash(password, 10)
  const defaultName = normalizedEmail.split('@')[0].slice(0, 16) || 'Member'
  const defaultInitial = defaultName[0].toUpperCase()

  const createAccount = db.transaction(() => {
    const userResult = db
      .prepare('INSERT INTO users (email, password_hash, plan, payment_method) VALUES (?, ?, ?, ?)')
      .run(normalizedEmail, passwordHash, chosenPlan, String(paymentMethod || 'card'))

    const userId = userResult.lastInsertRowid

    const insertProfile = db.prepare(
      'INSERT INTO profiles (user_id, name, color, initial, is_kids) VALUES (?, ?, ?, ?, ?)'
    )
    insertProfile.run(userId, defaultName, '#e87c03', defaultInitial, 0)
    insertProfile.run(userId, 'Kids', '#44b39a', 'K', 1)

    return db.prepare('SELECT * FROM users WHERE id = ?').get(userId)
  })

  const user = createAccount()
  const token = signToken(user)
  const profiles = getProfilesForUser(user.id)

  res.status(201).json({
    token,
    user: formatUser(user),
    profiles,
  })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (!EMAIL_RE.test(normalizedEmail) || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail)
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }

  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }

  const token = signToken(user)
  const profiles = getProfilesForUser(user.id)

  res.json({
    token,
    user: formatUser(user),
    profiles,
  })
})

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.userId)
  if (!user) {
    return res.status(404).json({ error: 'User not found.' })
  }

  res.json({
    user: formatUser(user),
    profiles: getProfilesForUser(user.id),
  })
})

export default router
