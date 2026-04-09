import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import SMARTGoals from './pages/SMARTGoals'
import ActionPlan from './pages/ActionPlan'
import Skills from './pages/Skills'
import Profile from './pages/Profile'
import WebSignUp from './pages/WebSignUp'
import './index.css'

function readStoredSession() {
    try {
        return JSON.parse(localStorage.getItem('user') || 'null')
    } catch {
        return null
    }
}

function clearStoredSession() {
    localStorage.removeItem('user')
}

function isSessionValid(session) {
    if (!session || !session.accessToken || !session.sessionExpiresAt) {
        return false
    }

    const expiresAtMs = new Date(session.sessionExpiresAt).getTime()
    if (Number.isNaN(expiresAtMs)) {
        return false
    }

    return expiresAtMs > Date.now()
}

function ProtectedRoute({ children }) {
    const session = readStoredSession()
    if (!isSessionValid(session)) {
        clearStoredSession()
        return <Navigate to="/auth" replace />
    }

    return children
}

function LoginRoute() {
    const session = readStoredSession()

    if (isSessionValid(session)) {
        return <Navigate to="/dashboard" replace />
    }

    clearStoredSession()
    return <Navigate to="/auth" replace />
}

function AuthRoute({ onSignInSuccess }) {
    const session = readStoredSession()

    if (isSessionValid(session)) {
        return <Navigate to="/dashboard" replace />
    }

    clearStoredSession()
    return <AuthPage onSignInSuccess={onSignInSuccess} />
}

function App() {
    useEffect(() => {
        const session = readStoredSession()
        if (!isSessionValid(session)) {
            clearStoredSession()
            return
        }

        const expiresAtMs = new Date(session.sessionExpiresAt).getTime()
        const timeoutMs = Math.max(0, expiresAtMs - Date.now())
        const timer = window.setTimeout(() => {
            clearStoredSession()
            window.location.href = '/auth'
        }, timeoutMs)

        return () => window.clearTimeout(timer)
    }, [])

    const handleAuthSuccess = (sessionData) => {
        localStorage.setItem('user', JSON.stringify(sessionData))
        window.location.href = '/dashboard'
    }

    return (
        <Router>
            <Routes>
                <Route path="/auth" element={<AuthRoute onSignInSuccess={handleAuthSuccess} />} />
                <Route path="/login" element={<LoginRoute />} />
                <Route path="/signup" element={<WebSignUp />} />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/smart-goals"
                    element={
                        <ProtectedRoute>
                            <SMARTGoals />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/action-plan"
                    element={
                        <ProtectedRoute>
                            <ActionPlan />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/skills"
                    element={
                        <ProtectedRoute>
                            <Skills />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route path="/" element={<Navigate to="/auth" replace />} />
                <Route path="*" element={<Navigate to="/auth" replace />} />
            </Routes>
        </Router>
    )
}

export default App