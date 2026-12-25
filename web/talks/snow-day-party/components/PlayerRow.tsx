import { motion } from 'motion/react'
import { useParty, winsFor } from '../lib/party-store'
import type { Player } from '../lib/party-store'
import Animal from './Animal'
import styles from './party.module.css'

interface PlayerRowProps {
  players: Player[]
  /** Fills the stage, over two rows if needed */
  big?: boolean
  /** What tapping someone does, for the button's label */
  action: string
  onTap: (player: Player) => void
  look: (player: Player) => { happy?: boolean; faded?: boolean; dancing?: boolean; badge?: string }
}

export default function PlayerRow({ players, big = false, action, onTap, look }: PlayerRowProps) {
  const party = useParty()
  const columns = big && players.length > 5 ? Math.ceil(players.length / 2) : players.length
  return (
    <ul className={styles.row} data-big={big} style={{ '--count': Math.max(columns, 3), '--size': players.length > 3 ? '11.6cqw' : '16cqw', '--gap': columns > 4 ? '1.6cqw' : '4.6cqw' } as React.CSSProperties}>
      {players.map((player, i) => {
        const { happy, faded, dancing, badge } = look(player)
        return (
          <motion.li key={player.id} layout transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
            <button className={styles.player} data-faded={faded} aria-label={`${player.name}: ${action}`} onMouseDown={(e) => e.preventDefault()} onClick={() => onTap(player)}>
              <span className={styles.wiggle} data-dancing={dancing} data-move={i % 3} style={{ animationDelay: `${i * -0.21}s` }}>
                <Animal name={player.animal} happy={happy} />
              </span>
              <b>{player.name}</b>
              {badge && <motion.i key={badge} className={styles.badge} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}>{badge}</motion.i>}
              {winsFor(party, player.id) > 0 && <span className={styles.wins} aria-label="Has won a game">{'★'.repeat(winsFor(party, player.id))}</span>}
            </button>
          </motion.li>
        )
      })}
    </ul>
  )
}
