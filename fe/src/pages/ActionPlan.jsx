import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { callAiApi } from '../utils/aiHelper'
import '../styles/Dashboard.css'
import '../styles/ActionPlan.css'

function ActionPlan() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const displayName = user.fullName || 'Marcus Sterling'
  
  // Check if user is logged in
  if (!user || !user.id || !user.accessToken) {
    navigate('/auth')
    return null
  }
  
  const [actionItems, setActionItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [showAiModal, setShowAiModal] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiSuggestions, setAiSuggestions] = useState([])
  const [goalForAi, setGoalForAi] = useState({ title: '', description: '' })
  
  const [newAction, setNewAction] = useState({
    task: '',
    goalId: '',
    priority: 'MEDIUM',
    dueDate: '',
    status: 'NOT_STARTED',
  })

  // Fetch action plans from API
  useEffect(() => {
    const fetchActionPlans = async () => {
      try {
        setLoading(true)
        setError('')
        
        const response = await fetch(`/api/v1/action-plans?userId=${user.id}`, {
          headers: {
            'Authorization': `Bearer ${user.accessToken}`,
            'Content-Type': 'application/json',
          },
        })

        if (!response.ok) {
          throw new Error('Failed to fetch action plans')
        }

        const result = await response.json()
        const plans = result.data || []
        
        // Transform backend data to frontend format
        const transformedPlans = plans.map(plan => ({
          id: plan.id,
          task: plan.task,
          goal: `Goal #${plan.goalId}`, // You can fetch goal names separately if needed
          priority: plan.priority.charAt(0) + plan.priority.slice(1).toLowerCase(),
          dueDate: plan.dueDate,
          status: plan.status.split('_').map(word => 
            word.charAt(0) + word.slice(1).toLowerCase()
          ).join(' '),
        }))
        
        setActionItems(transformedPlans)
      } catch (err) {
        setError(err.message || 'Failed to load action plans')
        console.error('Error fetching action plans:', err)
      } finally {
        setLoading(false)
      }
    }

    if (user.id && user.accessToken) {
      fetchActionPlans()
    }
  }, [user.id, user.accessToken])

  const handleAddAction = async (e) => {
    e.preventDefault()
    if (!newAction.task.trim() || !newAction.goalId) {
      setError('Task and Goal are required')
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(`/api/v1/action-plans?goalId=${newAction.goalId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          task: newAction.task,
          priority: newAction.priority,
          dueDate: newAction.dueDate || null,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create action plan')
      }

      const result = await response.json()
      const plan = result.data
      
      // Transform and add to list
      const transformedPlan = {
        id: plan.id,
        task: plan.task,
        goal: `Goal #${plan.goalId}`,
        priority: plan.priority.charAt(0) + plan.priority.slice(1).toLowerCase(),
        dueDate: plan.dueDate,
        status: plan.status.split('_').map(word => 
          word.charAt(0) + word.slice(1).toLowerCase()
        ).join(' '),
      }
      
      setActionItems([...actionItems, transformedPlan])
      setNewAction({
        task: '',
        goalId: '',
        priority: 'MEDIUM',
        dueDate: '',
        status: 'NOT_STARTED',
      })
      setShowForm(false)
    } catch (err) {
      setError(err.message || 'Failed to create action plan')
      console.error('Error creating action plan:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      // Convert frontend status to backend format
      const backendStatus = newStatus.toUpperCase().replace(/ /g, '_')
      
      const response = await fetch(`/api/v1/action-plans/${id}/status?status=${backendStatus}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${user.accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to update status')
      }

      setActionItems(
        actionItems.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      )
    } catch (err) {
      setError(err.message || 'Failed to update status')
      console.error('Error updating status:', err)
    }
  }

  const handleDeleteAction = async (id) => {
    try {
      const response = await fetch(`/api/v1/action-plans/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to delete action plan')
      }

      setActionItems(actionItems.filter((item) => item.id !== id))
    } catch (err) {
      setError(err.message || 'Failed to delete action plan')
      console.error('Error deleting action plan:', err)
    }
  }

  const handleAiSuggestActions = async () => {
    if (!goalForAi.title.trim()) {
      setAiError('Please enter a goal title')
      return
    }

    // Validate user
    if (!user || !user.id || !user.accessToken) {
      setAiError('Please log in to use AI features')
      setTimeout(() => navigate('/auth'), 2000)
      return
    }

    setAiLoading(true)
    setAiError('')
    setAiSuggestions([])

    try {
      const suggestions = await callAiApi(
        'suggest-actions',
        user.id,
        user.accessToken,
        {
          goalTitle: goalForAi.title,
          goalDescription: goalForAi.description
        },
        45000 // 45 second timeout
      )

      // Validate suggestions
      if (!suggestions) {
        throw new Error('No suggestions received from AI')
      }

      const validSuggestions = Array.isArray(suggestions) ? suggestions : [suggestions]
      
      // Filter out null/invalid suggestions
      const filteredSuggestions = validSuggestions.filter(s => s && typeof s === 'object')
      
      if (filteredSuggestions.length === 0) {
        throw new Error('AI returned invalid suggestions. Please try again.')
      }

      console.log('Valid suggestions:', filteredSuggestions)
      setAiSuggestions(filteredSuggestions)
      
    } catch (err) {
      setAiError(err.message || 'Failed to get AI suggestions')
      console.error('AI suggestion error:', err)
    } finally {
      setAiLoading(false)
    }
  }

  const handleUseSuggestion = (suggestion) => {
    if (!suggestion || typeof suggestion !== 'object') {
      console.error('Invalid suggestion:', suggestion)
      alert('Invalid suggestion data')
      return
    }

    setNewAction({
      task: suggestion.task || '',
      goalId: newAction.goalId,
      priority: suggestion.priority || 'MEDIUM',
      dueDate: suggestion.dueDate || '',
      status: 'NOT_STARTED',
    })
    setShowAiModal(false)
    setShowForm(true)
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
          <button type="button" className="nav-link" onClick={() => navigate('/skills')}>
            My Skills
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
        {error && (
          <div style={{ padding: '1rem', marginBottom: '1rem', backgroundColor: '#fee', color: '#c00', borderRadius: '4px' }}>
            {error}
          </div>
        )}
        
        {loading && actionItems.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading action plans...</div>
        ) : (
          <>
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
            <div className="action-buttons">
              <button
                onClick={() => setShowAiModal(true)}
                className="ai-btn"
                title="Get AI-powered action plan suggestions"
              >
                🤖 AI Suggest Actions
              </button>
              <button
                onClick={() => setShowForm(!showForm)}
                className="primary-btn"
              >
                {showForm ? 'Cancel' : '+ Add Task'}
              </button>
            </div>
          </div>

          {showAiModal && (
            <div className="modal-overlay" onClick={() => setShowAiModal(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>🤖 AI Action Plan Suggestions</h3>
                  <button onClick={() => setShowAiModal(false)} className="modal-close">✕</button>
                </div>
                
                <div className="modal-body">
                  {!aiSuggestions.length ? (
                    <>
                      <p>Tell the AI about your goal, and it will suggest specific action items based on your skills.</p>
                      
                      <div className="form-group">
                        <label htmlFor="goal-title-ai">Goal Title</label>
                        <input
                          id="goal-title-ai"
                          type="text"
                          value={goalForAi.title}
                          onChange={(e) => setGoalForAi({ ...goalForAi, title: e.target.value })}
                          placeholder="E.g., Master React Hooks"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="goal-desc-ai">Goal Description (Optional)</label>
                        <textarea
                          id="goal-desc-ai"
                          value={goalForAi.description}
                          onChange={(e) => setGoalForAi({ ...goalForAi, description: e.target.value })}
                          placeholder="Add more details about your goal..."
                          rows="3"
                        />
                      </div>

                      {aiError && <p className="error-text">{aiError}</p>}

                      <button 
                        onClick={handleAiSuggestActions} 
                        className="primary-btn"
                        disabled={aiLoading}
                      >
                        {aiLoading ? '🤖 Generating...' : '✨ Generate Action Plan'}
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="success-text">✨ AI generated {aiSuggestions.length} action items for you!</p>
                      
                      <div className="ai-suggestions-list">
                        {aiSuggestions.map((suggestion, index) => {
                          // Defensive check for null/undefined suggestion
                          if (!suggestion || typeof suggestion !== 'object') {
                            console.warn('Invalid suggestion at index', index, suggestion)
                            return null
                          }

                          return (
                            <div key={index} className="ai-suggestion-card">
                              <h4>{suggestion.task || 'Untitled Task'}</h4>
                              <div className="suggestion-meta">
                                <span className={`priority-badge priority-${(suggestion.priority || 'medium').toLowerCase()}`}>
                                  {suggestion.priority || 'MEDIUM'}
                                </span>
                                <span className="due-date">Due: {suggestion.dueDate || 'N/A'}</span>
                                {suggestion.estimatedHours && (
                                  <span className="estimated-hours">~{suggestion.estimatedHours}h</span>
                                )}
                              </div>
                              <button 
                                onClick={() => handleUseSuggestion(suggestion)}
                                className="primary-btn"
                              >
                                Use This Action
                              </button>
                            </div>
                          )
                        })}
                      </div>

                      <button 
                        onClick={() => {
                          setAiSuggestions([])
                          setGoalForAi({ title: '', description: '' })
                        }}
                        className="secondary-btn"
                      >
                        ← Generate New Suggestions
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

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
                  <label htmlFor="action-goal">Goal ID</label>
                  <input
                    id="action-goal"
                    type="number"
                    value={newAction.goalId}
                    onChange={(e) =>
                      setNewAction({ ...newAction, goalId: e.target.value })
                    }
                    placeholder="Enter goal ID"
                    required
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
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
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
                    <option value="NOT_STARTED">Not Started</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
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
          </>
        )}
      </div>
      </section>
    </main>
  )
}

export default ActionPlan
