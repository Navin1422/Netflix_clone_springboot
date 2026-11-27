import { useState } from 'react'
import { Link } from 'react-router-dom'
import { clearAuth } from '../api/client'
import './Navbar.css'

export default function Navbar({ isScrolled, onSearch, activeProfile }) {
  const [showDropdown, setShowDropdown] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  const navLinks = [
    { label: 'Home', path: '/home' },
    { label: 'TV Shows', path: '/home?type=tv' },
    { label: 'Movies', path: '/home?type=movie' },
    { label: 'New & Popular', path: '/home?type=new' },
    { label: 'My List', path: '/home?type=mylist' },
    { label: 'Browse by Language', path: '/home?type=lang' },
  ]

  return (
    <nav className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__left">
        <Link to="/home" className="navbar__logo">
          <svg viewBox="0 0 111 30" className="netflix-logo" aria-label="Netflix">
            <path d="M105.06 23.991l-6.077-16.078v16.077H92V5.045h7.918l5.927 15.72V5.044H112v18.947h-6.94zm-23.633 0V10.919h-5.044V5.044H89.4v18.947H81.427zm-21.517 0V5.044h7.976v13.072h7.316v5.875H59.91zm-8.577-18.947l-4.148 7.918-4.21-7.918h-7.46l7.978 11.924-7.978 7.023h7.46l4.21-7.918 4.148 7.918h7.918l-7.978-7.023 7.978-11.924h-7.918zm-21.517 0v18.947h7.978V5.044h-7.978zm-7.918 0L16.826 5.044H8.909v18.947h7.978V10.919l5.044 13.072h4.927l5.044-13.072v13.072h7.978V5.044h-7.918z"
            fill="#e50914"/>
          </svg>
        </Link>

        {/* Desktop nav links */}
        <ul className="navbar__links">
          {navLinks.map(link => (
            <li key={link.label}>
              <Link to={link.path} className="navbar__link">{link.label}</Link>
            </li>
          ))}
        </ul>

        {/* Mobile Browse menu */}
        <div className="navbar__browse" onClick={() => setShowMobileMenu(!showMobileMenu)}>
          Browse <span className={`caret ${showMobileMenu ? 'caret--open' : ''}`}>▾</span>
          {showMobileMenu && (
            <div className="navbar__mobile-menu">
              {navLinks.map(link => (
                <Link key={link.label} to={link.path} className="navbar__mobile-link">
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="navbar__right">
        {/* Search */}
        <div className={`navbar__search ${showSearch ? 'navbar__search--open' : ''}`}>
          <button className="navbar__icon-btn" onClick={() => setShowSearch(!showSearch)} aria-label="Search">
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M21.71 20.29l-5.4-5.4A8 8 0 1 0 15 16.31l5.4 5.4a1 1 0 0 0 1.41-1.41zM10 16a6 6 0 1 1 6-6 6 6 0 0 1-6 6z"/>
            </svg>
          </button>
          {showSearch && (
            <input
              type="text"
              placeholder="Titles, people, genres"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value)
                onSearch?.(e.target.value)
              }}
              className="navbar__search-input"
              autoFocus
            />
          )}
        </div>

        {/* Kids */}
        <span className="navbar__text-link">Kids</span>

        {/* Notifications Bell */}
        <button className="navbar__icon-btn" aria-label="Notifications">
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11a6 6 0 0 0-5-5.92V4a1 1 0 0 0-2 0v1.08A6 6 0 0 0 6 11v5l-2 2v1h16v-1l-2-2z"/>
          </svg>
        </button>

        {/* Profile Dropdown */}
        <div className="navbar__profile" onMouseEnter={() => setShowDropdown(true)} onMouseLeave={() => setShowDropdown(false)}>
          <div className="navbar__avatar">
            <div className="avatar-img" style={{background: activeProfile?.color || '#e87c03'}}></div>
            <span className={`caret ${showDropdown ? 'caret--open' : ''}`}>▾</span>
          </div>
          {showDropdown && (
            <div className="navbar__dropdown">
              <div className="dropdown__profiles">
                {[{color:'#e87c03'},{color:'#0080ff'},{color:'#44b39a'},{color:'#c20a0a'}].map((p,i) => (
                  <Link to="/profile" key={i} className="dropdown__profile">
                    <div className="dropdown__avatar" style={{background: p.color}}></div>
                    <span>Profile {i + 1}</span>
                  </Link>
                ))}
              </div>
              <div className="dropdown__divider"></div>
              <Link to="/profile" className="dropdown__item">Manage Profiles</Link>
              <Link to="/profile" className="dropdown__item">Transfer Profile</Link>
              <Link to="/profile" className="dropdown__item">Account</Link>
              <Link to="/profile" className="dropdown__item">Help Center</Link>
              <div className="dropdown__divider"></div>
              <Link to="/" className="dropdown__item dropdown__signout" onClick={() => clearAuth()}>Sign out of Netflix</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
