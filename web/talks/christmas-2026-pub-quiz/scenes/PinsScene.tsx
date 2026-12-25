import { useRef } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

const PINS = [[950, 610, 0.86], [1090, 590, 0.86], [1230, 590, 0.86], [1370, 610, 0.86], [1020, 680, 1], [1160, 670, 1], [1300, 680, 1], [1090, 750, 1.14], [1230, 750, 1.14]] as const
const COLORS = ['#f0587c', '#4cc9b0', '#8fa8ff']
const LOOP = 7

/** Nine wooden skittles that wobble nervously, get bowled over, and hop back up. */
export default function PinsScene() {
  const pins = useRef<(SVGGElement | null)[]>([])
  const ball = useRef<SVGGElement>(null)

  useFrame((t) => {
    const loop = t % LOOP
    const roll = Math.min(Math.max((loop - 2.4) / 1.3, 0), 1.5)
    ball.current?.setAttribute('transform', `translate(${620 + roll * 720} ${800 - roll * 150}) rotate(${roll * 620}) scale(${1.15 - roll * 0.3})`)
    ball.current?.setAttribute('opacity', roll <= 0 || roll >= 1.5 ? '0' : '1')
    PINS.forEach(([x, y, scale], i) => {
      const hit = 3 + ((x - 950) / 420) * 0.5 + (i % 3) * 0.05
      const down = Math.min(Math.max((loop - hit) / 0.45, 0), 1)
      const up = Math.min(Math.max((loop - 5.3 - i * 0.06) / 0.5, 0), 1)
      const fallen = down ** 2 * (1 - up)
      const nerves = loop < hit ? Math.sin(t * 9 + i * 2) * (1 + Math.max(0, loop - 1.8) * 2) : 0
      const hop = Math.sin(up * Math.PI) * 70
      const enter = t < LOOP ? Math.min(Math.max((t - 0.1 - i * 0.07) / 0.4, 0), 1) : 1
      pins.current[i]?.setAttribute('transform', `translate(${x + fallen * 40} ${y - hop - (1 - enter) * 60}) rotate(${fallen * (i % 2 ? 84 : 98) + nerves}) scale(${scale * enter})`)
    })
  })

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <path d="M700,800 L900,540 H1420 L1560,800Z" fill="#a8704a" />
      {[0, 1, 2, 3].map((n) => <path key={n} d={`M${872 + n * 172},800 L${1004 + n * 104},540`} stroke="#7c4f33" strokeWidth="5" />)}
      <path d="M700,800 H1560 V824 H700Z" fill="#7c4f33" />
      {PINS.map(([x], i) => (
        <g key={`${x}-${i}`} ref={(el) => { pins.current[i] = el }}>
          <path d="M-34,0 C-50,-70 -40,-104 -19,-138 C-32,-164 -24,-196 0,-196 C24,-196 32,-164 19,-138 C40,-104 50,-70 34,0Z" fill="#fff4df" stroke="#1d1238" strokeWidth="4" />
          <path d="M10,-194 C30,-188 30,-160 19,-138 C40,-104 50,-70 34,0 H12 C26,-70 20,-104 4,-138 C14,-160 14,-180 10,-194Z" fill="#dccdb4" />
          <path d="M-26,-124 Q0,-112 26,-124 L31,-108 Q0,-94 -31,-108Z" fill={COLORS[i % 3]} />
          <circle cx="-9" cy="-166" r="4" fill="#1d1238" /><circle cx="9" cy="-166" r="4" fill="#1d1238" />
          <ellipse cy="-151" rx="4" ry="5" fill="#1d1238" />
        </g>
      ))}
      <g ref={ball}>
        <circle r="50" fill="#ffb443" stroke="#1d1238" strokeWidth="4" /><path d="M-46,-16 Q0,16 46,-16" fill="none" stroke="#c97f1d" strokeWidth="12" />
        <circle cx="-12" cy="-26" r="6" fill="#1d1238" /><circle cx="8" cy="-30" r="6" fill="#1d1238" />
      </g>
    </svg>
  )
}
