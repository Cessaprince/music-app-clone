// src/pages/Search.jsx
// The mobile Search page. It has two modes:
//  1. nothing typed  -> a grid of category cards + two rows that scroll sideways (albums and podcast episodes)
//  2. 2+ letters typed -> search results (songs, artists, albums) from the music API
// The top part (your avatar, the word "Search" and the camera) is NOT here: it lives in Navbar.jsx
// because it is part of the mobile top navbar.

import React, { useState } from 'react'
import { Pause, Play, Search as SearchIcon, X } from 'lucide-react'
// images you already use on other pages. We reuse them instead of adding new ones
import musicCover from '../images/music-cover.jpeg'
import albumCover from '../images/album-cover.jpeg'
import albumCover2 from '../images/album-cover-2.jpeg'
import missingPiece from '../images/missing-piece.jpeg'
import musician from '../images/musician.jpeg'
import { useAsyncData, useDebouncedValue } from '../hooks/useAsyncData'
import { getAlbumTracks, getFeaturedAlbums, getFeaturedEpisodes, searchEverything } from '../api/musicApi'
import { usePlayer } from '../context/PlayerContext'
import { useToast } from '../context/ToastContext'

// change the section names here if you want different ones
const ALBUMS_TITLE = 'Albums to explore'
const EPISODES_TITLE = 'Podcast episodes for you'

// the colourful cards. "term" is what gets searched when you tap the card
const categories = [
  { id: 'music', title: 'Music', color: 'bg-pink-600', image: musicCover, term: 'afrobeats' },
  { id: 'podcasts', title: 'Podcasts', color: 'bg-teal-800', image: musician, term: 'podcast' },
  { id: 'audiobooks', title: 'Audiobooks', color: 'bg-blue-600', image: missingPiece, term: 'audiobook' },
  { id: 'live', title: 'Live Events', color: 'bg-purple-600', image: albumCover2, term: 'live' },
]

// if a picture from the API fails to load, one of your own pictures takes its place
const fallbackCovers = [albumCover, albumCover2, musicCover, missingPiece]
const fallbackFor = (i) => fallbackCovers[i % fallbackCovers.length]
const onImageError = (fallback) => (e) => {
  e.currentTarget.onerror = null // stops an endless loop if the fallback also fails
  e.currentTarget.src = fallback
}

/* ------------------------------------------------------------------ */
/* small pieces used below                                             */
/* ------------------------------------------------------------------ */

const SectionTitle = ({ children }) => (
  <h3 className="px-[15px] text-[18px] font-bold text-gray-100">{children}</h3>
)

// grey pulsing boxes shown while the data loads
const CardSkeletons = ({ tall }) => (
  <div className="flex gap-[10px] overflow-x-auto px-[15px] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
    {[0, 1, 2].map((n) => (
      <div key={n} className={`shrink-0 animate-pulse rounded-[8px] bg-[var(--grayed)] ${tall ? 'h-[220px] w-[150px]' : 'h-[140px] w-[140px]'}`} />
    ))}
  </div>
)

const RowSkeletons = () => (
  <div className="flex flex-col gap-[12px] px-[15px]">
    {[0, 1, 2, 3, 4].map((n) => (
      <div key={n} className="flex animate-pulse items-center gap-[12px]">
        <div className="h-[48px] w-[48px] rounded-[4px] bg-[var(--grayed)]" />
        <div className="flex flex-col gap-[6px]">
          <div className="h-[12px] w-[140px] rounded bg-[var(--grayed)]" />
          <div className="h-[10px] w-[90px] rounded bg-[var(--grayed)]" />
        </div>
      </div>
    ))}
  </div>
)

// shown when a request fails. "Try again" runs the request again
const ErrorBlock = ({ onRetry }) => (
  <div className="mx-[15px] flex flex-col items-start gap-[10px] rounded-[8px] bg-[var(--grayed)] p-[15px]">
    <p className="text-[13px] text-gray-100">We couldn't load this right now. Check your connection and try again.</p>
    <button onClick={onRetry} className="cursor-pointer rounded-[25px] bg-green-500 px-[15px] py-[6px] text-[13px] font-semibold text-black">
      Try again
    </button>
  </div>
)

const EmptyBlock = ({ children }) => <p className="px-[15px] text-[13px] text-gray-500">{children}</p>

// a tall card with the picture as the background and the text on top at the bottom
const AlbumCard = ({ album, index, busy, onOpen }) => (
  <button
    onClick={() => onOpen(album)}
    className={`relative h-[220px] w-[150px] shrink-0 cursor-pointer overflow-hidden rounded-[8px] text-left transition-opacity duration-300 ${busy ? 'opacity-60' : ''}`}>
    <img src={album.cover || fallbackFor(index)} onError={onImageError(fallbackFor(index))} alt="" className="absolute inset-0 h-full w-full object-cover" />
    {/* dark fade at the bottom so the white text can always be read */}
    <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent" />
    <div className="absolute bottom-0 flex w-full flex-col gap-[2px] p-[10px]">
      <p className="line-clamp-2 text-[14px] font-bold text-gray-100">{album.title}</p>
      <p className="truncate text-[12px] text-gray-200">{album.artist}</p>
    </div>
  </button>
)

// a square cover with the title under it
const EpisodeCard = ({ episode, index, active, onPlay }) => (
  <button onClick={() => onPlay(episode)} className="w-[140px] shrink-0 cursor-pointer text-left">
    <div className="relative h-[140px] w-[140px] overflow-hidden rounded-[8px]">
      <img src={episode.cover || fallbackFor(index + 1)} onError={onImageError(fallbackFor(index + 1))} alt="" className="h-full w-full object-cover" />
      {active && (
        <span className="absolute bottom-[6px] right-[6px] flex h-[28px] w-[28px] items-center justify-center rounded-full bg-green-500">
          <Pause size={14} fill="black" color="black" />
        </span>
      )}
    </div>
    <p className={`mt-[6px] line-clamp-2 text-[13px] font-semibold ${active ? 'text-green-500' : 'text-gray-100'}`}>{episode.title}</p>
    <p className="truncate text-[12px] text-gray-500">{episode.artist}</p>
  </button>
)

// one line of the results list: a picture, two lines of text and an optional icon on the right
const ResultRow = ({ image, round, fallback, title, subtitle, active, icon, onClick }) => (
  <button onClick={onClick} className="flex w-full cursor-pointer items-center gap-[12px] rounded-[6px] px-[15px] py-[6px] text-left active:bg-[var(--grayed)]">
    <img
      src={image || fallback}
      onError={onImageError(fallback)}
      alt=""
      className={`h-[48px] w-[48px] shrink-0 object-cover ${round ? 'rounded-full' : 'rounded-[4px]'}`}
    />
    <div className="min-w-0 flex-1">
      <p className={`truncate text-[14px] font-semibold ${active ? 'text-green-500' : 'text-gray-100'}`}>{title}</p>
      <p className="truncate text-[12px] text-gray-500">{subtitle}</p>
    </div>
    {icon}
  </button>
)

/* ------------------------------------------------------------------ */
/* the page                                                            */
/* ------------------------------------------------------------------ */

const Search = () => {
  const { playTrack, currentTrack, isPlaying } = usePlayer()
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [busyAlbumId, setBusyAlbumId] = useState(null) // the album we are loading tracks for

  const cleanQuery = query.trim()
  // we wait until you stop typing for half a second before calling the API
  const debouncedQuery = useDebouncedValue(cleanQuery, 500)

  // showResults: are we in "search mode"?
  const showResults = cleanQuery.length >= 2
  // waiting: you typed something new, but the delay hasn't finished yet
  const waiting = showResults && cleanQuery !== debouncedQuery

  // 3 separate loads. If one fails, the others still show
  const results = useAsyncData(
    () => (debouncedQuery.length >= 2 ? searchEverything(debouncedQuery) : Promise.resolve(null)),
    [debouncedQuery]
  )
  const albums = useAsyncData(getFeaturedAlbums, [])
  const episodes = useAsyncData(getFeaturedEpisodes, [])

  // tapping an album loads its tracks and plays the first one
  const handleOpenAlbum = async (album) => {
    setBusyAlbumId(album.id)
    try {
      const tracks = await getAlbumTracks(album.id)
      if (!tracks.length) {
        toast.info('No audio is available for this album')
      } else {
        playTrack(tracks[0], tracks)
      }
    } catch {
      toast.error("Couldn't load this album. Try again.")
    } finally {
      setBusyAlbumId(null)
    }
  }

  const isCurrent = (track) => currentTrack?.id === track.id
  const isCurrentAndPlaying = (track) => isCurrent(track) && isPlaying

  return (
    // hidden max-md:flex -> this page only shows on mobile
    <div className="hidden max-md:flex min-h-full flex-col gap-[22px] bg-black pb-[20px] pt-[5px]">

      {/* the search box */}
      <div className="relative mx-[15px]">
        <SearchIcon size={22} color="black" className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What do you want to play?"
          className="h-[48px] w-full rounded-[8px] bg-white pl-[46px] pr-[44px] text-[14px] font-semibold text-black outline-none placeholder:text-gray-600"
        />
        {/* the x clears the box (only shows when something is typed) */}
        {query && (
          <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-[12px] top-1/2 -translate-y-1/2 cursor-pointer">
            <X size={20} color="black" />
          </button>
        )}
      </div>

      {showResults ? (
        /* ------------------------- MODE 2: results ------------------------- */
        <div className="flex flex-col gap-[22px]">
          {waiting || results.loading ? (
            <RowSkeletons />
          ) : results.error ? (
            <ErrorBlock onRetry={results.reload} />
          ) : results.data && !results.data.songs.length && !results.data.artists.length && !results.data.albums.length ? (
            <EmptyBlock>Nothing found for "{debouncedQuery}". Try another word.</EmptyBlock>
          ) : (
            results.data && (
              <>
                {results.data.songs.length > 0 && (
                  <section className="flex flex-col gap-[6px]">
                    <SectionTitle>Songs</SectionTitle>
                    {results.data.songs.map((song) => (
                      <ResultRow
                        key={song.id}
                        image={song.cover}
                        fallback={albumCover}
                        title={song.title}
                        subtitle={`${song.artist} . ${song.duration}`}
                        active={isCurrent(song)}
                        // the song plays and the other results become its queue (next / previous)
                        onClick={() => playTrack(song, results.data.songs)}
                        icon={
                          isCurrentAndPlaying(song)
                            ? <Pause size={18} fill="white" color="white" className="shrink-0" />
                            : <Play size={18} fill="white" color="white" className="shrink-0" />
                        }
                      />
                    ))}
                  </section>
                )}

                {results.data.artists.length > 0 && (
                  <section className="flex flex-col gap-[6px]">
                    <SectionTitle>Artists</SectionTitle>
                    {results.data.artists.map((artist) => (
                      <ResultRow
                        key={artist.id}
                        round
                        image={musician}
                        fallback={musician}
                        title={artist.name}
                        subtitle={artist.genre ? `Artist . ${artist.genre}` : 'Artist'}
                        // tapping an artist searches for their songs
                        onClick={() => setQuery(artist.name)}
                      />
                    ))}
                  </section>
                )}

                {results.data.albums.length > 0 && (
                  <section className="flex flex-col gap-[6px]">
                    <SectionTitle>Albums</SectionTitle>
                    {results.data.albums.map((album, i) => (
                      <ResultRow
                        key={album.id}
                        image={album.cover}
                        fallback={fallbackFor(i)}
                        title={album.title}
                        subtitle={`Album . ${album.artist}`}
                        onClick={() => handleOpenAlbum(album)}
                      />
                    ))}
                  </section>
                )}
              </>
            )
          )}
        </div>
      ) : (
        /* ------------------------ MODE 1: browse ------------------------ */
        <>
          {/* the category cards: 2 columns */}
          <div className="grid grid-cols-2 gap-[10px] px-[15px]">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setQuery(category.term)}
                className={`relative h-[100px] cursor-pointer overflow-hidden rounded-[8px] p-[12px] text-left transition-transform duration-300 active:scale-95 ${category.color}`}>
                <span className="text-[16px] font-bold text-white">{category.title}</span>
                {/* the picture sits at the bottom right, tilted, and goes slightly past the edge of the card */}
                <img
                  src={category.image}
                  alt=""
                  className="absolute -bottom-[8px] -right-[10px] h-[70px] w-[70px] rotate-[25deg] rounded-[4px] object-cover shadow-lg"
                />
              </button>
            ))}
          </div>

          {/* ROW 1: albums. Cards are 150px wide, so on a phone the next card is cut off at the edge, which tells you it scrolls */}
          <section className="flex flex-col gap-[10px]">
            <SectionTitle>{ALBUMS_TITLE}</SectionTitle>
            {albums.loading ? (
              <CardSkeletons tall />
            ) : albums.error ? (
              <ErrorBlock onRetry={albums.reload} />
            ) : albums.data?.length ? (
              <div className="flex gap-[10px] overflow-x-auto overscroll-x-contain px-[15px] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                {albums.data.map((album, i) => (
                  <AlbumCard key={album.id} album={album} index={i} busy={busyAlbumId === album.id} onOpen={handleOpenAlbum} />
                ))}
              </div>
            ) : (
              <EmptyBlock>No albums to show right now.</EmptyBlock>
            )}
          </section>

          {/* ROW 2: podcast episodes */}
          <section className="flex flex-col gap-[10px]">
            <SectionTitle>{EPISODES_TITLE}</SectionTitle>
            {episodes.loading ? (
              <CardSkeletons />
            ) : episodes.error ? (
              <ErrorBlock onRetry={episodes.reload} />
            ) : episodes.data?.length ? (
              <div className="flex gap-[10px] overflow-x-auto overscroll-x-contain px-[15px] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                {episodes.data.map((episode, i) => (
                  <EpisodeCard
                    key={episode.id}
                    episode={episode}
                    index={i}
                    active={isCurrentAndPlaying(episode)}
                    onPlay={(ep) => playTrack(ep, episodes.data)}
                  />
                ))}
              </div>
            ) : (
              <EmptyBlock>No episodes to show right now.</EmptyBlock>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default Search