import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { ChevronDown, ChevronLeft, Ellipsis, ListCollapse, Minimize2 } from 'lucide-react'
import Sidebar from './Sidebar'
import Navbar, { BottomNav } from './Navbar'
import MusicSidebar from './MusicSidebar'
import MusicStatusbar from './MusicStatusbar'
import { usePlayer } from '../context/PlayerContext'

const Dashboard = () => {

  //a state for checking if the song playing at the right hand side is open or not
  const [openSong, setOpenSong] = useState(false);
  const openingSong = () => {
    setOpenSong(false)
  }

  // the name shown at the top of the right panel. The desktop search sets it to 'search results'
  const [panelTitle, setPanelTitle] = useState('liked songs')

  // given to the Navbar: the desktop search calls this when you pick a song, and the right panel opens
  const handleOpenSong = (title) => {
    if (title) setPanelTitle(title)
    setOpenSong(true)
  }

  // the music status bar now shows when a song has really been played.
  // currentTrack comes from the player (PlayerContext.jsx). It is null until you play something
  const { currentTrack } = usePlayer()

  // Mobile state for the full screen player.
  const [playerOpen, setPlayerOpen] = useState(false)


  return (
    // h-dvh instead of h-screen: on phones, h-screen is taller than the visible area (the browser's address bar takes space),
    // which can push the bottom navbar out of view. dvh = the real visible height
    <div className="h-dvh flex flex-col bg-black">
      <Navbar onOpenSong={handleOpenSong} />

      {/* everything under the navbar */}
      <div className="flex flex-1 min-h-0 px-[7px] max-md:p-0 py-[7px]">
        <div className="h-full max-md:hidden">
          <Sidebar />
        </div>

        <main className="flex flex-1 gap-[10px] min-w-0 min-h-0 overflow-hidden px-[10px] max-md:px-0">
          <div className={`h-full min-w-0 max-md:w-full ${openSong ? 'w-[60%]' : 'w-[95%]'} overflow-y-auto overscroll-contain rounded-[10px] max-md:rounded-[0px]`}>
            {/* openSong is passed down so any page can use it */}
            <Outlet context={{ openSong }} />
          </div>

          {/*opening song*/}
          <div className="group max-md:hidden overflow-y-auto flex-1 flex items-center bg-[var(--sidebar-gray)]">
            {openSong ?
              <div className="flex flex-col gap-[15px] h-full text-white p-[20px] w-full">
                {/* playlist name from which song came from header */}
                <div className="flex w-full justify-between items-center group cursor-pointer">
                  <div className="group flex items-center gap-[7px] cursor-pointer">
                    <ListCollapse
                      onClick={openingSong}
                      className='hidden group-hover:block group-hover:animate-[slide-in_0.3s_ease-out_forwards]' size={18} />
                    <h3 className="text-white font-semibold capitalize">{panelTitle}</h3>
                  </div>

                  <div className="flex items-center gap-[15px]">
                    <Ellipsis className='text-gray-300 hover:text-white cursor-pointer hover:scale-105' />
                    <Minimize2 size={15} className='text-gray-300 hover:text-white hover:scale-105 transition-all duration-300 ease' />
                  </div>
                </div>

                <MusicSidebar />

              </div>

              :
              <ChevronLeft
                size={28}
                onClick={() => [
                  setOpenSong(true)
                ]}
                className="text-gray-300 transition-all duration-100 ease-out group-hover:text-white group-hover:scale-115 cursor-pointer"
              />
            }

          </div>
        </main>
      </div>

      {/* the status bar and the bottom navbar are stacked here. They are outside the scrolling part,
          so they stay in place and nothing is hidden behind them */}
      {currentTrack && <MusicStatusbar onOpenPlayer={() => setPlayerOpen(true)} />}
      <BottomNav />

      {/* The full screen player on mobile. It only exists when playerOpen is true.*/}
      {playerOpen && (
        <div className="hidden max-md:flex flex-col fixed inset-0 z-[60] bg-[var(--sidebar-gray)] text-white p-[20px] overflow-y-auto animate-[slide-up_0.3s_ease-out_forwards]">

          {/* top of the full screen player */}
          <div className="flex items-center mb-[15px]">
            {/* left*/}
            <div className="flex-1" />

            {/* middle */}
            <h3 className="flex-1 min-w-0 text-center font-semibold capitalize truncate">liked songs</h3>

            {/* right*/}
            <div className="flex-1 flex items-center justify-end gap-[15px]">
              <Ellipsis className="text-gray-300 cursor-pointer" />
              {/* tapping the chevron sets playerOpen to false, so this whole box disappears and you are back to the normal screen */}
              <ChevronDown size={26} onClick={() => setPlayerOpen(false)} className="cursor-pointer" />
            </div>
          </div>

          {/* the same MusicSidebar you use on deskop */}
          <MusicSidebar />
        </div>
      )}

    </div>
  )
}

export default Dashboard