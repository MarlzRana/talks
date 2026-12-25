import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { swish } from '../lib/cues'
import { joinStage, toggleMusic, useMusicOff } from '../lib/music'
import type { Mood } from '../lib/music'
import { play, toggleMute, unlockSound, useMuted } from '../lib/sound'
import type { Cue } from '../lib/sound'
import styles from './Stage.module.css'

const BULBS = Array.from({ length: 17 }, (_, i) => {
  const x = i * 100
  const t = (x % 400) / 400
  return { x, y: 14 + 4 * 46 * t * (1 - t) }
})
const BULB_COLORS = ['var(--amber)', 'var(--berry)', 'var(--mint)', 'var(--ice)']

const FLAKES = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 61.8) % 100,
  size: 0.2 + ((i * 7) % 5) * 0.07,
  duration: 11 + ((i * 13) % 10),
  delay: -((i * 3.7) % 21),
}))

interface StageProps {
  children: ReactNode
  /** False when rendered as the presenter's "next slide" thumbnail, which must not take input. */
  live?: boolean
  /** Played as the slide arrives, and faded out if it leaves early */
  cue?: Cue
  mood?: Mood
}

export default function Stage({ children, live = true, cue, mood = 'calm' }: StageProps) {
  const muted = useMuted()
  const musicOff = useMusicOff()

  useEffect(() => {
    if (!live) return
    const onKey = (e: KeyboardEvent) => {
      unlockSound()
      if (e.target instanceof HTMLInputElement || e.repeat || e.metaKey || e.ctrlKey) return
      if (e.key.toLowerCase() === 'm') toggleMute()
      if (e.key.toLowerCase() === 'b') toggleMusic()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', unlockSound)
    const stops = [joinStage(mood), play(swish, true), ...(cue ? [play(cue)] : [])]
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', unlockSound)
      stops.forEach((stop) => stop())
    }
    // The cue belongs to the slide's arrival, so later renders must not replay it
  }, [live])

  return (
    <div className={styles.stage} inert={!live}>
      <svg className={styles.hills} viewBox="0 0 1600 220" preserveAspectRatio="none" aria-hidden>
        <path d="M0,120 C260,20 480,150 760,90 C1060,20 1280,130 1600,50 V220 H0Z" fill="var(--hill-far)" />
        <path d="M0,170 C340,90 620,210 940,150 C1220,100 1420,180 1600,130 V220 H0Z" fill="var(--hill-near)" />
      </svg>
      <div className={styles.snow} aria-hidden>
        {FLAKES.map((f, i) => (
          <i key={i} style={{ left: `${f.left}%`, width: `${f.size}cqw`, height: `${f.size}cqw`, animationDuration: `${f.duration}s`, animationDelay: `${f.delay}s` }} />
        ))}
      </div>
      <svg className={styles.lights} viewBox="0 0 1600 90" aria-hidden>
        {[0, 400, 800, 1200].map((x) => (
          <path key={x} d={`M${x},14 Q${x + 200},106 ${x + 400},14`} className={styles.wire} />
        ))}
        {BULBS.map((b, i) => (
          <g key={b.x} transform={`translate(${b.x} ${b.y})`}>
            <rect x="-4" y="-2" width="8" height="8" fill="var(--hill-far)" />
            <path
              d="M0,5 C9,10 9,20 0,28 C-9,20 -9,10 0,5Z"
              className={styles.bulb}
              style={{ fill: BULB_COLORS[i % 4], animationDelay: `${(i % 4) * -0.6}s` }}
            />
          </g>
        ))}
      </svg>
      <div className={styles.canvas}>{children}</div>
      <div className={styles.controls}>
        <button
          className={styles.sound}
          aria-label={muted ? 'Turn sound on' : 'Mute sound'}
          title="M"
          data-muted={muted}
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleMute}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4,9 H8 L13,5 V19 L8,15 H4Z" />
            {muted ? <path d="M17,9 L22,15 M22,9 L17,15" /> : <path d="M17,9 Q19,12 17,15 M20,7 Q23.5,12 20,17" />}
          </svg>
        </button>
        <button
          className={styles.sound}
          aria-label={musicOff ? 'Turn music on' : 'Turn music off'}
          title="B"
          data-muted={musicOff}
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleMusic}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9,18 V6 L19,4 V16" />
            <circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" />
            {musicOff && <path d="M3,3 L21,21" />}
          </svg>
        </button>
      </div>
    </div>
  )
}
