import { useEffect, useRef, useState } from 'react'
import { loadYouTube } from '../lib/dance-music'
import type { Track, YouTubePlayer } from '../lib/dance-music'
import styles from './party.module.css'

const ENDED = 0
const PLAYING = 1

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
  const latest = useRef({ playing, onUnavailable, index: 0, failures: 0 })
  latest.current.playing = playing
  latest.current.onUnavailable = onUnavailable

  const next = useRef(() => {})

  useEffect(() => {
    let gone = false
    const state = latest.current
    state.index = 0
    state.failures = 0

    const open = (index: number) => {
      const track = tracks[index % tracks.length]!
      const p = player.current!
      state.index = index
      if (track.kind === 'video') state.playing ? p.loadVideoById(track.id) : p.cueVideoById(track.id)
      else {
        const list = { listType: 'playlist' as const, list: track.id }
        state.playing ? p.loadPlaylist(list) : p.cuePlaylist(list)
      }
    }
    const skip = () => {
      const p = player.current
      if (!p) return
      const list = tracks[state.index % tracks.length]?.kind === 'playlist' ? p.getPlaylist() : null
      if (list && p.getPlaylistIndex() < list.length - 1) p.nextVideo()
      else open(state.index + 1)
    }
    next.current = skip

    loadYouTube().then((YT) => {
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
              state.failures = 0
              // A song that was still loading when the music stopped must not start mid-freeze
              if (!state.playing) player.current?.pauseVideo()
            }
            if (data === ENDED && tracks[state.index % tracks.length]?.kind === 'video') open(state.index + 1)
          },
          // Some songs aren't allowed to play outside YouTube, so move on to the next
          onError: () => {
            state.failures++
            if (state.failures > Math.max(tracks.length, 5)) state.onUnavailable()
            else skip()
          },
        },
      })
    }, () => !gone && state.onUnavailable())

    return () => {
      gone = true
      player.current?.destroy()
      player.current = null
      setReady(false)
    }
  }, [tracks])

  useEffect(() => {
    if (!ready) return
    if (playing) player.current?.playVideo()
    else player.current?.pauseVideo()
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
