import React, { useState } from 'react'
import logo from '../images/spotify.png'
import { ArrowDownCircle, Bell, Box, Camera, Home, Library, ListMusic, Plus, Search, Users, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import avatar from "../images/avatar.jpeg"
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const Navbar = () => {

  const { pathname } = useLocation() //this is used to tell us where we are on the page
  const [activeCategory, setActiveCategory] = useState('all')

  // LOGOUT: the tools we need
  const navigate = useNavigate()
  const { logout } = useAuth()
  const toast = useToast()

  // LOGOUT: what happens when the Logout oval is tapped
  const handleLogout = () => {
    logout() // deletes the saved session and clears the user, so the app no longer treats you as logged in
    toast.info('You have been logged out')
    navigate('/login', { replace: true }) // then we go to the login page
  }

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
          <Link className="h-[45px] w-[45px] overflow-hidden">
            <img src={logo} alt="" className='object-cover h-full w-full rounded-full' />
          </Link>


          {/* right part of the header */}
          <div className="flex items-center gap-[35px]">
            {/* the search bar */}
            <div className="flex gap-[7px] items-center">
              <Link className="bg-[var(--grayed)] hover:bg-[var(--grayed-2)] h-[45px] w-[45px] overflow-hidden flex items-center justify-center rounded-full p-[10px]">
                <Home color='white' />
              </Link>
              {/* form */}
              <div className="bg-[var(--grayed)] hover:bg-[var(--grayed-2)] flex items-center px-[15px] py-[9px] rounded-[25px] justify-between gap-[15px] w-[500px] max-w-[85%]">
                <form className="flex items-center gap-[5px] w-full">
                  <Search color="white" />
                  <input type="search" name="" id="" className='w-full bg-transparent outline-none text-white [&::-webkit-search-cancel-button]:appearance-none' placeholder='What do you want to play?' />
                </form>
                <div className="flex items-center gap-[5px]">
                  <span className='text-white font-bold'>|</span>
                  <Box color='white' />
                </div>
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

              <div className="h-[45px] w-[45px] overflow-hidden rounded-full relative">
                <img src={avatar} alt="" className='w-full h-full object-cover' />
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