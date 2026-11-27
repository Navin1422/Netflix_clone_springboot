import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setToken } from '../api/client'
import './LoginScreen.css'

const BG_URL = 'https://assets.nflxext.com/ffe/siteui/vlv3/9134db96-10d6-4a64-a619-a21da22f8999/dba2e7f4-a6b9-4f4b-9898-dba38e9e7f7a/IN-en-20240101-popsignuptwoweeks-perspective_alpha_website_large.jpg'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const validate = () => {
    const errs = {}
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address.'
    }
    if (!password || password.length < 4) {
      errs.password = 'Your password must contain between 4 and 60 characters.'
    }
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setSubmitting(true)
    try {
      const data = await api.login(email, password)
      setToken(data.token, remember)
      navigate('/profile')
    } catch (err) {
      setErrors({ form: err.message || 'Unable to sign in.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-screen">
      <div className="login-screen__bg">
        <img src={BG_URL} alt="" className="login-screen__bg-img" onError={e => e.target.style.display='none'}/>
        <div className="login-screen__overlay"></div>
      </div>

      <nav className="login-nav">
        <Link to="/" className="login-nav__logo">
          <svg viewBox="0 0 111 30" className="netflix-logo-login" aria-label="Netflix">
            <path d="M105.06 23.991l-6.077-16.078v16.077H92V5.045h7.918l5.927 15.72V5.044H112v18.947h-6.94zm-23.633 0V10.919h-5.044V5.044H89.4v18.947H81.427zm-21.517 0V5.044h7.976v13.072h7.316v5.875H59.91zm-8.577-18.947l-4.148 7.918-4.21-7.918h-7.46l7.978 11.924-7.978 7.023h7.46l4.21-7.918 4.148 7.918h7.918l-7.978-7.023 7.978-11.924h-7.918zm-21.517 0v18.947h7.978V5.044h-7.978zm-7.918 0L16.826 5.044H8.909v18.947h7.978V10.919l5.044 13.072h4.927l5.044-13.072v13.072h7.978V5.044h-7.918z"
            fill="#e50914"/>
          </svg>
        </Link>
        <div className="login-nav__right">
          <select className="login-nav__lang">
            <option>English</option>
            <option>हिन्दी</option>
          </select>
          <Link to="/login" className="login-nav__btn">Sign In</Link>
        </div>
      </nav>

      <main className="login-main">
        <div className="login-box">
          <h1 className="login-box__title">Sign In</h1>

          {errors.form && <p className="form-error" style={{ marginBottom: '16px' }}>{errors.form}</p>}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className={`form-group ${errors.email ? 'form-group--error' : ''}`}>
              <input
                type="email"
                className="form-input"
                placeholder=" "
                value={email}
                onChange={e => { setEmail(e.target.value); setErrors(prev => ({...prev, email: ''})) }}
              />
              <label className="form-label">Email or phone number</label>
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div className={`form-group ${errors.password ? 'form-group--error' : ''}`}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder=" "
                value={password}
                onChange={e => { setPassword(e.target.value); setErrors(prev => ({...prev, password: ''})) }}
              />
              <label className="form-label">Password</label>
              <button
                type="button"
                className="form-show-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <button type="submit" className="login-btn" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>

            <div className="login-or">
              <div className="login-or__line"></div>
              <span>OR</span>
              <div className="login-or__line"></div>
            </div>

            <button type="button" className="login-code-btn">Use a sign-in code</button>

            <Link to="/login" className="login-forgot">Forgot password?</Link>

            <div className="login-remember">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
            </div>

            <p className="login-box__signup">
              New to Netflix?{' '}
              <Link to="/signup" className="login-box__signup-link">Sign up now.</Link>
            </p>

            <p className="login-box__recaptcha">
              This page is protected by Google reCAPTCHA to ensure you're not a bot.{' '}
              <a href="#" className="login-box__learn">Learn more.</a>
            </p>
          </form>
        </div>
      </main>

      <footer className="login-footer">
        <div className="login-footer__inner">
          <p className="login-footer__questions">
            Questions? <a href="tel:0008001008009">Call 0008-001-008-009</a>
          </p>
          <div className="login-footer__links">
            {['FAQ', 'Help Center', 'Terms of Use', 'Privacy', 'Cookie Preferences', 'Corporate Information'].map(l => (
              <a key={l} href="#" className="login-footer__link">{l}</a>
            ))}
          </div>
          <select className="login-footer__lang">
            <option>English</option>
            <option>हिन्दी</option>
          </select>
        </div>
      </footer>
    </div>
  )
}
