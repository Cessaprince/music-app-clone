import React, { useState } from 'react'
import musicCover from '../images/music-cover.jpeg'
import { CircleCheck, Logs, Maximize, MicVocal, Minimize, MonitorSpeaker, Pause, Play, PlusCircle, Repeat, Shuffle, SkipBack, SkipForward, Volume, Volume2, VolumeOff, VolumeX } from 'lucide-react'
import { usePlayer, usePlayerProgress } from '../context/PlayerContext'
import { formatTime } from '../utils/format'

// onOpenPlayer comes from Dashboard. It is a function, and calling it opens the full screen player (mobile)
const MusicStatusbar = ({ onOpenPlayer }) => {

  // everything about the song now comes from the player (PlayerContext.jsx), not from fixed text
  const { currentTrack, isPlaying, muted, togglePlay, next, prev, seek, toggleMute } = usePlayer()
  // the time is separate, because it changes 4 times a second
  const { currentTime, duration } = usePlayerProgress()

  // remembers which songs were added to favourites { songId: true }. Only lives in this session for now
  const [saved, setSaved] = useState({})

  // nothing is playing: no bar
  if (!currentTrack) return null

  // your design used a "volume" true/false. It is the opposite of muted, so the JSX below stays the same
  const volume = !muted
  const isSaved = Boolean(saved[currentTrack.id])
  const toggleSaved = () => setSaved((s) => ({ ...s, [currentTrack.id]: !s[currentTrack.id] }))

  // how far into the song we are, as a percentage (0 to 100)
  const percent = duration ? Math.min((currentTime / duration) * 100, 100) : 0

  // clicking the bar: we work out where you clicked (0 = start, 1 = end) and jump there
  const handleSeek = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    seek((e.clientX - box.left) / box.width)
  }

  const cover = currentTrack.cover || musicCover

  return (
    <div>
      {/* Desktop Music Status */}
      <div className="shrink-0 h-[80px] bg-black px-[20px] flex items-center justify-between w-full max-md:hidden">
        {/* image of the song playing, artist, title and add to favorite*/}
        <div className="flex items-center gap-[25px]">
          <div className="flex items-center gap-[12px]">
            <div className="h-[55px] w-[55px] overflow-hidden rounded-[5px]">
              <img src={cover} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-col max-w-[200px]">
              <h3 className="text-gray-200 text-[14px] capitalize truncate">{currentTrack.title}</h3>
              <p className="text-gray-400 text-xs truncate">{currentTrack.artist}</p>
            </div>
          </div>
          {/* plus turns into a green check when the song is added */}
          <span onClick={toggleSaved} className="cursor-pointer">
            {isSaved
              ? <CircleCheck className='text-green-500' size={20} />
              : <PlusCircle className='hover:text-white text-gray-400' size={20} />}
          </span>
        </div>

        {/* music playing side */}
        <div className="flex flex-col gap-[5px] items-center justify-center">
          {/*all icons needed*/}
          <div className="flex items-center justify-center gap-[20px] text-gray-400  max-w-[60%] w-[300px]">
            <Shuffle size={20} className='hover:text-white hover:scale-105 transition-all duration-300 ease' />
            <SkipBack onClick={prev} size={20} className='cursor-pointer hover:text-white hover:scale-105 transition-all duration-300 ease' />
            {/*Play button*/}
            <span
              onClick={togglePlay}
              className="flex group hover:scale-105 cursor-pointer transition-all duration-300 ease-in-out hover:shadow-sm  items-center justify-center shrink-0 size-[35px] rounded-full bg-white">
              {isPlaying ? <Pause color='black' fill='black' size={15} />
                : <Play color='black' fill='black' size={15} />
              }
            </span>
            <SkipForward onClick={next} size={20} className='cursor-pointer hover:text-white hover:scale-105 transition-all duration-300 ease' />
            <Repeat size={20} className='hover:text-white hover:scale-105 transition-all duration-300 ease' />
          </div>
          {/* music playing itself*/}
          <div className="flex gap-[10px] items-center w-[500px]">
            <span className="text-xs text-gray-400 w-[35px] text-right">{formatTime(currentTime)}</span>
            {/* the progress bar. The outer box is taller than the line so it is easy to click */}
            <div onClick={handleSeek} className="group flex h-[16px] w-[95%] cursor-pointer items-center">
              <div className="h-[4px] w-full rounded-full bg-gray-500">
                <span style={{ width: `${percent}%` }} className="block h-full rounded-full bg-white group-hover:bg-green-400 transition-colors duration-300"></span>
              </div>
            </div>
            <span className="text-xs text-gray-400 w-[35px]">{formatTime(duration)}</span>
          </div>

        </div>

        {/* the right end of the screen*/}
        <div className="flex items-center gap-[12px]">
          <MicVocal size={20} className='text-gray-400 hover:text-white hover:scale-105 cursor-pointer transition-all duration-300 ease' />
          <Logs size={20} className='text-gray-400 hover:text-white hover:scale-105 cursor-pointer transition-all duration-300 ease' />
          <MonitorSpeaker size={20} className='text-gray-400 hover:text-white hover:scale-105 cursor-pointer transition-all duration-300 ease' />
          <div className="flex items-center gap-[8px] w-[130px]">
            <div onClick={toggleMute}>
              {volume ? <Volume2 size={20} className="shrink-0 hover:text-white cursor-pointer hover:scale-105 text-gray-400" />
                : <VolumeX size={20} className="shrink-0 hover:text-white cursor-pointer hover:scale-105 text-gray-400" />
              }

            </div>
            {/* volume button */}
            <div className={`group h-[4px] relative cursor-pointer flex-1 flex items-center rounded-full bg-gray-500 transition-colors duration-300 ${volume ? '' : 'hover:bg-gray-400'}`}>
              {/* the filled part: full when sound is on, shrinks to nothing when muted */}
              <span className={`${volume ? 'w-full bg-white group-hover:bg-green-400' : 'w-0'} block h-full rounded-full transition-all duration-500 ease-in-out`}></span>

              {/* the circle: only shows on hover, sits at the right when sound is on and slides to the left when muted */}
              <span className={`${volume ? 'left-[calc(100%_-_15px)]' : 'left-0'} absolute top-1/2 -translate-y-1/2 h-[15px] w-[15px] rounded-full bg-white opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out`}></span>
            </div>
          </div>
          <Minimize size={20} className='text-gray-400 hover:text-white hover:scale-105 cursor-pointer transition-all duration-300 ease' />
          <Maximize size={20} className='text-gray-400 hover:text-white hover:scale-105 cursor-pointer transition-all duration-300 ease' />

        </div>

      </div>

      {/* Mobile mini player */}
      {/* relative: so the thin progress line can be placed inside the card, at its bottom.
          bg-[var(--purple-dark)]: the dark purple card */}
      <div
        onClick={onOpenPlayer}
        className="relative hidden max-md:flex shrink-0 mx-[8px] mb-[6px] h-[48px] items-center justify-between gap-[10px] rounded-[8px] bg-[var(--purple-dark)] pl-[6px] pr-[12px] cursor-pointer">

        <div className="flex items-center gap-[8px] min-w-0">
          <div className="h-[36px] w-[36px] shrink-0 overflow-hidden rounded-[5px]">
            <img src={cover} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="flex flex-col min-w-0">
            <h3 className="text-white text-[13px] capitalize truncate">{currentTrack.title}</h3>
            <p className="text-gray-200 text-[11px] truncate">{currentTrack.artist}</p>
          </div>
        </div>

        {/* right side: speakers, add to favorite and then play or pause */}
        {/* e.stopPropagation() = "this tap is only for this icon", so it doesn't also open the full screen player */}
        <div className="flex items-center gap-[16px] shrink-0">
          <MonitorSpeaker
            onClick={(e) => e.stopPropagation()}
            size={20}
            className='text-gray-200' />
          <span
            onClick={(e) => {
              e.stopPropagation()
              toggleSaved()
            }}>
            {isSaved
              ? <CircleCheck size={20} className='text-green-500' />
              : <PlusCircle size={20} className='text-gray-200' />}
          </span>
          <span
            onClick={(e) => {
              e.stopPropagation()
              togglePlay()
            }}
            className="flex items-center justify-center">
            {isPlaying ? <Pause color='white' fill='white' size={22} />
              : <Play color='white' fill='white' size={22} />
            }
          </span>
        </div>

        {/* the thin progress line along the bottom of the card */}
        <div className="absolute bottom-0 left-[8px] right-[8px] h-[2px] overflow-hidden rounded-full bg-white/20">
          <span style={{ width: `${percent}%` }} className="block h-full bg-white"></span>
        </div>
      </div>
    </div>
  )
}

export default MusicStatusbar