import { ArrowDown, ArrowDown01Icon, ChevronLeft, CircleAlertIcon, CircleArrowDown, Clock, Download, Ellipsis, EllipsisIcon, Heart, List, Pause, Play, Plus, Repeat, Search, Shuffle } from 'lucide-react'
import React, { useState } from 'react'
import { useParams, useOutletContext, NavLink, useNavigate } from 'react-router-dom'
import avatar from '../images/avatar.jpeg'
import album from '../images/missing-piece.jpeg'
import albumCover from '../images/music-cover.jpeg'

const CollectionDetails = () => {

  const { type } = useParams() //type is from the routes and we are getting the parameter
  const title = type.replace(/-/g, ' ')
  const { openSong } = useOutletContext() //context object from the dashboard
  const songs = [
    { id: 1, title: 'MiSSIN PIECE', album: 'STARLIFE', dateAdded: '2 weeks ago', duration: '2:45', artist: 'Victony' },
    { id: 2, title: 'All For You', album: 'Love & Light', dateAdded: '2 weeks ago', duration: '2:38', artist: 'Victony', cover: albumCover },
  ]
  //for the pipe operator that will show when you hover the header in the table
  const dividerClass = "h-[16px] w-px bg-gray-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
  const [activeSong, setActiveSong] = useState(null)

  const navigate = useNavigate()

  const [play, setPlay] = useState(false)

  const musicCategories = [
    'love', 'afrobeats', 'pop rap', 'pop', 'dance', 'hip hop', 'children\'s music'
    , 'nolstagia', 'beats', 'chill', 'smooth', 'slow', 'calm', 'soft', 'club'
  ]

  const [ellipsis, setEllipsis] = useState(false)

  return (
    <div className='w-full overflow-y-auto h-full'>
      {/* Desktop Details*/}
      <div className='w-full h-full max-md:hidden'>
        {/* header part */}
        <div className="flex items-end gap-[20px] border-b-[0.11px] border-black p-[30px] bg-[var(--purple-bg2)]">
          {/*liked songs diagram*/}
          <div className={`${openSong ? 'h-[150px] w-[150px]' : 'h-[250px] w-[250px]'} bg-linear-to-b from-purple-600 to-teal-500 flex items-center justify-center rounded-[5px]`}>
            <Heart fill='white' size={60} color='white' />
          </div>
          <div className="flex flex-col">
            <p className="font-light leading-0 capitalize text-gray-200 text-[15px]">playlist</p>
            <h1 className={`font-black text-gray-200 ${openSong ? 'text-[60px]' : 'text-[90px]'} capitalize`}>{title}</h1>
            <div className="flex gap-[10px] items-center">
              <div className="flex gap-[3px] items-center">
                <div className={`h-[30px] w-[30px] ${openSong ? 'h-[20px] w-[30px]' : 'h-[30px] w-[30px]'} overflow-hidden rounded-full`}>
                  <img src={avatar} alt="" className="w-full h-full object-cover" />
                </div>
                <p className={`${openSong ? 'text-[12px]' : 'text-[14px]'} font-bold text-gray-200 capitalize`}>Princessa Oluchi Prince-Okonye</p>

              </div>

              <p className={`${openSong ? 'text-[12px]' : 'text-[14px]'} text-gray-400 font-light `}>• 391 songs, about 20 hours.</p>
            </div>
          </div>

        </div>

        {/*play icon, reshuffle, download and list as */}

        <div className="flex flex-col gap-[20px] p-[30px] h-full bg-linear-to-b from-[var(--purple-bg)] to-[var(--sidebar-gray)]">
          <div className="flex justify-between w-full items-center ">
            <div className="flex items-center gap-[20px]">
              {/* play*/}
              <div className="rounded-full h-[50px] w-[50px] flex items-center justify-center bg-green-500 hover:scale-105 hover:bg-green-400 cursor-pointer transition-all duration-300 ease">
                <Play fill='black' className='text-black' size={18} />
              </div>
              <Shuffle className='hover:scale-105 transition-all text-gray-400 hover:text-white cursor-pointer' size={30} />
              <CircleArrowDown className='text-gray-400 hover:text-white cursor-pointer' size={30} />
            </div>

            <div className="flex items-center group cursor-pointer gap-[7px]">
              <span className="font-light text-sm text-gray-300 group-hover:text-white capitalize">
                list
              </span>
              <List className='text-gray-300 group-hover:text-white' size={18} />
            </div>

          </div>

          {/* the table */}
          <table className="w-full table-fixed text-[14px]">

            {/* header: hover on the row to see the | dividers */}
            <thead className='w-full'>
              <tr className="group text-gray-400">
                <th className="w-[50px] px-[16px] py-[8px] text-left font-normal">#</th>
                <th className="w-[45%] px-[16px] py-[8px] text-left font-normal">Title</th>

                <th className="py-[8px] px-[5px] text-left font-normal">
                  <div className="flex items-center gap-[10px]">
                    <span className={dividerClass} />
                    Album
                  </div>
                </th>

                {/* hidden when the song side is open */}
                {!openSong && (
                  <th className="px-[5px] text-left font-normal">
                    <div className="flex items-center gap-[10px]">
                      <span className={dividerClass} />
                      Date added
                    </div>
                  </th>
                )}

                <th className="py-[8px] font-normal">
                  <div className="flex items-center justify-between gap-[10px] pr-[20px]">
                    <span className={dividerClass} />
                    <Clock size={16} />
                  </div>
                </th>
              </tr>
            </thead>

            {/* song rows */}
            <tbody>
              {songs.map((song, index) => (
                <tr
                  key={song.id}
                  onClick={() => setActiveSong(song.id)}
                  className={`${activeSong === song.id ? 'bg-[var(--purple-bg)]' : ''} 'bg-[var(--purple-bg2)]':''} cursor-pointer group text-gray-400 hover:bg-[var(--purple-dark)] hover:text-white transition-all duration-300 [&>td:first-child]:rounded-l-[5px] [&>td:last-child]:rounded-r-[5px]`}
                >
                  <td className="w-[48px] px-[16px] py-[10px]">
                    <div className="flex items-center justify-center">
                      <span className="group-hover:hidden">{index + 1}</span>
                      <Play size={20} fill="white" color="white" className="hidden group-hover:block" />
                    </div>
                  </td>

                  <td className="px-[16px] py-[8px] text-white font-semibold">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-[50px] w-[50px] shrink-0 overflow-hidden rounded">
                        <img
                          src={song.cover || album}
                          alt={song.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col items-start min-w-0">
                        <p className="text-[14px] capitalize truncate w-full">{song.title}</p>
                        {song.artist && (
                          <span className="text-[14px] text-gray-400 font-normal truncate w-full">
                            {song.artist}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-[16px] py-[8px] capitalize truncate max-w-[180px]">{song.album}</td>
                  {!openSong && <td className="px-[16px] py-[8px] truncate">{song.dateAdded}</td>}
                  <td className="px-[16px] py-[8px] text-right">{song.duration}</td>
                </tr>

              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Mobile View Details*/}

      {ellipsis && (
        <div className="fixed inset-0 z-30 bg-black/60">
          <div className="fixed inset-x-0 bottom-[60px] z-40 h-[50dvh] bg-[var(--grayed)] rounded-t-[20px] px-[20px] py-[25px] flex flex-col gap-[25px] animate-[slide-up_0.3s_ease-out_forwards]">
            <div className="flex items-center gap-[10px]">
              <div className="h-[50px] w-[50px] overflow-hidden">
                <img src={albumCover} alt="" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-sm text-gray-200">All For You</h3>
                <span className="flex gap-[3px]">
                  <p className="text-xs text-gray-400">Victony</p>
                  <p className="text-xs text-gray-400">.Love & Light</p>

                </span>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="max-md:block hidden">
        {/* top side/header */}
        <div className="flex flex-col h-auto w-full p-[20px] gap-[30px] bg-linear-to-b from-blue-600 to-[var(--purple-bg)]">
          <div className="flex flex-col gap-[15px]">
            <span
              onClick={() => {
                navigate('/library')
              }}
              className="group group-hover:scale-105 transition-all duration-300 ease cursor-pointer h-[40px] w-[40px] rounded-full bg-white/20 backdrop-blur-lg border border-white/10 flex items-center justify-center">
              <ChevronLeft size={30} color='white' />
            </span>

            <form action="" className='flex justify-between gap-[20px] w-full'>
              <span className='p-[10px] flex items-center gap-[5px] w-[80%] bg-white/20 rounded-[5px] text-xs'>
                <Search size={18} color='white' className='' />
                <input type="search" name="" id="" className='flex-1 outline-none [&::-webkit-search-cancel-button]:appearance-none text-white font-semibold' placeholder={`Find in ${title}`} />

              </span>
              <button className='flex-1 cursor-pointer bg-white/20 rounded-[5px] text-xs capitalize text-white'>sort</button>
            </form>
          </div>


          <div className="flex flex-col gap-[12px]">
            <div className="flex flex-col gap-[3px]">
              <h3 className="text-[18px] text-white font-semibold capitalize">{title}</h3>
              <p className="text-xs text-gray-400">389 songs</p>
            </div>

            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-[30px]">
                <div className="h-[50px] w-[30px] overflow-hidden border-blue-400 border-[1px] rounded-[5px]">
                  <img src={album} alt="" className="h-full w-full object-cover" />
                </div>
                <span className="flex items-center justify-center rounded-full h-[25px] w-[25px] bg-green-500">
                  <ArrowDown size={15} className='font-semibold' />
                </span>
              </div>

              <div className="flex items-center gap-[20px]">
                <Shuffle className='text-gray-400 hover:text-gray-300 cursor-pointer' />
                <span
                  onClick={() => {
                    setPlay(!play)
                  }}
                  className="group flex items-center justify-center rounded-full h-[50px] w-[50px] bg-green-500">
                  {play ? <Pause fill='black' color='black' /> : <Play fill='black' color='black' />}
                </span>
              </div>

            </div>


          </div>

        </div>

        {/* main side*/}
        <div className="p-[20px] flex flex-col gap-[25px]">
          <div className="overflow-x-auto">
            <div className="flex gap-[10px] items-center">
              {musicCategories.map((music) => (
                <button key={music.id}
                  className="text-xs shrink-0 text-gray-200 w-fit p-[10px] bg-gray-800 rounded-[25px] capitalize">{music}
                </button>

              ))
              }
            </div>

          </div>

          {/* songs for this particular collection */}
          <div className="flex flex-col gap-[10px]">
            {/* add songs to this particular playlist*/}
            <div className="group flex items-center gap-[10px]">
              <span className="flex items-center justify-center bg-gray-900 h-[50px] w-[50px]">
                <Plus color='gray' size={30} />
              </span>
              <p className="text-sm text-gray-200">Add songs</p>
            </div>

            {/* the songs*/}
            <div className="flex w-full flex-col gap-[10px]">
              {songs.map((song) => (
                <div key={song.id} className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-[10px]">
                    <div className="h-[50px] w-[50px] overflow-hidden">
                      <img src={song.cover} alt="" />
                    </div>
                    <div className="flex flex-col">
                      <h3 className="text-sm text-gray-200">{song.title}</h3>
                      <span className="flex gap-[3px]">
                        <span className="flex items-center justify-center rounded-full h-[15px] w-[15px] bg-green-500">
                          <ArrowDown size={10} className='font-semibold' />
                        </span>
                        <p className="text-xs text-gray-400">{song.artist}</p>

                      </span>
                    </div>
                  </div>
                  <Ellipsis
                    onClick={() => {
                      setEllipsis(true)
                    }}
                    className='text-gray-400' />
                </div>

              )

              )}
            </div>
          </div>


        </div>

      </div>



    </div>
  )
}

export default CollectionDetails