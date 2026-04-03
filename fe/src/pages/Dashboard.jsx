import { useNavigate } from 'react-router-dom'
import '../styles/Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/auth')
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  return (
    <main className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <div>
            <h1>Welcome back, {user.fullName || 'Coach'}</h1>
            <p className="header-subtitle">Your AI coaching dashboard</p>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <section className="dashboard-grid">
        <div className="card quick-stats">
          <h2>Today's Progress</h2>
          <div className="stat-row">
            <div className="stat-item">
              <span className="stat-label">Skills Practiced</span>
              <span className="stat-value">3</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Focus Time</span>
              <span className="stat-value">45 min</span>
            </div>
          </div>
        </div>

        <div className="card active-goals">
          <h2>Active Goals</h2>
          <ul className="goal-list">
            <li className="goal-item">
              <span className="goal-title">Master React Hooks</span>
              <span className="goal-progress">60%</span>
            </li>
            <li className="goal-item">
              <span className="goal-title">Improve Communication</span>
              <span className="goal-progress">40%</span>
            </li>
            <li className="goal-item">
              <span className="goal-title">Leadership Skills</span>
              <span className="goal-progress">25%</span>
            </li>
          </ul>
        </div>

        <div className="card upcoming-sessions">
          <h2>Upcoming Sessions</h2>
          <div className="session-item">
            <div className="session-time">Today • 2:00 PM</div>
            <div className="session-title">Weekly Check-in</div>
            <button className="secondary-btn">Join</button>
          </div>
        </div>

        <div className="card quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button className="action-btn">Set New Goal</button>
            <button className="action-btn">Practice Now</button>
            <button className="action-btn">View Analytics</button>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Dashboard
