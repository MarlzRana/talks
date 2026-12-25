import { motion } from 'motion/react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { useStepCue } from '@talks/christmas-2026-pub-quiz/lib/useStepCue'
import * as cues from '../lib/cues'
import { useParty } from '../lib/party-store'
import Animal from './Animal'
import Falling from './Falling'
import styles from './party.module.css'

const SPOTS = [[50, 27], [40, 42], [60, 43], [32, 60], [50, 57], [68, 60], [25, 78], [42, 76], [59, 76], [75, 78]] as const
const COLORS = ['#f0587c', '#ffb443', '#8fa8ff', '#c58bff', '#ff8a5c']
const LIGHTS = Array.from({ length: 30 }, (_, i) => { const row = Math.floor(i / 6); return { x: 400 + ((i % 6) - 2.5) * 0.4 * [48, 135, 120, 215, 215][row]!, y: [215, 335, 455, 545, 725][row]! - Math.abs((i % 6) - 2.5) * -3 } })

export default function TreeSlide({ step, live }: { step: number; live: boolean }) {
  const { players } = useParty()
  useStepCue(step, live, (now) => (now === 1 ? cues.hangBaubles(players.length) : cues.lightUp))
  const lit = step > 1
  return (
    <Stage live={live} cue={cues.gameIntro} mood={lit ? 'lobby' : 'calm'}>
      <div className={styles.treeText}>
        <h1>{step === 0 ? 'One More Thing…' : lit ? 'Happy Christmas!' : 'We Did It Together!'}</h1>
        <p>{step === 0 ? 'Our tree needs decorating' : lit ? 'Thank you for playing' : 'Count down with me: 3, 2, 1…'}</p>
      </div>
      <div className={styles.tree}>
        <svg viewBox="0 0 800 900" aria-hidden>
          {lit && <circle className={styles.halo} cx="400" cy="450" r="440" fill="#ffb443" opacity="0.12" />}
          <path d="M350,800 H450 V880 H350Z" fill="#7c4f33" />
          {['M400,360 C500,560 620,680 760,770 Q690,840 610,790 Q520,860 400,810 Q280,860 190,790 Q110,840 40,770 C180,680 300,560 400,360Z', 'M400,210 C480,380 580,490 680,560 Q620,625 550,580 Q470,640 400,600 Q330,640 250,580 Q180,625 120,560 C220,490 320,380 400,210Z', 'M400,70 C450,210 520,300 600,360 Q550,415 490,380 Q440,425 400,395 Q360,425 310,380 Q250,415 200,360 C280,300 350,210 400,70Z'].map((d, i) => <path key={d} d={d} fill={['#22806d', '#2b927d', '#36a58e'][i]} />)}
          {LIGHTS.map((l, i) => <circle key={i} className={lit ? styles.light : undefined} style={{ animationDelay: `${(i % 5) * -0.3}s` }} cx={l.x} cy={l.y} r="9" fill={lit ? ['#ffe08a', '#ff9fb5', '#bcd0ff'][i % 3] : '#1c5f52'} />)}
          <motion.path d="M400,12 L421,58 L471,63 L434,97 L445,146 L400,120 L355,146 L366,97 L329,63 L379,58Z" initial={false} animate={{ fill: lit ? '#ffd34f' : '#6a5a94', scale: lit ? 1.15 : 1 }} transition={{ type: 'spring', stiffness: 200, damping: 9 }} stroke="#1d1238" strokeWidth="6" strokeLinejoin="round" />
        </svg>
        {players.map((player, i) => {
          const [x, y] = SPOTS[i]!
          return (
            <motion.div key={player.id} className={styles.bauble} style={{ left: `${x}%`, top: `${y}%`, background: COLORS[i % 5] }} initial={false} animate={step > 0 ? { y: '0cqw', scale: 1, opacity: 1 } : { y: '-30cqw', scale: 0.4, opacity: 0 }} transition={step > 0 ? { type: 'spring', stiffness: 120, damping: 11, delay: 0.1 + i * 0.35 } : { duration: 0 }}>
              <Animal name={player.animal} happy />
              <b>{player.name}</b>
            </motion.div>
          )
        })}
      </div>
      {lit && <Falling shape="star" />}
    </Stage>
  )
}
