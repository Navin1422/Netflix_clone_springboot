import { useState } from 'react'
import './MovieCard.css'

export default function MovieCard({ movie, isHovered, onHover, onToggleMyList, onRate }) {
  const [inMyList, setInMyList] = useState(Boolean(movie.inMyList))
  const [liked, setLiked] = useState(movie.rating || null) // null | 'up' | 'down'
  const [imgError, setImgError] = useState(false)

  const handleToggleMyList = () => {
    const next = !inMyList
    setInMyList(next)
    onToggleMyList?.(movie, next)
  }

  const handleRate = (val) => {
    const next = liked === val ? null : val
    setLiked(next)
    onRate?.(movie, next)
  }

  const getInitials = (title) =>
    title.split(' ').slice(0, 2).map(w => w[0]).join('')

  return (
    <div
      className={`movie-card ${isHovered ? 'movie-card--hovered' : ''}`}
      onMouseEnter={() => onHover(movie.id)}
      onMouseLeave={() => onHover(null)}
    >
      {/* Poster */}
      <div className="movie-card__poster">
        {!imgError ? (
          <img
            src={movie.poster}
            alt={movie.title}
            className="movie-card__img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="movie-card__fallback">
            <span>{getInitials(movie.title)}</span>
            <p>{movie.title}</p>
          </div>
        )}
      </div>

      {/* Hover card */}
      {isHovered && (
        <div className="movie-card__hover">
          <div className="movie-card__hover-preview">
            {!imgError ? (
              <img src={movie.poster} alt={movie.title} className="movie-card__hover-img"/>
            ) : (
              <div className="movie-card__fallback movie-card__fallback--lg">
                <span>{getInitials(movie.title)}</span>
              </div>
            )}
          </div>

          <div className="movie-card__hover-body">
            <div className="movie-card__hover-actions">
              <div className="movie-card__hover-actions-left">
                <button className="card-btn card-btn--play" title="Play">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </button>

                <button
                  className={`card-btn card-btn--outline ${inMyList ? 'card-btn--active' : ''}`}
                  onClick={handleToggleMyList}
                  title={inMyList ? 'Remove from My List' : 'Add to My List'}
                >
                  {inMyList ? (
                    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                      <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z"/>
                    </svg>
                  )}
                </button>

                <button
                  className={`card-btn card-btn--outline ${liked === 'up' ? 'card-btn--active' : ''}`}
                  onClick={() => handleRate('up')}
                  title="Thumbs Up"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                    <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                  </svg>
                </button>

                <button
                  className={`card-btn card-btn--outline ${liked === 'down' ? 'card-btn--active' : ''}`}
                  onClick={() => handleRate('down')}
                  title="Thumbs Down"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                    <path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/>
                  </svg>
                </button>
              </div>

              <button className="card-btn card-btn--outline" title="More Info">
                <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                  <path d="M7.41 7.84L12 12.42l4.59-4.58L18 9.25l-6 6-6-6z"/>
                </svg>
              </button>
            </div>

            <h4 className="movie-card__hover-title">{movie.title}</h4>

            <div className="movie-card__hover-meta">
              <span className="card-match">{movie.match}% Match</span>
              <span className="card-maturity">{movie.maturity}</span>
              {movie.episodes && <span className="card-episodes">{movie.episodes}</span>}
              {movie.type && <span className="card-episodes">{movie.type}</span>}
            </div>

            <div className="movie-card__hover-tags">
              <span className="card-year">{movie.year}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
