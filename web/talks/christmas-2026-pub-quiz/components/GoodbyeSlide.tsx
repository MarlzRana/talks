import * as cues from '../lib/cues'
import SleighScene from '../scenes/SleighScene'
import Stage from './Stage'
import styles from './quiz.module.css'

export default function GoodbyeSlide({ live }: { live: boolean }) {
  return (
    <Stage live={live} cue={cues.title} mood="lobby">
      <SleighScene>
        <div className={styles.titleBlock}>
          <h1 className={styles.hero}>Thank You<br />for Playing</h1>
          <p className={styles.lede}>Happy Christmas!</p>
        </div>
      </SleighScene>
    </Stage>
  )
}
