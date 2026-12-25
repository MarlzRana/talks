import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 0.8, 0.035, 500, 1800)
    ;[0, 3, 5, 7].forEach((d, i) => pluck(v, d, [0.4, 0.8, 1.2, 1.8][i]!, 0.11))
  },
  answer: (v) => {
    air(v, 0.25, 1.1, 0.045, 1800, 400)
    ;[0.6, 0.95, 1.3].forEach((at, i) => pluck(v, 2 - i * 3, at, 0.08))
    for (let i = 0; i < 16; i++) pluck(v, i - 5, 1.45 + i * 0.059, 0.05 + i * 0.0015)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.08))
    pad(v, [-5, 0, 3], revealAt, 0.024, 2.2)
    ;[10, 12, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.55 + i * 0.22, 0.06))
  },
}

const TOP = 586
const WIDE = 64
const FULL = 26
const LEFT_END = 170
const RIGHT_END = 1375
const DASH = 1.45
const CAT = 1.12

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

// A real keyboard runs from A to C, so positions are counted in white keys from the bottom A
const WHITES = Array.from({ length: 52 }, (_, i) => i + 0.5)
const BLACKS = Array.from({ length: 51 }, (_, i) => i + 1).filter((i) => ![1, 4].includes((i - 1) % 7))

type Step = { start: number; length: number; from: number; to: number; face: number }

function step(n: number): Step {
  if (n < 3) return { start: n * 0.4, length: 0.4, from: -340 + n * 200, to: -140 + n * 200, face: 1 }
  const start = 1.2 + (n - 3) * 0.6
  const k = (n - 3) % 22
  const hop = (from: number, to: number, face: number) => ({ start, length: 0.6, from, to, face })
  if (k < 9) return hop(260 + k * 120, 380 + k * 120, 1)
  if (k < 11) return hop(1340, 1340, k === 9 ? 1 : -1)
  if (k < 20) return hop(1340 - (k - 11) * 120, 1220 - (k - 11) * 120, -1)
  return hop(260, 260, k === 20 ? -1 : 1)
}

const stepAt = (t: number) => (t < 1.2 ? Math.floor(t / 0.4) : 3 + Math.floor((t - 1.2) / 0.6))

const ripple = (distance: number, age: number) => {
  const a = age - distance / 1100
  return a > 0 ? 22 * Math.sin(a * 13) * Math.exp(-a * 5 - distance / 230) : 0
}

function questionDip(x: number, t: number) {
  let dip = 5 * Math.sin(t * 2.4 - x * 0.012)
  const n = stepAt(t)
  for (let i = Math.max(0, n - 2); i < n; i++) {
    const s = step(i)
    if (s.from !== s.to) dip += ripple(Math.abs(x - s.to), t - s.start - s.length)
  }
  return dip
}

function answerDip(x: number, t: number) {
  const passed = t - (DASH + ((x - LEFT_END) / (RIGHT_END - LEFT_END)) * (revealAt - DASH))
  const gliss = passed > 0 && passed < 0.4 ? 26 * Math.sin((passed / 0.4) * Math.PI) : 0
  const since = t - revealAt
  const wave = since > 0 ? (6 + 9 * Math.exp(-since * 0.7)) * Math.sin(since * 4 - x * 0.012) * span(since, 0, 0.4) : 0
  return gliss + wave
}

function catAt(t: number, answering: boolean) {
  if (!answering) {
    const s = step(stepAt(t))
    const p = clamp((t - s.start) / s.length)
    const moving = s.from !== s.to
    return { x: mix(s.from, s.to, p), lift: moving ? Math.sin(p * Math.PI) * 34 : 0, face: s.face, moving }
  }
  if (t < 0.25) return { x: 520, lift: 0, face: -1, moving: false }
  if (t < 1.3) {
    const p = span(t, 0.25, 1.3)
    return { x: mix(520, LEFT_END, p), lift: Math.abs(Math.sin(p * Math.PI * 3)) * 30, face: -1, moving: true }
  }
  if (t < revealAt) {
    const p = span(t, DASH, revealAt)
    return { x: mix(LEFT_END, RIGHT_END, p), lift: Math.abs(Math.sin(p * Math.PI * 5)) * 30, face: 1, moving: true }
  }
  return { x: RIGHT_END, lift: Math.sin(span(t, revealAt, revealAt + 0.45) * Math.PI) * 36, face: -1, moving: false }
}

const STARS = [
  [105, 500, 1.1], [215, 448, 0.7], [520, 500, 0.8], [800, 455, 1], [1070, 505, 0.7], [1490, 490, 1.1],
] as const

const NOTE = 'M6 -42V0H0C-2 -8 -24 -6 -24 5C-24 18 8 20 13 2V-24C24 -20 27 -12 24 -4C36 -16 30 -30 6 -42Z'
const NOTE_FILLS = ['#4cc9b0', '#f0587c', '#8fa8ff', '#ffb443']

export default function PianoKeysScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const whites = useRef<(SVGGElement | null)[]>([])
  const blacks = useRef<(SVGGElement | null)[]>([])
  const ends = useRef<(SVGGElement | null)[]>([])
  const felt = useRef<SVGRectElement>(null)
  const cat = useRef<SVGGElement>(null)
  const body = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const tail = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const happy = useRef<SVGGElement>(null)
  const notes = useRef<(SVGGElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const width = answering ? mix(WIDE, FULL, smooth(span(t, 0.2, 1.3))) : WIDE
    const xOf = (position: number) => 800 + (position - 26) * width
    const dipAt = answering ? answerDip : questionDip
    const since = t - revealAt

    const place = (el: SVGGElement | null | undefined, position: number) => {
      const x = xOf(position)
      const grow = answering ? 1 : back(span(t, Math.abs(x - 800) / 2400, Math.abs(x - 800) / 2400 + 0.55))
      el?.setAttribute('transform', `translate(${x} ${TOP + dipAt(x, t) * 0.8}) scale(${width / WIDE} ${Math.max(0, grow)})`)
    }
    WHITES.forEach((position, i) => place(whites.current[i], position))
    BLACKS.forEach((position, i) => place(blacks.current[i], position))

    ends.current.forEach((el, i) => {
      const x = i ? xOf(52) : xOf(0)
      el?.setAttribute('transform', `translate(${x} ${TOP + dipAt(x, t) * 0.25}) scale(${i ? 1 : -1} 1)`)
    })
    felt.current?.setAttribute('x', String(Math.max(-400, xOf(0))))
    felt.current?.setAttribute('width', String(Math.min(2400, xOf(52) - xOf(0))))

    const c = catAt(t, answering)
    const y = TOP + dipAt(c.x, t) * 0.8 - c.lift
    const stretch = c.moving ? (c.lift / 34 - 0.4) * 0.09 : Math.sin(t * 3) * 0.015
    cat.current?.setAttribute('transform', `translate(${c.x} ${y}) scale(${c.face * (1 - stretch) * CAT} ${(1 + stretch) * CAT})`)
    body.current?.setAttribute('transform', `rotate(${c.moving ? -c.lift * 0.12 : 0})`)
    head.current?.setAttribute('transform', `translate(34 -88) rotate(${c.moving ? 0 : Math.sin(t * 1.8) * 6})`)
    tail.current?.setAttribute('transform', `rotate(${Math.sin(t * (c.moving ? 7 : 2.6)) * 13} -55 -48)`)
    const content = answering && since > 0
    const blink = t % 3.4 > 3.25
    eyes.current?.setAttribute('opacity', content || blink ? '0' : '1')
    happy.current?.setAttribute('opacity', content || blink ? '1' : '0')

    notes.current.forEach((el, i) => {
      let x = 0
      let age = -1
      if (answering) {
        x = 250 + ((i * 3) % 8) * 150
        const local = since - i * 0.08
        if (local > 0) age = (local % 2.6) / 1.5
      } else {
        const n = stepAt(t) - 1 - ((stepAt(t) - 1 - i + 800) % 8)
        if (n >= 0) {
          const s = step(n)
          if (s.from !== s.to) {
            x = s.to - s.face * 50
            age = (t - s.start - s.length) / 1.3
          }
        }
      }
      if (age < 0 || age > 1) return el?.setAttribute('opacity', '0')
      el?.setAttribute('opacity', String(Math.min(1, age * 6, (1 - age) * 2)))
      el?.setAttribute(
        'transform',
        `translate(${x + Math.sin(age * 6 + i) * 14} ${548 - age * 100}) rotate(${Math.sin(age * 5 + i) * 14}) scale(${back(clamp(age * 4))})`,
      )
    })

    stars.current.forEach((el, i) => {
      const [x, sy, s] = STARS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.06, revealAt + 0.4 + i * 0.06)) : 0
      const twinkle = 1 + 0.2 * Math.sin(t * 2.5 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${sy}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <rect ref={felt} y={TOP - 10} height={30} rx={8} fill="#d13a60" />

      {WHITES.map((_, i) => (
        <g key={i} ref={(el) => { whites.current[i] = el }} transform="scale(0)">
          <path d="M-30 0H30V112Q30 126 16 126H-16Q-30 126 -30 112Z" fill="#fff4df" />
          <path d="M-30 103H30V112Q30 126 16 126H-16Q-30 126 -30 112Z" fill="#dcc9a6" />
        </g>
      ))}
      {BLACKS.map((_, i) => (
        <g key={i} ref={(el) => { blacks.current[i] = el }} transform="scale(0)">
          <path d="M-19 -2H19V66Q19 76 9 76H-9Q-19 76 -19 66Z" fill="#1d1238" />
          <rect x={-11} y={4} width={9} height={56} rx={4} fill="#493379" />
        </g>
      ))}

      {[0, 1].map((i) => (
        <g key={i} ref={(el) => { ends.current[i] = el }} transform="translate(-600 0)">
          <rect x={0} y={-24} width={44} height={158} rx={16} fill="#a35a3c" stroke="#fff4df" strokeWidth={5} />
          <rect x={10} y={-12} width={12} height={132} rx={6} fill="#c87a50" />
          <circle cx={23} cy={-27} r={14} fill="#ffb443" stroke="#fff4df" strokeWidth={4} />
        </g>
      ))}

      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} ref={(el) => { notes.current[i] = el }} opacity={0}>
          <path d={NOTE} fill={NOTE_FILLS[i % NOTE_FILLS.length]} stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}

      <g ref={cat} transform="translate(-340 586)">
        <g ref={body}>
          <g ref={tail}>
            <path d="M-55 -48C-100 -44 -116 -92 -88 -126" fill="none" stroke="#ffb443" strokeWidth={22} strokeLinecap="round" />
            <path d="M-97 -114Q-95 -120 -88 -126" fill="none" stroke="#fff4df" strokeWidth={22} strokeLinecap="round" />
          </g>
          {[-48, 18].map((x) => (
            <rect key={x} x={x} y={-36} width={19} height={36} rx={9} fill="#e08f2a" />
          ))}
          <ellipse cx={-9} cy={-49} rx={60} ry={36} fill="#ffb443" />
          <path d="M-52 -27Q-12 -2 38 -26Q-6 -38 -52 -27Z" fill="#fff4df" />
          <path d="M-42 -74Q-35 -64 -37 -53M-20 -83Q-13 -71 -16 -59M3 -83Q9 -73 7 -63" fill="none" stroke="#e08f2a" strokeWidth={9} strokeLinecap="round" />
          {[-33, 34].map((x) => (
            <g key={x}>
              <rect x={x - 10} y={-34} width={20} height={34} rx={10} fill="#ffb443" />
              <ellipse cx={x + 3} cy={-6} rx={13} ry={8} fill="#fff4df" />
            </g>
          ))}

          <g ref={head} transform="translate(34 -88)">
            <path d="M-46 -12L-40 -58Q-38 -66 -31 -61L-6 -38ZM46 -12L40 -58Q38 -66 31 -61L6 -38Z" fill="#ffb443" stroke="#ffb443" strokeWidth={7} strokeLinejoin="round" />
            <path d="M-37 -28L-35 -50L-19 -37ZM37 -28L35 -50L19 -37Z" fill="#f0587c" stroke="#f0587c" strokeWidth={4} strokeLinejoin="round" />
            <ellipse rx={50} ry={43} fill="#ffb443" />
            <path d="M0 -42V-27M-14 -40L-11 -29M14 -40L11 -29" fill="none" stroke="#e08f2a" strokeWidth={6} strokeLinecap="round" />
            <ellipse cy={17} rx={25} ry={17} fill="#fff4df" />
            <g ref={eyes}>
              {[-19, 19].map((x) => (
                <g key={x}>
                  <ellipse cx={x} cy={-6} rx={8} ry={11} fill="#1d1238" />
                  <circle cx={x + 3} cy={-10} r={3.5} fill="#fff4df" />
                </g>
              ))}
            </g>
            <g ref={happy} opacity={0} fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round">
              <path d="M-28 -4Q-19 -16 -10 -4M10 -4Q19 -16 28 -4" />
            </g>
            <path d="M-7 8H7Q9 9 7 11L2 16Q0 17 -2 16L-7 11Q-9 9 -7 8Z" fill="#d13a60" />
            <path d="M0 16Q-3 26 -12 22M0 16Q3 26 12 22" fill="none" stroke="#1d1238" strokeWidth={3.5} strokeLinecap="round" />
            <ellipse cx={-33} cy={11} rx={9} ry={6} fill="#f0587c" opacity={0.75} />
            <ellipse cx={33} cy={11} rx={9} ry={6} fill="#f0587c" opacity={0.75} />
            <path d="M-32 18L-66 14M-31 25L-62 32M32 18L66 14M31 25L62 32" stroke="#fff4df" strokeWidth={3.5} strokeLinecap="round" />
          </g>
          <path d="M9 -55Q34 -40 60 -53" fill="none" stroke="#4cc9b0" strokeWidth={11} strokeLinecap="round" />
          <circle cx={37} cy={-39} r={10} fill="#fff4df" />
          <path d="M31 -37H43" stroke="#1d1238" strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
