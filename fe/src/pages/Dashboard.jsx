import { useNavigate } from 'react-router-dom'
import '../styles/Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('user')
    window.location.href = '/auth'
    navigate('/auth')
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const displayName = user.fullName || 'Marcus Sterling'

  return (
    <main className="sanctuary-shell">
      <aside className="sanctuary-sidebar">
        <div className="brand-mark">
          <p className="brand-eyebrow">Cognitive Sanctuary</p>
          <h1>AI Executive Coach</h1>
        </div>

        <button type="button" className="new-session-btn">
          + New Growth Session
        </button>

        <nav className="sanctuary-nav" aria-label="Main navigation">
          <button type="button" className="nav-link is-active">Dashboard</button>
          <button type="button" className="nav-link" onClick={() => navigate('/smart-goals')}>
            SMART Goals
          </button>
          <button type="button" className="nav-link" onClick={() => navigate('/action-plan')}>
            Action Plans
          </button>
          <button type="button" className="nav-link" onClick={() => navigate('/profile')}>
            Profile
          </button>
        </nav>

        <div className="coach-status">
          <h2>Coach Status</h2>
          <p className="status-tier">Global Tier</p>
          <p className="status-level">Lvl 4 Mastery</p>
          <p className="status-next">Next: Level 5 Architect 75%</p>
        </div>

        <footer className="sidebar-footer">
          <button type="button" className="ghost-link" onClick={handleLogout}>Logout</button>
          <p>The Sanctuary (c) 2026</p>
        </footer>
      </aside>

      <section className="sanctuary-main">
        <header className="main-topbar">
          <div>
            <p className="top-kicker">Peak Performance</p>
            <h2>Good morning, {displayName}.</h2>
            <p className="top-copy">
              Your cognitive focus is trending upward. Ready to optimize your executive
              presence today?
            </p>
          </div>
          <button type="button" className="profile-pill" onClick={() => navigate('/profile')} title="Go to profile">
            <span className="avatar-dot" aria-hidden="true" />
            <div>
              <strong>{displayName}</strong>
              <p>Premium Member</p>
            </div>
          </button>
        </header>

        <section className="insight-panel" aria-label="AI readiness overview">
          <p className="panel-tag">AI Readiness</p>
          <h3>Deep Work: System Architecture</h3>
          <p>
            Refine the internal communication protocols for the Q3 roadmap.
            High cognitive-demand session recommended for the next 90 minutes.
          </p>
          <button type="button" className="focus-btn">Start Focus Mode</button>
        </section>

        <section className="dashboard-columns">
          <article className="tile skill-archetype">
            <h3>Skill Archetype</h3>
            <p className="tile-subtitle">Leadership | Empathy | Systems Design</p>
            <div className="archetype-grid">
              <div>
                <span className="chip-label">Primary Trait</span>
                <strong>Visionary Catalyst</strong>
              </div>
              <div>
                <span className="chip-label">Gap Analysis</span>
                <strong>Structural Empathy</strong>
              </div>
            </div>
          </article>

          <article className="tile active-goals">
            <div className="tile-head">
              <h3>Active Goals</h3>
              <button type="button" className="view-all-btn" onClick={() => navigate('/smart-goals')}>
                View All
              </button>
            </div>
            <ul className="goal-list">
              <li className="goal-item">
                <div>
                  <span className="goal-domain">Public Speaking</span>
                  <p>Keynote Mastery Series</p>
                </div>
                <span className="goal-progress on-track">82% On Track</span>
              </li>
              <li className="goal-item">
                <div>
                  <span className="goal-domain">System Design</span>
                  <p>Scalable Microservices</p>
                </div>
                <span className="goal-progress gaining-pace">45% Gaining Pace</span>
              </li>
              <li className="goal-item">
                <div>
                  <span className="goal-domain">Conflict Resolution</span>
                  <p>Mediator Frameworks</p>
                </div>
                <span className="goal-progress new">12% New</span>
              </li>
            </ul>
          </article>

          <article className="tile quick-actions">
            <h3>Action Center</h3>
            <div className="action-stack">
              <button type="button" onClick={() => navigate('/action-plan')}>
                Open Action Plan
              </button>
              <button type="button" onClick={() => navigate('/smart-goals')}>
                Review SMART Goals
              </button>
              <button type="button">Run AI Gap Analysis</button>
            </div>
          </article>
        </section>
      </section>
    </main>
  )
}

export default Dashboard
