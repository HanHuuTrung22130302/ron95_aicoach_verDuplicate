import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Dashboard.css'
import '../styles/Profile.css'

function Profile() {
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const sessionEmail = user.email?.trim() || ''
  const [changePasswordValues, setChangePasswordValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [changePasswordError, setChangePasswordError] = useState('')
  const [changePasswordMessage, setChangePasswordMessage] = useState('')
  const [changePasswordLoading, setChangePasswordLoading] = useState(false)

  const profile = useMemo(
    () => ({
      fullName: user.fullName || 'Marcus Sterling',
      email: user.email || 'marcus.sterling@coach.ai',
      title: 'Senior Product Strategist',
      timezone: 'GMT+7 (Asia/Ho_Chi_Minh)',
      streak: 18,
      focusScore: 87,
      weeklyHours: 11,
    }),
    [user.email, user.fullName]
  )

  const passwordRule = /^(?=.*[A-Z])(?=.*\d).{8,}$/

  const changePasswordErrors = useMemo(() => {
    const errors = {}

    if (!changePasswordValues.currentPassword) {
      errors.currentPassword = 'Please enter your current password.'
    }

    if (!changePasswordValues.newPassword) {
      errors.newPassword = 'Please enter a new password.'
    } else if (!passwordRule.test(changePasswordValues.newPassword)) {
      errors.newPassword = 'Password must include at least 8 chars, 1 uppercase and 1 number.'
    }

    if (!changePasswordValues.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.'
    } else if (changePasswordValues.confirmPassword !== changePasswordValues.newPassword) {
      errors.confirmPassword = 'Passwords do not match.'
    }

    return errors
  }, [changePasswordValues])

  const onChangePasswordChange = (event) => {
    const { name, value } = event.target
    setChangePasswordError('')
    setChangePasswordMessage('')
    setChangePasswordValues((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleChangePassword = async (event) => {
    event.preventDefault()

    if (!sessionEmail) {
      setChangePasswordError('Please sign in again before changing your password.')
      return
    }

    if (Object.keys(changePasswordErrors).length > 0) {
      return
    }

    setChangePasswordLoading(true)
    setChangePasswordError('')
    setChangePasswordMessage('')

    try {
      const response = await fetch('/api/v1/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: sessionEmail,
          currentPassword: changePasswordValues.currentPassword,
          newPassword: changePasswordValues.newPassword,
        }),
      })

      const payload = await response.json()

      if (!response.ok) {
        setChangePasswordError(payload?.message || 'Failed to change password. Please try again.')
        return
      }

      setChangePasswordMessage(payload?.message || 'Password has been changed successfully.')
      setChangePasswordValues({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch {
      setChangePasswordError('Cannot connect to backend. Please check server status.')
    } finally {
      setChangePasswordLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    window.location.href = '/auth'
    navigate('/auth')
  }

  const skillRadar = [
    { label: 'Leadership', value: 88 },
    { label: 'Communication', value: 73 },
    { label: 'Systems Thinking', value: 91 },
    { label: 'Execution', value: 79 },
  ]

  const milestones = [
    'Completed 4 deep-work sessions this week',
    'Reached level 4 in Strategic Communication',
    'Closed 2 SMART goals before deadline',
  ]

  return (
    <main className="sanctuary-shell">
      <aside className="sanctuary-sidebar">
        <div className="brand-mark">
          <p className="brand-eyebrow">Cognitive Sanctuary</p>
          <h1>AI Executive Coach</h1>
        </div>

        <button type="button" className="new-session-btn" onClick={() => navigate('/action-plan')}>
          + New Growth Session
        </button>

        <nav className="sanctuary-nav" aria-label="Main navigation">
          <button type="button" className="nav-link" onClick={() => navigate('/dashboard')}>
            Dashboard
          </button>
          <button type="button" className="nav-link" onClick={() => navigate('/smart-goals')}>
            SMART Goals
          </button>
          <button type="button" className="nav-link" onClick={() => navigate('/action-plan')}>
            Action Plans
          </button>
          <button type="button" className="nav-link" onClick={() => navigate('/skills')}>
            My Skills
          </button>
          <button type="button" className="nav-link is-active">
            Profile
          </button>
        </nav>

        <div className="coach-status">
          <h2>Profile Strength</h2>
          <p className="status-tier">Focus Score</p>
          <p className="status-level">{profile.focusScore}%</p>
          <p className="status-next">Consistency streak: {profile.streak} days</p>
        </div>

        <footer className="sidebar-footer">
          <button
            type="button"
            className="ghost-link"
            onClick={handleLogout}
          >
            Logout
          </button>
          <p>The Sanctuary (c) 2026</p>
        </footer>
      </aside>

      <section className="sanctuary-main profile-main">
        <header className="main-topbar profile-topbar">
          <div>
            <p className="top-kicker">Identity Deck</p>
            <h2>{profile.fullName}</h2>
            <p className="top-copy profile-subcopy">
              This space reflects your current coaching profile, growth rhythm, and capability map.
            </p>
          </div>
          <button type="button" className="profile-pill" onClick={() => navigate('/profile')} title="Go to profile" disabled>
            <span className="avatar-dot" aria-hidden="true" />
            <div>
              <strong>{profile.title}</strong>
              <p>{profile.timezone}</p>
            </div>
          </button>
        </header>

        <section className="profile-grid">
          <article className="tile profile-identity">
            <h3>Account Identity</h3>
            <div className="profile-kv-list">
              <div>
                <span className="chip-label">Full Name</span>
                <strong>{profile.fullName}</strong>
              </div>
              <div>
                <span className="chip-label">Email</span>
                <strong>{profile.email}</strong>
              </div>
              <div>
                <span className="chip-label">Role</span>
                <strong>{profile.title}</strong>
              </div>
              <div>
                <span className="chip-label">Timezone</span>
                <strong>{profile.timezone}</strong>
              </div>
            </div>
            <button type="button" className="focus-btn">Edit Profile</button>
          </article>

          <article className="tile profile-password">
            <h3>Change Password</h3>
            <p className="tile-subtitle">Update your password using your current password.</p>

            <form className="profile-password-form" onSubmit={handleChangePassword}>
              {changePasswordError ? <p className="field-error">{changePasswordError}</p> : null}
              {changePasswordMessage ? <p className="field-helper profile-success">{changePasswordMessage}</p> : null}

              <label htmlFor="current-password">Current Password</label>
              <input
                id="current-password"
                name="currentPassword"
                type="password"
                value={changePasswordValues.currentPassword}
                onChange={onChangePasswordChange}
                placeholder="Enter current password"
                autoComplete="current-password"
                aria-invalid={Boolean(changePasswordErrors.currentPassword)}
              />
              {changePasswordErrors.currentPassword ? (
                <p className="field-error">{changePasswordErrors.currentPassword}</p>
              ) : null}

              <label htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                name="newPassword"
                type="password"
                value={changePasswordValues.newPassword}
                onChange={onChangePasswordChange}
                placeholder="Enter new password"
                autoComplete="new-password"
                aria-invalid={Boolean(changePasswordErrors.newPassword)}
              />
              {changePasswordErrors.newPassword ? (
                <p className="field-error">{changePasswordErrors.newPassword}</p>
              ) : (
                <p className="field-helper">At least 8 characters, 1 uppercase letter, and 1 number.</p>
              )}

              <label htmlFor="confirm-password">Confirm New Password</label>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                value={changePasswordValues.confirmPassword}
                onChange={onChangePasswordChange}
                placeholder="Repeat new password"
                autoComplete="new-password"
                aria-invalid={Boolean(changePasswordErrors.confirmPassword)}
              />
              {changePasswordErrors.confirmPassword ? (
                <p className="field-error">{changePasswordErrors.confirmPassword}</p>
              ) : null}

              <button type="submit" className="focus-btn" disabled={changePasswordLoading}>
                {changePasswordLoading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </article>

          <article className="tile profile-performance">
            <h3>Performance Pulse</h3>
            <div className="profile-metrics">
              <div className="metric-card">
                <span className="chip-label">Weekly Focus</span>
                <strong>{profile.weeklyHours} hrs</strong>
              </div>
              <div className="metric-card">
                <span className="chip-label">Focus Score</span>
                <strong>{profile.focusScore}%</strong>
              </div>
              <div className="metric-card">
                <span className="chip-label">Streak</span>
                <strong>{profile.streak} days</strong>
              </div>
            </div>
            <ul className="profile-milestones" aria-label="Recent milestones">
              {milestones.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="tile profile-skills">
            <h3>Skill Radar</h3>
            <p className="tile-subtitle">Current coaching baseline across your key dimensions</p>
            <div className="skill-bars">
              {skillRadar.map((skill) => (
                <div key={skill.label} className="skill-bar-row">
                  <div className="skill-bar-head">
                    <span>{skill.label}</span>
                    <strong>{skill.value}%</strong>
                  </div>
                  <div className="skill-track" role="presentation">
                    <span style={{ width: `${skill.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      </section>
    </main>
  )
}

export default Profile
