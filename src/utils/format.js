// src/utils/format.js
// Turns numbers of seconds / milliseconds into the "2:45" text you see on a music player.

// 165 seconds -> "2:45"
export const formatTime = (seconds) => {
  // the audio element gives NaN or Infinity before a song has loaded, so we guard against that
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${minutes}:${String(secs).padStart(2, '0')}`
}

// the music API sends durations in milliseconds
export const formatDuration = (ms) => (ms ? formatTime(ms / 1000) : '')