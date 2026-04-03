import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Dashboard.css'
import '../styles/SMARTGoals.css'

function SMARTGoals() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const displayName = user.fullName || 'Marcus Sterling'
  const [goals, setGoals] = useState([
    {
      id: 1,
      title: 'Master React Hooks',
      specific: 'Complete advanced hooks patterns',
      measurable: '10 projects completed',
      achievable: 'Weekly coding sessions',
      relevant: 'Career advancement',
      timebound: '3 months',
      createdDate: '2026-04-01',
    },
    {
      id: 2,
      title: 'Improve Communication',
      specific: 'Present monthly to team',
      measurable: '4 presentations completed',
      achievable: 'Toastmasters practice',
      relevant: 'Leadership development',
      timebound: '6 months',
      createdDate: '2026-03-15',
    },
  ])

  const [showForm, setShowForm] = useState(false)
  const [newGoal, setNewGoal] = useState({
    title: '',
    specific: '',
    measurable: '',
    achievable: '',
    relevant: '',
    timebound: '',
  })

  const handleAddGoal = (e) => {
    e.preventDefault()
    if (newGoal.title.trim()) {
      setGoals([
        ...goals,
        {
          id: goals.length + 1,
          ...newGoal,
          createdDate: new Date().toISOString().split('T')[0],
        },
      ])
      setNewGoal({
        title: '',
        specific: '',
        measurable: '',
        achievable: '',
        relevant: '',
        timebound: '',
      })
      setShowForm(false)
    }
  }

  const handleDeleteGoal = (id) => {
    setGoals(goals.filter((g) => g.id !== id))
  }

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
          <button type="button" className="nav-link is-active">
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
          <button type="button" className="ghost-link" onClick={() => {
            localStorage.removeItem('user')
            window.location.href = '/auth'
            navigate('/auth')
          }}>Logout</button>
          <p>The Sanctuary (c) 2026</p>
        </footer>
      </aside>

      <section className="sanctuary-main">
        <header className="main-topbar">
          <div>
            <p className="top-kicker">Goal Framework</p>
            <h2>SMART Goals</h2>
            <p className="top-copy">
              Create goals that are Specific, Measurable, Achievable, Relevant, and Time-bound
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

        <div className="smart-content">
        <section className="smart-explanation">
          <div className="smart-card">
            <h3>S - Specific</h3>
            <p>Define exactly what you want to achieve. Be clear and detailed.</p>
          </div>
          <div className="smart-card">
            <h3>M - Measurable</h3>
            <p>Set criteria to measure progress. Track with numbers or milestones.</p>
          </div>
          <div className="smart-card">
            <h3>A - Achievable</h3>
            <p>Ensure your goal is realistic. Break it into manageable steps.</p>
          </div>
          <div className="smart-card">
            <h3>R - Relevant</h3>
            <p>Connect to your values. Align with your career or personal vision.</p>
          </div>
          <div className="smart-card">
            <h3>T - Time-bound</h3>
            <p>Set a deadline. Create urgency and maintain focus.</p>
          </div>
        </section>

        <section className="goals-section">
          <div className="goals-header">
            <h2>Your SMART Goals</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="primary-btn"
            >
              {showForm ? 'Cancel' : '+ Add Goal'}
            </button>
          </div>

          {showForm && (
            <form className="goal-form" onSubmit={handleAddGoal}>
              <div className="form-group">
                <label htmlFor="goal-title">Goal Title</label>
                <input
                  id="goal-title"
                  type="text"
                  value={newGoal.title}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, title: e.target.value })
                  }
                  placeholder="What do you want to achieve?"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="goal-specific">Specific</label>
                  <input
                    id="goal-specific"
                    type="text"
                    value={newGoal.specific}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, specific: e.target.value })
                    }
                    placeholder="Define the goal clearly"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="goal-measurable">Measurable</label>
                  <input
                    id="goal-measurable"
                    type="text"
                    value={newGoal.measurable}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, measurable: e.target.value })
                    }
                    placeholder="How will you measure it?"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="goal-achievable">Achievable</label>
                  <input
                    id="goal-achievable"
                    type="text"
                    value={newGoal.achievable}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, achievable: e.target.value })
                    }
                    placeholder="Is it realistic?"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="goal-relevant">Relevant</label>
                  <input
                    id="goal-relevant"
                    type="text"
                    value={newGoal.relevant}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, relevant: e.target.value })
                    }
                    placeholder="Why does it matter?"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="goal-timebound">Time-bound</label>
                <input
                  id="goal-timebound"
                  type="text"
                  value={newGoal.timebound}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, timebound: e.target.value })
                  }
                  placeholder="When will you complete it? (e.g., 3 months)"
                />
              </div>

              <button type="submit" className="primary-btn">
                Create Goal
              </button>
            </form>
          )}

          <div className="goals-list">
            {goals.length === 0 ? (
              <p className="empty-state">
                No goals yet. Create your first SMART goal!
              </p>
            ) : (
              goals.map((goal) => (
                <div key={goal.id} className="goal-details">
                  <div className="goal-header">
                    <h3>{goal.title}</h3>
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="delete-btn"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="goal-details-grid">
                    <div className="detail-item">
                      <span className="detail-label">Specific</span>
                      <span className="detail-value">{goal.specific}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Measurable</span>
                      <span className="detail-value">{goal.measurable}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Achievable</span>
                      <span className="detail-value">{goal.achievable}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Relevant</span>
                      <span className="detail-value">{goal.relevant}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Time-bound</span>
                      <span className="detail-value">{goal.timebound}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
      </section>
    </main>
  )
}

export default SMARTGoals
