import { useSyncExternalStore } from 'react'

export interface Track {
  kind: 'video' | 'playlist'
  id: string
}

/** Finds every song or playlist in pasted text. Takes links from YouTube and YouTube Music. */
export function parseLinks(text: string): Track[] {
  const tracks = text.split(/\s+/).flatMap((word): Track[] => {
    let url: URL
    try {
      url = new URL(word)
    } catch {
      return []
    }
    if (!/(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)) return []
    const video = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:shorts\/|embed\/|live\/)([\w-]{11})/)?.[1] ?? (url.hostname === 'youtu.be' ? url.pathname.slice(1) : undefined)
    // A shared song often drags an endless "radio" list along with it, so the song wins
    if (video && /^[\w-]{11}$/.test(video)) return [{ kind: 'video', id: video }]
    const list = url.searchParams.get('list')
    return list && /^[\w-]+$/.test(list) ? [{ kind: 'playlist', id: list }] : []
  })
  return tracks.filter((t, i) => tracks.findIndex((o) => o.id === t.id) === i)
}

/** YouTube's list never names more than this many songs, so a full one may be cut short. */
const LIST_LIMIT = 15

/** Looks up a playlist's songs. Playlists often can't be embedded even when every song in them can. */
export async function songsIn(playlist: string): Promise<{ songs: Track[]; complete: boolean }> {
  try {
    const response = await fetch(`/youtube-playlist/${playlist}`)
    const feed = new DOMParser().parseFromString(response.ok ? await response.text() : '<none/>', 'text/xml')
    const ids = [...feed.getElementsByTagName('yt:videoId')].map((el) => el.textContent ?? '')
    return { songs: ids.map((id) => ({ kind: 'video', id })), complete: ids.length > 0 && ids.length < LIST_LIMIT }
  } catch {
    return { songs: [], complete: false }
  }
}

const KEY = 'party:snow-day:music'

function load(): Track[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

let tracks = load()
const listeners = new Set<() => void>()

export function setTracks(next: Track[]) {
  tracks = next
  localStorage.setItem(KEY, JSON.stringify(tracks))
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useTracks = () => useSyncExternalStore(subscribe, () => tracks)

interface YouTubePlayer {
  playVideo(): void
  pauseVideo(): void
  nextVideo(): void
  loadVideoById(id: string): void
  loadPlaylist(options: { listType: 'playlist'; list: string }): void
  cueVideoById(id: string): void
  cuePlaylist(options: { listType: 'playlist'; list: string }): void
  getPlaylist(): string[] | null
  getPlaylistIndex(): number
  setVolume(volume: number): void
  destroy(): void
}

interface YouTubeApi {
  Player: new (element: HTMLElement, options: {
    width: string
    height: string
    playerVars: Record<string, string | number>
    events: { onReady(): void; onStateChange(e: { data: number }): void; onError(e: { data: number }): void }
  }) => YouTubePlayer
}

declare global {
  interface Window {
    YT?: YouTubeApi
    onYouTubeIframeAPIReady?: () => void
  }
}

export type { YouTubePlayer }

let api: Promise<YouTubeApi> | null = null

/** Loads YouTube's player the first time it's needed, so the party makes no outside requests without it. */
export function loadYouTube(): Promise<YouTubeApi> {
  api ??= new Promise<YouTubeApi>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT)
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      api = null
      reject(new Error('YouTube could not be reached'))
    }
    document.head.append(script)
  })
  return api
}
