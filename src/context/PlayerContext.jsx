// src/context/PlayerContext.jsx
// The real music player. It owns ONE hidden <audio> element and everything about playback:
// which song is playing, play / pause, next / previous, seeking and mute.
//
// Any component can use it:
//   const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer()
//   playTrack(song, listOfSongs)      // plays this song and remembers the list for next / previous
//
// Why two contexts? The audio element reports its time about 4 times every second.
// If the time lived in the same context as everything else, the whole app would re-render 4 times a second.
// So the time is in its own context (usePlayerProgress) and only the music bar reads it.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

const PlayerContext = createContext(null)
const ProgressContext = createContext({ currentTime: 0, duration: 0 })

export const usePlayer = () => {
  const context = useContext(PlayerContext)
  if (!context) throw new Error('usePlayer must be used inside <PlayerProvider>')
  return context
}

export const usePlayerProgress = () => useContext(ProgressContext)

export const PlayerProvider = ({ children }) => {
  const audioRef = useRef(null)
  const currentIdRef = useRef(null) // always holds the id of the song that is loaded
  const toast = useToast()
  const { isAuthenticated } = useAuth()

  const [queue, setQueue] = useState([]) // the list of songs we can go next / previous in
  const [index, setIndex] = useState(-1) // which song in the list is playing (-1 = nothing)
  const [isPlaying, setIsPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState({ currentTime: 0, duration: 0 })

  const currentTrack = index >= 0 ? queue[index] ?? null : null

  useEffect(() => {
    currentIdRef.current = currentTrack?.id ?? null
  }, [currentTrack])

  // WHEN THE SONG CHANGES: give the new link to the audio element and play it
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // no song (for example after logout): stop everything and empty the audio element
    if (!currentTrack) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      setProgress({ currentTime: 0, duration: 0 })
      return
    }

    audio.src = currentTrack.audioUrl
    setProgress({ currentTime: 0, duration: 0 })

    // play() gives back a promise. It is rejected when the browser blocks autoplay
    const attempt = audio.play()
    if (attempt) {
      attempt.catch((error) => {
        if (error.name === 'NotAllowedError') toast.info('Press play to start the music')
        // other errors (like skipping fast) are ignored here. Loading errors are handled by onError below
      })
    }
  }, [currentTrack, toast])

  // keep the audio element's mute in sync with our state
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted
  }, [muted])

  /* ------------------------------ controls ------------------------------ */

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !audio.getAttribute('src')) return
    if (audio.paused) {
      audio.play().catch(() => {})
    } else {
      audio.pause()
    }
  }, [])

  // play a song. "list" is the songs around it (the search results, the album...) so next / previous work
  const playTrack = useCallback(
    (track, list = [track]) => {
      if (!track?.audioUrl) {
        toast.error('This one has no audio available')
        return
      }
      // tapping the song that is already loaded just pauses / resumes it
      if (currentIdRef.current === track.id) {
        togglePlay()
        return
      }
      const playable = list.filter((item) => item.audioUrl)
      setQueue(playable)
      setIndex(Math.max(playable.findIndex((item) => item.id === track.id), 0))
    },
    [toast, togglePlay]
  )

  const next = useCallback(() => {
    setIndex((i) => (i + 1 < queue.length ? i + 1 : i))
  }, [queue.length])

  // like most players: if the song is more than 3 seconds in, "previous" restarts it first
  const prev = useCallback(() => {
    const audio = audioRef.current
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      return
    }
    setIndex((i) => (i > 0 ? i - 1 : i))
  }, [])

  // fraction is a number from 0 to 1, for example 0.5 = the middle of the song
  const seek = useCallback((fraction) => {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(audio.duration)) return
    audio.currentTime = Math.min(Math.max(fraction, 0), 1) * audio.duration
  }, [])

  const toggleMute = useCallback(() => setMuted((value) => !value), [])

  const stop = useCallback(() => {
    setQueue([])
    setIndex(-1)
  }, [])

  // when the user logs out, the music must stop
  useEffect(() => {
    if (!isAuthenticated) stop()
  }, [isAuthenticated, stop])

  const value = useMemo(
    () => ({ currentTrack, queue, isPlaying, muted, playTrack, togglePlay, next, prev, seek, toggleMute, stop }),
    [currentTrack, queue, isPlaying, muted, playTrack, togglePlay, next, prev, seek, toggleMute, stop]
  )

  return (
    <PlayerContext.Provider value={value}>
      <ProgressContext.Provider value={progress}>{children}</ProgressContext.Provider>

      {/* the hidden audio element. These props keep our state in sync with what the audio is really doing */}
      <audio
        ref={audioRef}
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => {
          const time = e.currentTarget.currentTime
          setProgress((p) => ({ ...p, currentTime: time }))
        }}
        onLoadedMetadata={(e) => {
          const length = e.currentTarget.duration
          setProgress((p) => ({ ...p, duration: length }))
        }}
        // when a song ends, move on to the next one if there is one
        onEnded={() => setIndex((i) => (i + 1 < queue.length ? i + 1 : i))}
        onError={(e) => {
          // an empty audio element also triggers onError, so we only react when there is a link
          if (e.currentTarget.getAttribute('src')) toast.error("This track couldn't be loaded")
        }}
      />
    </PlayerContext.Provider>
  )
}