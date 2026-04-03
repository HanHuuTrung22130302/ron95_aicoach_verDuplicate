import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import ReCAPTCHA from 'react-google-recaptcha'
import '../styles/Auth.css'

const SIGN_IN = 'signin'
const SIGN_UP = 'signup'
const FORGOT_PASSWORD = 'forgot-password'
const RECAPTCHA_SITE_KEY =
  import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LfEO6QsAAAAAAsj0JHkIxydhIMxldXLIjF-OvPV'

function AuthPage({ onSignInSuccess }) {
  const recaptchaRef = useRef(null)
  const [mode, setMode] = useState(SIGN_IN)
  const [loading, setLoading] = useState(false)
  const [showSignInSuccessToast, setShowSignInSuccessToast] = useState(false)
  const [serverMessage, setServerMessage] = useState('')
  const [serverError, setServerError] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [signInValues, setSignInValues] = useState({
    email: '',
    password: '',
    remember: false,
  })
  const [signUpValues, setSignUpValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agree: false,
  })
  const [forgotStep, setForgotStep] = useState('request')
  const [forgotValues, setForgotValues] = useState({
    email: '',
  })
  const [resetValues, setResetValues] = useState({
    token: '',
    newPassword: '',
    confirmPassword: '',
  })

  const signInErrors = useMemo(() => {
    const errors = {}

    if (!signInValues.email.trim()) {
      errors.email = 'Please enter your email.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signInValues.email)) {
      errors.email = 'Email format is invalid.'
    }

    if (!signInValues.password) {
      errors.password = 'Please enter your password.'
    }

    return errors
  }, [signInValues])

  const signUpErrors = useMemo(() => {
    const errors = {}
    const passwordRule = /^(?=.*[A-Z])(?=.*\d).{8,}$/

    if (!signUpValues.fullName.trim()) {
      errors.fullName = 'Please enter your full name.'
    }

    if (!signUpValues.email.trim()) {
      errors.email = 'Please enter your email.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signUpValues.email)) {
      errors.email = 'Email format is invalid.'
    }

    if (!signUpValues.password) {
      errors.password = 'Please create a password.'
    } else if (!passwordRule.test(signUpValues.password)) {
      errors.password = 'Password does not match required rules.'
    }

    if (!signUpValues.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.'
    } else if (signUpValues.confirmPassword !== signUpValues.password) {
      errors.confirmPassword = 'Passwords do not match.'
    }

    if (!signUpValues.agree) {
      errors.agree = 'You need to accept Terms and Privacy Policy.'
    }

    return errors
  }, [signUpValues])

  const forgotErrors = useMemo(() => {
    const errors = {}

    if (!forgotValues.email.trim()) {
      errors.email = 'Please enter your email.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotValues.email)) {
      errors.email = 'Email format is invalid.'
    }

    return errors
  }, [forgotValues])

  const resetErrors = useMemo(() => {
    const errors = {}
    const passwordRule = /^(?=.*[A-Z])(?=.*\d).{8,}$/

    if (!resetValues.token.trim()) {
        errors.token = 'Please enter OTP code.'
    }

    if (!resetValues.newPassword) {
      errors.newPassword = 'Please enter new password.'
    } else if (!passwordRule.test(resetValues.newPassword)) {
      errors.newPassword = 'Password must include at least 8 chars, 1 uppercase and 1 number.'
    }

    if (!resetValues.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.'
    } else if (resetValues.confirmPassword !== resetValues.newPassword) {
      errors.confirmPassword = 'Passwords do not match.'
    }

    return errors
  }, [resetValues])

  const resetCaptcha = useCallback(() => {
    setCaptchaToken('')
    recaptchaRef.current?.reset()
  }, [])

  const handleCaptchaChange = useCallback((token) => {
    setCaptchaToken(token || '')
  }, [])

  const onSignInChange = (event) => {
    setServerError('')
    setServerMessage('')
    const { name, type, checked, value } = event.target
    setSignInValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const onSignUpChange = (event) => {
    setServerError('')
    setServerMessage('')
    const { name, type, checked, value } = event.target
    setSignUpValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const onForgotChange = (event) => {
    setServerError('')
    setServerMessage('')
    const { name, value } = event.target
    setForgotValues((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const onResetChange = (event) => {
    setServerError('')
    setServerMessage('')
    const { name, value } = event.target
    setResetValues((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const onSignInSubmit = async (event) => {
    event.preventDefault()
    if (Object.keys(signInErrors).length > 0) {
      return
    }
    if (!captchaToken) {
      setServerError('Please complete the captcha verification.')
      return
    }

    setLoading(true)
    setServerError('')
    setServerMessage('')

    try {
      const response = await fetch('/api/v1/auth/sign-in', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: signInValues.email,
          password: signInValues.password,
        }),
      })

      const payload = await response.json()

      if (!response.ok) {
        setServerError(payload?.message || 'Sign in failed. Please try again.')
        resetCaptcha()
        return
      }

      setServerMessage(payload?.message || 'Sign in successful.')
      setShowSignInSuccessToast(true)
      resetCaptcha()

      if (onSignInSuccess) {
        setTimeout(() => {
          onSignInSuccess(payload?.data || null)
        }, 1500)
      }
    } catch {
      setServerError('Cannot connect to backend. Please check server status.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!showSignInSuccessToast) {
      return undefined
    }

    const timer = window.setTimeout(() => {
      setShowSignInSuccessToast(false)
    }, 3200)

    return () => window.clearTimeout(timer)
  }, [showSignInSuccessToast])

  useEffect(() => {
    setServerError('')
    setServerMessage('')
    resetCaptcha()
    if (mode === FORGOT_PASSWORD) {
      setForgotStep('request')
      setResetValues({
        token: '',
        newPassword: '',
        confirmPassword: '',
      })
    }
  }, [mode])

  const onForgotSubmit = async (event) => {
    event.preventDefault()
    if (Object.keys(forgotErrors).length > 0) {
      return
    }

    setLoading(true)
    setServerError('')
    setServerMessage('')

    try {
      const response = await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: forgotValues.email,
        }),
      })

      const payload = await response.json()

      if (!response.ok) {
        setServerError(payload?.message || 'Cannot request password reset. Please try again.')
        return
      }

        setServerMessage(payload?.message || 'If email exists, an OTP has been sent.')
      setForgotStep('reset')
    } catch {
      setServerError('Cannot connect to backend. Please check server status.')
    } finally {
      setLoading(false)
    }
  }

  const onResetSubmit = async (event) => {
    event.preventDefault()
    if (Object.keys(resetErrors).length > 0) {
      return
    }

    setLoading(true)
    setServerError('')
    setServerMessage('')

    try {
      const response = await fetch('/api/v1/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: resetValues.token,
          newPassword: resetValues.newPassword,
        }),
      })

      const payload = await response.json()

      if (!response.ok) {
        setServerError(payload?.message || 'Cannot reset password. Please verify token and try again.')
        return
      }

      setServerMessage(payload?.message || 'Password has been reset successfully.')
      setSignInValues((prev) => ({
        ...prev,
        email: forgotValues.email,
      }))
      setMode(SIGN_IN)
    } catch {
      setServerError('Cannot connect to backend. Please check server status.')
    } finally {
      setLoading(false)
    }
  }

  const onSignUpSubmit = async (event) => {
    event.preventDefault()
    if (Object.keys(signUpErrors).length > 0) {
      return
    }
    if (!captchaToken) {
      setServerError('Please complete the captcha verification.')
      return
    }

    setLoading(true)
    setServerError('')
    setServerMessage('')

    try {
      const response = await fetch('/api/v1/auth/sign-up', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: signUpValues.fullName,
          email: signUpValues.email,
          password: signUpValues.password,
        }),
      })

      const payload = await response.json()

      if (!response.ok) {
        setServerError(payload?.message || 'Sign up failed. Please try again.')
        resetCaptcha()
        return
      }

      setServerMessage(payload?.message || 'Account created successfully.')
      resetCaptcha()
      setMode(SIGN_IN)
      setSignInValues((prev) => ({
        ...prev,
        email: signUpValues.email,
      }))
    } catch {
      setServerError('Cannot connect to backend. Please check server status.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-shell">
      {showSignInSuccessToast ? (
        <aside className="signin-success-toast" role="status" aria-live="polite">
          <FontAwesomeIcon icon={faCircleCheck} aria-hidden="true" />
          <span>Dang nhap thanh cong</span>
        </aside>
      ) : null}

      <section className="auth-brand">
        <p className="eyebrow">AI Coach Vision</p>
        <h1>Build your skill momentum every day</h1>
        <p className="brand-copy">
          Personalized coaching, focus rituals, and progress loops in one calm space.
        </p>
      </section>

      <section className="auth-card" aria-live="polite">
        <div className="mode-switch" role="tablist" aria-label="Authentication">
          <button
            type="button"
            className={mode === SIGN_IN ? 'is-active' : ''}
            onClick={() => setMode(SIGN_IN)}
          >
            Sign In
          </button>
          <button
            type="button"
            className={mode === SIGN_UP ? 'is-active' : ''}
            onClick={() => setMode(SIGN_UP)}
          >
            Create Account
          </button>
        </div>

        {mode === SIGN_IN ? (
          <form className="auth-form" onSubmit={onSignInSubmit} noValidate>
            <h2>Welcome back</h2>

            {serverError ? <p className="field-error">{serverError}</p> : null}
            {serverMessage ? <p className="field-helper">{serverMessage}</p> : null}

            <label htmlFor="signin-email">Email Address</label>
            <input
              id="signin-email"
              name="email"
              type="email"
              value={signInValues.email}
              onChange={onSignInChange}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(signInErrors.email)}
            />
            {signInErrors.email ? <p className="field-error">{signInErrors.email}</p> : null}

            <label htmlFor="signin-password">Password</label>
            <input
              id="signin-password"
              name="password"
              type="password"
              value={signInValues.password}
              onChange={onSignInChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              aria-invalid={Boolean(signInErrors.password)}
            />
            {signInErrors.password ? (
              <p className="field-error">{signInErrors.password}</p>
            ) : (
              <p className="field-helper">Use at least 8 characters.</p>
            )}

            <div className="row-between">
              <label className="checkbox-label" htmlFor="signin-remember">
                <input
                  id="signin-remember"
                  name="remember"
                  type="checkbox"
                  checked={signInValues.remember}
                  onChange={onSignInChange}
                />
                Remember me
              </label>
              <button className="inline-switch" type="button" onClick={() => setMode(FORGOT_PASSWORD)}>
                Forgot password?
              </button>
            </div>

            <div className="captcha-block">
              <ReCAPTCHA
                key={`signin-${mode}`}
                ref={recaptchaRef}
                sitekey={RECAPTCHA_SITE_KEY}
                onChange={handleCaptchaChange}
                onExpired={resetCaptcha}
                onErrored={resetCaptcha}
                hl="en"
                className="captcha-widget"
              />
            </div>

            <button type="submit" className="primary-btn" disabled={loading || !captchaToken}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <p className="switch-copy">
              Don&apos;t have an account?{' '}
              <button className="inline-switch" type="button" onClick={() => setMode(SIGN_UP)}>
                Create one
              </button>
            </p>
          </form>
        ) : mode === SIGN_UP ? (
          <form className="auth-form" onSubmit={onSignUpSubmit} noValidate>
            <h2>Create your account</h2>

            {serverError ? <p className="field-error">{serverError}</p> : null}
            {serverMessage ? <p className="field-helper">{serverMessage}</p> : null}

            <label htmlFor="signup-fullName">Full Name</label>
            <input
              id="signup-fullName"
              name="fullName"
              type="text"
              value={signUpValues.fullName}
              onChange={onSignUpChange}
              placeholder="Your full name"
              autoComplete="name"
              aria-invalid={Boolean(signUpErrors.fullName)}
            />
            {signUpErrors.fullName ? <p className="field-error">{signUpErrors.fullName}</p> : null}

            <label htmlFor="signup-email">Email Address</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              value={signUpValues.email}
              onChange={onSignUpChange}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(signUpErrors.email)}
            />
            {signUpErrors.email ? <p className="field-error">{signUpErrors.email}</p> : null}

            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              name="password"
              type="password"
              value={signUpValues.password}
              onChange={onSignUpChange}
              placeholder="Create a password"
              autoComplete="new-password"
              aria-invalid={Boolean(signUpErrors.password)}
            />
            {signUpErrors.password ? (
              <p className="field-error">{signUpErrors.password}</p>
            ) : (
              <p className="field-helper">
                At least 8 characters, 1 uppercase letter, and 1 number.
              </p>
            )}

            <label htmlFor="signup-confirmPassword">Confirm Password</label>
            <input
              id="signup-confirmPassword"
              name="confirmPassword"
              type="password"
              value={signUpValues.confirmPassword}
              onChange={onSignUpChange}
              placeholder="Repeat your password"
              autoComplete="new-password"
              aria-invalid={Boolean(signUpErrors.confirmPassword)}
            />
            {signUpErrors.confirmPassword ? (
              <p className="field-error">{signUpErrors.confirmPassword}</p>
            ) : null}

            <label className="checkbox-label" htmlFor="signup-agree">
              <input
                id="signup-agree"
                name="agree"
                type="checkbox"
                checked={signUpValues.agree}
                onChange={onSignUpChange}
              />
              I agree to the Terms of Service and Privacy Policy
            </label>
            {signUpErrors.agree ? <p className="field-error">{signUpErrors.agree}</p> : null}

            <div className="captcha-block">
              <ReCAPTCHA
                key={`signup-${mode}`}
                ref={recaptchaRef}
                sitekey={RECAPTCHA_SITE_KEY}
                onChange={handleCaptchaChange}
                onExpired={resetCaptcha}
                onErrored={resetCaptcha}
                hl="en"
                className="captcha-widget"
              />
            </div>

            <button type="submit" className="primary-btn" disabled={loading || !captchaToken}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="switch-copy">
              Already have an account?{' '}
              <button className="inline-switch" type="button" onClick={() => setMode(SIGN_IN)}>
                Sign In
              </button>
            </p>
          </form>
        ) : (
          <form className="auth-form" onSubmit={forgotStep === 'request' ? onForgotSubmit : onResetSubmit} noValidate>
            <h2>Reset your password</h2>

            {serverError ? <p className="field-error">{serverError}</p> : null}
            {serverMessage ? <p className="field-helper">{serverMessage}</p> : null}

            {forgotStep === 'request' ? (
              <>
                <label htmlFor="forgot-email">Email Address</label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  value={forgotValues.email}
                  onChange={onForgotChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={Boolean(forgotErrors.email)}
                />
                {forgotErrors.email ? <p className="field-error">{forgotErrors.email}</p> : null}

                <button type="submit" className="primary-btn" disabled={loading}>
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </>
            ) : (
              <>
                <label htmlFor="reset-token">OTP Code</label>
                <input
                  id="reset-token"
                  name="token"
                  type="text"
                  value={resetValues.token}
                  onChange={onResetChange}
                  placeholder="Enter OTP from email"
                  autoComplete="off"
                  aria-invalid={Boolean(resetErrors.token)}
                />
                {resetErrors.token ? <p className="field-error">{resetErrors.token}</p> : null}

                <label htmlFor="reset-new-password">New Password</label>
                <input
                  id="reset-new-password"
                  name="newPassword"
                  type="password"
                  value={resetValues.newPassword}
                  onChange={onResetChange}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(resetErrors.newPassword)}
                />
                {resetErrors.newPassword ? (
                  <p className="field-error">{resetErrors.newPassword}</p>
                ) : (
                  <p className="field-helper">At least 8 characters, 1 uppercase letter, and 1 number.</p>
                )}

                <label htmlFor="reset-confirm-password">Confirm New Password</label>
                <input
                  id="reset-confirm-password"
                  name="confirmPassword"
                  type="password"
                  value={resetValues.confirmPassword}
                  onChange={onResetChange}
                  placeholder="Repeat your new password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(resetErrors.confirmPassword)}
                />
                {resetErrors.confirmPassword ? (
                  <p className="field-error">{resetErrors.confirmPassword}</p>
                ) : null}

                <button type="submit" className="primary-btn" disabled={loading}>
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>

                <button
                  type="button"
                  className="inline-switch"
                  onClick={() => {
                    setForgotStep('request')
                    setServerError('')
                    setServerMessage('')
                  }}
                >
                  Request new OTP
                </button>
              </>
            )}

            <p className="switch-copy">
              Back to sign in?{' '}
              <button className="inline-switch" type="button" onClick={() => setMode(SIGN_IN)}>
                Sign In
              </button>
            </p>
          </form>
        )}
      </section>
    </main>
  )
}

export default AuthPage
