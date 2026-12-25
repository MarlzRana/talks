import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.03, 400, 1400)
    ;[-5, -3, -2, 0].forEach((d, i) => pluck(v, d, [0.35, 0.75, 1.2, 1.9][i]!, 0.11))
    musicBox(v, 8, 1.4, 0.05)
  },
  answer: (v) => {
    pluck(v, 0, 0.35, 0.1)
    pluck(v, 2, 0.8, 0.1)
    ;[1.35, 1.55, 1.73].forEach((at) => pluck(v, -5, at, 0.14))
    air(v, 1.7, 0.8, 0.045, 300, 2600)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [0, 3, 5], revealAt, 0.03, 2.2)
    ;[8, 10, 12].forEach((d, i) => musicBox(v, d, revealAt + 0.1 + i * 0.16, 0.09))
    jingle(v, revealAt + 0.1, 8, 0.15, 0.035)
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const arc = (p: number) => Math.sin(clamp(p) * Math.PI)

const STEP_W = 140
const RISE = 20
const stepX = (i: number) => 150 + i * STEP_W
const stepY = (i: number) => 722 - i * RISE

type Hop = [at: number, dir: number]

function climb(t: number, base: number, hops: Hop[], length: (dir: number) => number) {
  let step = base
  let lift = 0
  let squash = 0
  for (const [at, dir] of hops) {
    const len = length(dir)
    const p = span(t, at, at + len)
    step += dir * smooth(p)
    if (p > 0 && p < 1) lift = arc(p) * (dir > 0 ? 46 : 30)
    squash += arc(span(t, at - 0.14, at)) * 0.09 + arc(span(t, at + len, at + len + 0.2)) * 0.12
  }
  return { x: stepX(step), y: stepY(step) - lift, squash }
}

const DOOR_X = 1315
const GHOSTS = [
  { x: 1340, y: 532, s: 0.86, hat: '#4cc9b0', band: '#fff4df', at: -0.12 },
  { x: 1165, y: 522, s: 0.94, hat: '#f0587c', band: '#ffb443', at: 0.02 },
  { x: 975, y: 514, s: 0.84, hat: '#ffb443', band: '#f0587c', at: 0.16 },
]

const CONFETTI = Array.from({ length: 30 }, (_, i) => ({
  vx: -560 + ((i * 137) % 640),
  vy: -150 - ((i * 89) % 190),
  x: 660 + ((i * 263) % 780),
  speed: 34 + ((i * 17) % 30),
  fill: ['#ffb443', '#f0587c', '#4cc9b0', '#8fa8ff', '#fff4df'][i % 5]!,
}))

const SNOW = Array.from({ length: 12 }, (_, i) => ({ x: -58 + ((i * 47) % 118), y: (i * 31) % 140, r: 2.5 + (i % 3) }))

function Eyes({ y, gap, pupils, open, happy }: {
  y: number
  gap: number
  pupils: (el: SVGGElement | null) => void
  open: (el: SVGGElement | null) => void
  happy: (el: SVGPathElement | null) => void
}) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g ref={open}>
        {[-gap, gap].map((x) => (
          <ellipse key={x} cx={x} rx={14} ry={17} fill="#fff" stroke="#1d1238" strokeWidth={4} />
        ))}
        <g ref={pupils}>
          {[-gap, gap].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <circle r={7.5} fill="#1d1238" />
              <circle cx={2.5} cy={-3} r={2.5} fill="#fff" />
            </g>
          ))}
        </g>
      </g>
      <path ref={happy} d={`M${-gap - 13} 4Q${-gap} -14 ${-gap + 13} 4M${gap - 13} 4Q${gap} -14 ${gap + 13} 4`} fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" opacity={0} />
    </g>
  )
}

export default function ScroogeScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const candle = useRef<SVGGElement>(null)
  const cap = useRef<SVGGElement>(null)
  const flame = useRef<SVGGElement>(null)
  const glow = useRef<SVGGElement>(null)
  const tail = useRef<SVGGElement>(null)
  const door = useRef<SVGGElement>(null)
  const crack = useRef<SVGGElement>(null)
  const light = useRef<SVGPathElement>(null)
  const bumps = useRef<SVGGElement>(null)
  const pupils = useRef<(SVGGElement | null)[]>([])
  const eyes = useRef<(SVGGElement | null)[]>([])
  const happy = useRef<(SVGPathElement | null)[]>([])
  const mouths = useRef<(SVGEllipseElement | null)[]>([])
  const ghosts = useRef<(SVGGElement | null)[]>([])
  const confetti = useRef<(SVGRectElement | null)[]>([])
  const snow = useRef<(SVGCircleElement | null)[]>([])

  useFrame((t) => {
    const c = t % 10
    const since = t - revealAt
    const joy = answering && since > 0

    const length = (dir: number) => (dir > 0 ? 0.5 : 0.28)
    const a = answering
      ? climb(t, 3, [[0.35, 1]], length)
      : climb(c, 2, [[1.2, 1], [2.6, 1], [4, 1], [7.35, -1], [7.65, -1], [7.95, -1]], length)
    const b = answering
      ? climb(t, 2, [[0.8, 1]], length)
      : climb(c, 1, [[1.9, 1], [3.3, 1], [4.7, 1], [7.2, -1], [7.5, -1], [7.8, -1]], length)

    const rattling = answering ? t > 1.3 && t < 2.05 : c > 5.5 && c < 6.7
    const scared = answering ? t > 1.35 && !joy : c > 5.55 && c < 8.3
    const startle = answering ? 0 : arc(span(c, 5.6, 6)) * 30
    const shiver = scared ? Math.sin(t * 38) * 3 : 0
    const enter = answering ? 1 : back(span(t, 0, 0.7))

    const party = (offset: number) => {
      if (!joy) return { y: 0, squash: 0 }
      const leap = arc(span(since, 0, 0.6))
      const bounce = since > 0.6 ? Math.abs(Math.sin((since - 0.6 + offset) * 3.4)) * 16 : 0
      return { y: leap * 58 + bounce, squash: arc(span(since, 0.6, 0.85)) * 0.15 }
    }

    const place = (el: SVGGElement | null, pos: typeof a, jump: ReturnType<typeof party>, side: number, stretch: number) => {
      const squash = pos.squash + jump.squash - stretch
      el?.setAttribute(
        'transform',
        `translate(${pos.x + shiver * side} ${pos.y - jump.y - startle}) scale(${enter * (1 + squash)} ${enter * (1 - squash)})`,
      )
    }
    place(candle.current, a, party(0), 1, startle / 400)
    place(cap.current, b, party(0.45), -1, 0)

    const lookBack = !answering && c > 8.4 && c < 9.3
    const gaze = joy ? 0 : lookBack ? -6 : scared ? 6 : 4 + Math.sin(t * 1.7) * 2
    const blink = t % 3.7 > 3.55 ? 0.12 : 1
    ;[0, 1].forEach((i) => {
      pupils.current[i]?.setAttribute('transform', `translate(${gaze} ${scared ? -3 : 1})`)
      eyes.current[i]?.setAttribute('transform', `scale(${scared ? 1.18 : 1} ${scared ? 1.18 : blink})`)
      eyes.current[i]?.setAttribute('opacity', joy && since > 0.55 ? '0' : '1')
      happy.current[i]?.setAttribute('opacity', joy && since > 0.55 ? '1' : '0')
      const open = scared || (joy && since <= 0.55)
      mouths.current[i]?.setAttribute('rx', String(joy ? 13 : open ? 9 : 7))
      mouths.current[i]?.setAttribute('ry', String(joy ? 13 : open ? 12 : 3))
    })

    const flare = joy ? 0.4 * Math.exp(-since * 2) : 0
    const flick = Math.sin(t * 11) * 0.06 + Math.sin(t * 17.3) * 0.04
    const lean = scared ? Math.sin(t * 30) * 9 : Math.sin(t * 3) * 4 - (lookBack ? -8 : 6)
    flame.current?.setAttribute('transform', `translate(0 -128) skewX(${lean}) scale(${1 - flick} ${1 + flick * 2 + flare})`)
    glow.current?.setAttribute('transform', `translate(0 -154) scale(${1 + flick + flare})`)
    tail.current?.setAttribute('transform', `rotate(${Math.sin(t * 2.6) * 5 + (scared ? Math.sin(t * 36) * 4 : 0) + party(0.45).y * 0.5} -8 -128)`)

    const jitter = rattling ? Math.sin(t * 46) * (answering ? 7 : 4) * (answering ? span(t, 1.3, 2) : arc(span(c, 5.5, 6.7))) : 0
    const open = answering ? back(span(t, revealAt - 0.22, revealAt + 0.15)) : 0
    door.current?.setAttribute('transform', `translate(${1400 + jitter} 0) scale(${1 - 0.84 * open} 1) translate(-1400 0)`)
    const seep = answering ? span(t, 1.3, 2) : arc(span(c, 5.4, 6.9))
    crack.current?.setAttribute('opacity', String(open > 0 ? 0 : seep))
    light.current?.setAttribute('opacity', String(joy ? 0.16 + 0.2 * Math.exp(-since) : 0))
    bumps.current?.setAttribute('opacity', String(rattling && Math.sin(t * 16) > -0.3 ? 1 : 0))

    GHOSTS.forEach((g, i) => {
      const p = answering ? span(t, revealAt + g.at, revealAt + g.at + 0.55) : 0
      const fly = back(p)
      const bob = Math.sin(t * 2.4 + i * 2) * 8 * p
      const x = DOOR_X + (g.x - DOOR_X) * fly
      const y = 520 + (g.y - 520) * fly + bob
      const s = g.s * (0.2 + 0.8 * fly)
      ghosts.current[i]?.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.sin(t * 2.4 + i * 2 + 1) * 6}) scale(${s})`)
      ghosts.current[i]?.setAttribute('opacity', String(clamp(p * 5)))
    })

    CONFETTI.forEach((f, i) => {
      const el = confetti.current[i]
      if (!el) return
      if (!joy) return el.setAttribute('opacity', '0')
      const burst = since < 1.5
      const drift = ((since - 1.5) * f.speed + i * 41) % 300
      const x = burst ? DOOR_X + f.vx * since * (1 - since / 4) : f.x + Math.sin(t * 2 + i) * 16
      const y = burst ? 500 + f.vy * since + 210 * since * since : 425 + drift
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${t * 150 + i * 47}) scale(1 ${Math.cos(t * 5 + i)})`)
      el.setAttribute('opacity', String(burst ? 1 - span(since, 1.1, 1.5) : arc(drift / 300)))
    })

    SNOW.forEach((s, i) => snow.current[i]?.setAttribute('cy', String(-70 + ((s.y + t * 18) % 140))))
  }, answering ? 4 : 2)

  const treads = Array.from({ length: 7 }, (_, i) => ({ x: 80 + i * STEP_W, y: stepY(i), w: STEP_W }))
  treads.push({ x: 1060, y: stepY(7), w: 860 })
  const block = `M80 750${treads.map((s) => `V${s.y}H${s.x + s.w}`).join('')}V750Z`

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id="scrooge-pane">
        <circle r={66} />
      </clipPath>
      <g transform="translate(235 515)">
        <circle r={78} fill="#493379" />
        <circle r={66} fill="#1d1238" />
        <g clipPath="url(#scrooge-pane)">
          <circle cx={24} cy={-22} r={26} fill="#fff4df" />
          <circle cx={12} cy={-30} r={23} fill="#1d1238" />
          {SNOW.map((s, i) => (
            <circle key={i} ref={(el) => { snow.current[i] = el }} cx={s.x} r={s.r} fill="#fff4df" />
          ))}
        </g>
        <path d="M-66 0H66M0 -66V66" stroke="#493379" strokeWidth={9} />
        <circle r={72} fill="none" stroke="#8fa8ff" strokeWidth={8} />
        <rect x={-90} y={70} width={180} height={18} rx={9} fill="#8fa8ff" />
      </g>

      <path ref={light} d="M1240 430H1390V582L1060 750H640L1240 500Z" fill="#ffb443" opacity={0} />

      <g stroke="#6a4f9e" strokeLinecap="round" fill="none">
        {treads.slice(0, 7).map((s) => (
          <path key={s.x} d={`M${s.x + 30} ${s.y}v-82M${s.x + 100} ${s.y}v-92`} strokeWidth={12} />
        ))}
        <path d={`M110 ${stepY(0) - 86}L1090 ${stepY(7) - 86}`} strokeWidth={22} />
      </g>
      <circle cx={104} cy={stepY(0) - 92} r={22} fill="#8a6cc4" />

      <g>
        <rect x={1218} y={404} width={194} height={180} rx={20} fill="#8a6cc4" />
        <rect x={1232} y={418} width={166} height={164} rx={10} fill="#ffb443" />
        <rect x={1250} y={434} width={130} height={148} rx={8} fill="#ffd58a" />
        <g ref={door}>
          <rect x={1232} y={418} width={168} height={164} rx={10} fill="#a5623f" stroke="#fff4df" strokeWidth={6} />
          <rect x={1256} y={438} width={52} height={54} rx={8} fill="#84492f" />
          <rect x={1324} y={438} width={52} height={54} rx={8} fill="#84492f" />
          <rect x={1256} y={508} width={52} height={54} rx={8} fill="#84492f" />
          <rect x={1324} y={508} width={52} height={54} rx={8} fill="#84492f" />
          <circle cx={1252} cy={500} r={11} fill="#ffb443" />
        </g>
        <g ref={crack} opacity={0}>
          <rect x={1236} y={575} width={160} height={9} rx={4} fill="#fff4df" />
          <path d="M1240 583H1392L1340 612H1130Z" fill="#ffb443" opacity={0.45} />
        </g>
        <g ref={bumps} opacity={0} stroke="#fff4df" strokeWidth={10} strokeLinecap="round">
          <path d="M1202 452L1168 434M1198 502H1160M1428 452L1456 436M1430 502H1464" />
        </g>
      </g>

      <path d={block} fill="#493379" />
      {treads.map((s) => (
        <g key={s.x}>
          <rect x={s.x - 10} y={s.y} width={s.w + 10} height={15} rx={7} fill="#c47d52" />
          <rect x={s.x} y={s.y + 12} width={s.w} height={7} fill="#84492f" />
        </g>
      ))}

      <g ref={cap}>
        {[-32, 32].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M-30 -2Q-32 -30 -6 -28Q10 -28 18 -18Q40 -18 38 -4Q36 2 24 2H-22Q-30 2 -30 -2Z" fill="#4cc9b0" />
            <ellipse cx={-6} cy={-27} rx={17} ry={7} fill="#fff4df" />
          </g>
        ))}
        <g ref={tail}>
          <path d="M-40 -118C-34 -178 10 -196 30 -150L12 -124C-4 -156 -34 -150 -52 -132C-70 -114 -88 -96 -90 -68L-112 -72C-110 -122 -80 -168 -40 -160Z" fill="#d13a60" />
          <circle cx={-101} cy={-60} r={23} fill="#fff4df" />
          <circle cx={-96} cy={-54} r={13} fill="#e8d6b4" />
        </g>
        <path d="M-66 -34C-60 -96 -46 -160 -4 -166C36 -168 56 -100 66 -34Z" fill="#f0587c" />
        <path d="M-35 -135Q0 -150 31 -137L38 -119Q0 -134 -42 -117Z" fill="#fff4df" />
        <path d="M24 -150C46 -120 56 -76 62 -36H42C40 -84 34 -122 24 -150Z" fill="#d13a60" />
        <Eyes y={-90} gap={19} pupils={(el) => { pupils.current[1] = el }} open={(el) => { eyes.current[1] = el }} happy={(el) => { happy.current[1] = el }} />
        <ellipse ref={(el) => { mouths.current[1] = el }} cy={-58} rx={7} ry={3} fill="#1d1238" />
        <ellipse cx={-38} cy={-63} rx={11} ry={7} fill="#ffb443" opacity={0.8} />
        <ellipse cx={38} cy={-63} rx={11} ry={7} fill="#ffb443" opacity={0.8} />
        <rect x={-74} y={-46} width={148} height={28} rx={14} fill="#fff4df" />
        <path d="M-52 -26h18M-8 -26h18M36 -26h18" stroke="#e8d6b4" strokeWidth={6} strokeLinecap="round" />
      </g>

      <g ref={candle}>
        <g ref={glow} fill="#ffb443">
          <circle r={104} opacity={0.08} />
          <circle r={66} opacity={0.12} />
          <circle r={38} opacity={0.16} />
        </g>
        <circle cx={66} cy={-20} r={17} fill="none" stroke="#e08f2a" strokeWidth={10} />
        <rect x={-38} y={-124} width={76} height={110} rx={14} fill="#fff4df" />
        <path d="M16 -122H24Q38 -122 38 -108V-18H16Z" fill="#e8d6b4" />
        <path d="M-40 -108Q-42 -128 -20 -127H22Q42 -128 40 -108V-96Q32 -82 26 -98Q22 -112 6 -110H-16Q-22 -108 -22 -90Q-22 -70 -31 -72Q-40 -74 -40 -90Z" fill="#fff" />
        <Eyes y={-72} gap={17} pupils={(el) => { pupils.current[0] = el }} open={(el) => { eyes.current[0] = el }} happy={(el) => { happy.current[0] = el }} />
        <ellipse ref={(el) => { mouths.current[0] = el }} cy={-40} rx={7} ry={3} fill="#1d1238" />
        <ellipse cx={-28} cy={-44} rx={8} ry={5} fill="#f0587c" opacity={0.8} />
        <ellipse cx={28} cy={-44} rx={8} ry={5} fill="#f0587c" opacity={0.8} />
        <path d="M-66 -20H66Q62 2 32 2H-32Q-62 2 -66 -20Z" fill="#ffb443" />
        <rect x={-70} y={-27} width={140} height={13} rx={6.5} fill="#ffc86e" />
        <path d="M0 -125v-10" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
        <g ref={flame}>
          <path d="M0 -58C8 -38 24 -30 22 -14C20 8 -20 8 -22 -14C-24 -30 -6 -38 0 -58Z" fill="#ffb443" />
          <path d="M0 -32C4 -20 11 -18 10 -9C9 3 -9 3 -10 -9C-11 -18 -3 -20 0 -32Z" fill="#fff4df" />
        </g>
      </g>

      {GHOSTS.map((g, i) => (
        <g key={i} ref={(el) => { ghosts.current[i] = el }} opacity={0}>
          <path d="M-58 -2Q-92 -8 -90 -36M58 -2Q92 -8 90 -36" fill="none" stroke="#fff4df" strokeWidth={24} strokeLinecap="round" />
          <path d="M-66 62V-14C-66 -98 66 -98 66 -14V62Q55 84 42 66Q32 52 22 66Q11 86 0 66Q-11 52 -22 66Q-33 86 -44 66Q-55 52 -66 62Z" fill="#fff4df" />
          <path d="M30 -68C56 -52 66 -36 66 -14V62Q58 76 48 70C54 20 52 -30 30 -68Z" fill="#cdd8ff" />
          <ellipse cx={-22} cy={-20} rx={10} ry={14} fill="#1d1238" />
          <ellipse cx={22} cy={-20} rx={10} ry={14} fill="#1d1238" />
          <path d="M-20 6H20Q18 32 0 32Q-18 32 -20 6Z" fill="#1d1238" />
          <ellipse cy={25} rx={10} ry={5} fill="#f0587c" />
          <ellipse cx={-42} cy={4} rx={12} ry={8} fill="#f0587c" opacity={0.7} />
          <ellipse cx={42} cy={4} rx={12} ry={8} fill="#f0587c" opacity={0.7} />
          <g transform="rotate(12) translate(2 -2)">
            <path d="M-30 -68L0 -118L30 -68Q0 -58 -30 -68Z" fill={g.hat} />
            <path d="M-17 -90Q0 -84 17 -90L23 -80Q0 -72 -23 -80Z" fill={g.band} />
            <circle cy={-118} r={10} fill={g.band} />
          </g>
        </g>
      ))}

      {CONFETTI.map((f, i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={-9} y={-5} width={18} height={10} rx={3} fill={f.fill} opacity={0} />
      ))}
    </svg>
  )
}
