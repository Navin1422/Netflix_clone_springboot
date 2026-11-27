import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import MovieRow from '../components/MovieRow'
import Footer from '../components/Footer'
import { CATEGORIES, FEATURED } from '../data/movies'
import { api, getActiveProfile, getToken } from '../api/client'
import './HomeScreen.css'

export default function HomeScreen() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [featured, setFeatured] = useState(FEATURED)
  const [categories, setCategories] = useState(CATEGORIES)
  const [searchResults, setSearchResults] = useState(null)
  const [searchParams] = useSearchParams()
  const typeFilter = searchParams.get('type') || undefined
  const activeProfile = getActiveProfile()

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    api.getCatalog({ profileId: activeProfile?.id, type: typeFilter })
      .then((data) => {
        if (data.featured) setFeatured(data.featured)
        if (data.categories) setCategories(data.categories)
      })
      .catch(() => {
        setFeatured(FEATURED)
        setCategories(CATEGORIES)
      })
  }, [activeProfile?.id, typeFilter])

  const handleSearch = async (query) => {
    const trimmed = query.trim()
    if (!trimmed) {
      setSearchResults(null)
      return
    }
    try {
      const data = await api.searchMovies(trimmed, activeProfile?.id)
      setSearchResults(data.results || [])
    } catch {
      const q = trimmed.toLowerCase()
      const local = CATEGORIES.flatMap((c) => c.data).filter((m) =>
        m.title.toLowerCase().includes(q)
      )
      setSearchResults(local)
    }
  }

  const handleToggleMyList = async (movie, nextInList) => {
    if (!getToken() || !activeProfile?.id) return
    try {
      if (nextInList) {
        await api.addToMyList(activeProfile.id, movie.id)
      } else {
        await api.removeFromMyList(activeProfile.id, movie.id)
      }
    } catch {
      // ignore if offline
    }
  }

  const handleRate = async (movie, nextRating) => {
    if (!getToken() || !activeProfile?.id) return
    try {
      await api.rateMovie(activeProfile.id, movie.id, nextRating)
    } catch {
      // ignore if offline
    }
  }

  return (
    <div className="home">
      <Navbar isScrolled={isScrolled} onSearch={handleSearch} activeProfile={activeProfile} />
      {!searchResults && <Hero movie={featured} />}
      <div className="home__rows" style={searchResults ? { paddingTop: '100px' } : undefined}>
        {searchResults ? (
          <MovieRow
            title={`Search Results (${searchResults.length})`}
            movies={searchResults}
            onToggleMyList={handleToggleMyList}
            onRate={handleRate}
          />
        ) : (
          categories.map(cat => (
            <MovieRow
              key={cat.id}
              title={cat.name}
              movies={cat.data}
              onToggleMyList={handleToggleMyList}
              onRate={handleRate}
            />
          ))
        )}
      </div>
      <Footer />
    </div>
  )
}
