import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.6

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    ;[0, 2, 3, 5].forEach((d, i) => pluck(v, d, 0.1 + i * 0.09, 0.08))
    ;[0.25, 0.6, 0.95].forEach((at, i) => pluck(v, -5 + i * 2, at, 0.12))
    musicBox(v, 5, 1.5, 0.07)
    musicBox(v, 8, 1.75, 0.07)
  },
  answer: (v) => {
    ;[10, 13].forEach((d, i) => musicBox(v, d, 0.55 + i * 0.12, 0.09))
    pluck(v, 5, 0.98, 0.1)
    air(v, 1.3, 0.9, 0.045, 350, 2400)
    ;[0, 2, 3, 5, 7].forEach((d, i) => pluck(v, d, 1.3 + i * 0.11, 0.07))
    pluck(v, -5, 2.2, 0.14)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [-5, -2, 0], revealAt, 0.025, 1.8)
    ;[8, 10, 8, 10, 12].forEach((d, i) => musicBox(v, d, revealAt + 0.3 + i * 0.09, 0.06))
  },
}

const GROUND = 722
const ROO = 0.88
const WIN = 1
const POSTS = [
  { x: 200, dir: -1, letter: 'A', fill: '#8fa8ff', shade: '#6c82d6' },
  { x: 590, dir: -1, letter: 'B', fill: '#4cc9b0', shade: '#2f9c86' },
  { x: 1010, dir: 1, letter: 'C', fill: '#f0587c', shade: '#d13a60' },
  { x: 1400, dir: 1, letter: 'D', fill: '#ffb443', shade: '#e08f2a' },
]

// Each stop faces a different signpost, so none of them is favoured
const STOPS = [
  { x: 425, face: -1, post: 0 },
  { x: 815, face: -1, post: 1 },
  { x: 785, face: 1, post: 2 },
  { x: 1175, face: 1, post: 3 },
  { x: 785, face: 1, post: 2 },
  { x: 815, face: -1, post: 1 },
]
const ENTER = 1.1
const BEAT = 3.2
const HOP = 1

const CONFETTI = Array.from({ length: 30 }, (_, i) => {
  const angle = (((i * 0.618) % 1) - 0.5) * 2.6 - Math.PI / 2
  const speed = 260 + ((i * 0.414) % 1) * 340
  return {
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    spin: ((i * 53) % 11) * 70 - 350,
    fill: ['#ffb443', '#f0587c', '#4cc9b0', '#8fa8ff', '#fff4df'][i % 5],
  }
})

const SPARKS = [[470, 445, 1], [712, 425, 0.75], [500, 610, 0.6], [690, 640, 0.7]] as const

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const pulse = (t: number, from: number, to: number) => Math.sin(Math.PI * span(t, from, to))

interface Pose {
  x: number
  lift: number
  face: number
  air: number
  squash: number
}

function hops(p: number, from: number, to: number, count: number, height: number, faceAfter: number): Pose {
  const moving = p < 1
  const step = (p * count) % 1
  const up = moving ? Math.sin(Math.PI * step) : 0
  return {
    x: from + (to - from) * p,
    lift: up * height,
    face: moving && to !== from ? Math.sign(to - from) : faceAfter,
    air: up,
    squash: moving ? 0.1 * (1 - up) ** 4 : 0,
  }
}

export default function CapitalOfAustraliaScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const posts = useRef<(SVGGElement | null)[]>([])
  const boards = useRef<(SVGGElement | null)[]>([])
  const roo = useRef<SVGGElement>(null)
  const shadow = useRef<SVGEllipseElement>(null)
  const body = useRef<SVGGElement>(null)
  const legs = useRef<SVGGElement>(null)
  const farLeg = useRef<SVGGElement>(null)
  const tail = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const ears = useRef<(SVGGElement | null)[]>([])
  const eye = useRef<SVGGElement>(null)
  const joey = useRef<SVGGElement>(null)
  const horn = useRef<SVGGElement>(null)
  const hornTube = useRef<SVGPathElement>(null)
  const alert = useRef<SVGGElement>(null)
  const crown = useRef<SVGGElement>(null)
  const halo = useRef<SVGGElement>(null)
  const confetti = useRef<(SVGRectElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    let pose: Pose
    let looking = -1
    let tilt = 0
    let peek = 0

    if (answering) {
      if (t < 0.95) pose = { x: 1175, lift: 0, face: 1, air: 0, squash: 0 }
      else if (t < 1.3) pose = { x: 1175, lift: pulse(t, 0.95, 1.2) * 26, face: -1, air: 0, squash: 0.14 * pulse(t, 1.15, 1.35) }
      else pose = hops(span(t, 1.3, 2.2), 1175, 815, 1, 150, -1)
      pose.squash += 0.2 * pulse(t, 2.2, 2.45)
      if (since > 0.5) {
        const happy = Math.abs(Math.sin((since - 0.5) * 3.4))
        pose.lift = happy * 24
        pose.air = happy * 0.4
        pose.squash = 0.07 * (1 - happy) ** 4
      }
      tilt = t < 0.95 ? 9 : since > 0 ? -10 + Math.sin(t * 3.4) * 4 : 0
      peek = back(span(t, 0.45, 0.75)) * 1.4
    } else if (t < ENTER) {
      pose = hops(span(t, 0.1, ENTER), -420, STOPS[0]!.x, 3, 70, STOPS[0]!.face)
    } else {
      const n = Math.floor((t - ENTER) / BEAT)
      const u = (t - ENTER) % BEAT
      const here = STOPS[n % STOPS.length]!
      const prev = STOPS[(n + STOPS.length - 1) % STOPS.length]!
      const travel = n === 0 ? 1 : span(u, BEAT - HOP, BEAT)
      const next = STOPS[(n + 1) % STOPS.length]!
      if (u > BEAT - HOP) {
        const p = span(u, BEAT - HOP, BEAT)
        const far = Math.abs(next.x - here.x) > 100
        pose = hops(p, here.x, next.x, far ? 2 : 1, far ? 66 : 36, next.face)
        if (!far) pose.face = p < 0.5 ? here.face : next.face
      } else {
        pose = { x: here.x, lift: 0, face: here.face, air: 0, squash: n > 0 && Math.abs(prev.x - here.x) > 100 ? 0.08 * pulse(u, 0, 0.25) * travel : 0 }
        looking = here.post
        tilt = 13 * smooth(span(u, 0.3, 0.7)) * (1 - smooth(span(u, 1.8, 2.2)))
        peek = back(span(u, 0.8, 1.1)) * (1 - smooth(span(u, 1.8, 2.1)))
      }
    }

    const breathe = Math.sin(t * 3) * 0.012
    roo.current?.setAttribute(
      'transform',
      `translate(${pose.x} ${GROUND - pose.lift}) scale(${pose.face * ROO * (1 + pose.squash * 0.6)} ${ROO * (1 - pose.squash + breathe)})`,
    )
    shadow.current?.setAttribute('cx', String(pose.x - pose.face * 30))
    shadow.current?.setAttribute('rx', String(110 - pose.lift * 0.35))
    body.current?.setAttribute('transform', `rotate(${pose.air * 9} 0 -100)`)
    legs.current?.setAttribute('transform', `rotate(${pose.air * 34} -10 -85)`)
    farLeg.current?.setAttribute('transform', `translate(30 -4) rotate(${pose.air * 26} -10 -85)`)
    tail.current?.setAttribute('transform', `rotate(${pose.air * 16 + Math.sin(t * 2.2) * 2} -25 -80)`)
    head.current?.setAttribute('transform', `rotate(${tilt} 38 -195)`)
    ears.current.forEach((el, i) => {
      const twitch = pulse((t + i * 0.3) % 2.7, 0, 0.3) * 16
      el?.setAttribute('transform', `translate(${i ? 52 : 30} -268) rotate(${(i ? 6 : -26) - pose.air * 28 - twitch})`)
    })
    eye.current?.setAttribute('transform', `translate(68 -252) scale(1 ${t % 3.4 < 0.14 ? 0.15 : 1})`)

    const wriggle = answering && t < 1.3 ? Math.sin(t * 30) * 9 * span(t, 0.5, 0.7) : Math.sin(t * 2.4) * 4
    joey.current?.setAttribute('transform', `translate(36 ${-100 + 32 * (1 - peek)}) rotate(${wriggle} 0 10)`)

    const blow = since > 0.15 ? smooth(span(since % 2.4, 0.15, 0.45)) * (1 - smooth(span(since % 2.4, 1.2, 1.6))) : 0
    horn.current?.setAttribute('opacity', answering && since > 0.15 ? '1' : '0')
    const reach = 18 + blow * 48
    hornTube.current?.setAttribute('d', `M18 -12L${18 + reach} ${-12 - blow * 6}q14 ${-2 + blow * 4} 8 ${14 - blow * 8}q-8 8 -12 -1`)

    const gotIt = answering ? back(span(t, 0.75, 1)) * (1 - span(t, 1.3, 1.5)) : 0
    alert.current?.setAttribute('transform', `translate(1175 402) scale(${gotIt})`)

    POSTS.forEach((post, i) => {
      const rise = answering ? 1 : back(span(t, i * 0.1, 0.5 + i * 0.1))
      const win = answering && i === WIN
      const droop = answering && i !== WIN ? smooth(span(since, 0.1, 0.9)) : 0
      const bounce = win && since > 0 ? Math.exp(-since * 4) * Math.sin(since * 20) * 0.1 : 0
      posts.current[i]?.setAttribute('transform', `translate(${post.x} ${GROUND}) rotate(${droop * post.dir * 7}) scale(${1 + bounce} ${rise * (1 - bounce - droop * 0.07)})`)
      posts.current[i]?.setAttribute('opacity', String(1 - droop * 0.45))
      const wiggle = looking === i ? Math.sin(t * 9) * 3 : Math.sin(t * 1.4 + i * 1.9) * 1.5
      boards.current[i]?.setAttribute('transform', `translate(0 -200) rotate(${wiggle + droop * post.dir * 9})`)
    })

    const fall = span(t, 2.15, revealAt)
    const settle = since > 0 ? Math.abs(Math.sin(since * 11)) * Math.exp(-since * 4.5) : 0
    crown.current?.setAttribute(
      'transform',
      `translate(${POSTS[WIN]!.x} ${GROUND - 243 - (1 - fall * fall) * 560 - settle * 34}) rotate(${(1 - fall) * -40 + (since > 0 ? Math.sin(since * 2) * 4 - 5 : 0)})`,
    )
    crown.current?.setAttribute('opacity', answering && fall > 0 ? '1' : '0')

    const glow = answering && since > 0 ? back(span(since, 0, 0.5)) : 0
    halo.current?.setAttribute('transform', `translate(${POSTS[WIN]!.x} ${GROUND - 215}) scale(${glow}) rotate(${t * 12})`)

    confetti.current.forEach((el, i) => {
      if (!el) return
      const c = CONFETTI[i]!
      if (!answering || since < 0 || since > 2.4) return el.setAttribute('opacity', '0')
      const drag = 1 - Math.exp(-since * 2)
      const x = POSTS[WIN]!.x + c.vx * drag * 0.8
      const y = GROUND - 260 + c.vy * drag * 0.6 + 110 * since * since
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${c.spin * since}) scale(1 ${Math.cos(since * 7 + i)})`)
      el.setAttribute('opacity', String(1 - span(since, 1.6, 2.4)))
    })

    sparks.current.forEach((el, i) => {
      const [x, y, s] = SPARKS[i]!
      const shown = answering ? back(span(since, 0.15 + i * 0.12, 0.55 + i * 0.12)) : 0
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * (1 + 0.25 * Math.sin(t * 3 + i * 2))})`)
    })
  }, answering ? 4.1 : 2.3)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <path d={`M-320 ${GROUND + 4}Q400 ${GROUND - 4} 800 ${GROUND + 4}T1920 ${GROUND + 2}`} fill="none" stroke="#493379" strokeWidth={10} strokeLinecap="round" />

      <g ref={halo} transform="scale(0)" fill="#ffb443" opacity={0.22}>
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d="M-10 0L-30 -205Q0 -218 30 -205L10 0Z" transform={`rotate(${i * 36})`} />
        ))}
      </g>

      {POSTS.map((post, i) => (
        <g key={i} ref={(el) => { posts.current[i] = el }} transform={`translate(${post.x} ${GROUND})`}>
          <rect x={-15} y={-242} width={30} height={244} rx={10} fill="#b57a45" />
          <path d="M3 -242H5Q15 -242 15 -232V-8Q15 2 5 2H3Z" fill="#8a5730" />
          <path d="M-6 -130V-92M-4 -66V-44" stroke="#8a5730" strokeWidth={5} strokeLinecap="round" />
          <path d="M-64 4Q-48 -30 -12 -20Q14 -36 36 -18Q60 -20 66 4Q0 14 -64 4Z" fill="#493379" />
          <path d="M-46 -4Q-52 -28 -58 -34Q-38 -28 -34 -10Q-32 -34 -22 -42Q-20 -20 -22 -6Z" fill="#4cc9b0" />
          <g ref={(el) => { boards.current[i] = el }} transform="translate(0 -200)">
            <g transform={`scale(${post.dir} 1)`}>
              <path d="M-84 -42H52L96 0L52 42H-84Q-92 42 -92 34V-34Q-92 -42 -84 -42Z" fill={post.fill} stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
              <path d="M-86 20H74L52 38H-86Z" fill={post.shade} />
              <circle cx={-72} cy={-24} r={5} fill="#1d1238" />
              <circle cx={-72} cy={20} r={5} fill="#1d1238" />
            </g>
            <text y={22} textAnchor="middle" fontSize={62} fontWeight={900} fill="#1d1238">{post.letter}</text>
          </g>
        </g>
      ))}

      <ellipse ref={shadow} cx={-420} cy={GROUND + 3} rx={110} ry={9} fill="#1d1238" opacity={0.6} />

      <g ref={roo} transform={`translate(-420 ${GROUND})`}>
        <g ref={body}>
          <g ref={tail}>
            <path d="M-22 -112C-84 -100 -100 -30 -166 -22Q-192 -16 -176 -3C-112 6 -62 -22 -4 -52Z" fill="#c4763d" />
          </g>
          <g ref={farLeg}>
            <path d="M-34 -62L-46 -16" stroke="#9c5629" strokeWidth={26} strokeLinecap="round" />
            <path d="M-58 -14Q-55 -30 -30 -23L54 -17Q74 -12 66 0H-48Q-61 -2 -58 -14Z" fill="#9c5629" />
          </g>
          <path d="M-52 -92C-56 -152 -10 -204 30 -207C64 -208 72 -170 65 -130C60 -84 36 -48 -6 -46C-36 -48 -50 -66 -52 -92Z" fill="#dc8c4b" />
          <path d="M34 -188C62 -170 68 -122 50 -84C38 -60 14 -52 0 -58C-2 -110 8 -162 34 -188Z" fill="#f7d9ae" />

          <g ref={head}>
            <g ref={(el) => { ears.current[0] = el }} transform="translate(30 -268) rotate(-26)">
              <path d="M-12 8C-26 -22 -22 -58 -4 -74C14 -56 20 -22 12 8Z" fill="#b86b36" />
            </g>
            <path d="M0 -172Q20 -215 24 -250L66 -232Q52 -202 62 -172Q30 -160 0 -172Z" fill="#dc8c4b" />
            <path d="M18 -248C18 -280 56 -290 78 -270L112 -253C132 -244 128 -220 108 -219L66 -212C36 -208 18 -226 18 -248Z" fill="#dc8c4b" />
            <path d="M82 -246Q104 -256 118 -248C130 -238 126 -221 108 -220L78 -216Q68 -232 82 -246Z" fill="#f7d9ae" />
            <ellipse cx={118} cy={-242} rx={11} ry={9} fill="#3a2035" />
            <path d="M88 -227Q100 -219 112 -227" fill="none" stroke="#3a2035" strokeWidth={4.5} strokeLinecap="round" />
            <ellipse cx={58} cy={-231} rx={11} ry={7} fill="#f0587c" opacity={0.65} />
            <g ref={eye} transform="translate(68 -252)">
              <circle r={10} fill="#3a2035" />
              <circle cx={3} cy={-3} r={3.5} fill="#fff4df" />
            </g>
            <g ref={(el) => { ears.current[1] = el }} transform="translate(52 -268) rotate(6)">
              <path d="M-13 8C-28 -22 -22 -60 -4 -76C16 -58 22 -22 13 8Z" fill="#dc8c4b" />
              <path d="M-6 0C-15 -22 -13 -46 -3 -60C8 -46 12 -22 6 0Z" fill="#f28ca2" />
            </g>
          </g>

          <g ref={joey} transform="translate(36 -68)">
            <path d="M-14 24V-8H14V24Z" fill="#e9a566" />
            <path d="M-16 -26Q-28 -52 -18 -62Q-4 -50 -4 -32ZM4 -34Q8 -58 22 -62Q28 -46 14 -28Z" fill="#e9a566" />
            <path d="M-15 -34Q-21 -48 -17 -54Q-10 -46 -9 -36ZM9 -36Q12 -50 19 -54Q21 -46 14 -34Z" fill="#f28ca2" />
            <circle cy={-18} r={22} fill="#e9a566" />
            <ellipse cx={14} cy={-11} rx={14} ry={11} fill="#f7d9ae" />
            <circle cx={25} cy={-14} r={5} fill="#3a2035" />
            <circle cx={2} cy={-23} r={5} fill="#3a2035" />
            <circle cx={4} cy={-25} r={1.8} fill="#fff4df" />
            <g ref={horn} opacity={0}>
              <path ref={hornTube} fill="none" stroke="#f0587c" strokeWidth={10} strokeLinecap="round" />
              <circle cx={20} cy={-12} r={6} fill="#ffb443" />
            </g>
          </g>

          <path d="M4 -102Q38 -86 72 -108C74 -74 56 -52 34 -52C14 -52 4 -74 4 -102Z" fill="#e59a58" />
          <path d="M4 -102Q38 -86 72 -108" fill="none" stroke="#a85f30" strokeWidth={8} strokeLinecap="round" />

          <path d="M44 -178Q58 -150 90 -160" fill="none" stroke="#b86b36" strokeWidth={20} strokeLinecap="round" />
          <circle cx={92} cy={-161} r={12} fill="#b86b36" />
        </g>

        <g ref={legs}>
          <ellipse cx={-22} cy={-78} rx={40} ry={52} fill="#cf7f42" transform="rotate(-28 -22 -78)" />
          <path d="M-42 -54L-50 -16" stroke="#cf7f42" strokeWidth={28} strokeLinecap="round" />
          <path d="M-64 -14Q-60 -32 -34 -24L50 -18Q72 -13 64 0H-54Q-68 -2 -64 -14Z" fill="#cf7f42" />
          <path d="M48 -3V-12M34 -3V-10" stroke="#9c5629" strokeWidth={4} strokeLinecap="round" />
          <path d="M-48 -104Q-28 -130 0 -122" fill="none" stroke="#efb070" strokeWidth={8} strokeLinecap="round" />
        </g>
      </g>

      <g ref={alert} transform="scale(0)">
        <circle r={34} fill="#fff4df" />
        <rect x={-6} y={-22} width={12} height={28} rx={6} fill="#f0587c" />
        <circle cy={17} r={7} fill="#f0587c" />
      </g>

      {CONFETTI.map((c, i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={-7} y={-12} width={14} height={24} rx={4} fill={c.fill} opacity={0} />
      ))}

      <g ref={crown} opacity={0}>
        <path d="M-58 0L-68 -62L-32 -34L0 -74L32 -34L68 -62L58 0Z" fill="#ffb443" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M-56 -18H56L54 -4H-54Z" fill="#e08f2a" />
        <circle cx={-68} cy={-64} r={9} fill="#fff4df" />
        <circle cy={-77} r={9} fill="#fff4df" />
        <circle cx={68} cy={-64} r={9} fill="#fff4df" />
        <circle cy={-30} r={11} fill="#f0587c" />
        <circle cx={-33} cy={-12} r={7} fill="#4cc9b0" />
        <circle cx={33} cy={-12} r={7} fill="#4cc9b0" />
      </g>

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d="M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
