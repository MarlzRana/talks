import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import { useStepCue } from '@talks/christmas-2026-pub-quiz/lib/useStepCue'
import * as cues from '../lib/cues'
import { setWinners, update, useParty } from '../lib/party-store'
import type { GameId } from '../lib/party-store'
import PlayerRow from './PlayerRow'
import styles from './party.module.css'

const TREATS = Array.from({ length: 34 }, (_, i) => ({ left: (i * 61.8) % 100, delay: ((i * 7) % 20) / 10, color: ['#f0587c', '#ffb443', '#4cc9b0', '#8fa8ff', '#c58bff'][i % 5]! }))

export function TreatRain() {
  return (
    <div className={styles.rain} aria-hidden>
      {TREATS.map((t, i) => (
        <svg key={i} viewBox="0 0 60 36" style={{ left: `${t.left}%`, animationDelay: `${t.delay}s` }}>
          <path d="M14,18 L2,6 V30Z M46,18 L58,6 V30Z" fill={t.color} stroke="#1d1238" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="12" y="5" width="36" height="26" rx="12" fill={t.color} stroke="#1d1238" strokeWidth="2.5" /><path d="M20,11 Q30,6 38,11" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </svg>
      ))}
    </div>
  )
}

export default function TreatSlide({ game, step, live }: { game: GameId; step: number; live: boolean }) {
  const party = useParty()
  const players = party.players.filter((p) => !p.resting)
  const winners = party.winners[game] ?? []
  const names = players.filter((p) => winners.includes(p.id)).map((p) => p.name)
  const everyone = step > 0
  useStepCue(step, live, () => cues.treats)

  return (
    <Stage live={live} cue={cues.hooray} mood="lobby">
      <div className={styles.heading}>
        <h1>{everyone ? 'Treats for Everyone!' : names.length ? `${names.join(' and ')}, Pick First!` : 'Who Won?'}</h1>
        <p>{everyone ? 'One each, please!' : names.length ? 'Choose your chocolate, then press space' : 'Tap the winner'}</p>
      </div>
      {everyone && <TreatRain />}
      <PlayerRow
        big
        players={players}
        action="tap to change who won"
        onTap={(p) => {
          play(cues.star)
          update((s) => setWinners(s, game, winners.includes(p.id) ? winners.filter((id) => id !== p.id) : [...winners, p.id]))
        }}
        look={(p) => ({ happy: everyone || winners.includes(p.id), dancing: everyone || winners.includes(p.id), faded: !everyone && names.length > 0 && !winners.includes(p.id), badge: winners.includes(p.id) ? 'Winner' : undefined })}
      />
    </Stage>
  )
}
