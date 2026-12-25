import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.035, 500, 1800)
    ;[8, 5, 8, 5].forEach((d, i) => pluck(v, d, 0.7 + i * 0.3, 0.07))
    ;[1.8, 2.0].forEach((at) => pluck(v, -5, at, 0.14))
  },
  answer: (v) => {
    ;[0.2, 0.45, 0.66, 0.83, 0.97, 1.08].forEach((at, i) => pluck(v, 3 + i, at, 0.07))
    musicBox(v, 10, 1.25, 0.09)
    air(v, 1.4, 0.8, 0.045, 300, 2200)
    ;[-5, 0, 3, 5].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [-5, -2, 0], revealAt, 0.025, 2)
    ;[-5, 0].forEach((d) => bell(v, d, revealAt + 1.2, 0.07))
  },
}

const CX = 800
const CY = 574

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

function gear(r: number, teeth: number) {
  const step = (Math.PI * 2) / teeth
  const at = (a: number, d: number) => `${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`
  return (
    Array.from({ length: teeth }, (_, i) => {
      const a = i * step
      return `${i ? 'L' : 'M'}${at(a, r)} L${at(a + step * 0.15, r * 1.2)} L${at(a + step * 0.45, r * 1.2)} L${at(a + step * 0.6, r)}`
    }).join(' ') + 'Z'
  )
}

const COGS = [
  { x: 405, y: 560, r: 100, teeth: 12, fill: '#8fa8ff', shade: '#6c82d6', dir: 1 },
  { x: 250, y: 652, r: 52, teeth: 8, fill: '#f0587c', shade: '#d13a60', dir: -1.6 },
  { x: 1195, y: 588, r: 100, teeth: 12, fill: '#f0587c', shade: '#d13a60', dir: -1 },
  { x: 1350, y: 497, r: 52, teeth: 8, fill: '#8fa8ff', shade: '#6c82d6', dir: 1.6 },
]

const STARS = [
  [140, 495, 1], [285, 455, 0.7], [110, 690, 0.7], [995, 455, 0.8], [1035, 692, 0.65], [1465, 645, 1],
] as const

export default function BigBenScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clock = useRef<SVGGElement>(null)
  const door = useRef<SVGGElement>(null)
  const front = useRef<SVGGElement>(null)
  const doorBack = useRef<SVGGElement>(null)
  const hour = useRef<SVGGElement>(null)
  const minute = useRef<SVGGElement>(null)
  const knock = useRef<SVGGElement>(null)
  const ringer = useRef<SVGGElement>(null)
  const clapper = useRef<SVGGElement>(null)
  const mouth = useRef<SVGEllipseElement>(null)
  const smile = useRef<SVGPathElement>(null)
  const cogs = useRef<(SVGGElement | null)[]>([])
  const waves = useRef<(SVGPathElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const enter = answering ? 1 : back(span(t, 0, 0.8))
    const beat = (t - 1.8) % 4.5
    const knocking = !answering && t > 1.8 && beat < 0.5
    const jolt = knocking ? Math.abs(Math.sin((beat * Math.PI) / 0.2)) * (beat < 0.4 ? 1 : 0) : 0
    const shudder = answering ? Math.sin(t * 55) * 5 * span(t, 1.05, 1.25) * (1 - span(t, 1.35, 1.55)) : 0

    clock.current?.setAttribute(
      'transform',
      `translate(${CX + shudder} ${CY - jolt * 8}) rotate(${jolt * 2.5}) scale(${enter * (1 + jolt * 0.025)})`,
    )
    knock.current?.setAttribute('opacity', String(jolt))

    const whirl = answering ? smooth(span(t, 0.15, 1.2)) : 0
    const tickCount = Math.floor(t) + smooth(span(t % 1, 0, 0.18))
    const minuteAngle = answering ? -60 + 780 * whirl : -60 + tickCount * 6
    const hourAngle = answering ? -55 + 415 * whirl : -55 + tickCount * 0.5
    minute.current?.setAttribute('transform', `rotate(${minuteAngle})`)
    hour.current?.setAttribute('transform', `rotate(${hourAngle})`)

    const open = answering ? back(span(t, 1.4, 2.05)) : 0
    const swing = Math.cos(clamp(open) * Math.PI * 0.68) - Math.max(0, open - 1) * 0.5
    door.current?.setAttribute('transform', `translate(-138 0) scale(${swing} ${1 + Math.sin(clamp(open) * Math.PI) * 0.08}) translate(138 0)`)
    front.current?.setAttribute('opacity', swing > 0 ? '1' : '0')
    doorBack.current?.setAttribute('opacity', swing > 0 ? '0' : '1')

    const pop = answering ? span(t, 1.65, revealAt) : 0
    const size = pop > 0 ? 0.35 + 0.65 * back(pop) : 0
    const since = t - revealAt
    const amp = since > 0 ? 7 + 9 * Math.exp(-since * 0.8) : 0
    const angle = amp * Math.sin(since * 3.6)
    const squash = since > 0 ? Math.sin(since * 18) * 0.07 * Math.exp(-since * 5) : 0
    ringer.current?.setAttribute('transform', `translate(${CX} 432) rotate(${angle}) scale(${size * (1 + squash)} ${size * (1 - squash)})`)
    ringer.current?.setAttribute('opacity', pop > 0 ? '1' : '0')
    clapper.current?.setAttribute('transform', `rotate(${since > 0 ? amp * 1.3 * Math.sin(since * 3.6 - 1.3) : 0} 0 120)`)
    const bong = since > 0 && since % 2.4 < 0.9
    mouth.current?.setAttribute('opacity', bong ? '1' : '0')
    smile.current?.setAttribute('opacity', bong ? '0' : '1')

    COGS.forEach((c, i) => {
      const arrive = answering ? 1 : smooth(span(t, 0.05 + i * 0.08, 0.9 + i * 0.08))
      const x = c.x + (1 - arrive) * (c.x < CX ? -800 : 800)
      const boost = answering ? 260 * smooth(span(t, 0.15, 1.6)) + 25 * Math.max(0, since) : 0
      const spin = (t * 14 + boost + (1 - arrive) * 300) * c.dir
      cogs.current[i]?.setAttribute('transform', `translate(${x} ${c.y}) rotate(${spin})`)
    })

    waves.current.forEach((el, i) => {
      if (!el) return
      const age = since - Math.floor(i / 2) * 0.28
      const p = age < 0 ? -1 : (age % 1.8) / 1.5
      if (!answering || p < 0 || p > 1) return el.setAttribute('opacity', '0')
      const r = 215 + 480 * (1 - (1 - p) ** 2)
      const half = Math.asin(Math.min(0.75, (75 + p * 60) / r))
      const side = i % 2 ? 1 : -1
      const x = CX + side * r * Math.cos(half)
      const dy = r * Math.sin(half)
      el.setAttribute('d', `M${x} ${CY - dy}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${x} ${CY + dy}`)
      el.setAttribute('opacity', String((1 - p) * (age < 1.8 ? 0.95 : 0.55)))
    })

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.2 * Math.sin(t * 2.5 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {COGS.map((c, i) => (
        <g key={i} ref={(el) => { cogs.current[i] = el }}>
          <path d={gear(c.r, c.teeth)} fill={c.fill} stroke={c.fill} strokeWidth={10} strokeLinejoin="round" />
          <circle r={c.r * 0.68} fill={c.shade} />
          {[0, 90, 180, 270].map((a) => (
            <rect key={a} x={-c.r * 0.1} y={-c.r * 0.66} width={c.r * 0.2} height={c.r * 0.66} rx={c.r * 0.08} fill={c.fill} transform={`rotate(${a})`} />
          ))}
          <circle r={c.r * 0.24} fill="#fff4df" />
          <circle r={c.r * 0.09} fill="#1d1238" />
        </g>
      ))}

      <g fill="none" stroke="#ffb443" strokeWidth={14} strokeLinecap="round">
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} ref={(el) => { waves.current[i] = el }} opacity={0} />
        ))}
      </g>

      <g ref={clock}>
        <circle r={150} fill="#4cc9b0" />
        <path d="M-150 0A150 150 0 0 0 150 0A150 138 0 0 1 -150 0Z" fill="#2f9c86" />
        <path d="M-122 -68A140 140 0 0 1 -40 -134" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
        <circle r={130} fill="#1d1238" />
        <circle r={118} fill="none" stroke="#493379" strokeWidth={14} />

        <g ref={door}>
          <g ref={front}>
            <circle r={130} fill="#fff4df" />
            <circle r={118} fill="none" stroke="#e8d6b4" strokeWidth={8} />
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} x={i % 3 ? -4 : -7} y={-108} width={i % 3 ? 8 : 14} height={i % 3 ? 16 : 26} rx={4} fill="#1d1238" transform={`rotate(${i * 30})`} />
            ))}
            <g ref={hour}>
              <rect x={-9} y={-66} width={18} height={80} rx={9} fill="#1d1238" />
            </g>
            <g ref={minute}>
              <rect x={-6} y={-98} width={12} height={114} rx={6} fill="#35245f" />
            </g>
            <circle r={15} fill="#f0587c" />
            <circle r={5} fill="#fff4df" />
          </g>
          <g ref={doorBack} opacity={0}>
            <circle r={136} fill="#4cc9b0" stroke="#fff4df" strokeWidth={8} />
            <circle r={104} fill="#2f9c86" />
            <circle r={22} fill="#ffb443" />
          </g>
        </g>
        <rect x={-156} y={-52} width={24} height={30} rx={8} fill="#ffb443" />
        <rect x={-156} y={22} width={24} height={30} rx={8} fill="#ffb443" />
      </g>

      <g ref={knock} opacity={0} stroke="#fff4df" strokeWidth={12} strokeLinecap="round">
        <path d="M618 500L572 478M610 574H558M618 648L572 670M982 500L1028 478M990 574H1042M982 648L1028 670" />
      </g>

      <g ref={ringer} opacity={0}>
        <circle cy={20} r={25} fill="none" stroke="#fff4df" strokeWidth={24} />
        <circle cy={20} r={25} fill="none" stroke="#e08f2a" strokeWidth={12} />
        <g ref={clapper}>
          <rect x={-8} y={180} width={16} height={84} rx={8} fill="#e08f2a" />
          <circle cy={265} r={26} fill="#e08f2a" stroke="#fff4df" strokeWidth={7} />
        </g>
        <path d="M0 42C78 42 108 90 114 152C118 198 132 215 164 229Q180 247 156 254Q0 276 -156 254Q-180 247 -164 229C-132 215 -118 198 -114 152C-108 90 -78 42 0 42Z" fill="#ffb443" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M58 55C96 82 108 116 111 152C115 198 130 217 160 232Q172 245 152 250Q112 257 74 260C96 190 98 112 58 55Z" fill="#e08f2a" />
        <path d="M-84 138C-82 100 -62 74 -34 64" fill="none" stroke="#fff4df" strokeWidth={14} strokeLinecap="round" opacity={0.75} />
        <path d="M-148 228Q0 250 148 228" fill="none" stroke="#e08f2a" strokeWidth={10} strokeLinecap="round" />

        <g fill="none" stroke="#1d1238" strokeWidth={9} strokeLinecap="round">
          <path d="M-58 121Q-40 101 -22 121M22 121Q40 101 58 121" />
          <path ref={smile} d="M-22 147Q0 167 22 147" />
        </g>
        <ellipse ref={mouth} cy={156} rx={17} ry={20} fill="#1d1238" opacity={0} />
        <ellipse cx={-67} cy={146} rx={17} ry={11} fill="#f0587c" />
        <ellipse cx={67} cy={146} rx={17} ry={11} fill="#f0587c" />

        <g transform="translate(0 208) rotate(-5)">
          <rect x={-55} y={-27} width={110} height={54} rx={10} fill="#fff4df" stroke="#f0587c" strokeWidth={7} />
          <text y={13} textAnchor="middle" fontSize={38} fontWeight={800} letterSpacing={3} fill="#1d1238">BEN</text>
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
