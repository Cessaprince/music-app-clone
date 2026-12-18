// src/context/AuthContext.jsx
// This file is the "who is logged in?" brain of the app.
//
// How it works (frontend only, no server):
//  - when someone signs up, we save their details in the browser's localStorage under USERS_KEY
//  - when someone logs in, we check the details against that saved list
//  - if they match, we save a "session" under SESSION_KEY. As long as the session exists, the user is logged in,
//    even after a page refresh or closing the tab
//  - logout deletes the session
//
// IMPORTANT: this is for learning and demos. Anyone can open DevTools and read localStorage.
// Real login needs a server (and the server, not the browser, must check passwords).

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { normalizePhone } from '../utils/validators'

const USERS_KEY = 'spotify_clone_users'
const SESSION_KEY = 'spotify_clone_session'

const AuthContext = createContext(null)

// the hook every component uses:  const { user, login, logout } = useAuth()
export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
    return context
}

/* ------------------------- tiny storage helpers ------------------------- */

// reads and parses JSON from localStorage. If anything goes wrong we return the fallback instead of crashing
const readJSON = (key, fallback) => {
    try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
    } catch {
        return fallback
    }
}

const writeJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value))

// a session only counts if the user it belongs to still exists in the saved users list
const readSession = () => {
    const session = readJSON(SESSION_KEY, null)
    if (!session) return null
    const users = readJSON(USERS_KEY, [])
    return users.some((u) => u.id === session.id) ? session : null
}

/* ------------------------- password + id helpers ------------------------- */

const makeId = () =>
    window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`

// We never save the real password, only a "hash" of it (a scrambled version that can't be turned back).
// The salt is a random text added first, so two people with the same password get different hashes.
const hashPassword = async (password, salt) => {
    const text = `${salt}:${password}`

    // the browser's built in SHA-256 (only exists on https:// and localhost)
    if (window.crypto?.subtle) {
        const bytes = new TextEncoder().encode(text)
        const digest = await window.crypto.subtle.digest('SHA-256', bytes)
        return Array.from(new Uint8Array(digest))
            .map((byte) => byte.toString(16).padStart(2, '0'))
            .join('')
    }

    // fallback for when you test on your phone through http://192.168.x.x (no crypto.subtle there).
    // It is a weak scramble and only here so the demo keeps working
    let hash = 5381
    for (let i = 0; i < text.length; i += 1) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0
    return `weak-${hash}`
}

/* ------------------------------- provider ------------------------------- */

export const AuthProvider = ({ children }) => {
    // the function form of useState runs only once, on first load.
    // This is what keeps you logged in after a refresh: we read the saved session straight away
    const [user, setUser] = useState(() => readSession())

    // true after you press logout. ProtectedRoute uses it to send you to the Login page (instead of Get Started)
    const [loggedOut, setLoggedOut] = useState(false)

    // if you log out (or in) in another tab, this tab follows
    useEffect(() => {
        const onStorage = (event) => {
            if (event.key === SESSION_KEY) setUser(readSession())
        }
        window.addEventListener('storage', onStorage)
        return () => window.removeEventListener('storage', onStorage)
    }, [])

    // returns { ok: true } or { ok: false, message: '...' } so the form can show the message in a toast
    const signup = useCallback(async ({ email, phone, password }) => {
        const users = readJSON(USERS_KEY, [])
        const cleanEmail = email.trim().toLowerCase()
        const cleanPhone = normalizePhone(phone)

        if (users.some((u) => u.email === cleanEmail)) {
            return { ok: false, message: 'An account with this email already exists' }
        }
        if (users.some((u) => u.phone === cleanPhone)) {
            return { ok: false, message: 'An account with this phone number already exists' }
        }

        const salt = makeId()
        const passwordHash = await hashPassword(password, salt)

        try {
            writeJSON(USERS_KEY, [...users, { id: makeId(), email: cleanEmail, phone: cleanPhone, salt, passwordHash }])
        } catch {
            return { ok: false, message: "We couldn't save your account. Check your browser storage settings." }
        }
        return { ok: true }
    }, [])

    const login = useCallback(async ({ identifier, password }) => {
        const users = readJSON(USERS_KEY, [])
        const value = identifier.trim()

        // an @ means it is an email, otherwise we treat it as a phone number
        const found = value.includes('@')
            ? users.find((u) => u.email === value.toLowerCase())
            : users.find((u) => u.phone === normalizePhone(value))

        if (!found) return { ok: false, message: 'No account found with those details. Create one first.' }

        const attempt = await hashPassword(password, found.salt)
        if (attempt !== found.passwordHash) return { ok: false, message: 'Incorrect password' }

        // success: save the session. We do not put the password or hash in it
        const session = { id: found.id, email: found.email, phone: found.phone, loggedInAt: Date.now() }
        try {
            writeJSON(SESSION_KEY, session)
        } catch {
            return { ok: false, message: "We couldn't keep you logged in. Check your browser storage settings." }
        }
        setUser(session)
        setLoggedOut(false)
        return { ok: true }
    }, [])

    // a REAL logout: the saved session is deleted and the user state is cleared
    const logout = useCallback(() => {
        localStorage.removeItem(SESSION_KEY)
        setUser(null)
        setLoggedOut(true)
    }, [])

    // useMemo keeps the same object between renders, so components don't re-render for nothing
    const value = useMemo(
        () => ({ user, isAuthenticated: Boolean(user), loggedOut, signup, login, logout }),
        [user, loggedOut, signup, login, logout]
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}