import { bonusRound } from '../lib/cues'
import { dontThink } from '../quiz'
import ThinkerScene from '../scenes/ThinkerScene'
import Stage from './Stage'
import styles from './quiz.module.css'

export default function BonusIntroSlide({ live }: { live: boolean }) {
  return (
    <Stage live={live} cue={bonusRound} mood="lobby">
      <ThinkerScene />
      <div className={styles.introBlock}>
        <p className={styles.kicker}>Bonus Round</p>
        <h1 className={styles.introTitle}>{dontThink.title}</h1>
        <p className={styles.lede}>{dontThink.tagline}</p>
      </div>
    </Stage>
  )
}
