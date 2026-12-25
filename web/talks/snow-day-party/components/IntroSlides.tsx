import { motion } from 'motion/react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import type { AnimalName } from '../animals'
import * as cues from '../lib/cues'
import Animal from './Animal'
import styles from './party.module.css'

const CROWD: AnimalName[] = ['hedgehog', 'fox', 'penguin', 'bear', 'rabbit', 'owl', 'reindeer']

export function TitleSlide({ live }: { live: boolean }) {
  return (
    <Stage live={live} cue={cues.hello} mood="lobby">
      <h1 className={styles.title}>Snow Day Party</h1>
      <div className={styles.crowd}>
        {CROWD.map((name, i) => (
          <motion.div key={name} initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ type: 'spring', stiffness: 110, damping: 11, delay: 0.3 + i * 0.13 }}>
            <span className={styles.wiggle} data-dancing data-move={i % 3} style={{ animationDelay: `${i * -0.21}s` }}><Animal name={name} happy /></span>
          </motion.div>
        ))}
      </div>
    </Stage>
  )
}

interface GameIntroProps {
  live: boolean
  title: string
  tagline: string
  cast: AnimalName[]
}

export function GameIntro({ live, title, tagline, cast }: GameIntroProps) {
  return (
    <Stage live={live} cue={cues.gameIntro} mood="lobby">
      <div className={styles.intro}>
        <h1>{title}</h1>
        <p>{tagline}</p>
      </div>
      <div className={styles.cast}>
        {cast.map((name, i) => (
          <motion.div key={name} initial={{ y: '120%', rotate: 0 }} animate={{ y: '0%', rotate: (i - (cast.length - 1) / 2) * 7 }} transition={{ type: 'spring', stiffness: 120, damping: 10, delay: 0.3 + i * 0.15 }}>
            <Animal name={name} happy={i !== 1} />
          </motion.div>
        ))}
      </div>
    </Stage>
  )
}
