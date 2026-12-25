import type { Round } from '../quiz'
import { introScenes } from '../scenes'
import { genericQuestion, introCues } from '../lib/cues'
import { useQuiz } from '../lib/score-store'
import { JesterHead } from '../scenes/Jester'
import Stage from './Stage'
import styles from './quiz.module.css'

export default function RoundIntroSlide({ round, number, live }: { round: Round; number: number; live: boolean }) {
  const { teams, jokers } = useQuiz()
  const doubling = teams.filter((team) => jokers[team.id] === round.id)
  const Scene = round.scene && introScenes[round.scene]

  return (
    <Stage live={live} cue={round.scene ? introCues[round.scene] : genericQuestion} mood="lobby">
      {Scene && <Scene />}
      <div className={styles.introBlock}>
        <p className={styles.kicker}>Round {number}</p>
        <h1 className={styles.introTitle}>{round.title}</h1>
        <p className={styles.lede}>{round.tagline}</p>
        {doubling.length > 0 && (
          <div className={styles.jokers}>
            <svg className={styles.cameo} viewBox="-170 -190 340 300" aria-hidden><JesterHead /></svg>
            <div>
              <p className={styles.small}>Playing their joker for double points</p>
              <ul className={styles.chips}>
                {doubling.map((team) => (
                  <li key={team.id} className={styles.chip} style={{ background: team.color }}>{team.name} ×2</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </Stage>
  )
}
