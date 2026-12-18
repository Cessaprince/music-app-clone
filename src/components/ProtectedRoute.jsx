// src/components/ProtectedRoute.jsx
// Two "gates" for the routes in App.jsx.

import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// For pages that need a logged in user (Dashboard, Home, Search, Library...).
// Not logged in?
//  - you just pressed logout   -> go to Login
//  - otherwise (a new visitor)  -> go to Get Started
export const ProtectedRoute = () => {
  const { isAuthenticated, loggedOut } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to={loggedOut ? '/login' : '/get-started'} replace />
  }
  return <Outlet /> // <Outlet /> = "show the page inside this gate"
}

// For Get Started, Login and Register. If you are already logged in there is no reason to see them,
// so we send you to the Home page.
export const PublicRoute = () => {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) return <Navigate to="/" replace />
  return <Outlet />
}

export default ProtectedRoute