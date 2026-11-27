import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setToken } from '../api/client'
import './SignupScreen.css'

const BG_URL = 'https://assets.nflxext.com/ffe/siteui/vlv3/9134db96-10d6-4a64-a619-a21da22f8999/dba2e7f4-a6b9-4f4b-9898-dba38e9e7f7a/IN-en-20240101-popsignuptwoweeks-perspective_alpha_website_large.jpg'

const STEPS = [
  { step: 1, title: 'Finish setting up your account', subtitle: 'Netflix is personalised for you. Create a password to watch on any device at any time.' },
  { step: 2, title: 'Choose your plan', subtitle: 'No commitments, cancel anytime.' },
  { step: 3, title: 'Set up your payment', subtitle: 'Your payment is encrypted and you can change how you pay anytime.' },
]

const PLANS = [
  { id: 'mobile', name: 'Mobile', price: '₹149', quality: '480p', devices: 'Phone & Tablet', downloads: '30', streams: 1 },
  { id: 'basic', name: 'Basic', price: '₹199', quality: '1080p', devices: 'Phone, Tablet, Computer & TV', downloads: '30', streams: 1 },
  { id: 'standard', name: 'Standard', price: '₹499', quality: '1080p', devices: 'Phone, Tablet, Computer & TV', downloads: '60', streams: 2, recommended: true },
  { id: 'premium', name: 'Premium', price: '₹649', quality: '4K+HDR', devices: 'Phone, Tablet, Computer & TV', downloads: '100', streams: 4 },
]

export default function SignupScreen() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedPlan, setSelectedPlan] = useState('standard')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleStep1 = (e) => {
    e.preventDefault()
    const errs = {}
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Please enter a valid email address.'
    if (!password || password.length < 4) errs.password = 'Password must be 4-60 characters.'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setStep(2)
  }

  const handleFinish = async () => {
    setSubmitting(true)
    setErrors({})
    try {
      const data = await api.signup(email, password, selectedPlan, paymentMethod)
      setToken(data.token, true)
      navigate('/profile')
    } catch (err) {
      setErrors({ form: err.message || 'Unable to create account.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="signup-screen">
      <div className="signup-screen__bg">
        <img src={BG_URL} alt="" className="signup-screen__bg-img" onError={e => e.target.style.display='none'}/>
        <div className="signup-screen__overlay"></div>
      </div>

      <nav className="signup-nav">
        <Link to="/" className="signup-nav__logo">
          <svg viewBox="0 0 111 30" width="92" height="25" aria-label="Netflix">
            <path d="M105.06 23.991l-6.077-16.078v16.077H92V5.045h7.918l5.927 15.72V5.044H112v18.947h-6.94zm-23.633 0V10.919h-5.044V5.044H89.4v18.947H81.427zm-21.517 0V5.044h7.976v13.072h7.316v5.875H59.91zm-8.577-18.947l-4.148 7.918-4.21-7.918h-7.46l7.978 11.924-7.978 7.023h7.46l4.21-7.918 4.148 7.918h7.918l-7.978-7.023 7.978-11.924h-7.918zm-21.517 0v18.947h7.978V5.044h-7.978zm-7.918 0L16.826 5.044H8.909v18.947h7.978V10.919l5.044 13.072h4.927l5.044-13.072v13.072h7.978V5.044h-7.918z"
            fill="#e50914"/>
          </svg>
        </Link>
        <Link to="/login" className="signup-nav__signin">Sign In</Link>
      </nav>

      <main className="signup-main">
        <div className="signup-box">
          <div className="signup-steps">
            <span className="signup-steps__text">Step <strong>{step}</strong> of 3</span>
            <div className="signup-steps__bar">
              {[1,2,3].map(s => (
                <div key={s} className={`signup-steps__segment ${s <= step ? 'signup-steps__segment--active' : ''}`}></div>
              ))}
            </div>
          </div>

          {step === 1 && (
            <>
              <h1 className="signup-box__title">Create a password to start your membership</h1>
              <p className="signup-box__sub">Just a few more steps and you're done! We hate paperwork, too.</p>
              <form className="signup-form" onSubmit={handleStep1} noValidate>
                <div className={`form-group ${errors.email ? 'form-group--error' : ''}`}>
                  <input type="email" className="form-input" placeholder=" " value={email} onChange={e => { setEmail(e.target.value); setErrors(p => ({...p, email: ''})) }}/>
                  <label className="form-label">Email</label>
                  {errors.email && <p className="form-error">{errors.email}</p>}
                </div>
                <div className={`form-group ${errors.password ? 'form-group--error' : ''}`}>
                  <input type="password" className="form-input" placeholder=" " value={password} onChange={e => { setPassword(e.target.value); setErrors(p => ({...p, password: ''})) }}/>
                  <label className="form-label">Add a password</label>
                  {errors.password && <p className="form-error">{errors.password}</p>}
                </div>
                <button type="submit" className="signup-btn">Next</button>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="signup-box__title">Choose the plan that's right for you</h1>
              <div className="plan-features">
                {['Watch all you want. Ad-free.', 'Recommendations just for you.', 'Change or cancel your plan anytime.'].map(f => (
                  <div key={f} className="plan-feature">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" style={{color: '#e50914', flexShrink: 0}}>
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
              <div className="plan-cards">
                {PLANS.map(plan => (
                  <div
                    key={plan.id}
                    className={`plan-card ${selectedPlan === plan.id ? 'plan-card--selected' : ''}`}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    {plan.recommended && <div className="plan-card__badge">Most Popular</div>}
                    <div className="plan-card__header" style={{background: selectedPlan === plan.id ? '#e50914' : '#564d4d'}}>
                      <h3>{plan.name}</h3>
                      <p>{plan.price}/mo</p>
                    </div>
                    <div className="plan-card__body">
                      <div className="plan-card__row"><strong>Video quality</strong><span>{plan.quality}</span></div>
                      <div className="plan-card__row"><strong>Resolution</strong><span>{plan.quality.includes('4K') ? '4K (Ultra HD)' : 'Full HD'}</span></div>
                      <div className="plan-card__row"><strong>Devices</strong><span>{plan.devices}</span></div>
                      <div className="plan-card__row"><strong>Downloads</strong><span>{plan.downloads}</span></div>
                      <div className="plan-card__row"><strong>Streams</strong><span>{plan.streams}</span></div>
                    </div>
                  </div>
                ))}
              </div>
              <button className="signup-btn" onClick={() => setStep(3)}>Next</button>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="signup-box__title">Set up your payment</h1>
              <p className="signup-box__sub">Your membership starts as soon as you set up payment. No commitments, cancel anytime.</p>
              <div className="payment-options">
                {[
                  { id: 'card', icon: '💳', label: 'Credit or Debit Card' },
                  { id: 'upi', icon: '📱', label: 'UPI' },
                  { id: 'netbanking', icon: '🏦', label: 'Net Banking' },
                  { id: 'gift', icon: '💰', label: 'Gift Card or Promo Code' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    className="payment-option"
                    style={paymentMethod === opt.id ? { borderColor: '#e50914', background: 'rgba(229,9,20,0.12)' } : undefined}
                    onClick={() => setPaymentMethod(opt.id)}
                  >
                    <span>{opt.icon}</span>
                    <span>{opt.label}</span>
                    <span>›</span>
                  </button>
                ))}
              </div>
              {errors.form && <p className="form-error" style={{ marginBottom: '12px' }}>{errors.form}</p>}
              <div className="payment-secure">
                <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
                </svg>
                <span>Secure Payment - Netflix uses SSL encryption to protect your personal information.</span>
              </div>
              <button className="signup-btn" onClick={handleFinish} disabled={submitting}>
                {submitting ? 'Creating Account...' : 'Start Membership'}
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
