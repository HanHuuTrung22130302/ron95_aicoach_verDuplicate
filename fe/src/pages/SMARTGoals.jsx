import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { callAiApi } from "../utils/aiHelper";
import "../styles/Dashboard.css";
import "../styles/SMARTGoals.css";

function SMARTGoals() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const displayName = user.fullName || "Marcus Sterling";

  const [goals, setGoals] = useState([
    {
      id: 1,
      title: "Master React Hooks",
      specific: "Complete advanced hooks patterns",
      measurable: "10 projects completed",
      achievable: "Weekly coding sessions",
      relevant: "Career advancement",
      timebound: "3 months",
      createdDate: "2026-04-01",
    },
    {
      id: 2,
      title: "Improve Communication",
      specific: "Present monthly to team",
      measurable: "4 presentations completed",
      achievable: "Toastmasters practice",
      relevant: "Leadership development",
      timebound: "6 months",
      createdDate: "2026-03-15",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [desiredGoalInput, setDesiredGoalInput] = useState("");
  const [validatingGoal, setValidatingGoal] = useState(null);
  const [validationResult, setValidationResult] = useState(null);

  const [newGoal, setNewGoal] = useState({
    title: "",
    specific: "",
    measurable: "",
    achievable: "",
    relevant: "",
    timebound: "",
  });
  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const res = await fetch(
          `http://localhost:8080/api/v1/goals?userId=${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${user.accessToken}`,
            },
          },
        );

        const data = await res.json();

        const mapped = data.data.map((g) => ({
          id: g.id,
          title: g.title,
          specific: g.goalSpecific,
          measurable: g.measurable,
          achievable: g.achievable,
          relevant: g.relevant,
          timebound: g.timeBound,
        }));

        setGoals(mapped);
      } catch (err) {
        console.error(err);
      }
    };

    fetchGoals();
  }, []);

  // Check if user is logged in
  if (!user || !user.id || !user.accessToken) {
    navigate("/auth");
    return null;
  }

  const handleAddGoal = async (e) => {
    e.preventDefault();

    if (!newGoal.title.trim()) return;

    try {
      const res = await fetch(
        `http://localhost:8080/api/v1/goals?userId=${user.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.accessToken}`, // nếu backend có security
          },
          body: JSON.stringify({
            title: newGoal.title,
            goalSpecific: newGoal.specific,
            measurable: newGoal.measurable,
            achievable: newGoal.achievable,
            relevant: newGoal.relevant,
            timeBound: newGoal.timebound,
            targetDate: null,
            progressPercent: 0,
            status: "ACTIVE",
          }),
        },
      );

      const data = await res.json();
      console.log("Saved:", data);

      // 👉 update lại UI từ response
      setGoals([
        ...goals,
        {
          id: data.data.id,
          title: data.data.title,
          specific: data.data.goalSpecific,
          measurable: data.data.measurable,
          achievable: data.data.achievable,
          relevant: data.data.relevant,
          timebound: data.data.timeBound,
        },
      ]);

      setShowForm(false);
      setNewGoal({
        title: "",
        specific: "",
        measurable: "",
        achievable: "",
        relevant: "",
        timebound: "",
      });
    } catch (err) {
      console.error("Error saving goal:", err);
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await fetch(`http://localhost:8080/api/v1/goals/${id}`, {
        method: "DELETE",
      });

      setGoals(goals.filter((g) => g.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAiSuggest = async () => {
    if (!desiredGoalInput.trim()) {
      setAiError("Please enter what you want to achieve");
      return;
    }

    // Validate user
    if (!user || !user.id || !user.accessToken) {
      setAiError("Please log in to use AI features");
      setTimeout(() => navigate("/auth"), 2000);
      return;
    }

    setAiLoading(true);
    setAiError("");
    setAiSuggestions([]);

    try {
      const suggestions = await callAiApi(
        "suggest-goals",
        user.id,
        user.accessToken,
        { desiredGoal: desiredGoalInput },
        45000, // 45 second timeout for AI
      );

      // Validate suggestions
      if (!suggestions) {
        throw new Error("No suggestions received from AI");
      }

      const validSuggestions = Array.isArray(suggestions)
        ? suggestions
        : [suggestions];

      // Filter out null/invalid suggestions
      const filteredSuggestions = validSuggestions.filter(
        (s) => s && typeof s === "object",
      );

      if (filteredSuggestions.length === 0) {
        throw new Error("AI returned invalid suggestions. Please try again.");
      }

      console.log("Valid suggestions:", filteredSuggestions);
      setAiSuggestions(filteredSuggestions);
    } catch (err) {
      setAiError(err.message || "Failed to get AI suggestions");
      console.error("AI suggestion error:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleValidateGoal = async (goal) => {
    // Validate user
    if (!user || !user.id || !user.accessToken) {
      alert("Please log in to use AI features");
      navigate("/auth");
      return;
    }

    setValidatingGoal(goal.id);
    setValidationResult(null);

    try {
      const validation = await callAiApi(
        "validate-goal",
        user.id,
        user.accessToken,
        {
          goalTitle: goal.title,
          targetDate: goal.timebound,
        },
        45000, // 45 second timeout
      );

      setValidationResult({ goalId: goal.id, ...validation });
    } catch (err) {
      alert(err.message || "Failed to validate goal");
      console.error("Validation error:", err);
    } finally {
      setValidatingGoal(null);
    }
  };

  const handleUseSuggestion = (suggestion) => {
    if (!suggestion || typeof suggestion !== "object") {
      console.error("Invalid suggestion:", suggestion);
      alert("Invalid suggestion data");
      return;
    }

    setNewGoal({
      title: suggestion.title || "",
      specific: suggestion.specific || "",
      measurable: suggestion.measurable || "",
      achievable: suggestion.achievable || "",
      relevant: suggestion.relevant || "",
      timebound: suggestion.timeBound || "",
    });
    setShowAiModal(false);
    setShowForm(true);
  };

  return (
    <main className="sanctuary-shell">
      <aside className="sanctuary-sidebar">
        <div className="brand-mark">
          <p className="brand-eyebrow">Cognitive Sanctuary</p>
          <h1>AI Executive Coach</h1>
        </div>

        <button
          type="button"
          className="new-session-btn"
          onClick={() => navigate("/action-plan")}
        >
          + New Growth Session
        </button>

        <nav className="sanctuary-nav" aria-label="Main navigation">
          <button
            type="button"
            className="nav-link"
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>
          <button type="button" className="nav-link is-active">
            SMART Goals
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => navigate("/action-plan")}
          >
            Action Plans
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => navigate("/skills")}
          >
            My Skills
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => navigate("/profile")}
          >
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
          <button
            type="button"
            className="ghost-link"
            onClick={() => {
              localStorage.removeItem("user");
              window.location.href = "/auth";
              navigate("/auth");
            }}
          >
            Logout
          </button>
          <p>The Sanctuary (c) 2026</p>
        </footer>
      </aside>

      <section className="sanctuary-main">
        <header className="main-topbar">
          <div>
            <p className="top-kicker">Goal Framework</p>
            <h2>SMART Goals</h2>
            <p className="top-copy">
              Create goals that are Specific, Measurable, Achievable, Relevant,
              and Time-bound
            </p>
          </div>
          <button
            type="button"
            className="profile-pill"
            onClick={() => navigate("/profile")}
            title="Go to profile"
          >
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
              <p>
                Define exactly what you want to achieve. Be clear and detailed.
              </p>
            </div>
            <div className="smart-card">
              <h3>M - Measurable</h3>
              <p>
                Set criteria to measure progress. Track with numbers or
                milestones.
              </p>
            </div>
            <div className="smart-card">
              <h3>A - Achievable</h3>
              <p>
                Ensure your goal is realistic. Break it into manageable steps.
              </p>
            </div>
            <div className="smart-card">
              <h3>R - Relevant</h3>
              <p>
                Connect to your values. Align with your career or personal
                vision.
              </p>
            </div>
            <div className="smart-card">
              <h3>T - Time-bound</h3>
              <p>Set a deadline. Create urgency and maintain focus.</p>
            </div>
          </section>

          <section className="goals-section">
            <div className="goals-header">
              <h2>Your SMART Goals</h2>
              <div className="goals-actions">
                <button
                  onClick={() => setShowAiModal(true)}
                  className="ai-btn"
                  title="Get AI-powered goal suggestions based on your skills"
                >
                  🤖 AI Suggest Goals
                </button>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="primary-btn"
                >
                  {showForm ? "Cancel" : "+ Add Goal"}
                </button>
              </div>
            </div>

            {showAiModal && (
              <div
                className="modal-overlay"
                onClick={() => setShowAiModal(false)}
              >
                <div
                  className="modal-content"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="modal-header">
                    <h3>🤖 AI Goal Suggestions</h3>
                    <button
                      onClick={() => setShowAiModal(false)}
                      className="modal-close"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="modal-body">
                    {!aiSuggestions.length ? (
                      <>
                        <p>
                          Tell the AI what you want to achieve, and it will
                          suggest SMART goals based on your current skills.
                        </p>

                        <div className="form-group">
                          <label htmlFor="desired-goal">
                            What do you want to achieve?
                          </label>
                          <textarea
                            id="desired-goal"
                            value={desiredGoalInput}
                            onChange={(e) =>
                              setDesiredGoalInput(e.target.value)
                            }
                            placeholder="E.g., Become a senior developer, Improve my leadership skills, Learn cloud architecture..."
                            rows="3"
                          />
                        </div>

                        {aiError && <p className="error-text">{aiError}</p>}

                        <button
                          onClick={handleAiSuggest}
                          className="primary-btn"
                          disabled={aiLoading}
                        >
                          {aiLoading
                            ? "🤖 Generating..."
                            : "✨ Generate Suggestions"}
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="success-text">
                          ✨ AI generated {aiSuggestions.length} goal
                          suggestions for you!
                        </p>

                        <div className="ai-suggestions-list">
                          {aiSuggestions.map((suggestion, index) => {
                            // Defensive check for null/undefined suggestion
                            if (!suggestion || typeof suggestion !== "object") {
                              console.warn(
                                "Invalid suggestion at index",
                                index,
                                suggestion,
                              );
                              return null;
                            }

                            return (
                              <div key={index} className="ai-suggestion-card">
                                <h4>{suggestion.title || "Untitled Goal"}</h4>
                                <div className="suggestion-details">
                                  <p>
                                    <strong>Specific:</strong>{" "}
                                    {suggestion.specific || "N/A"}
                                  </p>
                                  <p>
                                    <strong>Measurable:</strong>{" "}
                                    {suggestion.measurable || "N/A"}
                                  </p>
                                  <p>
                                    <strong>Achievable:</strong>{" "}
                                    {suggestion.achievable || "N/A"}
                                  </p>
                                  <p>
                                    <strong>Relevant:</strong>{" "}
                                    {suggestion.relevant || "N/A"}
                                  </p>
                                  <p>
                                    <strong>Time-bound:</strong>{" "}
                                    {suggestion.timeBound || "N/A"}
                                  </p>
                                </div>
                                <button
                                  onClick={() =>
                                    handleUseSuggestion(suggestion)
                                  }
                                  className="primary-btn"
                                >
                                  Use This Goal
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        <button
                          onClick={() => {
                            setAiSuggestions([]);
                            setDesiredGoalInput("");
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
                      <div className="goal-actions">
                        <button
                          onClick={() => handleValidateGoal(goal)}
                          className="validate-btn"
                          disabled={validatingGoal === goal.id}
                          title="AI will check if this goal is achievable based on your skills"
                        >
                          {validatingGoal === goal.id ? "⏳" : "🤖"} Validate
                        </button>
                        <button
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="delete-btn"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    {validationResult &&
                      validationResult.goalId === goal.id && (
                        <div
                          className={`validation-result ${validationResult.isAchievable ? "success" : "warning"}`}
                        >
                          <h4>🤖 AI Validation Result</h4>
                          <p>
                            <strong>Achievable:</strong>{" "}
                            {validationResult.isAchievable
                              ? "✅ Yes"
                              : "⚠️ Needs adjustment"}
                          </p>
                          <p>
                            <strong>Confidence:</strong>{" "}
                            {validationResult.confidenceScore}%
                          </p>
                          <p>
                            <strong>Feedback:</strong>{" "}
                            {validationResult.feedback}
                          </p>
                          {validationResult.suggestions &&
                            validationResult.suggestions.length > 0 && (
                              <>
                                <p>
                                  <strong>Suggestions:</strong>
                                </p>
                                <ul>
                                  {validationResult.suggestions.map((s, i) => (
                                    <li key={i}>{s}</li>
                                  ))}
                                </ul>
                              </>
                            )}
                        </div>
                      )}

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
  );
}

export default SMARTGoals;
