import type { CSSProperties } from 'react'
import { motion } from 'motion/react'
import type { Round } from '../quiz'
import { genericAnswer, genericQuestion } from '../lib/cues'
import { questionScenes } from '../scenes'
import CandleTimer from './CandleTimer'
import Stage from './Stage'
import styles from './quiz.module.css'

interface QuestionSlideProps {
  round: Round
  index: number
  phase: 'question' | 'answer'
  live: boolean
}

export default function QuestionSlide({ round, index, phase, live }: QuestionSlideProps) {
  const question = round.questions[index]!
  const scene = questionScenes[question.id]
  const Scene = scene?.default
  const revealAt = scene?.revealAt ?? 0.5
  const answers = [question.answer].flat()
  const answering = phase === 'answer'
  const cue = scene?.cues[phase] ?? (answering ? genericAnswer : genericQuestion)

  return (
    <Stage live={live} cue={cue} mood={answering ? 'calm' : 'thinking'}>
      {Scene && <Scene phase={phase} />}
      <div className={styles.questionBlock}>
        <p className={styles.kicker}>{round.title} {answering ? 'answer' : 'question'} {index + 1}</p>
        <h1 className={styles.question} data-long={question.q.length > 62}>{question.q}</h1>
      </div>
      {question.options ? (
        <ol className={styles.options} style={{ '--reveal': `${revealAt}s` } as CSSProperties}>
          {question.options.map((option, i) => (
            <li key={option} className={styles.option} data-state={answering ? (answers.includes(option) ? 'right' : 'wrong') : undefined}>
              <b>{'ABCD'[i]}</b>{option}
            </li>
          ))}
        </ol>
      ) : (
        answering && (
          <div className={styles.answers}>
            {answers.map((answer, i) => (
              <motion.span
                key={answer}
                className={styles.answer}
                initial={{ scale: 0, rotate: -12 }}
                animate={{ scale: 1, rotate: -2 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14, delay: revealAt + i * 0.2 }}
              >
                {answer}
              </motion.span>
            ))}
          </div>
        )
      )}
      {!answering && <CandleTimer questionId={`${round.id}-${index}`} seconds={question.seconds} live={live} />}
    </Stage>
  )
}
