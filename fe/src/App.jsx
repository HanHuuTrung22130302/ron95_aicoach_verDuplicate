import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import SMARTGoals from './pages/SMARTGoals'
import ActionPlan from './pages/ActionPlan'
import Profile from './pages/Profile'
import WebSignUp from './pages/WebSignUp'
import './index.css'

function ProtectedRoute({ children }) {
    const user = localStorage.getItem('user')
    return user ? children : < Navigate to = "/auth"
    replace / >
}

function App() {
    const handleAuthSuccess = (userData) => {
        localStorage.setItem('user', JSON.stringify(userData))
        window.location.href = '/dashboard'
    }

    return ( <
        Router >
        <
        Routes >
        <
        Route path = "/auth"
        element = { < AuthPage onSignInSuccess = { handleAuthSuccess }
            />} / >
            <
            Route path = "/signup"
            element = { < WebSignUp / > }
            />

            <
            Route
            path = "/dashboard"
            element = { <
                ProtectedRoute >
                <
                Dashboard / >
                <
                /ProtectedRoute>
            }
            />

            <
            Route
            path = "/smart-goals"
            element = { <
                ProtectedRoute >
                <
                SMARTGoals / >
                <
                /ProtectedRoute>
            }
            />

            <
            Route
            path = "/action-plan"
            element = { <
                ProtectedRoute >
                <
                ActionPlan / >
                <
                /ProtectedRoute>
            }
            />

            <
            Route
            path = "/profile"
            element = { <
                ProtectedRoute >
                <
                Profile / >
                <
                /ProtectedRoute>
            }
            />

            <
            Route path = "/"
            element = { < Navigate to = "/auth"
                replace / > }
            /> <
            Route path = "*"
            element = { < Navigate to = "/auth"
                replace / > }
            /> <
            /Routes> <
            /Router>
        )
    }

    export default App