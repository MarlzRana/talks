import { useState } from 'react'
import { MAX_TEAMS, addTeam, emptyState, removeTeam, renameTeam, teamVoice, update, useQuiz } from '../lib/score-store'
import * as cues from '../lib/cues'
import { play } from '../lib/sound'
import Panel from './Panel'
import Stage from './Stage'
import styles from './quiz.module.css'

export default function TeamsSlide({ live }: { live: boolean }) {
  const { teams } = useQuiz()
  const [draft, setDraft] = useState('')
  const [confirming, setConfirming] = useState(false)
  const full = teams.length >= MAX_TEAMS

  return (
    <Stage live={live} cue={cues.teams} mood="lobby">
      <Panel title="Who’s Playing?" aside={`${teams.length} ${teams.length === 1 ? 'team' : 'teams'}`}>
        <form
          className={styles.addTeam}
          onSubmit={(e) => {
            e.preventDefault()
            update((s) => {
              const next = addTeam(s, draft)
              if (next !== s) play(cues.teamSignature(teamVoice(next.teams.at(-1)!)))
              return next
            })
            setDraft('')
          }}
        >
          <input
            className={styles.input}
            value={draft}
            maxLength={28}
            disabled={full}
            placeholder={full ? 'That’s the maximum number of teams' : 'Team Name'}
            aria-label="New team name"
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className={styles.button} disabled={full || !draft.trim()}>Add Team</button>
        </form>
        <ul className={styles.teamGrid}>
          {teams.map((team) => (
            <li key={team.id} className={styles.teamRow} style={{ borderColor: team.color }}>
              <input
                className={styles.nameInput}
                value={team.name}
                maxLength={28}
                aria-label={`Rename ${team.name}`}
                onChange={(e) => update((s) => renameTeam(s, team.id, e.target.value))}
              />
              <button className={styles.quiet} aria-label={`Remove ${team.name}`} onClick={() => {
                play(cues.putBack)
                update((s) => removeTeam(s, team.id))
              }}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        {teams.length > 0 && (
          <button
            className={`${styles.quiet} ${styles.reset}`}
            onBlur={() => setConfirming(false)}
            onClick={() => {
              if (confirming) update(() => emptyState)
              setConfirming(!confirming)
            }}
          >
            {confirming ? 'Click again to erase all teams and scores' : 'Start a New Game'}
          </button>
        )}
      </Panel>
    </Stage>
  )
}
