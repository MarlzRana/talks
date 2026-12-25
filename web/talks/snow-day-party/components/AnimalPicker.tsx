import { ANIMALS, PLAYER_ANIMALS } from '../animals'
import type { AnimalName } from '../animals'
import type { Player } from '../lib/party-store'
import { useGameKey } from '../lib/useGameKey'
import Animal from './Animal'
import styles from './party.module.css'

interface AnimalPickerProps {
  name: string
  current?: AnimalName
  others: Player[]
  onPick: (animal: AnimalName) => void
  onClose: () => void
}

export default function AnimalPicker({ name, current, others, onPick, onClose }: AnimalPickerProps) {
  // Stops a stray key press changing slide while a child is choosing
  useGameKey(true, () => {})

  return (
    <div className={styles.zoo} role="dialog" aria-label={`${name}, pick your animal`} onKeyDown={(e) => { if (e.key === 'Escape') { e.nativeEvent.stopImmediatePropagation(); onClose() } }}>
      <header>
        <h2>{name}, Pick Your Animal!</h2>
        <button autoFocus onClick={onClose}>Cancel</button>
      </header>
      <ul>
        {PLAYER_ANIMALS.map((animal) => {
          const owner = others.find((p) => p.animal === animal)
          return (
            <li key={animal}>
              <button disabled={!!owner} aria-pressed={animal === current} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(animal)}>
                <Animal name={animal} happy={!owner} />
                {owner ? owner.name : ANIMALS[animal].label}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
