import { AnimatePresence, motion } from 'motion/react'
import { dontThink } from '../quiz'
import * as cues from '../lib/cues'
import { useStepCue } from '../lib/useStepCue'
import ThinkerScene from '../scenes/ThinkerScene'
import Stage from './Stage'
import styles from './dont-think.module.css'

export default function DontThinkSlide({ index, revealed, live }: { index: number; revealed: boolean; live: boolean }) {
  const { category, word } = dontThink.prompts[index]!
  useStepCue(revealed ? 1 : 0, live, () => cues.thoughtRevealed)

  return (
    <Stage live={live} cue={cues.newThought} mood="thinking">
      <ThinkerScene revealed={revealed} />
      <div className={styles.prompt}>
        <p className={styles.count}>{index + 1} of {dontThink.prompts.length}</p>
        <h1>{category}</h1>
      </div>
      <div className={styles.thought}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={revealed ? 'word' : 'mystery'}
            className={revealed ? styles.word : styles.mystery}
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: revealed ? -3 : 0 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 17 }}
          >
            {revealed ? word : '?'}
          </motion.p>
        </AnimatePresence>
      </div>
    </Stage>
  )
}
