import type { Challenge } from '../quiz'
import * as cues from '../lib/cues'
import { challengeScenes } from '../scenes'
import Stage from './Stage'
import styles from './quiz.module.css'

export default function ChallengeSlide({ challenge, live }: { challenge: Challenge; live: boolean }) {
  const Scene = challengeScenes[challenge.scene]
  return (
    <Stage live={live} cue={cues.challenge} mood="lobby">
      <Scene />
      <div className={styles.introBlock}>
        <p className={styles.kicker}>Challenge</p>
        <h1 className={styles.introTitle}>{challenge.title}</h1>
        <p className={styles.lede}>{challenge.tagline}</p>
      </div>
    </Stage>
  )
}
