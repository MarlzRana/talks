import { useRef } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

const COLORS = ['#f0587c', '#ffb443', '#8fa8ff', '#fff4df']
const BAUBLES = [[1100, 300], [1170, 330], [1060, 415], [1140, 430], [1215, 410], [1010, 535], [1095, 550], [1180, 545], [1262, 530], [960, 655], [1050, 672], [1140, 668], [1230, 674], [1308, 650]] as const
const PRESENTS = [
  { x: 880, w: 110, h: 84, color: '#f0587c', shade: '#d13a60', ribbon: '#ffb443' },
  { x: 1350, w: 130, h: 104, color: '#8fa8ff', shade: '#7088e0', ribbon: '#fff4df' },
  { x: 1240, w: 90, h: 66, color: '#ffb443', shade: '#eb9d2c', ribbon: '#f0587c' },
]
const pop = (t: number) => {
  const p = Math.min(Math.max(t, 0), 1)
  return p === 0 ? 0 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
}

export default function TreeScene() {
  const tiers = useRef<(SVGGElement | null)[]>([])
  const baubles = useRef<(SVGGElement | null)[]>([])
  const presents = useRef<(SVGGElement | null)[]>([])
  const star = useRef<SVGGElement>(null)

  useFrame((t) => {
    tiers.current.forEach((tier, i) => {
      const s = pop((t - 0.1 - i * 0.16) / 0.6)
      tier?.setAttribute('transform', `translate(1135 ${[750, 600, 460][i]}) rotate(${Math.sin(t * 1.3 + i * 0.5) * (0.6 + i * 0.4)}) scale(${s})`)
    })
    BAUBLES.forEach(([x, y], i) => {
      const s = pop((t - 0.9 - i * 0.07) / 0.45)
      baubles.current[i]?.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.sin(t * 2 + i) * 12}) scale(${s})`)
    })
    PRESENTS.forEach((p, i) => presents.current[i]?.setAttribute('transform', `translate(${p.x} ${766 - Math.abs(Math.sin(t * 1.6 + i * 2)) * 5}) scale(${pop((t - 1.5 - i * 0.15) / 0.5)})`))
    const land = Math.min(Math.max((t - 1.6) / 0.6, 0), 1)
    star.current?.setAttribute('transform', `translate(1135 ${205 - (1 - land) ** 2 * 420}) rotate(${(1 - land) * 300 + Math.sin(t * 1.5) * 6}) scale(${1 + Math.sin(t * 3) * 0.06})`)
  })

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <ellipse cx="1135" cy="784" rx="380" ry="26" fill="#1d1238" opacity="0.45" />
      <path d="M1098,730 H1172 V784 H1098Z" fill="#7c4f33" />
      {[
        'M0,-250 C60,-130 140,-60 236,-14 Q190,22 150,-4 Q112,34 74,2 Q36,38 0,6 Q-36,38 -74,2 Q-112,34 -150,-4 Q-190,22 -236,-14 C-140,-60 -60,-130 0,-250Z',
        'M0,-230 C50,-120 110,-60 186,-14 Q148,22 112,-4 Q76,32 38,2 Q18,26 0,6 Q-18,26 -38,2 Q-76,32 -112,-4 Q-148,22 -186,-14 C-110,-60 -50,-120 0,-230Z',
        'M0,-244 C40,-130 80,-60 134,-14 Q104,20 74,-4 Q40,28 0,2 Q-40,28 -74,-4 Q-104,20 -134,-14 C-80,-60 -40,-130 0,-244Z',
      ].map((d, i) => (
        <g key={i} ref={(el) => { tiers.current[i] = el }}>
          <path d={d} fill={['#22806d', '#2b927d', '#36a58e'][i]} />
          <path d={`M0,-200 C${-30},-110 ${-80 + i * 14},-60 ${-150 + i * 34},-26`} fill="none" stroke="#5fd4bc" strokeOpacity="0.45" strokeWidth="9" strokeLinecap="round" />
        </g>
      ))}
      {BAUBLES.map(([x], i) => (
        <g key={`${x}-${i}`} ref={(el) => { baubles.current[i] = el }}>
          <path d="M-6,-27 h12 v10 h-12Z" fill="#ffd98a" />
          <circle r="19" fill={COLORS[i % 4]} /><circle cx="-6" cy="-7" r="5" fill="#fff" opacity="0.6" />
        </g>
      ))}
      {PRESENTS.map((p, i) => (
        <g key={p.x} ref={(el) => { presents.current[i] = el }}>
          <path d={`M${-p.w / 2},0 V${-p.h} H${p.w / 2} V0Z`} fill={p.color} />
          <path d={`M${p.w / 4},0 V${-p.h} H${p.w / 2} V0Z`} fill={p.shade} />
          <path d={`M-9,0 V${-p.h} H9 V0Z M${-p.w / 2 - 6},${-p.h} H${p.w / 2 + 6} V${-p.h - 18} H${-p.w / 2 - 6}Z`} fill={p.ribbon} />
          <path d={`M0,${-p.h - 18} C-44,${-p.h - 62} -56,${-p.h - 18} 0,${-p.h - 18} C44,${-p.h - 62} 56,${-p.h - 18} 0,${-p.h - 18}Z`} fill="none" stroke={p.ribbon} strokeWidth="10" strokeLinejoin="round" />
        </g>
      ))}
      <g ref={star}>
        <path d="M0,-52 L15,-18 L52,-16 L24,8 L33,44 L0,24 L-33,44 L-24,8 L-52,-16 L-15,-18Z" fill="#ffb443" stroke="#ffd98a" strokeWidth="7" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
