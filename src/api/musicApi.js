// src/api/musicApi.js
// ALL the music API calls live in this one file, so the components never touch fetch() directly.
// If you switch to another API later (for example the Spotify Web API), this is the only file that changes,
// as long as the functions below keep returning the same shapes.
//
// We use the iTunes Search API because:
//  - it is public: no API key and no secret, so there is nothing to leak in frontend code
//  - it works from the browser
//  - songs come with a 30 second preview audio link, which is what makes real playback possible

import { formatDuration } from '../utils/format'

// read from your .env file (see .env.example). The text after || is the default if the variable is missing
const API_BASE = import.meta.env.VITE_MUSIC_API_BASE || 'https://itunes.apple.com'
const COUNTRY = import.meta.env.VITE_MUSIC_COUNTRY || 'US'

/* ---------------------------------------------------------------- */
/* the request helper (with a small cache)                           */
/* ---------------------------------------------------------------- */

// the API only allows about 20 calls per minute, so we remember every answer.
// We store the PROMISE, not the result. That means if two parts of the app ask for the same thing
// at the same time (React does this on purpose in development), only ONE real request is sent.
const cache = new Map()
const MAX_CACHE_SIZE = 80

const request = (path, params = {}) => {
  const url = `${API_BASE}${path}?${new URLSearchParams({ country: COUNTRY, ...params })}`

  if (!cache.has(url)) {
    const promise = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`The music service answered with an error (${response.status})`)
        return response.json()
      })
      .catch((error) => {
        // never keep a failed request in the cache, or "try again" would return the same failure
        cache.delete(url)
        throw error
      })

    // keep the cache small: remove the oldest entry when it gets too big
    if (cache.size >= MAX_CACHE_SIZE) cache.delete(cache.keys().next().value)
    cache.set(url, promise)
  }

  return cache.get(url)
}

/* ---------------------------------------------------------------- */
/* turning the API's messy objects into the simple ones we use        */
/* ---------------------------------------------------------------- */

// the API gives a small 100x100 picture. The link contains the size, so we ask for a bigger one
const bigCover = (item) =>
  item.artworkUrl600 || (item.artworkUrl100 ? item.artworkUrl100.replace(/\d+x\d+bb/, '600x600bb') : '')

// a song. audioUrl is the 30 second preview that the player plays
const toSong = (item) => ({
  id: String(item.trackId),
  title: item.trackName,
  artist: item.artistName,
  album: item.collectionName,
  cover: bigCover(item),
  audioUrl: item.previewUrl,
  duration: formatDuration(item.trackTimeMillis),
})

// a podcast episode. For episodes, the playable file is episodeUrl
const toEpisode = (item) => ({
  id: String(item.trackId),
  title: item.trackName,
  artist: item.collectionName, // for episodes we show the name of the show
  album: item.collectionName,
  cover: bigCover(item),
  audioUrl: item.episodeUrl,
  duration: formatDuration(item.trackTimeMillis),
})

const toAlbum = (item) => ({
  id: String(item.collectionId),
  title: item.collectionName,
  artist: item.artistName,
  cover: bigCover(item),
})

// this API gives no pictures for artists, so the pages use a picture from your own images folder
const toArtist = (item) => ({
  id: String(item.artistId),
  name: item.artistName,
  genre: item.primaryGenreName,
})

/* ---------------------------------------------------------------- */
/* the functions the pages use                                        */
/* ---------------------------------------------------------------- */

export const searchSongs = async (term, limit = 12) => {
  const data = await request('/search', { term, media: 'music', entity: 'song', limit })
  // we drop songs that have no preview, because they can't be played
  return data.results.filter((item) => item.previewUrl).map(toSong)
}

export const searchArtists = async (term, limit = 6) => {
  const data = await request('/search', { term, media: 'music', entity: 'musicArtist', limit })
  return data.results.filter((item) => item.artistName).map(toArtist)
}

export const searchAlbums = async (term, limit = 6) => {
  const data = await request('/search', { term, media: 'music', entity: 'album', limit })
  return data.results.filter((item) => item.collectionName).map(toAlbum)
}

export const searchEpisodes = async (term, limit = 12) => {
  const data = await request('/search', { term, media: 'podcast', entity: 'podcastEpisode', limit })
  return data.results.filter((item) => item.episodeUrl).map(toEpisode)
}

// all the tracks of one album (used when you tap an album card)
export const getAlbumTracks = async (albumId) => {
  const data = await request('/lookup', { id: albumId, entity: 'song' })
  // the first item in the answer is the album itself, the tracks come after it
  return data.results.filter((item) => item.wrapperType === 'track' && item.previewUrl).map(toSong)
}

// songs + artists + albums for one search word.
// allSettled means: if one of the three calls fails, we still show what worked
export const searchEverything = async (term) => {
  const [songs, artists, albums] = await Promise.allSettled([
    searchSongs(term, 10),
    searchArtists(term, 5),
    searchAlbums(term, 6),
  ])

  if ([songs, artists, albums].every((result) => result.status === 'rejected')) {
    throw songs.reason
  }

  return {
    songs: songs.status === 'fulfilled' ? songs.value : [],
    artists: artists.status === 'fulfilled' ? artists.value : [],
    albums: albums.status === 'fulfilled' ? albums.value : [],
  }
}

// the two rows that show on the Search page before you type anything
export const getFeaturedAlbums = () => searchAlbums('afrobeats', 12)
export const getFeaturedEpisodes = () => searchEpisodes('music', 12)