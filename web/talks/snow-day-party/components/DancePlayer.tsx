import { useEffect, useRef, useState } from 'react'
import { loadYouTube, songsIn } from '../lib/dance-music'
import type { Track, YouTubePlayer } from '../lib/dance-music'
import styles from './party.module.css'

const ENDED = 0
const PLAYING = 1
/** YouTube can refuse a song without saying so, leaving a black box */
const START_BY_MS = 6000

interface DancePlayerProps {
  tracks: Track[]
  playing: boolean
  /** Told when nothing in the list will play, so the game can use its own tune instead */
  onUnavailable: () => void
}

/** YouTube's own player, started and stopped by the game. */
export default function DancePlayer({ tracks, playing, onUnavailable }: DancePlayerProps) {
  const holder = useRef<HTMLDivElement>(null)
  const player = useRef<YouTubePlayer | null>(null)
  const [ready, setReady] = useState(false)
  const latest = useRef({ playing, onUnavailable })
  latest.current.playing = playing
  latest.current.onUnavailable = onUnavailable

  const next = useRef(() => {})
  const started = useRef(() => {})

  useEffect(() => {
    let gone = false
    let queue = tracks
    let index = 0
    let failures = 0
    let watchdog = 0
    const state = latest.current

    const expectStart = () => {
      window.clearTimeout(watchdog)
      watchdog = window.setTimeout(() => state.playing && failed(), START_BY_MS)
    }
    const open = (to: number) => {
      const p = player.current
      if (!p) return
      index = to % queue.length
      const track = queue[index]!
      if (track.kind === 'video') state.playing ? p.loadVideoById(track.id) : p.cueVideoById(track.id)
      else {
        const list = { listType: 'playlist' as const, list: track.id }
        state.playing ? p.loadPlaylist(list) : p.cuePlaylist(list)
      }
      if (state.playing) expectStart()
    }
    const skip = () => {
      const p = player.current
      if (!p) return
      const list = queue[index]?.kind === 'playlist' ? p.getPlaylist() : null
      if (list && p.getPlaylistIndex() < list.length - 1) {
        p.nextVideo()
        expectStart()
      } else open(index + 1)
    }
    const failed = async () => {
      window.clearTimeout(watchdog)
      const track = queue[index]!
      if (track.kind === 'playlist' && !player.current?.getPlaylist()?.length) {
        const { songs } = await songsIn(track.id)
        if (gone) return
        if (songs.length) {
          queue = queue.flatMap((t) => (t === track ? songs : [t]))
          return open(index)
        }
      }
      failures++
      if (failures >= queue.length + 2) state.onUnavailable()
      else skip()
    }
    next.current = skip
    started.current = expectStart

    const prepare = async () => {
      const lists = await Promise.all(tracks.map(async (track) => {
        if (track.kind === 'video') return [track]
        const { songs, complete } = await songsIn(track.id)
        return complete ? songs : [track]
      }))
      queue = lists.flat()
      const YT = await loadYouTube()
      if (gone || !holder.current) return
      const target = document.createElement('div')
      holder.current.replaceChildren(target)
      player.current = new YT.Player(target, {
        width: '100%',
        height: '100%',
        playerVars: { playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => {
            if (gone) return
            player.current?.setVolume(100)
            open(0)
            setReady(true)
          },
          onStateChange: ({ data }) => {
            if (data === PLAYING) {
              window.clearTimeout(watchdog)
              failures = 0
              // A song that was still loading when the music stopped must not start mid-freeze
              if (!state.playing) player.current?.pauseVideo()
            }
            if (data === ENDED && queue[index]?.kind === 'video') open(index + 1)
          },
          onError: () => void failed(),
        },
      })
    }
    prepare().catch(() => !gone && state.onUnavailable())

    return () => {
      gone = true
      window.clearTimeout(watchdog)
      player.current?.destroy()
      player.current = null
      setReady(false)
    }
  }, [tracks])

  useEffect(() => {
    if (!ready) return
    if (playing) {
      player.current?.playVideo()
      started.current()
    } else player.current?.pauseVideo()
  }, [playing, ready])

  // Clicking the video moves the keyboard into it, which would stop the space bar working
  useEffect(() => {
    const takeBack = () => setTimeout(() => {
      if (document.activeElement instanceof HTMLIFrameElement) document.activeElement.blur()
    }, 200)
    window.addEventListener('blur', takeBack)
    return () => window.removeEventListener('blur', takeBack)
  }, [])

  return (
    <div className={styles.video}>
      <div ref={holder} />
      <button onMouseDown={(e) => e.preventDefault()} onClick={() => next.current()}>Next Song</button>
    </div>
  )
}
