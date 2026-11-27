import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { seedMovies } from './seed.js'
import authRoutes from './routes/auth.js'
import profileRoutes from './routes/profiles.js'
import movieRoutes from './routes/movies.js'

seedMovies()

const app = express()
const PORT = Number(process.env.PORT) || 5001
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173'

app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((s) => s.trim()),
    credentials: true,
  })
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'netflix-clone-backend' })
})

app.use('/api/auth', authRoutes)
app.use('/api/profiles', profileRoutes)
app.use('/api/movies', movieRoutes)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`Netflix Clone backend listening on http://localhost:${PORT}`)
})
