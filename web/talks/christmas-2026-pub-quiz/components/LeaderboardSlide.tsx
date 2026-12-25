import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import * as cues from '../lib/cues'
import { sectionPoints, standings, teamVoice, useQuiz } from '../lib/score-store'
import { useStepCue } from '../lib/useStepCue'
import { JesterHead } from '../scenes/Jester'
import Toboggan from '../scenes/Toboggan'
import RollingNumber from './RollingNumber'
import type { Section } from './ScoreEntrySlide'
import Stage from './Stage'
import styles from './leaderboard.module.css'

const RACE_SECONDS = 1.8
/** Shared by the toboggans and the totals, so they move as one */
const RACE_EASE = [0.3, 0, 0.2, 1] as const

interface LeaderboardSlideProps {
  /** Every section scored so far, ending with the one just played */
  sections: Section[]
  /** False shows the race as it stood before the latest section */
  revealed: boolean
  live: boolean
}

export default function LeaderboardSlide({ sections, revealed, live }: LeaderboardSlideProps) {
  const state = useQuiz()
  const latest = sections.at(-1)!
  const ids = sections.map((s) => s.id)
  const before = standings(state, ids.slice(0, -1))
  const after = standings(state, ids)
  const shown = revealed ? after : before

  // Positions only change once the race has been run
  const [settled, setSettled] = useState(revealed)
  useEffect(() => {
    if (!revealed) return setSettled(false)
    const id = setTimeout(() => setSettled(true), RACE_SECONDS * 1000)
    return () => clearTimeout(id)
  }, [revealed])
  const order = settled && revealed ? after : before

  const furthest = Math.max(...after.map((s) => s.total), 1)
  const leader = after[0]?.total ? teamVoice(after[0].team) : null

  useStepCue(revealed ? 1 : 0, live, () => cues.race(RACE_SECONDS, leader))

  const lane = Math.min(8, 40 / Math.max(state.teams.length, 1))

  return (
    <Stage live={live} cue={revealed ? undefined : cues.startLine} mood="race">
      <header className={styles.header}>
        <h1>{revealed ? 'Leaderboard' : 'And They’re Off…'}</h1>
        <p>{state.teams.length === 0 ? 'Add your teams on the “Who’s Playing?” slide first.' : revealed ? `After ${latest.title}` : `${latest.title} scores are in`}</p>
      </header>
      <ol className={styles.lanes} style={{ '--lane': `${lane}cqw` } as CSSProperties}>
        {state.teams.map((team) => {
          const row = shown.find((s) => s.team.id === team.id)!
          const place = order.find((s) => s.team.id === team.id)!
          const climbed = before.find((s) => s.team.id === team.id)!.rank - place.rank
          const gained = sectionPoints(state, latest.id, team.id)
          const along = row.total / furthest
          const move = { duration: RACE_SECONDS, ease: RACE_EASE }
          return (
            <motion.li
              key={team.id}
              className={styles.lane}
              data-leading={place.rank === 1 && place.total > 0}
              initial={false}
              animate={{ top: `${place.position * lane}cqw` }}
              transition={{ type: 'spring', stiffness: 60, damping: 14 }}
            >
              <span className={styles.rank}>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={order[0]!.total > 0 ? place.rank : '–'} initial={{ y: '60%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} exit={{ y: '-60%', opacity: 0 }} transition={{ duration: 0.3 }}>
                    {order[0]!.total > 0 ? place.rank : '–'}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className={styles.name}>
                {team.name}
                {sections.length > 1 && climbed !== 0 && <motion.small initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{climbed > 0 ? `▲${climbed}` : `▼${-climbed}`}</motion.small>}
              </span>
              <div className={styles.track}>
                <motion.i className={styles.trail} style={{ background: team.color }} initial={false} animate={{ width: `${along * 86}%` }} transition={move} />
                <motion.div className={styles.sled} initial={false} animate={{ left: `${along * 86}%` }} transition={move}>
                  <Toboggan color={team.color} racing={revealed && gained > 0} />
                </motion.div>
              </div>
              <motion.span className={styles.gained} initial={false} animate={{ opacity: revealed ? 1 : 0, scale: revealed ? 1 : 0.6 }} transition={revealed ? { type: 'spring', stiffness: 260, damping: 18, delay: 0.1 } : { duration: 0.15 }}>
                {state.jokers[team.id] === latest.id && <svg viewBox="-170 -190 340 300" aria-label="Joker played"><JesterHead /></svg>}
                +{gained}
              </motion.span>
              <span className={styles.total}><RollingNumber value={row.total} seconds={RACE_SECONDS} ease={RACE_EASE} /></span>
            </motion.li>
          )
        })}
      </ol>
    </Stage>
  )
}
