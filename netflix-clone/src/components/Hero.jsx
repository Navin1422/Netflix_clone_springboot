import { useState } from 'react'
import { FEATURED } from '../data/movies'
import './Hero.css'

export default function Hero({ movie = FEATURED }) {
  const [showFullDesc, setShowFullDesc] = useState(false)
  const desc = movie?.description || ''

  const truncated = desc.length > 150
    ? desc.slice(0, 150) + '...'
    : desc

  return (
    <div className="hero">
      <div className="hero__backdrop">
        <img
          src={movie.backdrop}
          alt={movie.title}
          className="hero__bg-img"
          onError={e => { e.target.style.display = 'none' }}
        />
        <div className="hero__overlay"></div>
        <div className="hero__overlay-bottom"></div>
      </div>

      <div className="hero__content">
        <div className="hero__badge">
          <span className="hero__badge-icon">N</span>
          <span className="hero__badge-text">SERIES</span>
        </div>

        <h1 className="hero__title">{movie.title}</h1>

        <div className="hero__meta">
          <span className="hero__match">{movie.match}% Match</span>
          <span className="hero__year">{movie.year}</span>
          <span className="hero__maturity">{movie.maturity}</span>
          <span className="hero__seasons">{movie.seasons} Seasons</span>
          <span className="hero__hd">HD</span>
        </div>

        <div className="hero__tags">
          {movie.genre.map((g, i) => (
            <span key={g}>
              {i > 0 && <span className="hero__dot">•</span>}
              {g}
            </span>
          ))}
        </div>

        <p className="hero__desc">
          {showFullDesc ? desc : truncated}
          {desc.length > 150 && (
            <button className="hero__desc-toggle" onClick={() => setShowFullDesc(!showFullDesc)}>
              {showFullDesc ? ' less' : ' more'}
            </button>
          )}
        </p>

        <div className="hero__buttons">
          <button className="hero__btn hero__btn--play">
            <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
              <path d="M8 5v14l11-7z"/>
            </svg>
            Play
          </button>
          <button className="hero__btn hero__btn--info">
            <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
            </svg>
            More Info
          </button>
        </div>
      </div>
    </div>
  )
}
