import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import * as cues from '../lib/cues'
import { play } from '../lib/sound'
import { clampScore, setScore, update, useQuiz } from '../lib/score-store'
import type { Team } from '../lib/score-store'
import Panel from './Panel'
import Stage from './Stage'
import styles from './quiz.module.css'

export interface Section {
  id: string
  title: string
  /** Omit for the bonus round, which can award any number of points */
  max?: number
}

function ScoreInput({ team, section }: { team: Team; section: Section }) {
  const saved = useQuiz().scores[section.id]?.[team.id]
  const [draft, setDraft] = useState<string | null>(null)

  const commit = (text: string) => {
    const value = Number(text)
    if (text.trim() === '') update((s) => setScore(s, section.id, team.id, null))
    else if (Number.isFinite(value)) update((s) => setScore(s, section.id, team.id, clampScore(value, section.max)))
  }

  const focusNext = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return
    play(cues.tap, true)
    const inputs = [...(e.currentTarget.closest('ul')?.querySelectorAll('input') ?? [])]
    const next = inputs[inputs.indexOf(e.currentTarget) + 1]
    if (next) next.focus()
    else e.currentTarget.blur()
  }

  return (
    <input
      className={styles.scoreInput}
      inputMode="decimal"
      value={draft ?? saved ?? ''}
      placeholder="–"
      aria-label={`${team.name} score`}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        setDraft(e.target.value)
        commit(e.target.value)
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={focusNext}
    />
  )
}

export default function ScoreEntrySlide({ section, live }: { section: Section; live: boolean }) {
  const { teams, jokers } = useQuiz()

  return (
    <Stage live={live} cue={cues.scores}>
      <Panel title={`${section.title} Scores`} aside={section.max ? `Out of ${section.max}, half points allowed` : 'Any number of points'}>
        {teams.length === 0 && <p className={styles.lede}>Add your teams on the “Who’s Playing?” slide first.</p>}
        <ul className={styles.teamGrid}>
          {teams.map((team) => (
            <li key={team.id} className={styles.teamRow} style={{ borderColor: team.color }}>
              <span className={styles.teamName}>{team.name}</span>
              {jokers[team.id] === section.id && <span className={styles.double}>×2 Joker</span>}
              <ScoreInput team={team} section={section} />
            </li>
          ))}
        </ul>
      </Panel>
    </Stage>
  )
}
