import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute'
import Home from './pages/Home'
import Search from './pages/Search'
import Library from './pages/Library'
import GetStarted from './pages/GetStarted'
import Login from './pages/Login'
import Register from './pages/Register'
import CollectionDetails from './pages/CollectionDetails'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { PlayerProvider } from './context/PlayerContext'

// The order of the providers matters. Each one can use the ones OUTSIDE it:
//  ToastProvider  -> used by Auth pages and the Player
//  AuthProvider   -> used by the route gates and by the Player (to stop music on logout)
//  PlayerProvider -> used by the Dashboard, the music bar and the pages
// (BrowserRouter is already in your main.jsx, so the router hooks work everywhere in here)
const App = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <PlayerProvider>
          <Routes>
            {/* GATE 1: only for logged in users */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Dashboard />}>
                <Route index element={<Home />} />
                <Route path="search" element={<Search />} />
                <Route path="library" element={<Library />} />
                <Route path="collection/:type" element={<CollectionDetails />} />
              </Route>
            </Route>

            {/* GATE 2: only for people who are NOT logged in.
                The flow is: Get Started -> Register -> Login -> Home */}
            <Route element={<PublicRoute />}>
              <Route path="get-started" element={<GetStarted />} />
              <Route path="register" element={<Register />} />
              <Route path="login" element={<Login />} />
            </Route>

            {/* any address that doesn't exist goes back to "/", and the gates decide where you end up */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PlayerProvider>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App