import { useState, useRef } from 'react'
import MovieCard from './MovieCard'
import './MovieRow.css'

export default function MovieRow({ title, movies, onToggleMyList, onRate }) {
  const rowRef = useRef(null)
  const [hoveredId, setHoveredId] = useState(null)

  const scroll = (dir) => {
    const amount = rowRef.current.offsetWidth * 0.75
    rowRef.current.scrollBy({ left: dir === 'right' ? amount : -amount, behavior: 'smooth' })
  }

  return (
    <div className="movie-row">
      <h2 className="movie-row__title">{title}</h2>
      <div className="movie-row__slider">
        <button className="movie-row__chevron movie-row__chevron--left" onClick={() => scroll('left')} aria-label="Scroll left">
          &#8249;
        </button>
        <div className="movie-row__track" ref={rowRef}>
          {movies.map(movie => (
            <MovieCard
              key={movie.id}
              movie={movie}
              isHovered={hoveredId === movie.id}
              onHover={setHoveredId}
              onToggleMyList={onToggleMyList}
              onRate={onRate}
            />
          ))}
        </div>
        <button className="movie-row__chevron movie-row__chevron--right" onClick={() => scroll('right')} aria-label="Scroll right">
          &#8250;
        </button>
      </div>
    </div>
  )
}
