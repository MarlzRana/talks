import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import * as cues from '../lib/cues'
import { MAX_PLAYERS, addPlayer, editPlayer, emptyParty, removePlayer, update, useParty } from '../lib/party-store'
import type { Level } from '../lib/party-store'
import Animal from './Animal'
import AnimalPicker from './AnimalPicker'
import styles from './party.module.css'

const LEVELS: { id: Level; label: string; hint: string }[] = [
  { id: 'little', label: 'Little', hint: '3 to 5' },
  { id: 'middle', label: 'Middle', hint: '6 to 8' },
  { id: 'big', label: 'Big', hint: '9 to 12' },
]
const keepSpace = (e: KeyboardEvent) => {
  if (e.key === ' ' && e.target instanceof HTMLButtonElement) e.stopPropagation()
  if (e.key === 'Escape' && e.target instanceof HTMLInputElement) e.target.blur()
}

export default function SetupSlide({ live }: { live: boolean }) {
  const { players } = useParty()
  const [name, setName] = useState('')
  const [level, setLevel] = useState<Level>('middle')
  const [confirming, setConfirming] = useState(false)
  /** Who is choosing: a player's id, or 'new' for the name just typed */
  const [choosing, setChoosing] = useState<string | null>(null)
  const chooser = players.find((p) => p.id === choosing)
  const full = players.length >= MAX_PLAYERS

  return (
    <Stage live={live} cue={cues.letsGo} mood="lobby">
      <div className={styles.setup} onKeyDown={keepSpace}>
        <h1>Who’s Playing?</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim() && !full) setChoosing('new')
          }}
        >
          <input value={name} maxLength={12} disabled={full} placeholder={full ? 'The party is full!' : 'Name'} aria-label="Name" onPointerDown={(e) => e.stopPropagation()} onChange={(e) => setName(e.target.value)} />
          <div className={styles.levels} role="group" aria-label="Age">
            {LEVELS.map((l) => (
              <button key={l.id} type="button" aria-pressed={level === l.id} onMouseDown={(e) => e.preventDefault()} onClick={() => setLevel(l.id)}>
                {l.label} <small>{l.hint}</small>
              </button>
            ))}
          </div>
          <button className={styles.primary} disabled={full || !name.trim()}>Add</button>
        </form>
        <ul className={styles.cards}>
          {players.map((player) => (
            <li key={player.id} data-resting={player.resting}>
              <button className={styles.swap} aria-label={`Change ${player.name}’s animal`} onClick={() => setChoosing(player.id)}>
                <Animal name={player.animal} happy={!player.resting} />
              </button>
              <b>{player.name}</b>
              <div>
                <button onClick={() => update((p) => editPlayer(p, player.id, { level: LEVELS[(LEVELS.findIndex((l) => l.id === player.level) + 1) % 3]!.id }))}>{LEVELS.find((l) => l.id === player.level)!.label}</button>
                <button onClick={() => update((p) => editPlayer(p, player.id, { resting: !player.resting }))}>{player.resting ? 'Join In' : 'Sit Out'}</button>
                <button aria-label={`Remove ${player.name}`} onClick={() => update((p) => removePlayer(p, player.id))}>✕</button>
              </div>
            </li>
          ))}
        </ul>
        {players.length > 0 && (
          <button className={styles.reset} onBlur={() => setConfirming(false)} onClick={() => { if (confirming) update(() => emptyParty); setConfirming(!confirming) }}>
            {confirming ? 'Click again to clear everyone' : 'Start a New Party'}
          </button>
        )}
      </div>
      {(chooser || choosing === 'new') && (
        <AnimalPicker
          name={chooser?.name ?? name.trim()}
          current={chooser?.animal}
          others={players.filter((p) => p !== chooser)}
          onClose={() => setChoosing(null)}
          onPick={(animal) => {
            play(cues.tada)
            if (chooser) update((p) => editPlayer(p, chooser.id, { animal }))
            else {
              update((p) => addPlayer(p, name, level, animal))
              setName('')
            }
            setChoosing(null)
          }}
        />
      )}
    </Stage>
  )
}
