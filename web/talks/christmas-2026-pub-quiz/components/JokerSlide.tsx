import { useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { motion } from 'motion/react'
import { rounds } from '../quiz'
import * as cues from '../lib/cues'
import { pickJoker, teamVoice, update, useQuiz } from '../lib/score-store'
import type { Team } from '../lib/score-store'
import { play } from '../lib/sound'
import Jester from '../scenes/Jester'
import RoundIcon from './RoundIcon'
import Stage from './Stage'
import styles from './joker.module.css'

const CONFETTI = Array.from({ length: 48 }, (_, i) => ({
  left: (i * 61.8) % 100,
  delay: ((i * 7) % 12) / 10,
  color: ['var(--amber)', 'var(--berry)', 'var(--mint)', 'var(--ice)'][i % 4],
}))

const teamColor = (team: Team) => ({ '--team': team.color }) as CSSProperties
const keepFocus = (e: MouseEvent) => e.preventDefault()
const keepSpaceOnButtons = (e: KeyboardEvent) => {
  if (e.key === ' ' && e.target instanceof HTMLButtonElement) e.stopPropagation()
}

export default function JokerSlide({ live }: { live: boolean }) {
  const { teams, jokers } = useQuiz()
  const [calledUp, setCalledUp] = useState<string | null>(null)
  const [dealt, setDealt] = useState({ teamId: '', count: 0 })

  const waiting = teams.filter((team) => !jokers[team.id])
  const current = waiting.find((team) => team.id === calledUp) ?? waiting[0]
  const everyoneIn = teams.length > 0 && !current

  const deal = (roundId: string) => {
    if (!current) return
    play(cues.dealCard(teamVoice(current)))
    if (waiting.length === 1) play(cues.allJokersIn)
    setDealt({ teamId: current.id, count: dealt.count + 1 })
    update((s) => pickJoker(s, current.id, roundId))
  }

  const takeBack = (team: Team, roundId: string) => {
    play(cues.putBack)
    setCalledUp(team.id)
    update((s) => pickJoker(s, team.id, roundId))
  }

  return (
    <Stage live={live} cue={cues.jester} mood="lobby">
      <div className={styles.table} onKeyDown={keepSpaceOnButtons}>
        <div className={styles.jester}>
          <Jester baubles={waiting.map((team) => team.color)} cheer={dealt.count} />
        </div>

        <header className={styles.call}>
          <h1>{everyoneIn ? 'All jokers are in play!' : 'Play your joker'}</h1>
          <p aria-live="polite">
            {current && <><b style={teamColor(current)}>{current.name}</b>, which round counts double?</>}
            {everyoneIn && 'No take-backs. Well, maybe one.'}
            {teams.length === 0 && 'The jester needs an audience. Add your teams on the previous slide.'}
          </p>
        </header>

        <ul className={styles.hand}>
          {rounds.map((round, i) => (
            <li key={round.id} className={styles.card} style={{ '--turn': i - (rounds.length - 1) / 2 } as CSSProperties}>
              <button
                className={styles.face}
                disabled={!current}
                aria-label={current ? `Play ${current.name}’s joker on ${round.title}` : round.title}
                onMouseDown={keepFocus}
                onClick={() => deal(round.id)}
              />
              <span className={styles.corner}>{i + 1}</span>
              <span className={styles.icon}><RoundIcon id={round.id} /></span>
              <span className={styles.name}>{round.title}</span>
              <div className={styles.tokens}>
                {teams.filter((team) => jokers[team.id] === round.id).map((team) => (
                  <motion.button
                    key={team.id}
                    className={styles.token}
                    style={{ background: team.color }}
                    aria-label={`Take back ${team.name}’s joker`}
                    initial={team.id === dealt.teamId ? { x: `${-18 - i * 12}cqw`, y: '-8cqw', rotate: -540, scale: 0.4 } : false}
                    animate={{ x: '0cqw', y: '0cqw', rotate: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 90, damping: 14 }}
                    onMouseDown={keepFocus}
                    onClick={() => takeBack(team, round.id)}
                  >
                    {team.name}
                  </motion.button>
                ))}
              </div>
            </li>
          ))}
        </ul>

        {waiting.length > 1 && (
          <div className={styles.queue}>
            <span>Up next</span>
            {waiting.filter((team) => team !== current).map((team) => (
              <button key={team.id} style={teamColor(team)} onMouseDown={keepFocus} onClick={() => setCalledUp(team.id)}>{team.name}</button>
            ))}
          </div>
        )}

        {everyoneIn && (
          <div className={styles.confetti} aria-hidden>
            {CONFETTI.map((c, i) => <i key={i} style={{ left: `${c.left}%`, background: c.color, animationDelay: `${c.delay}s` }} />)}
          </div>
        )}
      </div>
    </Stage>
  )
}
