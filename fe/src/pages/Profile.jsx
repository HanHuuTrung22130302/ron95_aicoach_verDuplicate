import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Dashboard.css'
import '../styles/Profile.css'

function Profile() {
  const navigate = useNavigate()

  const user = JSON.parse(localStorage.getItem('user') || '{}')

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
            onClick={() => {
              localStorage.removeItem('user')
              window.location.href = '/auth'
              navigate('/auth')
            }}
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
