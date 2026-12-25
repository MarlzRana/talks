import { useRef, type ReactNode } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

const CREAM = '#fff4df'
const SHADE = '#e8d6b4'
const NIGHT = '#1d1238'
const BERRY = '#f0587c'
const AMBER = '#ffb443'
const MINT = '#4cc9b0'

const PARTS = [
  'footL', 'footR', 'shinL', 'shinR', 'thighL', 'thighR', 'pelvis', 'spine', 'ribs',
  'upperL', 'upperR', 'foreL', 'foreR', 'handL', 'handR', 'skull', 'hat',
] as const
type Part = (typeof PARTS)[number]
type Placing = [x: number, y: number, rot: number]

// When each bone clicks into place on the answer slide, feet first and hat last
const LANDS: Record<Part, number> = {
  footL: 0.6, footR: 0.72, shinL: 0.84, shinR: 0.96, thighL: 1.08, thighR: 1.2, pelvis: 1.32, spine: 1.44, ribs: 1.56,
  upperL: 1.68, upperR: 1.76, foreL: 1.86, foreR: 1.94, handL: 2.04, handR: 2.12, skull: 2.28, hat: revealAt,
}

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    ;[3, 7, 2, 8, 5, 10].forEach((d, i) => pluck(v, d, 0.3 + i * 0.09, 0.06))
    ;[10, 10, 12].forEach((d, i) => pluck(v, d, 1.4 + i * 0.09, 0.07))
    musicBox(v, 8, 1.9, 0.06)
  },
  answer: (v) => {
    air(v, 0.15, 1.9, 0.035, 400, 2200)
    PARTS.slice(0, -1).forEach((part, i) => pluck(v, -5 + i, LANDS[part], 0.08))
    ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, revealAt, 0.08))
    pad(v, [-5, -2, 0], revealAt, 0.03, 2.2)
    ;[0, 3, 2, 5, 3, 7].forEach((d, i) => pluck(v, d, revealAt + 0.4 + i * 0.2, 0.08))
    musicBox(v, 10, revealAt + 1.45, 0.07)
    musicBox(v, 12, revealAt + 1.65, 0.07)
  },
}

const FLOOR = 735
const CX = 800
const BEAT = 0.52
const DANCE_FROM = revealAt + 0.55

const SCATTER: Record<Part, Placing> = {
  footL: [565, 724, 0], footR: [1070, 724, 0], shinL: [668, 722, 100], shinR: [1105, 700, 62],
  thighL: [640, 668, -58], thighR: [915, 682, 52], pelvis: [722, 690, -20], spine: [925, 718, 96],
  ribs: [862, 678, 18], upperL: [690, 650, -74], upperR: [815, 716, -94], foreL: [752, 718, -102],
  foreR: [990, 718, 202], handL: [520, 712, 152], handR: [970, 668, 192], skull: [790, 618, -9], hat: [322, 566, -7],
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const rad = (deg: number) => (deg * Math.PI) / 180
const heading = (dx: number, dy: number) => (Math.atan2(-dx, dy) * 180) / Math.PI

// Arm angles are measured outwards from hanging down, foot positions from the floor under the hips
type Moves = [upperL: number, foreL: number, upperR: number, foreR: number, lx: number, ly: number, rx: number, ry: number]

const TADA: Moves = [104, 148, 104, 148, -46, 0, 46, 0]

const blend = (a: Moves, b: Moves, p: number) => a.map((x, i) => mix(x, b[i]!, p)) as Moves

function phrase(kind: number, b: number): Moves {
  const n = Math.floor(b)
  const f = b - n
  if (kind === 0) {
    const right: Moves = [48, -55, 132, 150, -40, 0, 40, 0]
    const left: Moves = [132, 150, 48, -55, -40, 0, 40, 0]
    const [from, to] = n % 2 ? [right, left] : [left, right]
    return blend(from, to, smooth(clamp(f * 2.5)))
  }
  if (kind === 1) {
    const s = Math.sin(b * Math.PI)
    return [105 - 30 * s, 165 - 35 * s, 105 + 30 * s, 165 + 35 * s, -38, 0, 38, 0]
  }
  const s = Math.sin(b * Math.PI * 2)
  const lift = Math.sin(f * Math.PI)
  const kickLeft = n % 2 === 0
  return [
    82, 82 + 75 * s, 82, 82 - 75 * s,
    -34 - (kickLeft ? 62 * lift : 0), kickLeft ? -48 * lift : 0,
    34 + (kickLeft ? 0 : 62 * lift), kickLeft ? 0 : -48 * lift,
  ]
}

const hopAt = (t: number) => {
  const h = (t - revealAt - 1.45) % (BEAT * 16)
  return t > revealAt + 1.45 && h < 0.85 ? h / 0.85 : 0
}

function pose(t: number): Record<Part, Placing> {
  const b = Math.max(0, t - DANCE_FROM) / BEAT
  const dancing = smooth(span(t, DANCE_FROM, DANCE_FROM + 0.4))
  const n = Math.floor(b / 4)
  let moves = phrase(n % 3, b)
  if (n > 0) moves = blend(phrase((n - 1) % 3, b), moves, smooth(clamp((b % 4) / 0.6)))
  moves = blend(TADA, moves, dancing)

  const sway = Math.sin(b * Math.PI) * 26 * dancing
  const dip = (1 - Math.abs(Math.sin(b * Math.PI))) * 13 * dancing
  const land = t > revealAt ? Math.sin((t - revealAt) * 16) * Math.exp(-(t - revealAt) * 6) * 14 : 0
  const lean = Math.sin(b * Math.PI) * 7 * dancing
  const hip = { x: CX + sway, y: FLOOR - 130 + dip + land }

  // A point on the torso, given relative to the hips and tipped by the lean
  const torso = (x: number, y: number): [number, number] => [
    hip.x + x * Math.cos(rad(lean)) - y * Math.sin(rad(lean)),
    hip.y + x * Math.sin(rad(lean)) + y * Math.cos(rad(lean)),
  ]

  const leg = (side: number, fx: number, fy: number) => {
    const hx = hip.x + side * 24
    const hy = hip.y + 4
    const ax = CX + fx
    const ay = FLOOR - 10 + fy
    const d = Math.min(125.5, Math.hypot(ax - hx, ay - hy))
    const bend = Math.acos(Math.min(1, (64 ** 2 + d ** 2 - 62 ** 2) / (128 * d)))
    const dir = Math.atan2(ay - hy, ax - hx) - side * bend
    const kx = hx + Math.cos(dir) * 64
    const ky = hy + Math.sin(dir) * 64
    const shin = heading(ax - kx, ay - ky)
    return {
      thigh: [hx, hy, heading(kx - hx, ky - hy)] as Placing,
      shin: [kx, ky, shin] as Placing,
      foot: [kx - Math.sin(rad(shin)) * 62, ky + Math.cos(rad(shin)) * 62, fy * -side * 0.4] as Placing,
    }
  }

  const arm = (side: number, up: number, fore: number) => {
    const [sx, sy] = torso(side * 52, -68)
    const a = -side * up + lean
    const c = -side * fore + lean
    const ex = sx - Math.sin(rad(a)) * 58
    const ey = sy + Math.cos(rad(a)) * 58
    const wx = ex - Math.sin(rad(c)) * 54
    const wy = ey + Math.cos(rad(c)) * 54
    const jazz = Math.sin(t * 18) * 14 * (t > revealAt ? 1 - dancing * 0.6 : 0)
    return { upper: [sx, sy, a] as Placing, fore: [ex, ey, c] as Placing, hand: [wx, wy, c + jazz] as Placing }
  }

  const [ul, fl, ur, fr, lx, ly, rx, ry] = moves
  const legL = leg(-1, lx, ly)
  const legR = leg(1, rx, ry)
  const armL = arm(-1, ul, fl)
  const armR = arm(1, ur, fr)

  const hop = hopAt(t)
  const jump = Math.sin(hop * Math.PI) * 24
  const tilt = lean * 1.6
  const [hx, hy] = torso(0, -124)
  const skull: Placing = [hx + lean * 0.8, hy - jump, tilt + 360 * smooth(hop)]
  const flap = Math.sin(hop * Math.PI) * 8
  const hat: Placing = [hx + lean * 0.8 + Math.sin(rad(tilt)) * 36, hy - Math.cos(rad(tilt)) * 36 - jump - flap, tilt]

  return {
    footL: legL.foot, footR: legR.foot, shinL: legL.shin, shinR: legR.shin, thighL: legL.thigh, thighR: legR.thigh,
    pelvis: [hip.x, hip.y, lean * 0.4], spine: [hip.x, hip.y, lean], ribs: [...torso(0, -46), lean],
    upperL: armL.upper, upperR: armR.upper, foreL: armL.fore, foreR: armR.fore, handL: armL.hand, handR: armR.hand,
    skull, hat,
  }
}

const inked = (shapes: ReactNode, fill = CREAM) => (
  <>
    <g fill={fill} stroke={NIGHT} strokeWidth={8} strokeLinejoin="round">{shapes}</g>
    <g fill={fill}>{shapes}</g>
  </>
)

const limb = (length: number, w: number, knob: number) =>
  inked(
    <>
      <rect x={-w / 2} y={0} width={w} height={length} rx={w / 2} />
      {[0, length].map((y) => [-1, 1].map((s) => <circle key={`${y}${s}`} cx={s * knob * 0.65} cy={y} r={knob} />))}
    </>,
  )

const foot = (side: number) => (
  <g transform={`scale(${side} 1)`}>
    {inked(<path d="M-12 -6C2 -12 14 -4 30 -4C52 -4 54 12 40 12H-8C-20 12 -22 0 -12 -6Z" />)}
    <path d="M28 4V11M39 3V10" stroke={NIGHT} strokeWidth={3} strokeLinecap="round" />
  </g>
)

const hand = (
  <g fill="none" strokeLinecap="round">
    <path d="M0 8L-17 31M0 10L-5 38M0 10L8 37M0 8L19 27" stroke={NIGHT} strokeWidth={15} />
    <circle cy={10} r={13} fill={CREAM} stroke={NIGHT} strokeWidth={4} />
    <path d="M0 8L-17 31M0 10L-5 38M0 10L8 37M0 8L19 27" stroke={CREAM} strokeWidth={8} />
    <circle cy={1} r={9} fill={SHADE} />
  </g>
)

const RIBS = 'M-4 -28C-58 -34 -64 2 -30 4M4 -28C58 -34 64 2 30 4M-4 -8C-54 -12 -56 20 -26 22M4 -8C54 -12 56 20 26 22M-4 12C-40 10 -42 36 -20 36M4 12C40 10 42 36 20 36'

const note = (fill: string) => (
  <g fill={fill}>
    <ellipse cx={-7} cy={16} rx={13} ry={10} transform="rotate(-20 -7 16)" />
    <path d="M1 14V-30Q22 -26 26 -6Q16 -17 7 -17V14Z" />
  </g>
)

export default function HumanBonesScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const parts = useRef<Partial<Record<Part, SVGGElement | null>>>({})
  const jaw = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const dog = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const tail = useRef<SVGGElement>(null)
  const tongue = useRef<SVGPathElement>(null)
  const radio = useRef<SVGGElement>(null)
  const notes = useRef<(SVGGElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])
  const glow = useRef<SVGGElement>(null)

  useFrame((t) => {
    const target = answering ? pose(t) : null

    PARTS.forEach((part, i) => {
      let [x, y, rot] = SCATTER[part]
      let opacity = 1
      if (!target) {
        const drop = span(t, i * 0.025, 0.55 + i * 0.025)
        y -= (1 - drop ** 2) * 190
        y -= drop === 1 ? Math.abs(Math.sin((t - 0.55 - i * 0.025) * 13)) * 18 * Math.exp(-(t - 0.55 - i * 0.025) * 6) : 0
        opacity = span(t, i * 0.025, 0.2 + i * 0.025)
        const settled = span(t, 1, 1.4)
        if (part === 'handR') rot += Math.sin(t * 5) * 28 * settled
        if (part === 'handL') y -= Math.max(0, Math.sin(t * 7)) * 8 * settled * (Math.sin(t * 1.3) > 0 ? 1 : 0)
        if (part === 'footR') rot -= Math.max(0, Math.sin(t * 6)) * 16 * settled
        if (part === 'skull') {
          rot += Math.sin(t * 1.4) * 7 * settled
          y -= Math.max(0, Math.sin(t * 1.4 * Math.PI)) ** 8 * 14 * settled
        }
      } else {
        const p = span(t, LANDS[part] - 0.5, LANDS[part])
        const e = smooth(p)
        const [tx, ty, tr] = target[part]
        const turn = ((tr - rot + 540) % 360) - 180
        x = mix(x, tx, e)
        y = mix(y, ty, e) - Math.sin(p * Math.PI) * (part === 'skull' || part === 'hat' ? 50 : 75)
        rot = p === 1 ? tr : rot + turn * e
        const rattle = (1 - p) * span(t, 0, 0.15)
        x += Math.sin(t * 50 + i * 2) * 3 * rattle
      }
      const el = parts.current[part]
      el?.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`)
      el?.setAttribute('opacity', String(opacity))
    })

    const chatting = answering ? t > revealAt : t > 1.3 && (t - 1.3) % 3.8 < 0.6
    jaw.current?.setAttribute('transform', `translate(0 ${chatting ? Math.abs(Math.sin(t * (answering ? Math.PI / BEAT : 22))) * 9 : 0})`)
    const glance = answering ? 0 : Math.max(-1, Math.min(1, Math.sin(t * 1.1) * 2.5))
    const blink = t % 3.1 > 2.95 ? 0.15 : 1
    eyes.current?.setAttribute('transform', `translate(${glance * 6} -2) scale(1 ${blink})`)

    const groove = answering ? span(t, DANCE_FROM, DANCE_FROM + 0.4) : 0
    const beat = Math.max(0, t - DANCE_FROM) / BEAT
    const bounce = Math.abs(Math.sin(beat * Math.PI)) * groove
    const hop = answering ? hopAt(t) : 0
    const enter = answering ? 1 : back(span(t, 0.15, 0.95))
    const startle = answering ? Math.sin(span(t, revealAt, revealAt + 0.45) * Math.PI) * 46 : 0
    dog.current?.setAttribute('transform', `translate(${1265 + (1 - enter) * 800} ${FLOOR - bounce * 24 - startle}) scale(${1 + (1 - bounce) * 0.04 * groove} ${1 - (1 - bounce) * 0.05 * groove})`)
    const nod = answering
      ? mix(-10, Math.sin(beat * Math.PI) * 13, groove) + Math.sin(hop * Math.PI) * 16
      : -4 + 13 * Math.sin(t * 0.9) ** 5
    head.current?.setAttribute('transform', `translate(-28 -112) rotate(${nod})`)
    tail.current?.setAttribute('transform', `translate(54 -38) rotate(${Math.sin(t * (answering ? 17 : 6)) * (answering ? 28 : 16)})`)
    tongue.current?.setAttribute('opacity', answering && t > revealAt ? '1' : '0')

    const thump = answering && t > revealAt ? Math.abs(Math.sin(((t - DANCE_FROM) / BEAT) * Math.PI)) : 0
    const arrive = answering ? 1 : back(span(t, 0.1, 0.9))
    radio.current?.setAttribute('transform', `translate(${325 - (1 - arrive) * 800} ${FLOOR}) scale(${1 + thump * 0.05} ${1 - thump * 0.04})`)

    notes.current.forEach((el, i) => {
      const age = t - revealAt - i * 0.55
      const p = (age % 2.2) / 2.2
      if (!answering || age < 0) return el?.setAttribute('opacity', '0')
      const side = i % 2 ? 1 : -1
      el?.setAttribute('transform', `translate(${325 + side * (45 + p * 90) + Math.sin(p * 8 + i) * 16} ${575 - p * 150}) rotate(${Math.sin(p * 7) * 18}) scale(${back(clamp(p * 5))})`)
      el?.setAttribute('opacity', String(1 - span(p, 0.65, 1)))
    })

    sparks.current.forEach((el, i) => {
      const shown = answering ? back(span(t, revealAt + i * 0.06, revealAt + 0.4 + i * 0.06)) : 0
      const [x, y, s] = SPARKS[i]!
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * (1 + 0.2 * Math.sin(t * 3 + i * 1.9))})`)
    })

    glow.current?.setAttribute('opacity', String(answering ? smooth(span(t, revealAt - 0.2, revealAt + 0.2)) : 0))
  }, answering ? 5 : 2)

  const place = (part: Part) => (el: SVGGElement | null) => { parts.current[part] = el }

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <ellipse cx={CX} cy={FLOOR} rx={720} ry={24} fill="#35245f" />
      <g ref={glow} opacity={0}>
        <ellipse cx={CX} cy={FLOOR} rx={270} ry={26} fill="#493379" />
        <ellipse cx={CX} cy={FLOOR} rx={180} ry={15} fill={AMBER} opacity={0.45} />
      </g>

      <g ref={radio}>
        <path d="M-70 -138V-158Q-70 -172 -56 -172H56Q70 -172 70 -158V-138" fill="none" stroke={SHADE} strokeWidth={13} />
        <path d="M78 -140L126 -218" stroke={SHADE} strokeWidth={7} strokeLinecap="round" />
        <circle cx={126} cy={-218} r={9} fill={BERRY} />
        <rect x={-130} y={-146} width={260} height={146} rx={28} fill={MINT} />
        <path d="M-130 -46H130V-28Q130 0 102 0H-102Q-130 0 -130 -28Z" fill="#2f9c86" />
        {[-72, 72].map((x) => (
          <g key={x} transform={`translate(${x} -66)`}>
            <circle r={44} fill={CREAM} />
            <circle r={33} fill={NIGHT} />
            <circle r={13} fill="#493379" />
          </g>
        ))}
        <rect x={-20} y={-108} width={40} height={50} rx={8} fill={NIGHT} />
        <path d="M-10 -96H10M-10 -83H10M-10 -70H10" stroke={AMBER} strokeWidth={5} strokeLinecap="round" />
        <circle cx={-12} cy={-30} r={8} fill={BERRY} />
        <circle cx={12} cy={-30} r={8} fill={AMBER} />
        <path d="M-108 -130H-44" stroke={CREAM} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      </g>

      <g ref={dog}>
        <g ref={tail}>
          <path d="M0 0Q48 -8 50 -54" fill="none" stroke="#e08f2a" strokeWidth={22} strokeLinecap="round" />
        </g>
        <path d="M-52 -8C-66 -70 -48 -128 -16 -128C30 -128 74 -76 68 -30Q66 0 30 0H-38Q-50 0 -52 -8Z" fill={AMBER} />
        <ellipse cx={36} cy={-30} rx={36} ry={30} fill="#e08f2a" />
        <ellipse cx={-28} cy={-66} rx={20} ry={36} fill={CREAM} />
        <path d="M-40 -60V-10M-10 -60V-10" stroke={AMBER} strokeWidth={24} strokeLinecap="round" />
        {[-44, -12, 46].map((x) => <ellipse key={x} cx={x} cy={-7} rx={19} ry={10} fill={CREAM} />)}
        <g ref={head}>
          <path d="M26 -62C68 -66 74 -10 50 4C30 2 24 -30 26 -62Z" fill="#c9742a" />
          <ellipse cx={-4} cy={-34} rx={56} ry={50} fill={AMBER} />
          <ellipse cx={-30} cy={-14} rx={38} ry={26} fill={CREAM} />
          <path ref={tongue} d="M-44 4Q-44 30 -31 30Q-18 30 -19 4Z" fill={BERRY} opacity={0} />
          <path d="M-48 -1Q-38 10 -30 -2Q-22 10 -10 0" fill="none" stroke={NIGHT} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={-50} cy={-24} rx={14} ry={10} fill={NIGHT} />
          {[-28, 10].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-48} r={8} fill={NIGHT} />
              <circle cx={x - 2.5} cy={-51} r={2.8} fill={CREAM} />
            </g>
          ))}
          <path d="M18 -78C-4 -82 -8 -66 0 -54C10 -64 22 -68 34 -66Z" fill="#e08f2a" />
          <path d="M36 -72C72 -80 92 -38 74 -10C52 -10 40 -38 36 -72Z" fill="#c9742a" />
        </g>
        <path d="M-58 -102Q-26 -84 14 -100" fill="none" stroke={BERRY} strokeWidth={13} strokeLinecap="round" />
        <circle cx={-30} cy={-84} r={10} fill={MINT} />
      </g>

      {(['L', 'R'] as const).map((s) => (
        <g key={s}>
          <g ref={place(`thigh${s}`)}>{limb(64, 17, 10)}</g>
          <g ref={place(`shin${s}`)}>{limb(62, 14, 9)}</g>
          <g ref={place(`foot${s}`)}>{foot(s === 'L' ? -1 : 1)}</g>
        </g>
      ))}

      <g ref={place('pelvis')}>
        {inked(<path d="M0 -6C16 -20 44 -26 46 -8C48 10 28 10 20 22Q0 34 -20 22C-28 10 -48 10 -46 -8C-44 -26 -16 -20 0 -6Z" />)}
        <circle cx={-18} cy={6} r={7} fill={NIGHT} />
        <circle cx={18} cy={6} r={7} fill={NIGHT} />
      </g>
      <g ref={place('spine')}>
        {inked(Array.from({ length: 6 }, (_, i) => <rect key={i} x={-12} y={-24 - i * 13} width={24} height={10} rx={5} />))}
      </g>
      <g ref={place('ribs')}>
        <g fill="none" strokeLinecap="round">
          <path d={RIBS} stroke={NIGHT} strokeWidth={17} />
          <path d={RIBS} stroke={CREAM} strokeWidth={10} />
        </g>
        {inked(
          <>
            <rect x={-9} y={-34} width={18} height={60} rx={9} />
            <rect x={-56} y={-38} width={112} height={13} rx={6.5} />
          </>,
        )}
      </g>

      {(['L', 'R'] as const).map((s) => (
        <g key={s}>
          <g ref={place(`upper${s}`)}>{limb(58, 14, 9)}</g>
          <g ref={place(`fore${s}`)}>{limb(54, 12, 8)}</g>
          <g ref={place(`hand${s}`)}>{hand}</g>
        </g>
      ))}

      <g ref={place('skull')}>
        <g ref={jaw}>
          {inked(<path d="M-33 24H33Q34 52 0 54Q-34 52 -33 24Z" />, SHADE)}
          <path d="M-18 33V42M-6 34V44M6 34V44M18 33V42" stroke={NIGHT} strokeWidth={3} strokeLinecap="round" />
        </g>
        {inked(<path d="M0 -52C34 -52 58 -28 56 2C55 18 46 22 38 26Q36 40 22 40H-22Q-36 40 -38 26C-46 22 -55 18 -56 2C-58 -28 -34 -52 0 -52Z" />)}
        <ellipse cx={-22} cy={-2} rx={17} ry={19} fill={NIGHT} />
        <ellipse cx={22} cy={-2} rx={17} ry={19} fill={NIGHT} />
        <g ref={eyes}>
          {[-22, 22].map((x) => (
            <g key={x}>
              <circle cx={x} r={7.5} fill={MINT} />
              <circle cx={x - 2.5} cy={-2.5} r={2.6} fill={CREAM} />
            </g>
          ))}
        </g>
        <path d="M0 16L7 27Q0 31 -7 27Z" fill={NIGHT} />
        <path d="M-20 33V40M-7 34V40M7 34V40M20 33V40" stroke={NIGHT} strokeWidth={3} strokeLinecap="round" />
        <ellipse cx={-42} cy={18} rx={9} ry={6} fill={BERRY} opacity={0.7} />
        <ellipse cx={42} cy={18} rx={9} ry={6} fill={BERRY} opacity={0.7} />
      </g>

      <g ref={place('hat')}>
        <path d="M-40 -6C-32 -50 6 -62 38 -46Q58 -36 64 -10L48 -8Q40 -28 30 -26L40 -6Z" fill={BERRY} />
        <path d="M10 -52Q48 -48 64 -10L48 -8Q40 -34 10 -52Z" fill="#d13a60" />
        <rect x={-49} y={-15} width={98} height={22} rx={11} fill={CREAM} stroke={SHADE} strokeWidth={4} />
        <circle cx={60} cy={-4} r={15} fill={CREAM} stroke={SHADE} strokeWidth={4} />
      </g>

      {[AMBER, BERRY, MINT, '#8fa8ff'].map((fill, i) => (
        <g key={fill} ref={(el) => { notes.current[i] = el }} opacity={0}>{note(fill)}</g>
      ))}

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d="M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z" fill={i % 2 ? AMBER : CREAM} />
        </g>
      ))}
    </svg>
  )
}

const SPARKS = [
  [560, 470, 1], [1040, 455, 0.8], [595, 625, 0.6], [1035, 610, 0.7], [1420, 500, 0.9], [130, 520, 0.8],
] as const
