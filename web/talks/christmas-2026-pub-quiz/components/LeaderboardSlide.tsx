import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { animate, motion } from 'motion/react'
import * as cues from '../lib/cues'
import { sectionPoints, standings, teamVoice, useQuiz } from '../lib/score-store'
import { play } from '../lib/sound'
import { JesterHead } from '../scenes/Jester'
import Toboggan from '../scenes/Toboggan'
import type { Section } from './ScoreEntrySlide'
import Stage from './Stage'
import styles from './leaderboard.module.css'

const RACE_SECONDS = 1.6

function Count({ to }: { to: number }) {
  const [value, setValue] = useState(to)
  useEffect(() => {
    const controls = animate(value, to, { duration: RACE_SECONDS, ease: 'easeOut', onUpdate: (v) => setValue(Math.round(v * 2) / 2) })
    return () => controls.stop()
    // Only the target should restart the count
  }, [to])
  return <>{value}</>
}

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
  const furthest = Math.max(...after.map((s) => s.total), 1)
  const leader = after[0]?.total ? teamVoice(after[0].team) : null

  const wasRevealed = useRef(revealed)
  useEffect(() => {
    if (wasRevealed.current === revealed) return
    wasRevealed.current = revealed
    if (live && revealed) return play(cues.race(RACE_SECONDS, leader))
  }, [revealed, live, leader])

  const lane = Math.min(8, 40 / Math.max(state.teams.length, 1))

  return (
    <Stage live={live} cue={revealed ? undefined : cues.startLine} mood="race">
      <header className={styles.header}>
        <h1>{revealed ? 'Leaderboard' : 'And they’re off…'}</h1>
        <p>{state.teams.length === 0 ? 'Add your teams on the “Who’s playing?” slide first.' : revealed ? `After ${latest.title}` : `${latest.title} scores are in`}</p>
      </header>
      <ol className={styles.lanes} style={{ '--lane': `${lane}cqw` } as CSSProperties}>
        {state.teams.map((team) => {
          const row = shown.find((s) => s.team.id === team.id)!
          const climbed = before.find((s) => s.team.id === team.id)!.rank - row.rank
          const gained = sectionPoints(state, latest.id, team.id)
          const along = row.total / furthest
          const move = { duration: RACE_SECONDS, ease: [0.3, 0, 0.2, 1] as const }
          return (
            <motion.li
              key={team.id}
              className={styles.lane}
              data-leading={revealed && row.rank === 1 && row.total > 0}
              initial={false}
              animate={{ top: `${row.position * lane}cqw` }}
              transition={{ type: 'spring', stiffness: 60, damping: 14, delay: revealed ? RACE_SECONDS : 0 }}
            >
              <span className={styles.rank}>{shown[0]!.total > 0 ? row.rank : '–'}</span>
              <span className={styles.name}>
                {team.name}
                {revealed && sections.length > 1 && climbed !== 0 && <small>{climbed > 0 ? `▲${climbed}` : `▼${-climbed}`}</small>}
              </span>
              <div className={styles.track}>
                <motion.i className={styles.trail} style={{ background: team.color }} initial={false} animate={{ width: `${along * 86}%` }} transition={move} />
                <motion.div className={styles.sled} initial={false} animate={{ left: `${along * 86}%` }} transition={move}>
                  <Toboggan color={team.color} racing={revealed && gained > 0} />
                </motion.div>
              </div>
              <motion.span className={styles.gained} initial={false} animate={{ opacity: revealed ? 1 : 0 }} transition={{ delay: revealed ? 0.4 : 0 }}>
                {state.jokers[team.id] === latest.id && <svg viewBox="-170 -190 340 300" aria-label="Joker played"><JesterHead /></svg>}
                +{gained}
              </motion.span>
              <span className={styles.total}><Count to={row.total} /></span>
            </motion.li>
          )
        })}
      </ol>
    </Stage>
  )
}
