// src/context/ToastContext.jsx
// Our own toast (pop up message) so it matches the app instead of looking like a browser alert().
//
// Use it from any component:
//   const toast = useToast()
//   toast.success('Account created')
//   toast.error('Incorrect password')
//   toast.info('You have been logged out')

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { CircleCheck, CircleX, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}

// the look of each type. Full class names are written out so Tailwind can find them
const TYPES = {
  success: { Icon: CircleCheck, border: 'border-green-500', icon: 'text-green-500' },
  error: { Icon: CircleX, border: 'border-red-500', icon: 'text-red-500' },
  info: { Icon: Info, border: 'border-blue-400', icon: 'text-blue-400' },
}

// one toast. It starts invisible and a moment later becomes visible, and the transition makes it slide in
const ToastItem = ({ toast, onClose }) => {
  const [visible, setVisible] = useState(false)
  const { Icon, border, icon } = TYPES[toast.type]

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div
      role="status"
      className={`pointer-events-auto flex w-full max-w-[380px] items-start gap-[10px] rounded-[10px] border-l-[4px] ${border} bg-[var(--grayed)] px-[14px] py-[12px] shadow-xl transition-all duration-300 ease-out ${
        visible ? 'translate-y-0 opacity-100' : '-translate-y-[10px] opacity-0'
      }`}>
      <Icon size={20} className={`mt-[1px] shrink-0 ${icon}`} />
      <p className="flex-1 text-[13px] leading-[18px] text-gray-100">{toast.message}</p>
      <button onClick={onClose} aria-label="Close message" className="shrink-0 cursor-pointer text-gray-500 hover:text-gray-100">
        <X size={16} />
      </button>
    </div>
  )
}

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const counter = useRef(0) // gives every toast its own id

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback(
    (type, message, duration = 3500) => {
      counter.current += 1
      const id = counter.current
      // keep at most 3 on the screen: we drop the oldest one
      setToasts((list) => [...list.slice(-2), { id, type, message }])
      setTimeout(() => remove(id), duration) // it closes itself
    },
    [remove]
  )

  // this object never changes, so components that use it don't re-render when a toast appears
  const api = useMemo(
    () => ({
      success: (message) => push('success', message),
      error: (message) => push('error', message, 4500),
      info: (message) => push('info', message),
    }),
    [push]
  )

  return (
    <ToastContext.Provider value={api}>
      {children}

      {/* the toasts sit above everything (z-[100]). pointer-events-none lets you tap the page around them */}
      <div className="pointer-events-none fixed inset-x-0 top-[12px] z-[100] flex flex-col items-center gap-[8px] px-[15px]">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => remove(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}