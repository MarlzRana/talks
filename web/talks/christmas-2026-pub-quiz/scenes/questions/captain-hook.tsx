import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.1

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1.4, 0.03, 250, 900)
    ;[0.5, 1.1, 1.7].forEach((at, i) => pluck(v, i % 2 ? -5 : -3, at, 0.11))
    musicBox(v, 8, 1.95, 0.045)
  },
  answer: (v) => {
    ;[0.15, 0.45, 0.7, 0.9, 1.06, 1.18].forEach((at, i) => pluck(v, -3 + i * 2, at, 0.08))
    air(v, 1.15, 0.9, 0.05, 400, 2600)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    for (let i = 0; i < 14; i++) musicBox(v, i % 2 ? 10 : 12, revealAt + i * 0.07, 0.05)
    pad(v, [-5, -2, 0], revealAt, 0.025, 2.2)
  },
}

const BREACH = 1.25
const TICK = 0.6

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

function wave(t: number, y: number, amp: number, length: number, speed: number) {
  let d = 'M-500 1000'
  for (let x = -500; x <= 2100; x += 40) {
    d += `L${x} ${(y + amp * Math.sin((x / length) * Math.PI * 2 + t * speed)).toFixed(1)}`
  }
  return `${d}L2100 1000Z`
}

const FISH = [
  { x: 390, y: 655, to: 120, fill: '#4cc9b0', shade: '#2f9c86', face: 1 },
  { x: 1335, y: 668, to: -30, fill: '#f0587c', shade: '#d13a60', face: -1 },
]

const DROPS = Array.from({ length: 18 }, (_, i) => ({
  vx: (i - 8.5) * 75 + (i % 3) * 20,
  vy: 520 + ((i * 7) % 5) * 80,
  r: 8 + ((i * 5) % 4) * 3,
}))

const BUBBLES = [
  [705, 0, 9], [880, 0.35, 7], [760, 0.62, 5], [925, 0.8, 10], [660, 0.18, 6], [835, 0.5, 8],
] as const

export default function CaptainHookScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const sea = useRef<SVGPathElement>(null)
  const front = useRef<SVGPathElement>(null)
  const glow = useRef<SVGGElement>(null)
  const clock = useRef<SVGGElement>(null)
  const hammer = useRef<SVGGElement>(null)
  const bells = useRef<(SVGGElement | null)[]>([])
  const minute = useRef<SVGGElement>(null)
  const hour = useRef<SVGGElement>(null)
  const second = useRef<SVGGElement>(null)
  const ringing = useRef<SVGGElement>(null)
  const duck = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const eye = useRef<SVGGElement>(null)
  const ripples = useRef<(SVGEllipseElement | null)[]>([])
  const duckRing = useRef<SVGEllipseElement>(null)
  const fish = useRef<(SVGGElement | null)[]>([])
  const drops = useRef<(SVGCircleElement | null)[]>([])
  const bubbles = useRef<(SVGCircleElement | null)[]>([])
  const buoy = useRef<SVGGElement>(null)

  useFrame((t) => {
    const enter = answering ? 1 : back(span(t, 0, 0.9))
    const since = t - revealAt
    const beat = (((t - 0.5) % TICK) + TICK) % TICK
    const thump = t > 0.5 ? Math.exp(-beat * 11) : 0
    const rise = answering ? smooth(span(t, 0.1, BREACH)) : 0
    const out = answering ? span(t, BREACH, BREACH + 0.6) : 0

    sea.current?.setAttribute('d', wave(t, 562, 7, 330, 1.1))
    front.current?.setAttribute('d', wave(t, 704, 10, 420, -1.4))

    const swell = enter * (1 + thump * 0.13 + rise * 0.45)
    const wobble = Math.sin(t * 3.1) * 0.04
    glow.current?.setAttribute(
      'transform',
      `translate(${800 + Math.sin(t * 0.7) * 14 * (1 - rise)} ${668 - rise * 40}) scale(${swell * (1 + wobble)} ${swell * (1 - wobble)})`,
    )
    glow.current?.setAttribute('opacity', String(1 - span(t, BREACH, BREACH + 0.15) * (answering ? 1 : 0)))

    const ring = since < 0 ? 0 : since < 1.3 ? 1 - smooth(span(since, 0.9, 1.3)) : (since - 1.3) % 3.4 > 2.8 ? 0.6 : 0
    const shake = Math.sin(t * 48) * ring
    const clockY = lerp(930, 600, back(out)) + Math.sin(t * 2.1) * 6 * span(since, 0, 1)
    clock.current?.setAttribute('transform', `translate(${800 + shake * 5} ${clockY}) rotate(${shake * 5 + Math.sin(t * 1.3) * 3})`)
    clock.current?.setAttribute('opacity', out > 0 ? '1' : '0')
    hammer.current?.setAttribute('transform', `rotate(${Math.sin(t * 40) * 30 * ring} 0 -108)`)
    bells.current.forEach((el, i) => el?.setAttribute('transform', `rotate(${(i ? 34 : -34) + Math.sin(t * 52 + i * 3) * 7 * ring})`))
    minute.current?.setAttribute('transform', `rotate(${60 + Math.max(0, since) * 6})`)
    hour.current?.setAttribute('transform', 'rotate(-60)')
    second.current?.setAttribute('transform', `rotate(${Math.floor(t / TICK) * 36})`)
    ringing.current?.setAttribute('opacity', String(ring * (0.7 + 0.3 * Math.sin(t * 14))))
    ringing.current?.setAttribute('transform', `translate(800 560) scale(${1 + 0.05 * Math.sin(t * 14)})`)

    const fly = answering ? span(t, BREACH, revealAt + 0.15) : 0
    const swim = smooth(span(t, 0.1, 1))
    const bob = Math.sin(t * 2) * 5
    let dx = lerp(-260, 800, answering ? 1 : swim)
    let dy = 578 + bob - (answering ? rise * 34 : thump * 12)
    let spin = 0
    if (fly > 0) {
      dx = lerp(800, 1110, fly)
      dy = lerp(544, 618, fly) - Math.sin(fly * Math.PI) * 95 + (fly === 1 ? bob - Math.abs(shake) * 16 : 0)
      spin = smooth(fly) * 360
    }
    const flip = fly > 0.5 ? -1 : 1
    duck.current?.setAttribute('transform', `translate(${dx} ${dy}) rotate(${spin} 0 -40) scale(${flip} 1)`)
    const peek = answering ? 0 : smooth(span(t % 5, 1.2, 1.6)) * (1 - smooth(span(t % 5, 3.6, 4)))
    head.current?.setAttribute('transform', `rotate(${answering ? (fly > 0 ? -6 : 30 * span(t, 0.2, 0.6)) : peek * 30} 22 -50)`)
    const wide = answering ? 1 + 0.45 * span(t, 0.7, 1) : 1
    const blink = !answering && t % 3.7 > 3.55 ? 0.15 : 1
    eye.current?.setAttribute('transform', `translate(42 -92) scale(${wide} ${wide * blink})`)
    duckRing.current?.setAttribute('transform', `translate(${dx} ${fly === 1 ? 620 : 580})`)
    duckRing.current?.setAttribute('opacity', fly > 0 && fly < 1 ? '0' : '0.55')

    ripples.current.forEach((el, i) => {
      if (!el) return
      const age = answering && since > 0 ? (since + i * 0.6) % 1.8 : (((t - 0.5 - i * TICK) % (TICK * 3)) + TICK * 3) % (TICK * 3)
      const p = age / 1.8
      const shown = t > 0.5 + i * TICK ? (1 - p) * 0.7 : 0
      el.setAttribute('rx', String(140 + p * 420))
      el.setAttribute('ry', String(44 + p * 62))
      el.setAttribute('opacity', String(shown))
    })

    FISH.forEach((f, i) => {
      const leap = answering && since > -0.15 ? ((since + 0.15 + i * 0.25) % 3.2) / 1.1 : 2
      const air_ = leap <= 1
      const x = f.x + (air_ ? f.to * leap : 0) + (1 - enter) * -f.face * 500
      const y = f.y + (air_ ? -Math.sin(leap * Math.PI) * 205 : Math.sin(t * 2.2 + i * 2) * 7)
      const tilt = air_ ? -Math.cos(leap * Math.PI) * 55 : Math.sin(t * 1.7 + i) * 5 - 8
      fish.current[i]?.setAttribute('transform', `translate(${x} ${y}) scale(${f.face} 1) rotate(${tilt})`)
    })

    DROPS.forEach((d, i) => {
      const age = answering ? t - BREACH - (i % 4) * 0.03 : -1
      const y = 665 - d.vy * age + 650 * age * age
      const el = drops.current[i]
      el?.setAttribute('cx', String(800 + d.vx * age))
      el?.setAttribute('cy', String(y))
      el?.setAttribute('opacity', age > 0 && y < 710 ? '1' : '0')
    })

    BUBBLES.forEach(([x, offset, r], i) => {
      const p = (t * 0.42 + offset) % 1
      const el = bubbles.current[i]
      el?.setAttribute('cx', String(x + Math.sin(t * 3 + i) * 8))
      el?.setAttribute('cy', String(700 - p * 120))
      el?.setAttribute('r', String(r * (0.5 + p * 0.5)))
      el?.setAttribute('opacity', String(out > 0 ? 0 : Math.sin(p * Math.PI) * 0.8 * span(t, 0.6, 1.2)))
    })

    buoy.current?.setAttribute('transform', `translate(${190 - (1 - enter) * 500} ${642 + Math.sin(t * 1.8 + 1) * 8}) rotate(${Math.sin(t * 1.4) * 9})`)
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <path ref={sea} fill="#35245f" stroke="#8fa8ff" strokeWidth={7} />

      <g fill="none" stroke="#8fa8ff" strokeWidth={6}>
        {[0, 1, 2].map((i) => (
          <ellipse key={i} ref={(el) => { ripples.current[i] = el }} cx={800} cy={662} opacity={0} />
        ))}
      </g>

      <g ref={glow}>
        <ellipse rx={182} ry={104} fill="#ffb443" opacity={0.12} />
        <ellipse rx={140} ry={86} fill="#ffb443" opacity={0.2} />
        <circle r={70} fill="#ffb443" opacity={0.65} />
        <circle r={46} fill="#ffd589" opacity={0.75} />
      </g>

      <g fill="none" stroke="#35245f" strokeWidth={6} strokeLinecap="round" opacity={0.75}>
        <path d="M660 640q22 -10 44 0t44 0M842 658q22 -10 44 0t44 0M706 686q22 -10 44 0t44 0" />
      </g>
      <g fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" opacity={0.45}>
        <path d="M80 605q22 -12 44 0t44 0M520 634q22 -12 44 0t44 0M1010 670q22 -12 44 0t44 0M1420 612q22 -12 44 0t44 0M470 588q18 -10 36 0M1240 592q18 -10 36 0" />
      </g>
      {BUBBLES.map((_, i) => (
        <circle key={i} ref={(el) => { bubbles.current[i] = el }} fill="none" stroke="#fff4df" strokeWidth={4} opacity={0} />
      ))}

      {DROPS.map((d, i) => (
        <circle key={i} ref={(el) => { drops.current[i] = el }} r={d.r} fill={i % 3 ? '#8fa8ff' : '#fff4df'} opacity={0} />
      ))}

      <g ref={ringing} opacity={0} fill="none" stroke="#fff4df" strokeWidth={13} strokeLinecap="round">
        <path d="M-160 -96Q-188 -52 -178 0M-208 -120Q-250 -56 -232 24M160 -96Q188 -52 178 0M208 -120Q250 -56 232 24" />
      </g>

      <g ref={clock} opacity={0}>
        <path d="M-72 82L-104 132M72 82L104 132" stroke="#e08f2a" strokeWidth={28} strokeLinecap="round" />
        <path d="M-78 -118C-62 -196 62 -196 78 -118" fill="none" stroke="#e08f2a" strokeWidth={16} strokeLinecap="round" />
        {[0, 1].map((i) => (
          <g key={i} ref={(el) => { bells.current[i] = el }} transform={`rotate(${i ? 34 : -34})`}>
            <rect x={-8} y={-132} width={16} height={30} fill="#e08f2a" />
            <path d="M-60 -122C-60 -198 60 -198 60 -122Q0 -108 -60 -122Z" fill="#ffb443" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
            <path d="M-38 -140Q-34 -166 -10 -172" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
            <circle cy={-181} r={9} fill="#e08f2a" />
          </g>
        ))}
        <g ref={hammer}>
          <path d="M0 -108V-166" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
          <circle cy={-170} r={15} fill="#e08f2a" stroke="#fff4df" strokeWidth={5} />
        </g>
        <circle r={122} fill="#ffb443" stroke="#fff4df" strokeWidth={7} />
        <path d="M-119 0A119 119 0 0 0 119 0A119 104 0 0 1 -119 0Z" fill="#e08f2a" />
        <circle r={95} fill="#fff4df" stroke="#e08f2a" strokeWidth={9} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={i % 3 ? -3 : -6} y={-83} width={i % 3 ? 6 : 12} height={i % 3 ? 13 : 21} rx={3} fill="#1d1238" transform={`rotate(${i * 30})`} />
        ))}
        <g ref={hour}>
          <rect x={-8} y={-50} width={16} height={62} rx={8} fill="#1d1238" />
        </g>
        <g ref={minute}>
          <rect x={-5} y={-75} width={10} height={88} rx={5} fill="#35245f" />
        </g>
        <g ref={second}>
          <rect x={-2.5} y={-72} width={5} height={92} rx={2.5} fill="#f0587c" />
        </g>
        <circle r={11} fill="#f0587c" />
        <path d="M-106 -30A110 110 0 0 1 -55 -95" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      </g>

      <ellipse ref={duckRing} rx={92} ry={15} fill="none" stroke="#8fa8ff" strokeWidth={6} />
      <g ref={duck} transform="translate(-300 578)">
        <path d="M-78 -62Q-52 -50 -30 -56C10 -72 62 -54 62 -28C62 4 24 10 -10 10C-56 10 -82 -16 -78 -62Z" fill="#fff4df" />
        <path d="M-40 -34C-12 -50 30 -40 30 -24C14 -2 -28 -6 -40 -34Z" fill="#e8d6b4" />
        <g ref={head}>
          <circle cx={30} cy={-78} r={40} fill="#fff4df" />
          <path d="M20 -114q-4 -22 14 -24q-8 12 6 20Z" fill="#fff4df" />
          <path d="M62 -84Q104 -86 106 -70Q92 -58 64 -62Z" fill="#ffb443" stroke="#e08f2a" strokeWidth={5} strokeLinejoin="round" />
          <ellipse cx={38} cy={-68} rx={11} ry={7} fill="#f0587c" opacity={0.75} />
          <g ref={eye} transform="translate(42 -92)">
            <circle r={8} fill="#1d1238" />
            <circle cx={3} cy={-3} r={2.8} fill="#fff4df" />
          </g>
        </g>
      </g>

      {FISH.map((f, i) => (
        <g key={i} ref={(el) => { fish.current[i] = el }} transform={`translate(${f.x} ${f.y}) scale(${f.face} 1)`}>
          <path d="M-52 0L-100 -36Q-86 0 -100 36Z" fill={f.shade} stroke={f.shade} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-18 -36Q2 -72 30 -38Z" fill={f.shade} />
          <path d="M-62 0C-30 -56 50 -54 72 0C50 50 -30 52 -62 0Z" fill={f.fill} />
          <path d="M-12 8Q10 0 18 24Q-6 34 -12 8Z" fill={f.shade} />
          <circle cx={38} cy={-12} r={15} fill="#fff4df" />
          <circle cx={43} cy={-12} r={7.5} fill="#1d1238" />
          <path d="M52 17Q61 20 66 13" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}

      <g ref={buoy} transform="translate(190 642)">
        <path d="M-34 4L-12 -92M34 4L12 -92M-24 -40H24" stroke="#4cc9b0" strokeWidth={11} strokeLinecap="round" />
        <rect x={-20} y={-126} width={40} height={38} rx={12} fill="#ffb443" stroke="#fff4df" strokeWidth={6} />
        <path d="M-78 24C-78 -22 78 -22 78 24C78 82 -78 82 -78 24Z" fill="#f0587c" />
        <path d="M-77 20Q0 48 77 20L74 44Q0 74 -74 44Z" fill="#fff4df" />
        <path d="M-52 4Q-34 -9 -8 -10" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
      </g>

      <path ref={front} fill="#1d1238" stroke="#8fa8ff" strokeWidth={7} />
    </svg>
  )
}
