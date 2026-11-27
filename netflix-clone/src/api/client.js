const API_BASE = import.meta.env.VITE_API_URL || '/api'

const TOKEN_KEY = 'netflix_token'
const PROFILE_KEY = 'netflix_active_profile'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token, remember = true) {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
  if (!token) return
  if (remember) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    sessionStorage.setItem(TOKEN_KEY, token)
  }
}

export function getActiveProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setActiveProfile(profile) {
  if (!profile) {
    localStorage.removeItem(PROFILE_KEY)
  } else {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(PROFILE_KEY)
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  signup: (email, password, plan, paymentMethod) =>
    request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, plan, paymentMethod }),
    }),
  me: () => request('/auth/me'),

  getProfiles: () => request('/profiles'),
  createProfile: (name, isKids = false) =>
    request('/profiles', {
      method: 'POST',
      body: JSON.stringify({ name, isKids }),
    }),
  deleteProfile: (id) =>
    request(`/profiles/${id}`, {
      method: 'DELETE',
    }),

  getCatalog: ({ profileId, type } = {}) => {
    const params = new URLSearchParams()
    if (profileId) params.set('profileId', String(profileId))
    if (type) params.set('type', type)
    const qs = params.toString()
    return request(`/movies/catalog${qs ? `?${qs}` : ''}`)
  },
  searchMovies: (q, profileId) => {
    const params = new URLSearchParams({ q })
    if (profileId) params.set('profileId', String(profileId))
    return request(`/movies/search?${params.toString()}`)
  },
  addToMyList: (profileId, movieId) =>
    request('/movies/mylist', {
      method: 'POST',
      body: JSON.stringify({ profileId, movieId }),
    }),
  removeFromMyList: (profileId, movieId) =>
    request(`/movies/mylist/${profileId}/${movieId}`, {
      method: 'DELETE',
    }),
  rateMovie: (profileId, movieId, rating) =>
    request('/movies/rate', {
      method: 'POST',
      body: JSON.stringify({ profileId, movieId, rating }),
    }),
}
