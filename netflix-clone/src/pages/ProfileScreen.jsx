import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, getToken, setActiveProfile } from '../api/client'
import './ProfileScreen.css'

const DEFAULT_PROFILES = [
  { id: 1, name: 'Navin', color: '#e87c03', initial: 'N' },
  { id: 2, name: 'Guest', color: '#0080ff', initial: 'G' },
  { id: 3, name: 'Kids', color: '#44b39a', initial: 'K', isKids: true },
  { id: 4, name: 'User 4', color: '#c20a0a', initial: 'U' },
]

export default function ProfileScreen() {
  const [profiles, setProfiles] = useState(DEFAULT_PROFILES)
  const [hoveredId, setHoveredId] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!getToken()) return
    api.getProfiles()
      .then((data) => {
        if (data.profiles?.length) setProfiles(data.profiles)
      })
      .catch(() => {})
  }, [])

  const handleSelectProfile = (profile) => {
    setActiveProfile(profile)
    navigate('/home')
  }

  const handleAddProfile = async () => {
    const name = window.prompt('Enter profile name:')
    if (!name || !name.trim()) return
    if (getToken()) {
      try {
        const data = await api.createProfile(name.trim())
        setProfiles((prev) => [...prev, data.profile])
        return
      } catch (err) {
        window.alert(err.message)
        return
      }
    }
    const trimmed = name.trim()
    setProfiles((prev) => [
      ...prev,
      { id: Date.now(), name: trimmed, color: '#8b5cf6', initial: trimmed[0].toUpperCase() },
    ])
  }

  return (
    <div className="profile-screen">
      <div className="profile-screen__logo">
        <svg viewBox="0 0 111 30" width="92" height="25" aria-label="Netflix">
          <path d="M105.06 23.991l-6.077-16.078v16.077H92V5.045h7.918l5.927 15.72V5.044H112v18.947h-6.94zm-23.633 0V10.919h-5.044V5.044H89.4v18.947H81.427zm-21.517 0V5.044h7.976v13.072h7.316v5.875H59.91zm-8.577-18.947l-4.148 7.918-4.21-7.918h-7.46l7.978 11.924-7.978 7.023h7.46l4.21-7.918 4.148 7.918h7.918l-7.978-7.023 7.978-11.924h-7.918zm-21.517 0v18.947h7.978V5.044h-7.978zm-7.918 0L16.826 5.044H8.909v18.947h7.978V10.919l5.044 13.072h4.927l5.044-13.072v13.072h7.978V5.044h-7.918z"
          fill="#e50914"/>
        </svg>
      </div>

      <div className="profile-screen__content">
        <h1 className="profile-screen__title">Who's watching?</h1>

        <div className="profile-list">
          {profiles.map(profile => (
            <div
              key={profile.id}
              className={`profile-item ${hoveredId === profile.id ? 'profile-item--hovered' : ''}`}
              onMouseEnter={() => setHoveredId(profile.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => handleSelectProfile(profile)}
            >
              <div className="profile-avatar" style={{ background: profile.color }}>
                <span>{profile.initial}</span>
                {profile.isKids && (
                  <div className="profile-kids-badge">KIDS</div>
                )}
              </div>
              <span className="profile-name">{profile.name}</span>
            </div>
          ))}

          {/* Add Profile */}
          {profiles.length < 5 && (
            <div
              className={`profile-item ${hoveredId === 'add' ? 'profile-item--hovered' : ''}`}
              onMouseEnter={() => setHoveredId('add')}
              onMouseLeave={() => setHoveredId(null)}
              onClick={handleAddProfile}
            >
              <div className="profile-avatar profile-avatar--add">
                <svg viewBox="0 0 24 24" fill="currentColor" width="40" height="40" style={{color: 'rgba(255,255,255,0.4)'}}>
                  <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z"/>
                </svg>
              </div>
              <span className="profile-name">Add Profile</span>
            </div>
          )}
        </div>

        <button className="profile-manage-btn" onClick={() => navigate('/home')}>
          Manage Profiles
        </button>
      </div>
    </div>
  )
}
