import { useEffect, useState } from 'react'
import { tick, timeUp } from '../lib/cues'
import { setMood } from '../lib/music'
import { play } from '../lib/sound'
import { update, useQuiz } from '../lib/score-store'
import type { QuizState } from '../lib/score-store'
import styles from './quiz.module.css'

const LAST_TICKS = 5

const isBurning = (s: QuizState, questionId: string) => s.timer?.questionId === questionId && s.timer.endsAt > Date.now()

const light = (questionId: string, seconds: number) =>
  update((s) => (isBurning(s, questionId) ? s : { ...s, timer: { questionId, endsAt: Date.now() + seconds * 1000 } }))

const toggle = (questionId: string, seconds: number) =>
  update((s) => ({ ...s, timer: isBurning(s, questionId) ? null : { questionId, endsAt: Date.now() + seconds * 1000 } }))

export default function CandleTimer({ questionId, seconds, live }: { questionId: string; seconds: number; live: boolean }) {
  const { timer } = useQuiz()
  const [now, setNow] = useState(Date.now)
  const endsAt = timer?.questionId === questionId ? timer.endsAt : null

  useEffect(() => {
    if (live) light(questionId, seconds)
  }, [live, questionId, seconds])

  useEffect(() => {
    if (!live) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 't' && !e.repeat && !e.metaKey && !e.ctrlKey) toggle(questionId, seconds)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [live, questionId, seconds])

  useEffect(() => {
    if (endsAt === null) return
    setNow(Date.now())
    if (Date.now() >= endsAt) return
    let lastSecond = Math.ceil((endsAt - Date.now()) / 1000)
    const id = setInterval(() => {
      setNow(Date.now())
      const second = Math.ceil((endsAt - Date.now()) / 1000)
      if (second === lastSecond) return
      lastSecond = second
      if (second > 0) {
        if (live && second <= LAST_TICKS) play(tick, true)
        return
      }
      clearInterval(id)
      if (!live) return
      play(timeUp)
      setMood('calm')
    }, 100)
    return () => clearInterval(id)
  }, [endsAt, live])

  const left = endsAt === null ? seconds : Math.min(seconds, Math.max(0, (endsAt - now) / 1000))
  const burning = endsAt !== null && left > 0
  const height = 20 + (left / seconds) * 130
  const top = 200 - height
  const label = endsAt === null ? 'T' : left > 0 ? Math.ceil(left) : 'Time!'

  return (
    <button
      className={styles.candle}
      data-idle={endsAt === null}
      aria-label={burning ? 'Stop timer' : 'Start timer'}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => toggle(questionId, seconds)}
    >
      <svg viewBox="0 0 100 230" aria-hidden>
        <path d={`M50,${top} V${top - 12}`} stroke="#fff4df" strokeWidth="3" />
        {burning && <path className={styles.flame} d={`M50,${top - 48} C68,${top - 24} 62,${top - 6} 50,${top - 6} C38,${top - 6} 32,${top - 24} 50,${top - 48}Z`} fill="#ffb443" />}
        {endsAt !== null && !burning && <path className={styles.smoke} d={`M50,${top - 14} q-12,-18 0,-34 t0,-34`} fill="none" stroke="#fff4df" strokeWidth="4" strokeLinecap="round" />}
        <rect x="32" y={top} width="36" height={height} rx="5" fill="#f0587c" />
        <path d={`M32,${top + 4} h36 v8 q-5,10 -9,0 q-5,-6 -9,4 q-5,8 -9,-3 q-5,-5 -9,2Z`} fill="#fff4df" />
        <path d="M14,200 H86 L74,220 H26Z" fill="#ffb443" />
      </svg>
      <span>{label}</span>
    </button>
  )
}
