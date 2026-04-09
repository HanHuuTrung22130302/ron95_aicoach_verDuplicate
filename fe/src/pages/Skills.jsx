import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/Dashboard.css'
import '../styles/Skills.css'

function Skills() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const displayName = user.fullName || 'User'
  
  // Check if user is logged in
  if (!user || !user.id || !user.accessToken) {
    navigate('/auth')
    return null
  }
  
  const [skills, setSkills] = useState([])
  const [skillTypes, setSkillTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [newSkill, setNewSkill] = useState({
    skillTypeId: '',
    level: 'Beginner',
  })

  // Fetch skill types
  useEffect(() => {
    const fetchSkillTypes = async () => {
      try {
        const response = await fetch('/api/v1/skills/types', {
          headers: {
            'Authorization': `Bearer ${user.accessToken}`,
            'Content-Type': 'application/json',
          },
        })

        if (!response.ok) throw new Error('Failed to fetch skill types')

        const result = await response.json()
        setSkillTypes(result.data || [])
      } catch (err) {
        console.error('Error fetching skill types:', err)
      }
    }

    if (user.accessToken) {
      fetchSkillTypes()
    }
  }, [user.accessToken])

  // Fetch user skills
  useEffect(() => {
    const fetchSkills = async () => {
      try {
        setLoading(true)
        setError('')
        
        const response = await fetch(`/api/v1/skills?userId=${user.id}`, {
          headers: {
            'Authorization': `Bearer ${user.accessToken}`,
            'Content-Type': 'application/json',
          },
        })

        if (!response.ok) throw new Error('Failed to fetch skills')

        const result = await response.json()
        setSkills(result.data || [])
      } catch (err) {
        setError(err.message || 'Failed to load skills')
        console.error('Error fetching skills:', err)
      } finally {
        setLoading(false)
      }
    }

    if (user.id && user.accessToken) {
      fetchSkills()
    }
  }, [user.id, user.accessToken])

  const handleAddSkill = async (e) => {
    e.preventDefault()
    if (!newSkill.skillTypeId) {
      setError('Please select a skill')
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(`/api/v1/skills?userId=${user.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          skillTypeId: parseInt(newSkill.skillTypeId),
          level: newSkill.level,
        }),
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.message || 'Failed to add skill')
      }

      const result = await response.json()
      setSkills([...skills, result.data])
      setNewSkill({ skillTypeId: '', level: 'Beginner' })
      setShowForm(false)
    } catch (err) {
      setError(err.message || 'Failed to add skill')
      console.error('Error adding skill:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateSkill = async (skillId, newLevel) => {
    try {
      const response = await fetch(`/api/v1/skills/${skillId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${user.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ level: newLevel }),
      })

      if (!response.ok) throw new Error('Failed to update skill')

      const result = await response.json()
      setSkills(skills.map(s => s.id === skillId ? result.data : s))
    } catch (err) {
      setError(err.message || 'Failed to update skill')
      console.error('Error updating skill:', err)
    }
  }

  const handleDeleteSkill = async (skillId) => {
    if (!confirm('Are you sure you want to remove this skill?')) return

    try {
      const response = await fetch(`/api/v1/skills/${skillId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) throw new Error('Failed to delete skill')

      setSkills(skills.filter(s => s.id !== skillId))
    } catch (err) {
      setError(err.message || 'Failed to delete skill')
      console.error('Error deleting skill:', err)
    }
  }

  const getLevelColor = (level) => {
    switch (level) {
      case 'Advanced': return 'level-advanced'
      case 'Intermediate': return 'level-intermediate'
      default: return 'level-beginner'
    }
  }

  const getCategoryColor = (category) => {
    return category === 'Technical' ? 'category-technical' : 'category-core'
  }

  return (
    <main className="sanctuary-shell">
      <aside className="sanctuary-sidebar">
        <div className="brand-mark">
          <p className="brand-eyebrow">Cognitive Sanctuary</p>
          <h1>AI Executive Coach</h1>
        </div>

        <button type="button" className="new-session-btn" onClick={() => navigate('/skills')}>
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
            navigate('/auth')
          }}>Logout</button>
          <p>The Sanctuary (c) 2026</p>
        </footer>
      </aside>

      <section className="sanctuary-main">
        <header className="main-topbar">
          <div>
            <p className="top-kicker">Skill Management</p>
            <h2>My Skills</h2>
            <p className="top-copy">
              Track your current skills and proficiency levels to get personalized AI recommendations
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

        <div className="skills-content">
          {error && (
            <div className="error-banner">
              {error}
            </div>
          )}

          {loading && skills.length === 0 ? (
            <div className="loading-state">Loading skills...</div>
          ) : (
            <>
              <section className="skills-summary">
                <div className="summary-card">
                  <div className="summary-stat">
                    <span className="stat-number">{skills.length}</span>
                    <span className="stat-label">Total Skills</span>
                  </div>
                </div>
                <div className="summary-card">
                  <div className="summary-stat">
                    <span className="stat-number">
                      {skills.filter(s => s.level === 'Advanced').length}
                    </span>
                    <span className="stat-label">Advanced</span>
                  </div>
                </div>
                <div className="summary-card">
                  <div className="summary-stat">
                    <span className="stat-number">
                      {skills.filter(s => s.level === 'Intermediate').length}
                    </span>
                    <span className="stat-label">Intermediate</span>
                  </div>
                </div>
                <div className="summary-card">
                  <div className="summary-stat">
                    <span className="stat-number">
                      {skills.filter(s => s.level === 'Beginner').length}
                    </span>
                    <span className="stat-label">Beginner</span>
                  </div>
                </div>
              </section>

              <section className="skills-section">
                <div className="skills-header-row">
                  <h2>Your Skills</h2>
                  <button
                    onClick={() => setShowForm(!showForm)}
                    className="primary-btn"
                  >
                    {showForm ? 'Cancel' : '+ Add Skill'}
                  </button>
                </div>

                {showForm && (
                  <form className="skills-form" onSubmit={handleAddSkill}>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="skill-type">Skill</label>
                        <select
                          id="skill-type"
                          value={newSkill.skillTypeId}
                          onChange={(e) =>
                            setNewSkill({ ...newSkill, skillTypeId: e.target.value })
                          }
                          required
                        >
                          <option value="">Select a skill...</option>
                          {skillTypes.map((type) => (
                            <option key={type.skillTypeId} value={type.skillTypeId}>
                              {type.name} ({type.category})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label htmlFor="skill-level">Proficiency Level</label>
                        <select
                          id="skill-level"
                          value={newSkill.level}
                          onChange={(e) =>
                            setNewSkill({ ...newSkill, level: e.target.value })
                          }
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                    </div>

                    <button type="submit" className="primary-btn" disabled={loading}>
                      {loading ? 'Adding...' : 'Add Skill'}
                    </button>
                  </form>
                )}

                <div className="skills-grid">
                  {skills.length === 0 ? (
                    <p className="empty-state">
                      No skills added yet. Add your first skill to get personalized AI recommendations!
                    </p>
                  ) : (
                    skills.map((skill) => (
                      <div key={skill.id} className="skill-card">
                        <div className="skill-header">
                          <h3>{skill.skillTypeName}</h3>
                          <button
                            onClick={() => handleDeleteSkill(skill.id)}
                            className="delete-btn-small"
                            title="Remove skill"
                          >
                            ✕
                          </button>
                        </div>
                        <span className={`category-badge ${getCategoryColor(skill.skillTypeCategory)}`}>
                          {skill.skillTypeCategory}
                        </span>
                        <div className="skill-level-selector">
                          <label htmlFor={`level-${skill.id}`}>Level:</label>
                          <select
                            id={`level-${skill.id}`}
                            className={`level-select ${getLevelColor(skill.level)}`}
                            value={skill.level}
                            onChange={(e) => handleUpdateSkill(skill.id, e.target.value)}
                          >
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                          </select>
                        </div>
                      </div>
                    ))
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

export default Skills
