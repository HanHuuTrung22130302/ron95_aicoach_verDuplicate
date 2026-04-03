import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Dashboard.css'
import '../styles/ActionPlan.css'

function ActionPlan() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const displayName = user.fullName || 'Marcus Sterling'
  const [actionItems, setActionItems] = useState([
    {
      id: 1,
      task: 'Complete React Hooks tutorial',
      goal: 'Master React Hooks',
      priority: 'High',
      dueDate: '2026-04-15',
      status: 'In Progress',
    },
    {
      id: 2,
      task: 'Build practice project',
      goal: 'Master React Hooks',
      priority: 'High',
      dueDate: '2026-04-30',
      status: 'Not Started',
    },
    {
      id: 3,
      task: 'Prepare presentation slides',
      goal: 'Improve Communication',
      priority: 'Medium',
      dueDate: '2026-04-20',
      status: 'Completed',
    },
  ])

  const [showForm, setShowForm] = useState(false)
  const [newAction, setNewAction] = useState({
    task: '',
    goal: '',
    priority: 'Medium',
    dueDate: '',
    status: 'Not Started',
  })

  const handleAddAction = (e) => {
    e.preventDefault()
    if (newAction.task.trim()) {
      setActionItems([
        ...actionItems,
        {
          id: Math.max(...actionItems.map((a) => a.id), 0) + 1,
          ...newAction,
        },
      ])
      setNewAction({
        task: '',
        goal: '',
        priority: 'Medium',
        dueDate: '',
        status: 'Not Started',
      })
      setShowForm(false)
    }
  }

  const handleUpdateStatus = (id, newStatus) => {
    setActionItems(
      actionItems.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    )
  }

  const handleDeleteAction = (id) => {
    setActionItems(actionItems.filter((item) => item.id !== id))
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'status-completed'
      case 'In Progress':
        return 'status-in-progress'
      default:
        return 'status-not-started'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'priority-high'
      case 'Medium':
        return 'priority-medium'
      default:
        return 'priority-low'
    }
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
          <button type="button" className="nav-link" onClick={() => navigate('/smart-goals')}>
            SMART Goals
          </button>
          <button type="button" className="nav-link is-active">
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
            <p className="top-kicker">Action Items</p>
            <h2>Action Plan</h2>
            <p className="top-copy">
              Break down your goals into actionable tasks and track your progress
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

        <div className="action-content">
        <section className="action-summary">
          <div className="summary-card">
            <div className="summary-stat">
              <span className="stat-number">{actionItems.length}</span>
              <span className="stat-label">Total Tasks</span>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-stat">
              <span className="stat-number">
                {actionItems.filter((a) => a.status === 'Completed').length}
              </span>
              <span className="stat-label">Completed</span>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-stat">
              <span className="stat-number">
                {actionItems.filter((a) => a.status === 'In Progress').length}
              </span>
              <span className="stat-label">In Progress</span>
            </div>
          </div>
        </section>

        <section className="action-section">
          <div className="action-header-row">
            <h2>Your Tasks</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="primary-btn"
            >
              {showForm ? 'Cancel' : '+ Add Task'}
            </button>
          </div>

          {showForm && (
            <form className="action-form" onSubmit={handleAddAction}>
              <div className="form-group">
                <label htmlFor="action-task">Task</label>
                <input
                  id="action-task"
                  type="text"
                  value={newAction.task}
                  onChange={(e) =>
                    setNewAction({ ...newAction, task: e.target.value })
                  }
                  placeholder="What needs to be done?"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="action-goal">Related Goal</label>
                  <input
                    id="action-goal"
                    type="text"
                    value={newAction.goal}
                    onChange={(e) =>
                      setNewAction({ ...newAction, goal: e.target.value })
                    }
                    placeholder="Which goal does this support?"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="action-priority">Priority</label>
                  <select
                    id="action-priority"
                    value={newAction.priority}
                    onChange={(e) =>
                      setNewAction({ ...newAction, priority: e.target.value })
                    }
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="action-duedate">Due Date</label>
                  <input
                    id="action-duedate"
                    type="date"
                    value={newAction.dueDate}
                    onChange={(e) =>
                      setNewAction({ ...newAction, dueDate: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="action-status">Status</label>
                  <select
                    id="action-status"
                    value={newAction.status}
                    onChange={(e) =>
                      setNewAction({ ...newAction, status: e.target.value })
                    }
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="primary-btn">
                Add Task
              </button>
            </form>
          )}

          <div className="actions-list">
            {actionItems.length === 0 ? (
              <p className="empty-state">
                No tasks yet. Create action items to track your progress!
              </p>
            ) : (
              <div className="table-wrapper">
                <table className="actions-table">
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Goal</th>
                      <th>Priority</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {actionItems.map((item) => (
                      <tr key={item.id}>
                        <td className="task-cell">{item.task}</td>
                        <td className="goal-cell">{item.goal}</td>
                        <td>
                          <span
                            className={`priority-badge ${getPriorityColor(
                              item.priority
                            )}`}
                          >
                            {item.priority}
                          </span>
                        </td>
                        <td className="date-cell">{item.dueDate}</td>
                        <td>
                          <select
                            className={`status-select ${getStatusColor(
                              item.status
                            )}`}
                            value={item.status}
                            onChange={(e) =>
                              handleUpdateStatus(item.id, e.target.value)
                            }
                          >
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                        <td className="actions-cell">
                          <button
                            onClick={() => handleDeleteAction(item.id)}
                            className="delete-btn"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
      </section>
    </main>
  )
}

export default ActionPlan
