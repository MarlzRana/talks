import { useRef } from 'react'
import type { ReactNode } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

const LAP_SECONDS = 11
const SPARKS = 44
const SPARK_GAP = 0.045

function sleighAt(seconds: number) {
  const angle = (seconds / LAP_SECONDS) * Math.PI * 2 - 0.6
  const depth = Math.sin(angle)
  const x = 800 - 700 * Math.cos(angle)
  const y = 410 + 255 * depth - (x - 800) * 0.07 + Math.sin(seconds * 3) * 8
  return { x, y, depth, facing: Math.max(-1, Math.min(1, depth * 5)), scale: 0.85 + depth * 0.3 }
}

function Reindeer({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g stroke="#8a5a3c" strokeWidth="6" strokeLinecap="round">
        <path className={styles.legA} d="M-20,8 L-32,38" />
        <path className={styles.legB} d="M-14,8 L-6,38" />
        <path className={styles.legB} d="M18,8 L10,38" />
        <path className={styles.legA} d="M22,8 L36,34" />
      </g>
      <path d="M-34,-4 C-34,-20 10,-18 20,-16 L36,-46 L52,-38 L34,2 C28,16 -34,18 -34,-4Z" fill="#a8704a" />
      <path d="M34,-52 C46,-62 66,-48 68,-40 C66,-32 50,-32 42,-34Z" fill="#a8704a" />
      <circle cx="50" cy="-46" r="2.5" fill="#1d1238" />
      <circle cx="67" cy="-40" r="3.5" fill="#1d1238" />
      <path d="M38,-54 C30,-70 38,-80 34,-90 M34,-70 L22,-78 M46,-55 C44,-70 54,-76 54,-86 M48,-68 L62,-74" fill="none" stroke="#fff4df" strokeWidth="4" strokeLinecap="round" />
      <path d="M-34,-6 C-42,-12 -44,-4 -36,2Z" fill="#fff4df" />
      <path d="M22,-18 L36,4" stroke="#f0587c" strokeWidth="6" />
    </g>
  )
}

function Sleigh() {
  return (
    <g>
      <path d="M-70,-28 C20,-44 80,-20 116,-10 M-70,-24 C60,-20 160,-16 216,-10" fill="none" stroke="#ffb443" strokeWidth="2.5" />
      <path d="M-186,-34 C-206,-90 -146,-116 -128,-84 C-108,-70 -112,-40 -118,-26Z" fill="#4cc9b0" />
      <path d="M-160,-96 L-140,-92" stroke="#ffb443" strokeWidth="6" strokeLinecap="round" />
      <path d="M-118,-20 C-120,-74 -58,-74 -58,-20Z" fill="#f0587c" />
      <circle cx="-82" cy="-78" r="17" fill="#ffd9b8" />
      <path d="M-99,-78 C-98,-46 -62,-46 -62,-76 C-72,-68 -84,-68 -99,-78Z" fill="#fff4df" />
      <circle cx="-74" cy="-81" r="2.2" fill="#1d1238" />
      <path d="M-101,-84 C-98,-116 -76,-112 -64,-90Z" fill="#f0587c" />
      <path d="M-102,-85 L-64,-89" stroke="#fff4df" strokeWidth="8" strokeLinecap="round" />
      <circle cx="-104" cy="-104" r="7" fill="#fff4df" />
      <path d="M-84,-42 L-58,-28" stroke="#f0587c" strokeWidth="13" strokeLinecap="round" />
      <circle cx="-54" cy="-27" r="7" fill="#4cc9b0" />
      <path d="M-196,-46 C-208,-46 -206,16 -170,20 L-70,20 C-38,20 -22,-10 -30,-42 C-40,-46 -46,-24 -62,-22 L-164,-22 C-180,-22 -180,-46 -196,-46Z" fill="#d13a60" />
      <path d="M-186,-8 L-46,-8" stroke="#ffb443" strokeWidth="5" />
      <path d="M-154,20 V38 M-82,20 V38 M-194,38 H-48 C-20,38 -16,16 -30,14" fill="none" stroke="#ffb443" strokeWidth="6" strokeLinecap="round" />
      <Reindeer x={110} />
      <Reindeer x={210} />
    </g>
  )
}

/** Flies the sleigh in a tilted orbit, passing behind and then in front of `children`. */
export default function SleighScene({ children }: { children: ReactNode }) {
  const back = useRef<SVGGElement>(null)
  const front = useRef<SVGGElement>(null)
  const sparks = useRef<(SVGCircleElement | null)[]>([])

  useFrame((t) => {
    const s = sleighAt(t)
    const transform = `translate(${s.x} ${s.y}) rotate(${-s.facing * 5}) scale(${s.facing * s.scale} ${s.scale})`
    back.current?.setAttribute('transform', transform)
    front.current?.setAttribute('transform', transform)
    if (back.current) back.current.style.display = s.depth < 0 ? '' : 'none'
    if (front.current) front.current.style.display = s.depth < 0 ? 'none' : ''

    sparks.current.forEach((el, i) => {
      if (!el) return
      const born = Math.floor(t / SPARK_GAP - i)
      const slot = ((born % SPARKS) + SPARKS) % SPARKS
      const age = t - born * SPARK_GAP
      const from = sleighAt(born * SPARK_GAP)
      const fade = Math.max(0, 1 - age / (SPARKS * SPARK_GAP))
      el.setAttribute('cx', String(from.x - from.facing * 175 * from.scale + Math.sin(slot * 9) * 14))
      el.setAttribute('cy', String(from.y + 20 + age * 38 + Math.cos(slot * 5) * 16))
      el.setAttribute('r', String((2 + (slot % 4) * 1.5) * fade))
    })
  })

  return (
    <>
      <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
        {Array.from({ length: SPARKS }, (_, i) => (
          <circle key={i} ref={(el) => { sparks.current[i] = el }} fill={i % 3 ? '#fff4df' : '#ffb443'} r="0" />
        ))}
        <g ref={back}><Sleigh /></g>
      </svg>
      {children}
      <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
        <g ref={front} style={{ display: 'none' }}><Sleigh /></g>
      </svg>
    </>
  )
}
