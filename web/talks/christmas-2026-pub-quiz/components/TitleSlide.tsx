import SleighScene from '../scenes/SleighScene'
import * as cues from '../lib/cues'
import Stage from './Stage'
import styles from './quiz.module.css'

export default function TitleSlide({ live }: { live: boolean }) {
  return (
    <Stage live={live} cue={cues.title} mood="lobby">
      <SleighScene>
        <div className={styles.titleBlock}>
          <h1 className={styles.hero}>Christmas<br />Pub Quiz</h1>
          <p className={styles.lede}>A Christmas quiz with a twist</p>
        </div>
      </SleighScene>
    </Stage>
  )
}
