import { useRef } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

const BUBBLES = Array.from({ length: 16 }, (_, i) => ({ x: ((i * 61) % 230) - 115, speed: 0.16 + ((i * 7) % 5) * 0.03, size: 8 + ((i * 5) % 4) * 5, offset: (i * 0.37) % 1 }))
const ORBITS = [{ tilt: 0, color: '#f0587c' }, { tilt: 60, color: '#ffb443' }, { tilt: 120, color: '#8fa8ff' }]

export default function LabScene() {
  const bubbles = useRef<(SVGCircleElement | null)[]>([])
  const electrons = useRef<(SVGCircleElement | null)[]>([])
  const liquid = useRef<SVGPathElement>(null)
  const atom = useRef<SVGGElement>(null)

  useFrame((t) => {
    const wave = (x: number) => (560 + Math.sin(x / 40 + t * 2.4) * 7).toFixed(1)
    let d = 'M880,780 '
    for (let x = 880; x <= 1380; x += 20) d += `L${x},${wave(x)} `
    liquid.current?.setAttribute('d', `${d}L1380,780Z`)
    BUBBLES.forEach((b, i) => {
      const p = (t * b.speed + b.offset) % 1
      const inside = p < 0.45
      const el = bubbles.current[i]
      el?.setAttribute('cx', String(1130 + b.x * (inside ? 1 : Math.max(0.35, 1.4 - p * 2)) + Math.sin(t * 3 + i) * 7))
      el?.setAttribute('cy', String(735 - p * 560))
      el?.setAttribute('r', String(b.size * (p > 0.92 ? (1 - p) / 0.08 : Math.min(1, p * 8))))
    })
    const arrive = 1 - (1 - Math.min(t / 1.2, 1)) ** 3
    atom.current?.setAttribute('transform', `translate(1390 ${285 + Math.sin(t * 1.3) * 12}) rotate(${t * 12}) scale(${arrive})`)
    ORBITS.forEach((_, i) => {
      const a = t * (2.2 + i * 0.4) + i * 2
      electrons.current[i]?.setAttribute('cx', String(Math.cos(a) * 118))
      electrons.current[i]?.setAttribute('cy', String(Math.sin(a) * 40))
    })
  })

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs><clipPath id="flask"><path d="M1070,190 V400 L896,690 C878,722 898,754 934,754 H1326 C1362,754 1382,722 1364,690 L1190,400 V190Z" /></clipPath></defs>
      <path d="M1070,190 V400 L896,690 C878,722 898,754 934,754 H1326 C1362,754 1382,722 1364,690 L1190,400 V190Z" fill="#8fa8ff" fillOpacity="0.16" />
      <g clipPath="url(#flask)">
        <path ref={liquid} fill="#4cc9b0" />
        <path d="M880,690 H1390 V780 H880Z" fill="#2f9c86" opacity="0.5" />
      </g>
      {BUBBLES.map((_, i) => <circle key={i} ref={(el) => { bubbles.current[i] = el }} fill={i % 4 ? '#c9f5ea' : '#fff4df'} />)}
      <path d="M1070,190 V400 L896,690 C878,722 898,754 934,754 H1326 C1362,754 1382,722 1364,690 L1190,400 V190" fill="none" stroke="#fff4df" strokeWidth="12" strokeLinejoin="round" />
      <path d="M1048,186 H1212" stroke="#fff4df" strokeWidth="24" strokeLinecap="round" />
      <path d="M1096,226 V408 L968,622" fill="none" stroke="#fff4df" strokeOpacity="0.45" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1258,560 h42 M1276,604 h50 M1302,648 h50" stroke="#fff4df" strokeWidth="7" strokeLinecap="round" />
      <g ref={atom}>
        {ORBITS.map((o, i) => (
          <g key={o.color} transform={`rotate(${o.tilt})`}>
            <ellipse rx="118" ry="40" fill="none" stroke="#fff4df" strokeWidth="6" />
            <circle ref={(el) => { electrons.current[i] = el }} r="15" fill={o.color} />
          </g>
        ))}
        <circle r="25" fill="#ffb443" /><circle cx="-7" cy="-8" r="8" fill="#ffd98a" />
      </g>
    </svg>
  )
}
