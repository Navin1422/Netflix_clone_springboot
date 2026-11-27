import { Router } from 'express'
import db from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
const AVATAR_COLORS = ['#e87c03', '#0080ff', '#44b39a', '#c20a0a', '#8b5cf6']

router.use(requireAuth)

function mapProfile(row) {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    color: row.color,
    initial: row.initial,
    isKids: Boolean(row.is_kids),
  }
}

router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM profiles WHERE user_id = ? ORDER BY id ASC')
    .all(req.user.userId)
  res.json({ profiles: rows.map(mapProfile) })
})

router.post('/', (req, res) => {
  const { name, color, isKids = false } = req.body || {}
  const trimmed = typeof name === 'string' ? name.trim() : ''

  if (!trimmed || trimmed.length > 24) {
    return res.status(400).json({ error: 'Profile name must be 1 to 24 characters.' })
  }

  const existing = db
    .prepare('SELECT COUNT(*) AS cnt FROM profiles WHERE user_id = ?')
    .get(req.user.userId).cnt
  if (existing >= 5) {
    return res.status(400).json({ error: 'Maximum of 5 profiles allowed per account.' })
  }

  const chosenColor = color || AVATAR_COLORS[existing % AVATAR_COLORS.length]
  const initial = trimmed[0].toUpperCase()

  const result = db
    .prepare('INSERT INTO profiles (user_id, name, color, initial, is_kids) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.userId, trimmed, chosenColor, initial, isKids ? 1 : 0)

  const created = db.prepare('SELECT * FROM profiles WHERE id = ?').get(result.lastInsertRowid)
  res.status(201).json({ profile: mapProfile(created) })
})

router.patch('/:id', (req, res) => {
  const profileId = Number(req.params.id)
  const profile = db
    .prepare('SELECT * FROM profiles WHERE id = ? AND user_id = ?')
    .get(profileId, req.user.userId)

  if (!profile) {
    return res.status(404).json({ error: 'Profile not found.' })
  }

  const nextName =
    typeof req.body?.name === 'string' && req.body.name.trim()
      ? req.body.name.trim().slice(0, 24)
      : profile.name
  const nextColor = req.body?.color || profile.color
  const nextIsKids = req.body?.isKids !== undefined ? (req.body.isKids ? 1 : 0) : profile.is_kids
  const nextInitial = nextName[0].toUpperCase()

  db.prepare(
    'UPDATE profiles SET name = ?, color = ?, initial = ?, is_kids = ? WHERE id = ?'
  ).run(nextName, nextColor, nextInitial, nextIsKids, profileId)

  const updated = db.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId)
  res.json({ profile: mapProfile(updated) })
})

router.delete('/:id', (req, res) => {
  const profileId = Number(req.params.id)
  const profile = db
    .prepare('SELECT * FROM profiles WHERE id = ? AND user_id = ?')
    .get(profileId, req.user.userId)

  if (!profile) {
    return res.status(404).json({ error: 'Profile not found.' })
  }

  const count = db
    .prepare('SELECT COUNT(*) AS cnt FROM profiles WHERE user_id = ?')
    .get(req.user.userId).cnt
  if (count <= 1) {
    return res.status(400).json({ error: 'Cannot delete the last remaining profile.' })
  }

  db.prepare('DELETE FROM profiles WHERE id = ?').run(profileId)
  res.json({ deleted: true, id: profileId })
})

export default router
