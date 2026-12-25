import type { CSSProperties } from 'react'
import { motion } from 'motion/react'
import * as cues from '../lib/cues'
import { standings, teamVoice, useQuiz } from '../lib/score-store'
import type { Standing } from '../lib/score-store'
import { useStepCue } from '../lib/useStepCue'
import type { Section } from './ScoreEntrySlide'
import Stage from './Stage'
import styles from './podium.module.css'

/** Left to right as they stand on the podium. `step` is when each one is revealed. */
const PLACES = [
  { position: 1, step: 2 },
  { position: 0, step: 3 },
  { position: 2, step: 1 },
]
/** By rank, so tied teams stand level */
const HEIGHTS = [23, 17, 12]
const CONFETTI = Array.from({ length: 70 }, (_, i) => ({
  left: (i * 61.8) % 100,
  delay: ((i * 7) % 30) / 10,
  color: ['var(--amber)', 'var(--berry)', 'var(--mint)', 'var(--ice)', 'var(--cream)'][i % 5],
}))
const MEDALS = ['#ffb443', '#c9d2ea', '#d08a55']

function Champion({ color, cheering }: { color: string; cheering: boolean }) {
  return (
    <svg className={styles.champion} data-cheering={cheering} viewBox="0 0 160 200" aria-hidden>
      <path d="M62,150 V190 M98,150 V190" stroke="#fff4df" strokeWidth="18" strokeLinecap="round" />
      <path d="M50,192 H72 M90,192 H112" stroke="#c98a3c" strokeWidth="15" strokeLinecap="round" />
      <g className={styles.arms} stroke={color} strokeWidth="17" strokeLinecap="round"><path d="M52,104 L20,64" /><path d="M108,104 L140,64" /></g>
      <path d="M46,160 C42,96 60,88 80,88 C100,88 118,96 114,160Z" fill={color} />
      <path d="M46,138 H114" stroke="#1d1238" strokeWidth="9" /><path d="M72,132 H88 V145 H72Z" fill="#ffb443" />
      <circle cx="80" cy="64" r="28" fill="#ffd9b8" />
      <circle cx="70" cy="62" r="3.5" fill="#1d1238" /><circle cx="90" cy="62" r="3.5" fill="#1d1238" />
      <path d="M68,73 Q80,86 92,73Z" fill="#1d1238" />
      <path d="M50,54 C52,20 84,2 124,14 C108,18 108,34 110,54Z" fill={color} /><path d="M48,54 H112" stroke="#fff4df" strokeWidth="12" strokeLinecap="round" />
      <circle cx="124" cy="16" r="9" fill="#fff4df" />
    </svg>
  )
}

export default function PodiumSlide({ sections, step, live }: { sections: Section[]; step: number; live: boolean }) {
  const all = standings(useQuiz(), sections.map((s) => s.id))
  const at = (position: number): Standing | undefined => all[position]
  const finished = step >= 3
  const rest = all.slice(3)
  const joint = all.filter((s) => s.rank === 1).length > 1

  useStepCue(step, live, (now) => {
    const place = at(PLACES.find((p) => p.step === now)!.position)
    return cues.podiumPlace(now, place ? teamVoice(place.team) : null)
  })

  return (
    <Stage live={live} cue={cues.drumroll} mood={finished ? 'lobby' : 'race'}>
      <h1 className={styles.title}>{!all.length ? 'Add your teams to fill the podium' : finished ? (joint ? 'It’s a tie at the top!' : `${at(0)!.team.name} win!`) : 'And the winners are…'}</h1>
      <div className={styles.podium}>
        {PLACES.map(({ position, step: shownAt }) => {
          const place = at(position)
          const shown = step >= shownAt && !!place
          return (
            <div key={position} className={styles.place}>
              <motion.div
                className={styles.winner}
                initial={false}
                animate={shown ? { y: '0cqw', opacity: 1 } : { y: '-34cqw', opacity: 0 }}
                transition={shown ? { type: 'spring', stiffness: 90, damping: 11, delay: 0.5 } : { duration: 0 }}
              >
                {place && <><b>{place.team.name}</b><Champion color={place.team.color} cheering={shown} /></>}
              </motion.div>
              <motion.div
                className={styles.block}
                style={{ '--medal': MEDALS[(place?.rank ?? position + 1) - 1] } as CSSProperties}
                initial={false}
                animate={{ height: `${shown ? HEIGHTS[place.rank - 1] : 7.5}cqw` }}
                transition={{ type: 'spring', stiffness: 120, damping: 16 }}
              >
                <span className={styles.rank}>{shown ? place.rank : '?'}</span>
                {shown && <span className={styles.points}>{place.total} {place.total === 1 ? 'point' : 'points'}</span>}
              </motion.div>
            </div>
          )
        })}
      </div>
      {finished && rest.length > 0 && (
        <ol className={styles.rest}>
          {rest.map((s) => <li key={s.team.id}><i style={{ background: s.team.color }} />{s.rank}. {s.team.name} <b>{s.total}</b></li>)}
        </ol>
      )}
      {finished && all.length > 0 && (
        <div className={styles.confetti} aria-hidden>
          {CONFETTI.map((c, i) => <i key={i} style={{ left: `${c.left}%`, background: c.color, animationDelay: `${c.delay}s` }} />)}
        </div>
      )}
    </Stage>
  )
}
