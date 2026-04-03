import { useNavigate, Link } from 'react-router-dom'
import { useState, useMemo } from 'react'
import '../styles/WebSignUp.css'

function WebSignUp() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [formValues, setFormValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const errors = useMemo(() => {
    const errs = {}
    const passwordRule = /^(?=.*[A-Z])(?=.*\d).{8,}$/

    if (!formValues.fullName.trim()) {
      errs.fullName = 'Full name is required'
    }

    if (!formValues.email.trim()) {
      errs.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email)) {
      errs.email = 'Email format is invalid'
    }

    if (!formValues.password) {
      errs.password = 'Password is required'
    } else if (!passwordRule.test(formValues.password)) {
      errs.password = 'At least 8 characters, 1 uppercase letter, and 1 number'
    }

    if (!formValues.confirmPassword) {
      errs.confirmPassword = 'Please confirm your password'
    } else if (formValues.confirmPassword !== formValues.password) {
      errs.confirmPassword = 'Passwords do not match'
    }

    return errs
  }, [formValues])

  const handleChange = (e) => {
    setServerError('')
    const { name, value } = e.target
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (Object.keys(errors).length > 0) return

    setLoading(true)
    setServerError('')

    try {
      const response = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: formValues.fullName,
          email: formValues.email,
          password: formValues.password,
        }),
      })

      const payload = await response.json()

      if (!response.ok) {
        setServerError(payload?.message || 'Registration failed')
        return
      }

      // Save user and redirect to auth page
      localStorage.setItem('user', JSON.stringify(payload.data))
      navigate('/auth')
    } catch {
      setServerError('Cannot connect to backend')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="web-signup-container">
      <div className="signup-wrapper">
        <div className="signup-content">
          <div className="signup-intro">
            <h1>Join AI Skill Coach</h1>
            <p>Start your personal coaching journey today</p>
            <div className="features-list">
              <div className="feature">
                <span className="feature-icon">✓</span>
                <span>Personalized AI coaching</span>
              </div>
              <div className="feature">
                <span className="feature-icon">✓</span>
                <span>SMART goal framework</span>
              </div>
              <div className="feature">
                <span className="feature-icon">✓</span>
                <span>Progress tracking</span>
              </div>
              <div className="feature">
                <span className="feature-icon">✓</span>
                <span>Daily focus rituals</span>
              </div>
            </div>
          </div>

          <form className="signup-form" onSubmit={handleSubmit} noValidate>
            <h2>Create Your Account</h2>

            {serverError && <p className="error-message">{serverError}</p>}

            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formValues.fullName}
                onChange={handleChange}
                placeholder="Your full name"
                aria-invalid={Boolean(errors.fullName)}
              />
              {errors.fullName && (
                <p className="field-error">{errors.fullName}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formValues.email}
                onChange={handleChange}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                value={formValues.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                aria-invalid={Boolean(errors.password)}
              />
              {errors.password ? (
                <p className="field-error">{errors.password}</p>
              ) : (
                <p className="field-helper">
                  At least 8 characters, 1 uppercase letter, and 1 number
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formValues.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                aria-invalid={Boolean(errors.confirmPassword)}
              />
              {errors.confirmPassword && (
                <p className="field-error">{errors.confirmPassword}</p>
              )}
            </div>

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="signin-link">
              Already have an account?{' '}
              <Link to="/auth">Sign in here</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default WebSignUp
