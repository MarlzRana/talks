import { useRef } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './jester.module.css'

export function JesterHead() {
  return (
    <g>
      <g className={styles.hatLeft}>
        <path d="M-58,-34 C-84,-110 -140,-100 -150,-36 C-122,-62 -96,-40 -72,6Z" fill="#4cc9b0" />
        <circle className={styles.bell} cx="-150" cy="-28" r="13" />
      </g>
      <g className={styles.hatRight}>
        <path d="M58,-34 C84,-110 140,-100 150,-36 C122,-62 96,-40 72,6Z" fill="#8fa8ff" />
        <circle className={styles.bell} cx="150" cy="-28" r="13" />
      </g>
      <g className={styles.hatTop}>
        <path d="M-60,-26 C-54,-110 -20,-150 34,-166 C22,-120 50,-90 60,-26 V4 H-60Z" fill="#f0587c" />
        <circle className={styles.bell} cx="38" cy="-170" r="13" />
      </g>
      <path d="M-70,-20 C-72,74 -30,96 0,96 C30,96 72,74 70,-20Z" fill="#ffd9b8" />
      <path d="M-78,-14 L-52,-44 L-26,-16 L0,-46 L26,-16 L52,-44 L78,-14 C40,2 -40,2 -78,-14Z" fill="#ffb443" />
      <g className={styles.eyes} fill="#1d1238">
        <ellipse cx="-26" cy="22" rx="7" ry="10" />
        <ellipse cx="26" cy="22" rx="7" ry="10" />
      </g>
      <path d="M-38,4 Q-26,-6 -14,3 M14,3 Q26,-6 38,4" fill="none" stroke="#1d1238" strokeWidth="4" strokeLinecap="round" />
      <circle cx="-44" cy="46" r="11" fill="#f0587c" opacity="0.55" />
      <circle cx="44" cy="46" r="11" fill="#f0587c" opacity="0.55" />
      <path d="M-5,32 Q8,40 -3,44" fill="none" stroke="#c98a62" strokeWidth="4" strokeLinecap="round" />
      <path d="M-34,54 Q0,66 34,54 Q24,86 0,86 Q-24,86 -34,54Z" fill="#1d1238" />
      <path d="M-26,59 Q0,67 26,59 L23,66 Q0,73 -23,66Z" fill="#fff4df" />
    </g>
  )
}

interface JesterProps {
  /** One juggled bauble per color */
  baubles: string[]
  /** Change this to make the jester leap */
  cheer: number
}

export default function Jester({ baubles, cheer }: JesterProps) {
  const balls = useRef<(SVGGElement | null)[]>([])
  const leftArm = useRef<SVGGElement>(null)
  const rightArm = useRef<SVGGElement>(null)

  useFrame((t) => {
    balls.current.forEach((ball, i) => {
      const phase = (t / 2.6 + i / baubles.length) % 1
      const overhead = phase < 0.75
      const p = overhead ? phase / 0.75 : (phase - 0.75) / 0.25
      const x = overhead ? 60 + 400 * p : 460 - 400 * p
      const y = overhead ? 420 - 1500 * p * (1 - p) : 420 + 120 * p * (1 - p)
      ball?.setAttribute('transform', `translate(${x} ${y}) rotate(${phase * 720})`)
    })
    const swing = baubles.length ? Math.sin(t * 7) * 9 : 0
    leftArm.current?.setAttribute('transform', `rotate(${swing} 200 440)`)
    rightArm.current?.setAttribute('transform', `rotate(${swing} 320 440)`)
  })

  return (
    <svg className={styles.jester} viewBox="0 0 520 820" aria-hidden>
      <ellipse cx="260" cy="800" rx="150" ry="14" fill="#1d1238" opacity="0.5" />
      <g key={cheer} className={cheer ? styles.leap : undefined}>
        <path d="M222,610 L206,760" stroke="#4cc9b0" strokeWidth="40" strokeLinecap="round" />
        <path d="M298,610 L314,760" stroke="#f0587c" strokeWidth="40" strokeLinecap="round" />
        <path d="M228,784 H150 C128,784 122,760 138,750 C150,762 176,750 190,744 H228Z" fill="#f0587c" />
        <path d="M292,784 H370 C392,784 398,760 382,750 C370,762 344,750 330,744 H292Z" fill="#4cc9b0" />
        <circle className={styles.bell} cx="136" cy="746" r="10" />
        <circle className={styles.bell} cx="384" cy="746" r="10" />
        <g ref={leftArm}>
          <path d="M200,440 Q120,520 74,440" fill="none" stroke="#f0587c" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="68" cy="430" r="20" fill="#ffd9b8" />
        </g>
        <g ref={rightArm}>
          <path d="M320,440 Q400,520 446,440" fill="none" stroke="#4cc9b0" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="452" cy="430" r="20" fill="#ffd9b8" />
        </g>
        <path d="M194,410 H260 V640 L228,612 L190,640Z" fill="#4cc9b0" />
        <path d="M326,410 H260 V640 L292,612 L330,640Z" fill="#f0587c" />
        <path d="M260,440 l22,32 l-22,32 l-22,-32Z M260,516 l22,32 l-22,32 l-22,-32Z" fill="#ffb443" />
        <path d="M172,424 L190,386 H330 L348,424 L318,412 L296,440 L278,414 L260,444 L242,414 L224,440 L202,412Z" fill="#fff4df" />
        <g className={styles.head}>
          <g transform="translate(260 300)"><JesterHead /></g>
        </g>
      </g>
      {baubles.map((color, i) => (
        <g key={color} ref={(el) => { balls.current[i] = el }}>
          <rect x="-6" y="-30" width="12" height="9" rx="2" fill="#fff4df" />
          <circle r="22" fill={color} />
          <path d="M-21,-5 Q0,8 21,-5 M-20,8 Q0,20 20,8" fill="none" stroke="#1d1238" strokeOpacity="0.35" strokeWidth="4" />
        </g>
      ))}
    </svg>
  )
}
