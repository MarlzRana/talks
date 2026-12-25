import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.2, 1, 0.03, 700, 2200)
    ;[3, 5, 7, 8].forEach((d, i) => {
      pluck(v, d, 0.8 + i * 0.33, 0.1)
      musicBox(v, d + 2, 0.86 + i * 0.33, 0.05)
    })
  },
  answer: (v) => {
    ;[3, 7].forEach((d, i) => pluck(v, d, 0.35 + i * 0.3, 0.1))
    ;[5, 7, 8, 10, 12].forEach((d, i) => musicBox(v, d, 0.9 + i * 0.22, 0.06))
    air(v, 1.4, 0.85, 0.045, 300, 2400)
    ;[0, 3, 5, 8, 10].forEach((d) => bell(v, d, revealAt, 0.075))
    pad(v, [-5, -2, 0], revealAt, 0.03, 2.2)
    air(v, revealAt + 0.05, 0.55, 0.04, 2400, 500)
    ;[10, 13].forEach((d, i) => musicBox(v, d, revealAt + 1.15 + i * 0.14, 0.09))
  },
}

const FLOOR = 720
const CENTRE = 2
const LANTERNS = [
  { x: 200, s: 0.87, glass: '#f0587c', lit: 0.8 },
  { x: 420, s: 0.75, glass: '#4cc9b0', lit: 1.13 },
  { x: 800, s: 1, glass: '#ffe08a', lit: revealAt },
  { x: 1160, s: 0.75, glass: '#8fa8ff', lit: 1.46 },
  { x: 1368, s: 0.87, glass: '#f0587c', lit: 1.79 },
] as const
const SIDES = [0, 1, 3, 4] as const

const STARS = [
  [610, 455, 1], [995, 440, 0.85], [560, 690, 0.7], [1045, 665, 1], [300, 450, 0.7], [1300, 455, 0.75],
] as const

type Key = readonly [at: number, x: number, y: number]
const ARRIVAL: Key[] = [
  [0, -420, 560], [1.05, 320, 515], [1.45, 545, 495], [1.85, 1040, 500], [2.3, 1260, 510], [3.5, 610, 555],
]

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

function along(keys: Key[], t: number): [number, number] {
  const next = keys.findIndex((k) => k[0] > t)
  if (next < 1) {
    const [, x, y] = keys[next === 0 ? 0 : keys.length - 1]!
    return [x, y]
  }
  const [from, x0, y0] = keys[next - 1]!
  const [to, x1, y1] = keys[next]!
  const p = smooth(span(t, from, to))
  return [mix(x0, x1, p), mix(y0, y1, p) - Math.sin(p * Math.PI) * 30]
}

const DOME = 'M-74 -188C-82 -226 -34 -228 -16 -248Q-5 -260 0 -274Q5 -260 16 -248C34 -228 82 -226 74 -188Z'
const HOLES = [[-48, -201], [-24, -208], [0, -218], [24, -208], [48, -201]] as const
const PANES = [
  'M-30 -54V-128Q-30 -154 0 -166Q30 -154 30 -128V-54Z',
  'M-39 -54V-126Q-40 -150 -66 -160L-55 -54Z',
  'M39 -54V-126Q40 -150 66 -160L55 -54Z',
]

function Flame() {
  return (
    <>
      <path d="M0 -142C10 -122 24 -108 22 -90C20 -74 10 -66 0 -66C-10 -66 -20 -74 -22 -90C-24 -108 -10 -122 0 -142Z" fill="#fff4df" />
      <path d="M0 -108C6 -98 12 -92 11 -84C10 -75 5 -72 0 -72C-5 -72 -10 -75 -11 -84C-12 -92 -6 -98 0 -108Z" fill="#ffb443" />
    </>
  )
}

function Lattice() {
  return (
    <g fill="none" stroke="#c97f24" strokeWidth={5} strokeLinecap="round">
      <path d="M-20 -54L0 -66L20 -54M-12 -159L0 -148L12 -159" />
      <path d="M-60 -122L-40 -102L-56 -82M60 -122L40 -102L56 -82" />
    </g>
  )
}

export default function MarrakeshScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const lanterns = useRef<(SVGGElement | null)[]>([])
  const glows = useRef<(SVGGElement | null)[]>([])
  const lights = useRef<(SVGGElement | null)[]>([])
  const flames = useRef<(SVGGElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])
  const rays = useRef<SVGGElement>(null)
  const moth = useRef<SVGGElement>(null)
  const leftWing = useRef<SVGGElement>(null)
  const rightWing = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const shades = useRef<SVGGElement>(null)
  const smile = useRef<SVGPathElement>(null)
  const gasp = useRef<SVGEllipseElement>(null)
  const grin = useRef<SVGPathElement>(null)

  useFrame((t) => {
    const since = answering ? t - revealAt : -1

    LANTERNS.forEach((l, i) => {
      const centre = i === CENTRE
      const rise = answering ? 1 : back(span(t, i * 0.09, 0.6 + i * 0.09))
      let glow = 0
      let hop = 0
      let squash = 0
      let shake = 0

      if (centre) {
        if (answering) {
          glow = smooth(span(since, 0, 0.18))
          const wind = span(t, 1.4, revealAt) * (since < 0 ? 1 : 0)
          shake = Math.sin(t * 48) * 6 * wind
          squash = since < 0 ? 0.09 * wind : -0.13 * Math.exp(-since * 4) * Math.cos(since * 14)
        } else {
          // a feeble sputter that never quite catches
          const beat = (t - 3.9) % 4.5
          if (t > 3.9 && beat < 0.7) glow = 0.3 * Math.sin((beat / 0.7) * Math.PI) * (0.75 + 0.25 * Math.sin(t * 22))
        }
      } else {
        const age = answering ? t - (i === 0 || i === 4 ? 0.35 : 0.65) : t - l.lit
        glow = answering ? 1 : smooth(span(t, l.lit, l.lit + 0.25))
        if (age > 0 && age < 0.5) {
          hop = Math.sin((age / 0.5) * Math.PI) * 24
          squash = -Math.sin((age / 0.5) * Math.PI * 2) * 0.06
        }
      }

      lanterns.current[i]?.setAttribute(
        'transform',
        `translate(${l.x + shake} ${FLOOR - hop + (1 - rise) * 260}) scale(${l.s * (1 + squash)} ${l.s * (1 - squash)})`,
      )
      const flicker = 1 + 0.05 * Math.sin(t * 7 + i * 2) + 0.03 * Math.sin(t * 13 + i)
      lights.current[i]?.setAttribute('opacity', String(glow))
      const flare = centre && since > 0 ? 1 + 0.55 * Math.exp(-since * 2.5) : 1
      glows.current[i]?.setAttribute('opacity', String(glow))
      glows.current[i]?.setAttribute('transform', `translate(${l.x} ${FLOOR - 110 * l.s}) scale(${l.s * flare * (1 + (flicker - 1) * 0.5)})`)
      flames.current[i]?.setAttribute('transform', `translate(0 -66) skewX(${Math.sin(t * 5 + i) * 4}) scale(1 ${flicker}) translate(0 66)`)
    })

    SIDES.forEach((from, n) => {
      const el = sparks.current[n]
      const start = 0.9 + n * 0.2
      const p = answering ? span(t, start, start + 0.7) : 0
      if (p <= 0 || p >= 1) return el?.setAttribute('opacity', '0')
      const l = LANTERNS[from]
      const e = smooth(p)
      const x = mix(l.x, 800, e)
      const y = mix(FLOOR - 270 * l.s, 610, e * e) - Math.sin(e * Math.PI) * 120
      el?.setAttribute('transform', `translate(${x} ${y}) rotate(${t * 240}) scale(${0.7 + Math.sin(p * Math.PI) * 0.5})`)
      el?.setAttribute('opacity', '1')
    })

    const burst = since > 0 ? back(span(since, 0, 0.55)) : 0
    rays.current?.setAttribute('transform', `translate(800 600) rotate(${t * 6}) scale(${burst})`)
    rays.current?.setAttribute('opacity', String(since > 0 ? 0.1 + 0.14 * Math.exp(-since * 1.5) : 0))

    STARS.forEach(([x, y, s], i) => {
      const shown = since > 0 ? back(span(since, i * 0.07, 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.6 + i * 1.9)
      stars.current[i]?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })

    let x: number
    let y: number
    let tilt = 0
    let look = 0
    let gape = false
    let flapRate = 17
    if (!answering) {
      ;[x, y] = along(ARRIVAL, t)
      const loop = (t - 3.5) % 10
      if (t > 3.5) {
        const over = smooth(span(loop, 3.8, 5)) - smooth(span(loop, 8.6, 9.8))
        x = mix(610, 990, over)
        y = 555 - Math.sin(over * Math.PI) * 50
      }
      look = x < 800 ? 1 : -1
      tilt = t > 3.5 ? look * (8 + 5 * Math.sin(t * 1.3)) : Math.sin(t * 4) * 8
      gape = t > 3.9 && (t - 3.9) % 4.5 < 0.7
    } else if (since < 0) {
      const lean = smooth(span(t, 0.7, 1.7))
      x = mix(610, 668, lean)
      y = mix(555, 590, lean)
      look = 1
      tilt = 8 + 12 * lean
      gape = t > 1.4
    } else {
      const blown = 1 - (1 - span(since, 0, 0.8)) ** 3
      x = mix(668, 575, blown)
      y = mix(590, 535, blown) - Math.sin(blown * Math.PI) * 55
      tilt = mix(20, -374, smooth(span(since, 0, 0.85))) + Math.sin(t * 1.4) * 5 * span(since, 1, 1.5)
      gape = since < 1.15
      flapRate = since < 1.15 ? 26 : 6
      look = 1
    }
    const bob = Math.sin(t * (flapRate < 10 ? 2 : 3.4)) * 9
    x += Math.sin(t * 2.1) * 6
    moth.current?.setAttribute('transform', `translate(${x} ${y + bob}) rotate(${tilt}) scale(1.16)`)
    const flap = 0.74 + 0.26 * Math.sin(t * flapRate)
    leftWing.current?.setAttribute('transform', `scale(${flap} 1) rotate(${(1 - flap) * 16})`)
    rightWing.current?.setAttribute('transform', `scale(${-flap} 1) rotate(${(1 - flap) * 16})`)
    pupils.current?.setAttribute('transform', `translate(${look * 4} ${gape ? 0 : 1})`)

    const drop = answering ? span(since, 0.8, 1.2) : 0
    const settle = since - 1.2
    const bounce = settle > 0 ? -Math.abs(Math.sin(settle * 14)) * 12 * Math.exp(-settle * 6) : 0
    shades.current?.setAttribute('transform', `translate(0 ${mix(-130, 0, drop * drop) + bounce}) rotate(${(1 - drop) * -25})`)
    shades.current?.setAttribute('opacity', String(clamp(drop * 4)))
    const cool = drop >= 1
    gasp.current?.setAttribute('opacity', gape ? '1' : '0')
    grin.current?.setAttribute('opacity', cool ? '1' : '0')
    smile.current?.setAttribute('opacity', gape || cool ? '0' : '1')
  }, answering ? 5 : 3.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={rays} opacity={0} fill="#ffb443">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d="M-9 -110L-34 -370Q0 -382 34 -370L9 -110Z" transform={`rotate(${(i * 360) / 14})`} />
        ))}
      </g>

      {LANTERNS.map((l, i) => (
        <g key={i} ref={(el) => { glows.current[i] = el }} opacity={0} fill={l.glass}>
          <circle r={180} opacity={0.08} />
          <circle r={132} opacity={0.11} />
          <circle r={96} opacity={0.14} />
        </g>
      ))}

      <path d="M100 722H1465" stroke="#493379" strokeWidth={14} strokeLinecap="round" />

      {LANTERNS.map((l, i) => (
        <g key={i} ref={(el) => { lanterns.current[i] = el }}>
          <ellipse cy={2} rx={94} ry={11} fill="#1d1238" opacity={0.55} />
          <path d="M-58 0Q-50 -22 -30 -28H30Q50 -22 58 0H32Q20 -16 0 -16Q-20 -16 -32 0Z" fill="#c97f24" />
          <path d="M-62 -46L-80 -170H80L62 -46Z" fill="#ffb443" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d={DOME} fill="#ffb443" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          {HOLES.map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r={7} fill="#1d1238" />
          ))}
          {PANES.map((d) => (
            <path key={d} d={d} fill="#1d1238" />
          ))}
          <path d="M-16 -68V-124Q-15 -140 -4 -148" fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" opacity={0.45} />
          <rect x={-4} y={-76} width={8} height={22} rx={3} fill="#e8d6b4" />
          <g ref={(el) => { lights.current[i] = el }} opacity={0}>
            {PANES.map((d) => (
              <path key={d} d={d} fill={l.glass} />
            ))}
            <g ref={(el) => { flames.current[i] = el }}>
              <Flame />
            </g>
            {HOLES.map(([cx, cy]) => (
              <circle key={cx} cx={cx} cy={cy} r={6} fill="#fff4df" />
            ))}
          </g>
          <Lattice />
          <rect x={-72} y={-52} width={144} height={26} rx={11} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
          <path d="M-56 -39H56" stroke="#c97f24" strokeWidth={6} strokeLinecap="round" strokeDasharray="2 16" />
          <rect x={-90} y={-191} width={180} height={25} rx={11} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
          <circle cy={-287} r={13} fill="none" stroke="#fff4df" strokeWidth={14} />
          <circle cy={-287} r={13} fill="none" stroke="#ffb443" strokeWidth={6} />
        </g>
      ))}

      {SIDES.map((from, n) => (
        <g key={from} ref={(el) => { sparks.current[n] = el }} opacity={0}>
          <circle r={30} fill={LANTERNS[from].glass} opacity={0.35} />
          <path d="M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z" fill="#fff4df" />
        </g>
      ))}

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -32Q7 -7 32 0Q7 7 0 32Q-7 7 -32 0Q-7 -7 0 -32Z" fill="#fff4df" />
        </g>
      ))}

      <g ref={moth} transform="translate(-420 560)">
        {[leftWing, rightWing].map((wing, i) => (
          <g key={i} ref={wing}>
            <path d="M-8 4C-50 0 -92 22 -80 54C-68 82 -28 64 -8 30Z" fill="#6c82d6" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
            <path d="M-8 -12C-42 -84 -124 -92 -116 -36C-110 6 -52 18 -8 8Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
            <circle cx={-80} cy={-36} r={17} fill="#fff4df" />
            <circle cx={-80} cy={-36} r={8} fill="#f0587c" />
            <circle cx={-52} cy={44} r={8} fill="#fff4df" />
          </g>
        ))}
        <path d="M-14 62L-22 82M14 62L22 82" stroke="#e8d6b4" strokeWidth={8} strokeLinecap="round" />
        <ellipse cy={28} rx={29} ry={43} fill="#e8d6b4" />
        <path d="M-25 30Q0 42 25 30M-22 49Q0 60 22 49" fill="none" stroke="#c9b48c" strokeWidth={7} strokeLinecap="round" />
        <g fill="#fff4df">
          {[-28, -14, 0, 14, 28].map((cx) => (
            <circle key={cx} cx={cx} cy={6 - Math.abs(cx) * 0.2} r={14} />
          ))}
        </g>
        <g fill="none" stroke="#ffb443" strokeWidth={7} strokeLinecap="round">
          <path d="M-16 -64Q-24 -108 -62 -112M16 -64Q24 -108 62 -112" />
          <path d="M-24 -91L-40 -84M-31 -101L-33 -119M-45 -109L-55 -96M24 -91L40 -84M31 -101L33 -119M45 -109L55 -96" />
        </g>
        <circle cy={-36} r={40} fill="#fff4df" />
        <circle cx={-17} cy={-40} r={14} fill="#1d1238" />
        <circle cx={17} cy={-40} r={14} fill="#1d1238" />
        <g ref={pupils} fill="#fff4df">
          <circle cx={-18} cy={-45} r={5} />
          <circle cx={16} cy={-45} r={5} />
        </g>
        <ellipse cx={-27} cy={-20} rx={8} ry={5} fill="#f0587c" />
        <ellipse cx={27} cy={-20} rx={8} ry={5} fill="#f0587c" />
        <path ref={smile} d="M-9 -20Q0 -11 9 -20" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
        <ellipse ref={gasp} cy={-13} rx={8} ry={10} fill="#1d1238" opacity={0} />
        <path ref={grin} d="M-15 -19Q0 9 15 -19Z" fill="#1d1238" stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" opacity={0} />
        <g ref={shades} opacity={0}>
          <path d="M-42 -44L-56 -52M42 -44L56 -52M-8 -47Q0 -55 8 -47" fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" />
          <g fill="#1d1238" stroke="#f0587c" strokeWidth={6} strokeLinejoin="round">
            <path d="M-46 -54H-5Q-5 -26 -25 -25Q-46 -26 -46 -54Z" />
            <path d="M5 -54H46Q46 -26 25 -25Q5 -26 5 -54Z" />
          </g>
          <path d="M-37 -46L-28 -46M14 -46L23 -46" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}
