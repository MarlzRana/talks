import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import Stage from '@talks/christmas-2026-pub-quiz/components/Stage'
import { play } from '@talks/christmas-2026-pub-quiz/lib/sound'
import * as cues from '../lib/cues'
import { setWinners, update, useParty } from '../lib/party-store'
import { useGameKey } from '../lib/useGameKey'
import PlayerRow from './PlayerRow'
import styles from './party.module.css'

const ORDERS = ['Touch Your Nose!', 'Hop on One Leg!', 'Pat Your Head!', 'Spin Around!', 'Wave Both Hands!', 'Touch Your Toes!', 'Stand Like a Star!', 'Rub Your Tummy!', 'March on the Spot!', 'Sit Down!', 'Jump Up High!', 'Hug Yourself!', 'Shake Like Jelly!', 'Make a Silly Face!', 'Stretch Up Tall!', 'Flap Your Arms!']

/** Whether the snowman really says it. Starts fair, and never plays the same trick three times running. */
export function isTrick(turn: number, history: boolean[], roll: number) {
  if (turn < 2) return false
  const [a, b] = history.slice(-2)
  if (a === b) return !b
  return roll < 0.5
}

function Snowman({ caught }: { caught: boolean }) {
  return (
    <svg viewBox="0 0 240 280" overflow="visible" aria-hidden>
      <path d="M58,226 L6,190 L-8,196 M14,196 L6,172" fill="none" stroke="#a8704a" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <g className={styles.wave}><path d="M182,224 L236,170 M224,182 L252,180 M228,176 L226,150" fill="none" stroke="#a8704a" strokeWidth="9" strokeLinecap="round" /></g>
      <path d="M38,290 C22,212 62,172 120,172 C178,172 218,212 202,290Z" fill="#fff4df" stroke="#1d1238" strokeWidth="5" />
      <path d="M160,180 C196,200 212,240 201,288 H168 C184,250 180,212 160,180Z" fill="#d8cfe8" />
      <circle cx="120" cy="108" r="74" fill="#fff4df" stroke="#1d1238" strokeWidth="5" /><path d="M148,42 A72,72 0 0 1 150,174 A90,90 0 0 0 148,42Z" fill="#d8cfe8" />
      <circle cx="94" cy="96" r="8" fill="#1d1238" />{caught ? <path d="M136,96 Q145,86 154,96" fill="none" stroke="#1d1238" strokeWidth="6" strokeLinecap="round" /> : <circle cx="145" cy="96" r="8" fill="#1d1238" />}
      <path d="M118,108 L172,120 L118,126Z" fill="#ff8a5c" stroke="#1d1238" strokeWidth="4" strokeLinejoin="round" />
      <path d="M84,136 Q116,164 146,138 Q118,146 84,136Z" fill="#1d1238" stroke="#1d1238" strokeWidth="5" strokeLinejoin="round" />
      <path d="M44,58 H196" stroke="#1d1238" strokeWidth="18" strokeLinecap="round" /><path d="M70,54 V-6 H170 V54Z" fill="#463a78" stroke="#1d1238" strokeWidth="5" strokeLinejoin="round" /><path d="M70,34 H170 V52 H70Z" fill="#f0587c" />
      <path d="M58,168 Q120,204 184,166 L190,190 Q120,226 54,192Z" fill="#4cc9b0" stroke="#1d1238" strokeWidth="5" strokeLinejoin="round" /><path d="M146,196 L164,252 L194,244 L176,188Z" fill="#2f9c86" stroke="#1d1238" strokeWidth="5" strokeLinejoin="round" />
      {[222, 250].map((y) => <circle key={y} cx="112" cy={y} r="7" fill="#1d1238" />)}
    </svg>
  )
}

export default function SnowmanSays({ live }: { live: boolean }) {
  const players = useParty().players.filter((p) => !p.resting)
  const [turn, setTurn] = useState(-1)
  const [tricks, setTricks] = useState<boolean[]>([])
  const [caught, setCaught] = useState(false)
  const [out, setOut] = useState<string[]>([])
  const left = players.filter((p) => !out.includes(p.id))
  const winner = players.length > 1 && left.length === 1 ? left[0] : undefined
  const trick = tricks[turn] ?? false

  useEffect(() => {
    if (!live || !winner) return
    play(cues.hooray)
    update((p) => setWinners(p, 'says', [winner.id]))
  }, [live, winner?.id])

  useGameKey(live && !winner && players.length > 0, () => {
    if (turn >= 0 && trick && !caught) {
      play(cues.lightsOut)
      return setCaught(true)
    }
    play(cues.peek((turn + 1) % 5))
    setCaught(false)
    setTricks([...tricks, isTrick(turn + 1, tricks, Math.random())])
    setTurn(turn + 1)
  })

  const heading = winner ? `${winner.name} Wins!` : 'Snowman Says'
  const hint = winner ? 'Press space for the prize' : !players.length ? 'Add some players first' : turn < 0 ? 'Only do it if the snowman says so! Press space to start' : caught ? 'Tap anyone who did it, then press space' : 'Read it out, tap anyone who gets it wrong, then press space'

  return (
    <Stage live={live} mood={winner ? 'lobby' : 'thinking'}>
      <div className={styles.heading} data-compact={!winner}>
        <h1>{heading}</h1>
        <p>{hint}</p>
      </div>
      {!winner && (
        <div className={styles.says}>
          <Snowman caught={caught} />
          <motion.p key={`${turn}${caught}`} data-trick={caught} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 16 }}>
            {turn < 0 ? 'Hello, Everyone!' : caught ? 'I Didn’t Say “Snowman Says”!' : <>{!trick && <small>Snowman says…</small>}{ORDERS[turn % ORDERS.length]}</>}
          </motion.p>
        </div>
      )}
      <PlayerRow
        big={!!winner}
        players={players}
        action="tap if they were caught out"
        onTap={(p) => { if (winner) return; play(cues.boing); setOut((ids) => (ids.includes(p.id) ? ids.filter((id) => id !== p.id) : [...ids, p.id])) }}
        look={(p) => ({ faded: out.includes(p.id), happy: !out.includes(p.id), dancing: winner?.id === p.id, badge: out.includes(p.id) ? 'Judge' : undefined })}
      />
    </Stage>
  )
}
