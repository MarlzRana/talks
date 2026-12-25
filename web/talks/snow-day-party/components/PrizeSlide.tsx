import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import * as cues from '../lib/cues'
import { setWinners, update, useParty } from '../lib/party-store'
import type { GameId } from '../lib/party-store'
import Falling from './Falling'
import PlayerRow from './PlayerRow'
import styles from './party.module.css'

/** One candy cane per game, so a tie has to be settled before it's handed over. */
export default function PrizeSlide({ game, live }: { game: GameId; live: boolean }) {
  const party = useParty()
  const players = party.players.filter((p) => !p.resting)
  const winners = players.filter((p) => party.winners[game]?.includes(p.id))
  const winner = winners.length === 1 ? winners[0] : undefined
  const tied = winners.length > 1

  return (
    <Stage live={live} cue={cues.hooray} mood="lobby">
      {winner && <Falling shape="cane" />}
      <div className={styles.heading}>
        <h1>{winner ? `A Candy Cane for ${winner.name}!` : tied ? 'It’s a Tie!' : 'Who Won?'}</h1>
        <p>{winner ? 'Well done!' : tied ? 'Have a quick dance-off, then tap the winner' : 'Tap the winner'}</p>
      </div>
      <PlayerRow
        big
        players={players}
        action="tap if they won"
        onTap={(p) => {
          play(cues.tada)
          update((s) => setWinners(s, game, [p.id]))
        }}
        look={(p) => {
          const won = winners.includes(p)
          return { happy: won, dancing: won, faded: winners.length > 0 && !won, badge: won && winner ? 'Winner' : undefined }
        }}
      />
    </Stage>
  )
}
