import { useState } from 'react'
import { motion } from 'motion/react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import type { AnimalName } from '../animals'
import * as cues from '../lib/cues'
import { useParty } from '../lib/party-store'
import { useGameKey } from '../lib/useGameKey'
import { useStars } from '../lib/useStars'
import { winText } from '../lib/words'
import Animal from './Animal'
import PlayerRow from './PlayerRow'
import styles from './party.module.css'

type Move = 'waddle' | 'hop' | 'stomp' | 'flap' | 'sneak' | 'wriggle'

const MOVES: { animal: AnimalName; text: string; move: Move }[] = [
  { animal: 'penguin', text: 'Waddle Like a Penguin!', move: 'waddle' },
  { animal: 'rabbit', text: 'Hop Like a Rabbit!', move: 'hop' },
  { animal: 'bear', text: 'Stomp Like a Bear!', move: 'stomp' },
  { animal: 'cat', text: 'Creep Like a Cat!', move: 'sneak' },
  { animal: 'duck', text: 'Flap Like a Duck!', move: 'flap' },
  { animal: 'walrus', text: 'Flop Like a Walrus!', move: 'wriggle' },
  { animal: 'lion', text: 'Roar Like a Lion!', move: 'stomp' },
  { animal: 'frog', text: 'Leap Like a Frog!', move: 'hop' },
]

export default function MoveLike({ live }: { live: boolean }) {
  const players = useParty().players.filter((p) => !p.resting)
  const [turn, setTurn] = useState(-1)
  const [winners, setWinners] = useState<string[] | null>(null)
  const stars = useStars('move')
  const current = MOVES[turn]

  useGameKey(live && !winners && players.length > 0, () => {
    const last = turn === MOVES.length - 1
    const best = stars.bank(last)
    if (last) {
      play(cues.hooray)
      setWinners(best)
    } else {
      play(cues.boing)
      setTurn(turn + 1)
    }
  })

  const heading = winners ? winText(players, winners) : current?.text ?? 'Ready to Move?'
  const hint = winners ? 'Press space for the prize' : !players.length ? 'Add some players first' : current ? 'Tap your favourite, then press space' : 'Press space to meet the first animal'

  return (
    <Stage live={live} mood="race">
      <div className={styles.heading}>
        <motion.h1 key={heading} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 16 }}>{heading}</motion.h1>
        <p>{hint}</p>
      </div>
      {current && !winners && (
        <motion.div key={turn} className={styles.star} initial={{ y: '60%', scale: 0.3, opacity: 0 }} animate={{ y: '0%', scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 13 }}>
          <span data-move={current.move}><Animal name={current.animal} happy /></span>
        </motion.div>
      )}
      <PlayerRow
        big={!!winners}
        players={players}
        action="give a star"
        onTap={(p) => !winners && current && stars.tap(p.id)}
        look={(p) => {
          const count = stars.count(p.id)
          return { happy: winners ? winners.includes(p.id) : true, dancing: winners ? winners.includes(p.id) : !!current, badge: count ? `★ ${count}` : undefined }
        }}
      />
    </Stage>
  )
}
