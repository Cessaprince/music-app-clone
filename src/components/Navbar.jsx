import React, { useEffect, useRef, useState } from 'react'
import logo from '../images/spotify.png'
import musicCover from '../images/music-cover.jpeg'
import { ArrowDownCircle, Bell, Box, Camera, Home, Library, ListMusic, LogOut, Pause, Play, Plus, Search, Users, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import avatar from "../images/avatar.jpeg"
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { usePlayer } from '../context/PlayerContext'
import { useAsyncData, useDebouncedValue } from '../hooks/useAsyncData'
import { searchSongs } from '../api/musicApi'

// onOpenSong comes from Dashboard. Calling it opens the music panel on the right (desktop)
const Navbar = ({ onOpenSong }) => {

  const { pathname } = useLocation() //this is used to tell us where we are on the page
  const [activeCategory, setActiveCategory] = useState('all')

  // LOGOUT: the tools we need
  const navigate = useNavigate()
  const { logout } = useAuth()
  const toast = useToast()

  // what happens when logout is pressed (mobile oval and desktop avatar menu both use this)
  const handleLogout = () => {
    setMenuOpen(false)
    logout() // deletes the saved session and clears the user, so the app no longer treats you as logged in
    toast.info('You have been logged out')
    navigate('/login', { replace: true }) // then we go to the login page
  }

  /* ------------------------------------------------------------------ */
  /* DESKTOP SEARCH: a floating box under the search bar with 3 songs     */
  /* ------------------------------------------------------------------ */
  const { playTrack, currentTrack, isPlaying } = usePlayer()

  const [searchText, setSearchText] = useState('')
  const [searchOpen, setSearchOpen] = useState(false) // is the floating box open?
  const [menuOpen, setMenuOpen] = useState(false) // is the avatar menu (logout) open?

  const cleanSearch = searchText.trim()
  // we wait until you stop typing for half a second before calling the API
  const debouncedSearch = useDebouncedValue(cleanSearch, 500)
  const showDropdown = searchOpen && cleanSearch.length >= 2
  // waiting: you typed something new, but the half second hasn't finished yet
  const waiting = cleanSearch !== debouncedSearch

  // asks the API for only 3 songs. With fewer than 2 letters we skip the call completely
  const quickResults = useAsyncData(
    () => (debouncedSearch.length >= 2 ? searchSongs(debouncedSearch, 3) : Promise.resolve([])),
    [debouncedSearch]
  )
  const quickSongs = quickResults.data || []

  // clicking a result: play it, open the music panel on the right, and close the floating box
  const handlePickSong = (song) => {
    playTrack(song, quickSongs) // the 3 results become the queue for next / previous
    if (onOpenSong) onOpenSong('search results')
    setSearchOpen(false)
  }

  // close the floating box / avatar menu when you click anywhere outside them, or press Escape
  const searchRef = useRef(null)
  const menuRef = useRef(null)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false)
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  //categories in the home page (songs that will show)
  const homeCategories = ['all', 'music', 'podcasts', 'audiobooks']

  // the oval buttons
  const chip = (active) => `shrink-0 rounded-[25px] px-[15px] py-[6px] text-[13px] capitalize cursor-pointer transition-all duration-300 ease-in-out ${active ? 'bg-green-500 text-black font-semibold' : 'bg-[var(--grayed)] text-white'}`

  // a row that scrolls sideways with no scrollbar
  const scrollRow = 'flex items-center gap-[8px] overflow-x-auto [&::-webkit-scrollbar]:hidden [scrollbar-width:none]'

  // user avatar for the mobile top bar
  const mobileAvatar = (
    <div className="h-[35px] w-[35px] shrink-0 overflow-hidden rounded-full">
      <img src={avatar} alt="" className='w-full h-full object-cover' />
    </div>
  )

  return (
    <div>
      {/* Desktop Navbar */}
      <div className="max-md:hidden">
        {/* Navbar */}
        <div className=" h-[60px] bg-black w-full px-[20px] py-[10px] flex justify-between items-center gap-[30px]">
          {/* logo */}
          <Link to="/" className="h-[45px] w-[45px] overflow-hidden">
            <img src={logo} alt="" className='object-cover h-full w-full rounded-full' />
          </Link>


          {/* right part of the header */}
          <div className="flex items-center gap-[35px]">
            {/* the search bar */}
            <div className="flex gap-[7px] items-center">
              <Link to="/" className="bg-[var(--grayed)] hover:bg-[var(--grayed-2)] h-[45px] w-[45px] overflow-hidden flex items-center justify-center rounded-full p-[10px]">
                <Home color='white' />
              </Link>

              {/* This wrapper now carries the size (w-[500px] max-w-[85%]) that used to be on the gray bar.
                  "relative" is what lets the floating box be placed right under the bar.
                  searchRef is used to know if you clicked outside of it */}
              <div ref={searchRef} className="relative w-[500px] max-w-[85%]">

                {/* form */}
                <div className="bg-[var(--grayed)] hover:bg-[var(--grayed-2)] flex items-center px-[15px] py-[9px] rounded-[25px] justify-between gap-[15px] w-full">
                  {/* onSubmit: pressing Enter used to reload the whole page, this stops that */}
                  <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-[5px] w-full">
                    <Search color="white" />
                    <input
                      type="search"
                      name=""
                      id=""
                      value={searchText}
                      onChange={(e) => {
                        setSearchText(e.target.value)
                        setSearchOpen(true)
                      }}
                      onFocus={() => setSearchOpen(true)}
                      className='w-full bg-transparent outline-none text-white [&::-webkit-search-cancel-button]:appearance-none'
                      placeholder='What do you want to play?' />
                  </form>
                  <div className="flex items-center gap-[5px]">
                    <span className='text-white font-bold'>|</span>
                    <Box color='white' />
                  </div>
                </div>

                {/* THE FLOATING BOX: shows under the bar once you typed 2 or more letters */}
                {showDropdown && (
                  <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 flex flex-col gap-[2px] rounded-[10px] bg-[var(--sidebar-gray)] p-[8px] shadow-2xl">

                    {waiting || quickResults.loading ? (
                      // grey pulsing rows while we wait for the answer
                      [0, 1, 2].map((n) => (
                        <div key={n} className="flex animate-pulse items-center gap-[10px] p-[6px]">
                          <div className="h-[40px] w-[40px] rounded-[4px] bg-[var(--grayed)]" />
                          <div className="flex flex-col gap-[6px]">
                            <div className="h-[12px] w-[160px] rounded bg-[var(--grayed)]" />
                            <div className="h-[10px] w-[100px] rounded bg-[var(--grayed)]" />
                          </div>
                        </div>
                      ))
                    ) : quickResults.error ? (
                      <div className="flex items-center justify-between gap-[10px] p-[8px]">
                        <p className="text-[13px] text-gray-100">We couldn't search right now.</p>
                        <button onClick={quickResults.reload} className="cursor-pointer rounded-[25px] bg-green-500 px-[12px] py-[4px] text-[12px] font-semibold text-black">
                          Try again
                        </button>
                      </div>
                    ) : quickSongs.length === 0 ? (
                      <p className="p-[8px] text-[13px] text-gray-500">Nothing found for "{debouncedSearch}".</p>
                    ) : (
                      quickSongs.map((song) => {
                        const isCurrent = currentTrack?.id === song.id
                        return (
                          <button
                            key={song.id}
                            onClick={() => handlePickSong(song)}
                            className="group flex w-full cursor-pointer items-center gap-[10px] rounded-[6px] p-[6px] text-left hover:bg-[var(--grayed)]">
                            <div className="relative h-[40px] w-[40px] shrink-0 overflow-hidden rounded-[4px]">
                              <img src={song.cover || musicCover} alt="" className="h-full w-full object-cover" />
                              {/* play / pause icon over the picture on hover (same idea as your sidebar) */}
                              <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                {isCurrent && isPlaying
                                  ? <Pause size={16} fill="white" color="white" />
                                  : <Play size={16} fill="white" color="white" />}
                              </div>
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col">
                              <p className={`truncate text-[14px] font-semibold ${isCurrent ? 'text-green-500' : 'text-gray-100'}`}>{song.title}</p>
                              <p className="truncate text-[12px] text-gray-500">{song.artist}</p>
                            </div>
                            <span className="shrink-0 text-[12px] text-gray-500">{song.duration}</span>
                          </button>
                        )
                      })
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-[15px]">
              <NavLink className="bg-white rounded-[25px] px-[15px] py-[9px] hover:scale-105 transition-all duration-300 ease-in-out cursor-pointer">
                <p className="text-xs capitalize font-semibold">explore premium</p>
              </NavLink>
              <NavLink className="flex gap-[5px] items-center group">
                <ArrowDownCircle color='white' size={20} className='group-hover:scale-105 cursor-pointer transition-all duration-300 ease-in-out' />
                <p className="text-xs text-gray-300 capitalize font-semibold group-hover:text-white cursor-pointer transition-all duration-300 ease-in-out group-hover:scale-105">install app</p>
              </NavLink>
            </div>

            <div className="flex justify-between items-center gap-[15px] relative">
              {/* what's new?*/}

              <Bell className='relative text-gray-300 hover:text-white cursor-pointer transition-all duration-300 ease hover:scale-95' />

              <span className='text-blue-500 absolute font-semibold left-5 top-0'>●</span>

              {/* feed */}
              <Users className='relative text-gray-300 hover:text-white cursor-pointer transition-all duration-300 ease hover:scale-95' />

              {/* the avatar is now a button that opens a small menu with Log out (the desktop version of the mobile logout oval).
                  The menu can't live inside the round picture, because overflow-hidden would cut it off,
                  so the picture and the menu are separate and the wrapper is "relative" */}
              <div ref={menuRef} className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-label="Account menu"
                  className="h-[45px] w-[45px] overflow-hidden rounded-full cursor-pointer block">
                  <img src={avatar} alt="" className='w-full h-full object-cover' />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[170px] rounded-[8px] bg-[var(--grayed)] p-[5px] shadow-2xl">
                    <button
                      onClick={handleLogout}
                      className="flex w-full cursor-pointer items-center gap-[10px] rounded-[5px] px-[10px] py-[8px] text-left text-[14px] text-gray-100 hover:bg-[var(--grayed-2)]">
                      <LogOut size={16} />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>



      {/* Mobile Top Navbar */}
      {(pathname === '/' || pathname === '/search') && (
        <div className="hidden max-md:flex flex-col gap-[12px] bg-black p-[15px]">

          {/* home tab: user avatar, then all / music / podcasts / audiobooks / logout */}
          {pathname === '/' && (
            <div className="flex items-center gap-[12px]">
              {mobileAvatar}
              <div className={scrollRow}>
                {homeCategories.map((cat) => (
                  <button key={cat} onClick={() => setActiveCategory(cat)} className={chip(activeCategory === cat)}>
                    {cat}
                  </button>
                ))}

                {/* LOGOUT: same oval look as the others and inside the same sideways scrolling row.
                    It is not a category, so it never becomes "active". It just logs you out */}
                <button onClick={handleLogout} className={chip(false)}>
                  logout
                </button>
              </div>
            </div>
          )}

          {/* SEARCH: user avatar and "Search" at the left, camera at the right */}
          {pathname === '/search' && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-[12px]">
                {mobileAvatar}
                <h1 className="text-white text-[24px] font-bold">Search</h1>
              </div>
              <Camera color='white' size={24} className='cursor-pointer' />
            </div>
          )}
        </div>
      )}
    </div>
  )
}



// Mobile Bottom Navbar (only shows on mobile)

export const BottomNav = () => {
  const [createOpen, setCreateOpen] = useState(false)

  // using Navlink isActive 
  const navItem = ({ isActive }) => `flex flex-col items-center gap-[3px] text-[11px] transition-all duration-300 ease ${isActive ? 'text-white' : 'text-gray-400'}`

  return (
    <div className="hidden max-md:block">

      {/* the create pop up from the 'Create' bottom nav */}
      {createOpen && (
        <div>
          {/* dark transparent background */}
          <div onClick={() => setCreateOpen(false)} className="fixed inset-0 z-30 bg-black/60" />

          {/* gray box sits right on top of the bottom navbar*/}
          <div className="fixed inset-x-0 bottom-[60px] z-40 h-[50dvh] bg-[var(--grayed)] rounded-t-[20px] px-[20px] py-[25px] flex flex-col gap-[25px] animate-[slide-up_0.3s_ease-out_forwards]">

            {/* playlist */}
            <button onClick={() => setCreateOpen(false)} className="flex items-center gap-[15px] text-left cursor-pointer">
              <span className="h-[45px] w-[45px] shrink-0 flex items-center justify-center rounded-full bg-[var(--grayed-2)] text-white">
                <ListMusic size={22} />
              </span>
              <span className="flex flex-col">
                <span className="text-white font-semibold">Playlist</span>
                <span className="text-[13px] text-gray-400">Build a playlist with songs or episodes</span>
              </span>
            </button>

            {/* jam */}
            <button onClick={() => setCreateOpen(false)} className="flex items-center gap-[15px] text-left cursor-pointer">
              <span className="h-[45px] w-[45px] shrink-0 flex items-center justify-center rounded-full bg-[var(--grayed-2)] text-white">
                <Users size={22} />
              </span>
              <span className="flex flex-col">
                <span className="text-white font-semibold">Jam</span>
                <span className="text-[13px] text-gray-400">Start a session and listen with friends</span>
              </span>
            </button>
          </div>
        </div>
      )}

      {/* the bottom nvabar itself*/}
      <nav className="relative z-50 h-[60px] shrink-0 bg-black flex items-center justify-around px-[10px]">

        <NavLink to="/" end onClick={() => setCreateOpen(false)} className={navItem}>
          {({ isActive }) => (
            <>
              <Home size={24} strokeWidth={isActive ? 2.8 : 2} />
              <span>Home</span>
            </>
          )}
        </NavLink>

        <NavLink to="/search" onClick={() => setCreateOpen(false)} className={navItem}>
          {({ isActive }) => (
            <>
              <Search size={24} strokeWidth={isActive ? 2.8 : 2} />
              <span>Search</span>
            </>
          )}
        </NavLink>

        <NavLink to="/library" onClick={() => setCreateOpen(false)} className={navItem}>
          {({ isActive }) => (
            <>
              <Library size={24} strokeWidth={isActive ? 2.8 : 2} />
              <span>Your Library</span>
            </>
          )}
        </NavLink>

        {/* create: the + turns into an x when the pop up is open */}
        <button
          onClick={() => setCreateOpen(!createOpen)}
          className={`flex flex-col items-center gap-[3px] text-[11px] cursor-pointer transition-all duration-300 ease ${createOpen ? 'text-white' : 'text-gray-400'}`}>
          {createOpen ? <X size={24} /> : <Plus size={24} />}
          <span>Create</span>
        </button>
      </nav>
    </div>
  )
}

export default Navbar