import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import { ANIMALS, HIDERS, PEEKS } from '../animals'
import type { AnimalName } from '../animals'
import * as cues from '../lib/cues'
import { leaders, setWinners, update, useParty } from '../lib/party-store'
import type { Player } from '../lib/party-store'
import { useGameKey } from '../lib/useGameKey'
import Animal from './Animal'
import PlayerRow from './PlayerRow'
import styles from './party.module.css'

const ROUNDS = 2

export interface Turn {
  player: Player
  hider: AnimalName
}

/** Two turns each, with a hider to suit the child's age and nobody hiding twice until all have been used. */
export function planTurns(players: Player[]): Turn[] {
  const used = new Set<AnimalName>()
  const everyone = Object.keys(ANIMALS) as AnimalName[]
  return Array.from({ length: ROUNDS }, () => players).flat().map((player) => {
    if (used.size === everyone.length) used.clear()
    const pool: AnimalName[] = [...HIDERS[player.level], ...HIDERS.middle, ...everyone]
    const hider = pool.find((a) => !used.has(a) && a !== player.animal) ?? pool.find((a) => !used.has(a))!
    used.add(hider)
    return { player, hider }
  })
}

export default function WhosHiding({ live }: { live: boolean }) {
  const { players: everyone } = useParty()
  const players = everyone.filter((p) => !p.resting)
  const turns = useMemo(() => planTurns(players), [players.map((p) => p.id + p.level).join()])
  const [turn, setTurn] = useState(0)
  const [peek, setPeek] = useState(-1)
  const [found, setFound] = useState(false)
  const [scores, setScores] = useState<Record<string, number>>({})

  const current = turns[turn]
  const finished = turns.length > 0 && !current
  const winners = finished ? leaders(scores, 'low') : []
  const peeks = current ? PEEKS[current.player.level] : []
  // At 60% down, the top of the head is level with the snow. Before the first peek even long ears must be hidden.
  const down = found ? 0 : peek < 0 ? 100 : (1 - peeks[peek]!) * 60
  const revealed = found || peek === peeks.length - 1

  const score = (points: number) => {
    const next = { ...scores, [current!.player.id]: (scores[current!.player.id] ?? 0) + points }
    setScores(next)
    if (turn === turns.length - 1) update((p) => setWinners(p, 'hiding', leaders(next, 'low')))
  }
  const gotIt = () => {
    if (!current || revealed || peek < 0) return
    play(cues.tada)
    setFound(true)
    score(peek + 1)
  }

  useGameKey(live && !!current, () => {
    if (revealed) {
      if (turn === turns.length - 1) play(cues.hooray)
      setTurn(turn + 1)
      setPeek(-1)
      setFound(false)
      return
    }
    const next = peek + 1
    setPeek(next)
    if (next === peeks.length - 1) {
      play(cues.tada)
      score(peeks.length + 1)
    } else play(cues.peek(next * 2))
  })

  const names = players.filter((p) => winners.includes(p.id)).map((p) => p.name)
  const heading = finished ? `${names.join(' and ')} ${names.length > 1 ? 'Win' : 'Wins'}!` : !current ? 'Who’s Hiding?' : revealed ? `It’s a ${ANIMALS[current.hider].label}!` : `${current.player.name}, Who’s Hiding?`

  return (
    <Stage live={live} mood={current ? 'thinking' : 'lobby'}>
      <div className={styles.heading}>
        <motion.h1 key={heading} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>{heading.replace(/a (Owl)/, 'an $1')}</motion.h1>
        <p>{finished ? 'Press space for the chocolate' : !current ? 'Add some players first' : revealed ? 'Press space for the next turn' : peek < 0 ? 'Press space for the first peek' : 'Press space for another peek'}</p>
      </div>
      {current && (
        <div className={styles.hideout} key={turn}>
          <motion.div className={styles.hider} initial={{ y: '100%' }} animate={{ y: `${down}%` }} transition={{ type: 'spring', stiffness: 130, damping: found ? 9 : 14 }}>
            <Animal name={current.hider} happy={revealed} />
          </motion.div>
        </div>
      )}
      {current && (
        <svg className={styles.drift} viewBox="0 0 1600 420" aria-hidden>
          <path d="M260,420 C300,210 480,150 620,176 C700,110 900,96 990,168 C1130,140 1290,220 1340,420Z" fill="#b9c8ff" />
          <path d="M260,420 C330,300 520,260 700,300 C880,250 1130,250 1340,420Z" fill="#94a7ee" />
        </svg>
      )}
      {current && peek >= 0 && !revealed && <button className={styles.gotIt} onMouseDown={(e) => e.preventDefault()} onClick={gotIt}>Got It!</button>}
      {finished && <PlayerRow big players={players} action="has finished" onTap={() => {}} look={(p) => ({ happy: true, dancing: winners.includes(p.id), faded: !winners.includes(p.id) })} />}
      {current && <div className={styles.turn} aria-hidden><Animal name={current.player.animal} happy={revealed} /><b>{current.player.name}</b></div>}
    </Stage>
  )
}
