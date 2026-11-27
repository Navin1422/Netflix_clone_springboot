import { Router } from 'express'
import db from '../db.js'
import { optionalAuth, requireAuth } from '../middleware/auth.js'

const router = Router()

const CATEGORY_META = [
  { id: 'trending', name: 'Trending Now' },
  { id: 'popular', name: 'Popular on Netflix' },
  { id: 'newreleases', name: 'New Releases' },
  { id: 'anime', name: 'Anime' },
  { id: 'mylist', name: 'My List' },
]

function mapMovie(row, myListSet = new Set(), ratingMap = new Map()) {
  let genre = []
  try {
    genre = JSON.parse(row.genre || '[]')
  } catch {
    genre = []
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    poster: row.poster,
    backdrop: row.backdrop,
    category: row.category,
    genre,
    match: row.match_score,
    year: row.year,
    maturity: row.maturity,
    episodes: row.episodes,
    seasons: row.seasons,
    type: row.media_type,
    isFeatured: Boolean(row.is_featured),
    inMyList: myListSet.has(row.id),
    rating: ratingMap.get(row.id) || null,
  }
}

function getProfileInteractionMaps(userId, profileId) {
  const myListSet = new Set()
  const ratingMap = new Map()
  if (!userId || !profileId) return { myListSet, ratingMap }

  const ownsProfile = db
    .prepare('SELECT id FROM profiles WHERE id = ? AND user_id = ?')
    .get(profileId, userId)
  if (!ownsProfile) return { myListSet, ratingMap }

  const listRows = db
    .prepare('SELECT movie_id FROM my_list WHERE profile_id = ?')
    .all(profileId)
  for (const r of listRows) myListSet.add(r.movie_id)

  const ratingRows = db
    .prepare('SELECT movie_id, rating FROM ratings WHERE profile_id = ?')
    .all(profileId)
  for (const r of ratingRows) ratingMap.set(r.movie_id, r.rating)

  return { myListSet, ratingMap }
}

function verifyProfileOwner(userId, profileId) {
  return db
    .prepare('SELECT * FROM profiles WHERE id = ? AND user_id = ?')
    .get(profileId, userId)
}

router.get('/catalog', optionalAuth, (req, res) => {
  const profileId = req.query.profileId ? Number(req.query.profileId) : null
  const typeFilter = req.query.type || null
  const { myListSet, ratingMap } = getProfileInteractionMaps(req.user?.userId, profileId)

  const allRows = db.prepare('SELECT * FROM movies ORDER BY id ASC').all()
  const featuredRow = allRows.find((r) => r.is_featured === 1) || allRows[0]
  const featured = featuredRow ? mapMovie(featuredRow, myListSet, ratingMap) : null

  const nonFeatured = allRows
    .filter((r) => !r.is_featured)
    .map((r) => mapMovie(r, myListSet, ratingMap))

  const filtered = nonFeatured.filter((m) => {
    if (typeFilter === 'tv') return m.type === 'Series'
    if (typeFilter === 'movie') return m.type === 'Movie'
    if (typeFilter === 'new') return m.year >= 2023
    if (typeFilter === 'mylist') return myListSet.size > 0 ? m.inMyList : m.category === 'mylist'
    return true
  })

  const categories = CATEGORY_META.map((cat) => {
    let data
    if (cat.id === 'mylist' && profileId && myListSet.size > 0) {
      data = nonFeatured.filter((m) => myListSet.has(m.id))
    } else {
      data = filtered.filter((m) => m.category === cat.id)
    }
    return { id: cat.id, name: cat.name, data }
  }).filter((cat) => cat.data.length > 0)

  res.json({ featured, categories })
})

router.get('/search', optionalAuth, (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : ''
  const profileId = req.query.profileId ? Number(req.query.profileId) : null
  const { myListSet, ratingMap } = getProfileInteractionMaps(req.user?.userId, profileId)

  if (!q) {
    return res.json({ results: [] })
  }

  const rows = db
    .prepare(
      'SELECT * FROM movies WHERE LOWER(title) LIKE ? OR LOWER(genre) LIKE ? ORDER BY match_score DESC'
    )
    .all(`%${q}%`, `%${q}%`)

  res.json({ results: rows.map((r) => mapMovie(r, myListSet, ratingMap)) })
})

router.get('/mylist/:profileId', requireAuth, (req, res) => {
  const profileId = Number(req.params.profileId)
  if (!verifyProfileOwner(req.user.userId, profileId)) {
    return res.status(404).json({ error: 'Profile not found.' })
  }

  const { myListSet, ratingMap } = getProfileInteractionMaps(req.user.userId, profileId)
  const rows = db
    .prepare(
      `SELECT m.* FROM movies m
       INNER JOIN my_list ml ON ml.movie_id = m.id
       WHERE ml.profile_id = ?
       ORDER BY ml.added_at DESC`
    )
    .all(profileId)

  res.json({ movies: rows.map((r) => mapMovie(r, myListSet, ratingMap)) })
})

router.post('/mylist', requireAuth, (req, res) => {
  const profileId = Number(req.body?.profileId)
  const movieId = Number(req.body?.movieId)

  if (!verifyProfileOwner(req.user.userId, profileId)) {
    return res.status(404).json({ error: 'Profile not found.' })
  }

  const movie = db.prepare('SELECT id FROM movies WHERE id = ?').get(movieId)
  if (!movie) {
    return res.status(404).json({ error: 'Movie not found.' })
  }

  db.prepare('INSERT OR IGNORE INTO my_list (profile_id, movie_id) VALUES (?, ?)').run(
    profileId,
    movieId
  )
  res.status(201).json({ profileId, movieId, inMyList: true })
})

router.delete('/mylist/:profileId/:movieId', requireAuth, (req, res) => {
  const profileId = Number(req.params.profileId)
  const movieId = Number(req.params.movieId)

  if (!verifyProfileOwner(req.user.userId, profileId)) {
    return res.status(404).json({ error: 'Profile not found.' })
  }

  db.prepare('DELETE FROM my_list WHERE profile_id = ? AND movie_id = ?').run(profileId, movieId)
  res.json({ profileId, movieId, inMyList: false })
})

router.post('/rate', requireAuth, (req, res) => {
  const profileId = Number(req.body?.profileId)
  const movieId = Number(req.body?.movieId)
  const rating = req.body?.rating

  if (!verifyProfileOwner(req.user.userId, profileId)) {
    return res.status(404).json({ error: 'Profile not found.' })
  }

  const movie = db.prepare('SELECT id FROM movies WHERE id = ?').get(movieId)
  if (!movie) {
    return res.status(404).json({ error: 'Movie not found.' })
  }

  if (rating === null || rating === undefined) {
    db.prepare('DELETE FROM ratings WHERE profile_id = ? AND movie_id = ?').run(profileId, movieId)
    return res.json({ profileId, movieId, rating: null })
  }

  if (rating !== 'up' && rating !== 'down') {
    return res.status(400).json({ error: "Rating must be 'up', 'down', or null." })
  }

  db.prepare(
    `INSERT INTO ratings (profile_id, movie_id, rating, updated_at)
     VALUES (?, ?, ?, datetime('now'))
     ON CONFLICT(profile_id, movie_id)
     DO UPDATE SET rating = excluded.rating, updated_at = datetime('now')`
  ).run(profileId, movieId, rating)

  res.json({ profileId, movieId, rating })
})

router.get('/:id', optionalAuth, (req, res) => {
  const movieId = Number(req.params.id)
  const row = db.prepare('SELECT * FROM movies WHERE id = ?').get(movieId)
  if (!row) {
    return res.status(404).json({ error: 'Movie not found.' })
  }
  res.json({ movie: mapMovie(row) })
})

export default router
