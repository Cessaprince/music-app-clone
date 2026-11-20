import { Heart, ListCollapse, Play, Minimize2, Plus, SearchIcon, TableOfContents } from 'lucide-react'
import React, { useState, useRef, useEffect } from 'react'
import playlistImg from '../images/album-cover.jpeg'
import artist from '../images/musician.jpeg'
import avatar from '../images/avatar.jpeg'
import { useNavigate } from 'react-router-dom'

const Sidebar = () => {
  const [collapseOpen, setCollapseOpen] = useState(false);
  const [searchLibrary, setSearchLibrary] = useState(false)

  //for the search bar to close when the button is clicked outside
  const searchRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchLibrary(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])


  const navigate = useNavigate()

  // Mobile oval tabs that used to be in Navbar.jsx that are now in the Library page
  const libraryTabs = ['playlists', 'podcasts', 'albums', 'artists', 'downloaded']
  // used to remember which oval is selected
  const [activeTab, setActiveTab] = useState('playlists')

  // thhe look of the ovals as a function, because the look depends on whether the oval is the active one
  const chip = (active) => `shrink-0 rounded-[25px] px-[15px] py-[6px] text-[13px] capitalize cursor-pointer transition-all duration-300 ease-in-out ${active ? 'bg-green-500 text-black font-semibold' : 'bg-[var(--grayed)] text-white'}`

  //a row that scrolls sideways (overflow-x-auto) and hides the scrollbar
  const scrollRow = 'flex items-center gap-[8px] overflow-x-auto [&::-webkit-scrollbar]:hidden [scrollbar-width:none]'

  return (
    //returns two designs (desktop and mobile). 
    <div>
      {/* Desktop sidebar that is hidden on mobile*/}
      <div className="h-full max-md:hidden">
        <div className="bg-[var(--sidebar-gray)] h-full flex flex-col gap-[15px] text-gray-300 w-[320px] px-[20px] py-[30px] rounded-[10px]">
          <div className='flex flex-col gap-[10px] shrink-0'>
            {/* heading */}
            <div className="flex justify-between w-full items-center group cursor-pointer">
              <div className="flex gap-[10px] items-center group cursor-pointer">
                <ListCollapse size={20} className='group-hover:animate-[slide-in_0.3s_ease-out_forwards] hidden group-hover:block' />
                <h3 className="font-semibold capitalize group-hover:text-white group-hover:transition-all hover:duration-300 hover:ease-in-out">your library</h3>

              </div>
              <div className="flex items-center gap-[5px]">
                <button className="bg-[var(--grayed)] hover:bg-[var(--grayed-2)] h-[35px] w-[35px] flex justify-center items-center rounded-full cursor-pointer transition-all duration-300 ease-in-out">
                  <Plus size={20} className='text-gray-300 hover:text-white' />
                </button>

                <button className="hover:bg-[var(--grayed-2)] h-[35px] w-[35px] flex justify-center items-center cursor-pointer rounded-full transition-all duration-300 ease-in-out">
                  <Minimize2 size={18} className='text-gray-300 hover:text-white' />
                </button>


              </div>

            </div>

            {/* playlist, artist, albums*/}
            <div className="flex justify-center items-center gap-[7px]">
              <button className='bg-[var(--grayed)] hover:bg-[var(--grayed-2)] cursor-pointer capitalize hover:text-white w-fit px-[20px] py-[7px] text-[14px] transition-all duration-300 ease rounded-[20px]'>playlists</button>
              <button className='bg-[var(--grayed)] hover:bg-[var(--grayed-2)] cursor-pointer capitalize hover:text-white w-fit px-[20px] py-[7px] text-[14px] transition-all duration-300 ease rounded-[20px]'>artists</button>
              <button className='bg-[var(--grayed)] hover:bg-[var(--grayed-2)]cursor-pointer capitalize hover:text-white w-fit px-[20px] py-[7px] text-[14px] transition-all duration-300 ease rounded-[20px]'>albums</button>
            </div>

            {/* search form */}
            <div className="flex items-center justify-between w-full gap-[30px]">
              <form
                ref={searchRef}
                className={`flex gap-[5px] items-center flex-1 py-[5px] ${searchLibrary ? 'px-[10px] bg-[var(--grayed)] rounded-[5px] animate-[slide-in_0.3s_ease-out_forwards]' : ''}`}>
                <span className="hover:bg-[var(--grayed-2)] flex items-center justify-center p-[7px] rounded-full">
                  <SearchIcon
                    onClick={() => {
                      setSearchLibrary(true)
                    }}
                    size={18}
                    // animate-[slide-in_0.3s_ease-out_forwards]
                    className='hover:text-white cursor-pointer' />
                </span>

                <input type="search" name="" id="" className={`[&::-webkit-search-cancel-button]:appearance-none w-full text-[13px] outline-none ${searchLibrary ? 'block' : 'hidden'}`} placeholder='Search in your library' />
              </form>

              <div className="flex items-center gap-[7px] ">
                <p className={`font-light capitalize text-[13px] text-gray-300 ${searchLibrary ? 'hidden' : 'block'}`}>recents</p>
                <TableOfContents size={18} />
              </div>
            </div>
          </div>


          {/* playlists and artist top artist from the playlist */}
          <div className="flex flex-col gap-[10px] flex-1 min-h-0 overflow-y-auto">

            {/* each playlist */}
            <div className="hover:bg-[var(--grayed)] group flex gap-[10px] items-center cursor-pointer p-[7px] rounded-[5px]">
              <div className="relative h-[50px] w-[50px] overflow-hidden shrink-0 rounded-[5px]">
                <img src={playlistImg} alt="" className='h-full w-full object-cover' />
                {/* hover overlay */}
                <div className="absolute inset-0 bg-black/50 flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Play size={20} fill="white" className="text-white" />
                </div>
              </div>

              <div className="flex flex-col gap-[3px] min-w-[0px]">
                <p className="uppercase text-white truncate">igbo princess</p>
                <span className="text-sm truncate capitalize">Playlist . Princessa Oluchi Prince-Okonye</span>
              </div>
            </div>

            {/* liked songs */}
            <div
              onClick={() => {
                navigate('/collection/liked-songs')
              }}
              className="hover:bg-[var(--grayed)] group flex gap-[10px] items-center p-[7px] rounded-[5px] cursor-pointer">
              <div className="relative h-[50px] w-[50px] shrink-0 flex items-center justify-center rounded-[5px] bg-linear-to-b from-violet-900 to-teal-500">
                <Heart fill="white" className='text-white' />

                {/* overlay */}
                <div className="absolute inset-0 bg-black/50 flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Play size={20} fill="white" className="text-white" />
                </div>
              </div>

              <div className="flex flex-col gap-[3px] min-w-[0px]">
                <p className="uppercase text-white truncate">igbo princess</p>
                <span className="text-sm truncate capitalize">Playlist . Princessa Oluchi Prince-Okonye</span>
              </div>
            </div>

            {/*each artist*/}
            <div className="hover:bg-[var(--grayed)] group flex gap-[10px] items-center cursor-pointer p-[7px] rounded-[5px]">
              <div className="relative h-[50px] w-[50px] overflow-hidden shrink-0 rounded-full">
                <img src={artist} alt="" className='h-full w-full object-cover' />
                {/* hover overlay */}
                <div className="absolute inset-0 bg-black/50 flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Play size={20} fill="white" className="text-white" />
                </div>
              </div>

              <div className="flex flex-col gap-[3px] min-w-[0px]">
                <p className="capitalize text-white truncate">kizz daniel</p>
                <span className="text-sm truncate capitalize">Artist</span>
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* Mobile 'your library page'*/}

      <div className="hidden max-md:flex flex-col h-full w-full text-gray-300">

        {/* top avatar and "your library" on the left, search and + on the right */}
        <div className="shrink-0 flex items-center justify-between p-[15px]">
          <div className="flex items-center gap-[12px]">
            <div className="h-[35px] w-[35px] shrink-0 overflow-hidden rounded-full">
              <img src={avatar} alt="" className='w-full h-full object-cover' />
            </div>
            <h3 className="text-white text-[22px] font-bold capitalize">your library</h3>
          </div>

          <div className="flex items-center gap-[20px]">
            <SearchIcon color='white' size={22} className='cursor-pointer' />
            <Plus color='white' size={22} className='cursor-pointer' />
          </div>
        </div>

        {/* the ovals */}
        <div className={`${scrollRow} shrink-0 px-[15px] pb-[15px]`}>
          {libraryTabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={chip(activeTab === tab)}>
              {tab}
            </button>
          ))}
        </div>

        {/* recents */}
        <div className="shrink-0 flex items-center gap-[7px] px-[15px] pb-[10px]">
          <TableOfContents size={18} />
          <p className="font-light capitalize text-[13px] text-gray-300">recents</p>
        </div>

        {/* the list */}
        <div className="flex flex-col gap-[10px] flex-1 min-h-0 overflow-y-auto px-[8px] pb-[10px]">

          {/* each playlist */}
          <div className="active:bg-[var(--grayed)] flex gap-[10px] items-center cursor-pointer p-[7px] rounded-[5px]">
            <div className="h-[50px] w-[50px] overflow-hidden shrink-0 rounded-[5px]">
              <img src={playlistImg} alt="" className='h-full w-full object-cover' />
            </div>

            <div className="flex flex-col gap-[3px] min-w-0">
              <p className="uppercase text-white break-words">igbo princess</p>
              <span className="text-sm capitalize break-words">Playlist . Princessa Oluchi Prince-Okonye</span>
            </div>
          </div>

          {/* liked songs */}
          <div
            onClick={() => {
              navigate('/collection/liked-songs')
            }}
            className="active:bg-[var(--grayed)] flex gap-[10px] items-center p-[7px] rounded-[5px] cursor-pointer">
            <div className="h-[50px] w-[50px] shrink-0 flex items-center justify-center rounded-[5px] bg-linear-to-b from-violet-900 to-teal-500">
              <Heart fill="white" className='text-white' />
            </div>

            <div className="flex flex-col gap-[3px] min-w-0">
              <p className="uppercase text-white break-words">igbo princess</p>
              <span className="text-sm capitalize break-words">Playlist . Princessa Oluchi Prince-Okonye</span>
            </div>
          </div>

          {/*each artist*/}
          <div className="active:bg-[var(--grayed)] flex gap-[10px] items-center cursor-pointer p-[7px] rounded-[5px]">
            <div className="h-[50px] w-[50px] overflow-hidden shrink-0 rounded-full">
              <img src={artist} alt="" className='h-full w-full object-cover' />
            </div>

            <div className="flex flex-col gap-[3px] min-w-0">
              <p className="capitalize text-white break-words">kizz daniel</p>
              <span className="text-sm capitalize">Artist</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar