import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1.2, 0.03, 700, 2600)
    ;[8, 10, 12].forEach((d, i) => musicBox(v, d, 0.5 + i * 0.22, 0.07))
    ;[-3, -5, -3, -5].forEach((d, i) => pluck(v, d, 1.1 + i * 0.26, 0.08))
  },
  answer: (v) => {
    air(v, 0.35, 0.95, 0.05, 400, 3200)
    ;[10, 8, 7, 5].forEach((d, i) => pluck(v, d, 1.25 + i * 0.09, 0.08))
    ;[5, 7, 8, 10].forEach((d, i) => musicBox(v, d, 1.75 + i * 0.11, 0.07))
    ;[0, 3, 5, 10].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [0, 3, 5], revealAt, 0.03, 2.2)
    pluck(v, -5, revealAt, 0.12)
    ;[12, 10, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.6 + i * 0.18, 0.06))
  },
}

const GROUND = 716
const PARK = { x: 1235, y: 476 }

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const STAR = Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2
  const r = i % 2 ? 33 : 60
  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`
}).join(' ')

const SPARK = 'M0 -20Q4 -4 20 0Q4 4 0 20Q-4 4 -20 0Q-4 -4 0 -20Z'

const CAMELS = [
  { x: 280, blanket: '#4cc9b0', trim: '#2f9c86', box: '#f0587c' },
  { x: 540, blanket: '#8fa8ff', trim: '#6c82d6', box: '#ffb443' },
  { x: 800, blanket: '#f0587c', trim: '#d13a60', box: '#4cc9b0' },
]

const LEGS = [
  { x: -54, far: true, step: 0 },
  { x: 38, far: true, step: Math.PI },
  { x: -34, far: false, step: Math.PI },
  { x: 58, far: false, step: 0 },
]

const SKY = [
  [110, 470, 0.6], [330, 440, 0.35], [650, 560, 0.3], [930, 450, 0.55], [1050, 515, 0.35], [1480, 500, 0.6], [60, 580, 0.35], [1545, 440, 0.4],
] as const

const HOUSES = [
  [-260, 130, 80], [-90, 100, 55], [70, 120, 95], [210, 90, 60], [390, 140, 75], [610, 100, 100], [730, 120, 60], [920, 100, 85], [1440, 110, 90], [1570, 140, 60], [1760, 110, 85],
] as const

export default function BirthplaceScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const star = useRef<SVGGElement>(null)
  const starBody = useRef<SVGGElement>(null)
  const rays = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const trail = useRef<(SVGPathElement | null)[]>([])
  const sky = useRef<(SVGPathElement | null)[]>([])
  const camels = useRef<(SVGGElement | null)[]>([])
  const legs = useRef<(SVGGElement | null)[]>([])
  const gifts = useRef<(SVGGElement | null)[]>([])
  const beam = useRef<SVGPolygonElement>(null)
  const glow = useRef<SVGGElement>(null)
  const donkey = useRef<SVGGElement>(null)
  const asleep = useRef<SVGGElement>(null)
  const awake = useRef<SVGGElement>(null)
  const shades = useRef<SVGGElement>(null)
  const glint = useRef<SVGPathElement>(null)
  const grin = useRef<SVGGElement>(null)
  const zeds = useRef<SVGGElement>(null)

  useFrame((t) => {
    const starAt = (s: number) => {
      if (!answering) {
        const enter = 1 - smooth(span(s, 0, 1.1))
        return { x: 560 + 300 * Math.sin(s * 0.42) - 1000 * enter, y: 464 + 8 * Math.sin(s * 1.5) }
      }
      const windUp = smooth(span(s, 0, 0.4))
      const zoom = smooth(span(s, 0.4, 1.2))
      const home = back(span(s, 1.25, 1.95))
      const x = mix(mix(mix(560, 470, windUp), 1455, zoom), PARK.x, home)
      return { x, y: PARK.y + Math.sin(zoom * Math.PI) * 14 + 5 * Math.sin(s * 2) * span(s, revealAt, 3) }
    }

    const here = starAt(t)
    const speed = (here.x - starAt(t - 0.04).x) / 0.04
    const landed = answering ? span(t, revealAt - 0.25, revealAt) : 0
    const thump = t > revealAt && answering ? Math.sin((t - revealAt) * 16) * Math.exp(-(t - revealAt) * 4) : 0
    const stretch = clamp(Math.abs(speed) / 4000, 0, 0.25)
    star.current?.setAttribute('transform', `translate(${here.x} ${here.y})`)
    starBody.current?.setAttribute(
      'transform',
      `rotate(${clamp(speed / 60, -22, 22) + (answering ? 0 : Math.sin(t * 1.1) * 5)}) scale(${1 + stretch + thump * 0.16} ${1 - stretch * 0.6 - thump * 0.16})`,
    )
    rays.current?.setAttribute('transform', `scale(${back(landed) * (1 + 0.07 * Math.sin(t * 3))}) rotate(${Math.sin(t * 0.7) * 6})`)
    rays.current?.setAttribute('opacity', String(landed))
    pupils.current?.setAttribute('transform', `translate(${clamp(speed / 90, -4, 4)} ${answering && t < 1.3 ? 0 : 3})`)

    trail.current.forEach((el, i) => {
      const past = starAt(t - (i + 1) * (answering ? 0.055 : 0.3))
      const far = Math.abs(past.x - here.x)
      const fade = (1 - i / 9) * clamp((far - 45) / 60)
      el?.setAttribute('transform', `translate(${past.x} ${past.y + Math.sin(i * 2.4) * 16}) scale(${(1 - i / 11) * (0.85 + 0.2 * Math.sin(t * 5 + i))})`)
      el?.setAttribute('opacity', String(fade * 0.9))
    })

    sky.current.forEach((el, i) => {
      const [x, y, s] = SKY[i]!
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * (0.85 + 0.25 * Math.sin(t * 2 + i * 1.9))})`)
    })

    CAMELS.forEach((c, i) => {
      let x = c.x
      let face = 1
      let stride = 0
      let lean = 0
      let hop = 0
      if (answering) {
        const run = span(t, 0.55 + (2 - i) * 0.08, 1.65 + (2 - i) * 0.08)
        x += 85 * smooth(run)
        stride = Math.sin(run * Math.PI) * 30
        const skid = span(t, 1.55 + (2 - i) * 0.08, 2.1 + (2 - i) * 0.08)
        lean = -Math.sin(skid * Math.PI) * 8
        hop = Math.sin(span(t, revealAt + i * 0.09, revealAt + 0.45 + i * 0.09) * Math.PI)
      } else {
        const lag = t - 1.4 - (2 - i) * 0.35
        const enter = 1 - smooth(span(t, 0.05 + (2 - i) * 0.1, 1.1 + (2 - i) * 0.1))
        x += 70 * Math.sin(lag * 0.42) - 1300 * enter
        face = lag < 0 ? 1 : clamp(Math.cos(lag * 0.42) * 14, -1, 1)
        stride = enter > 0 ? 26 : 8 + 14 * Math.abs(Math.cos(lag * 0.42))
      }
      const gait = t * 6 + i * 1.3
      const bob = Math.abs(Math.sin(gait)) * stride * 0.18
      camels.current[i]?.setAttribute(
        'transform',
        `translate(${x} ${GROUND - bob - hop * 22}) rotate(${lean}) scale(${0.9 * (face || 0.01)} 0.9)`,
      )
      LEGS.forEach((l, n) => {
        legs.current[i * 4 + n]?.setAttribute('transform', `translate(${l.x} -76) rotate(${Math.sin(gait + l.step) * stride - lean * 2})`)
      })
      const toss = answering ? Math.sin(span(t, revealAt + i * 0.09, revealAt + 0.65 + i * 0.09) * Math.PI) : 0
      gifts.current[i]?.setAttribute('transform', `translate(-5 ${-176 - toss * 38}) rotate(${toss * (i % 2 ? -18 : 18) + Math.sin(gait) * stride * 0.12})`)
    })

    const shine = answering ? smooth(span(t, revealAt - 0.3, revealAt)) : 0
    const spread = answering ? back(span(t, revealAt - 0.3, revealAt + 0.05)) : 0
    beam.current?.setAttribute(
      'points',
      `${here.x - 18},${here.y + 30} ${here.x + 18},${here.y + 30} ${PARK.x + 205 * spread},${GROUND + 8} ${PARK.x - 205 * spread},${GROUND + 8}`,
    )
    beam.current?.setAttribute('opacity', String(shine * (0.2 + 0.025 * Math.sin(t * 2.5))))
    glow.current?.setAttribute('opacity', String(shine))

    const woke = answering && t > 1.75
    const startle = answering ? Math.sin(span(t, 1.75, 2.05) * Math.PI) : 0
    const nod = woke ? Math.sin((t - revealAt) * 2.2) * 2 * span(t, revealAt, 3) : Math.sin(t * 1.6) * 3 - 5
    donkey.current?.setAttribute('transform', `translate(1165 ${662 - startle * 14 + (woke ? 0 : 6 + Math.sin(t * 1.6) * 2)}) rotate(${nod}) scale(0.95)`)
    asleep.current?.setAttribute('opacity', woke ? '0' : '1')
    awake.current?.setAttribute('opacity', woke ? '1' : '0')
    zeds.current?.setAttribute('opacity', woke ? '0' : String(span(t, 1, 1.6)))
    zeds.current?.childNodes.forEach((z, i) => {
      const p = (t * 0.35 + i / 3) % 1
      const el = z as SVGPathElement
      el.setAttribute('transform', `translate(${1115 - p * 45 + Math.sin(p * 7) * 8} ${605 - p * 90}) scale(${0.5 + p * 0.7})`)
      el.setAttribute('opacity', String(Math.sin(p * Math.PI)))
    })

    const drop = answering ? span(t, revealAt - 0.35, revealAt) : 0
    const bounce = answering && t > revealAt ? Math.abs(Math.sin((t - revealAt) * 14)) * Math.exp(-(t - revealAt) * 7) : 0
    shades.current?.setAttribute('transform', `translate(0 ${-14 - 120 * (1 - drop * drop) - bounce * 16}) rotate(${(1 - drop) * -35})`)
    shades.current?.setAttribute('opacity', drop > 0 ? '1' : '0')
    const flash = (t - revealAt - 0.6) % 3.2
    glint.current?.setAttribute('transform', `translate(40 -24) scale(${answering && flash > 0 && flash < 0.6 ? Math.sin((flash / 0.6) * Math.PI) : 0}) rotate(${flash * 150})`)
    grin.current?.setAttribute('opacity', String(answering ? span(t, revealAt + 0.25, revealAt + 0.45) : 0))
  }, answering ? 4 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {SKY.map((_, i) => (
        <path key={i} ref={(el) => { sky.current[i] = el }} d={SPARK} fill="#fff4df" opacity={0.8} />
      ))}

      <g fill="#35245f">
        {HOUSES.map(([x, w, h], i) => (
          <g key={x}>
            {i % 3 === 0 && <path d={`M${x + w * 0.2} ${690 - h}a${w * 0.3} ${w * 0.3} 0 0 1 ${w * 0.6} 0Z`} />}
            <rect x={x} y={690 - h} width={w} height={h + 40} rx={10} />
            <path d={`M${x + w * 0.35} ${728 - h}v-9a9 9 0 0 1 18 0v9Z`} fill="#ffb443" opacity={0.55} />
          </g>
        ))}
      </g>
      <path d="M-400 700Q-120 650 180 694Q470 732 780 690Q1010 662 1260 694Q1560 728 2000 668V1000H-400Z" fill="#493379" />
      <path d="M-400 760Q0 712 420 738Q900 764 1300 722Q1650 700 2000 746V1000H-400Z" fill="#35245f" />

      <g>
        <path d="M1078 596H1392V718H1078Z" fill="#1d1238" />
        <g ref={glow} opacity={0}>
          <path d="M1078 596H1392V718H1078Z" fill="#a8672f" />
          <ellipse cx={1300} cy={668} rx={88} ry={55} fill="#ffb443" opacity={0.55} />
        </g>
        {[1074, 1374].map((x) => (
          <g key={x}>
            <rect x={x} y={586} width={24} height={134} rx={8} fill="#a86b45" />
            <rect x={x + 15} y={590} width={9} height={128} rx={4} fill="#85502f" />
          </g>
        ))}
        <path d="M1042 600L1222 542Q1235 537 1248 542L1426 600Q1434 618 1414 618H1054Q1034 618 1042 600Z" fill="#d99a45" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
        <path d="M1100 596L1160 576M1170 604L1218 560M1262 562L1306 602M1320 580L1376 598M1232 582V604" fill="none" stroke="#b87a2c" strokeWidth={8} strokeLinecap="round" />
      </g>

      <polygon ref={beam} fill="#fff4df" opacity={0} />

      <g transform="translate(1310 690)">
        <path d="M-48 -4L-30 28M-30 -4L-48 28M48 -4L30 28M30 -4L48 28" stroke="#a86b45" strokeWidth={11} strokeLinecap="round" />
        <path d="M-66 -20L-48 -40L-36 -22L-16 -46L4 -24L26 -44L40 -22L62 -38L58 -12Z" fill="#ffd27a" stroke="#ffd27a" strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={8} cy={-28} rx={42} ry={18} fill="#fff4df" />
        <path d="M-6 -44Q10 -30 4 -12M18 -45Q34 -30 28 -14" fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
        <circle cx={-32} cy={-36} r={17} fill="#e8b48c" stroke="#fff4df" strokeWidth={6} />
        <path d="M-41 -37q4 4 8 0M-29 -37q4 4 8 0" fill="none" stroke="#1d1238" strokeWidth={3} strokeLinecap="round" />
        <path d="M-62 -16H62L48 10Q46 14 40 14H-40Q-46 14 -48 10Z" fill="#a86b45" stroke="#a86b45" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-52 -3H52" stroke="#85502f" strokeWidth={6} strokeLinecap="round" />
      </g>

      <g ref={donkey} transform="translate(1165 662)">
        <path d="M-34 20L-44 60H44L34 20Z" fill="#8d86ad" />
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s} 1) translate(30 -44) rotate(24)`}>
            <path d="M-17 4C-26 -34 -10 -66 2 -68C16 -66 24 -32 15 4Z" fill="#a9a3c4" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
            <path d="M-6 -4C-12 -28 -4 -48 2 -50C9 -48 12 -28 7 -4Z" fill="#f0587c" />
          </g>
        ))}
        <path d="M-46 -30C-44 -62 44 -62 46 -30L40 30C36 66 -36 66 -40 30Z" fill="#a9a3c4" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-18 -52Q-12 -72 0 -56Q10 -74 20 -52Q4 -42 -18 -52Z" fill="#493379" />
        <ellipse cy={30} rx={43} ry={29} fill="#fff4df" />
        <ellipse cx={-17} cy={24} rx={6} ry={8} fill="#493379" />
        <ellipse cx={17} cy={24} rx={6} ry={8} fill="#493379" />
        <path d="M-14 45Q0 53 14 45" fill="none" stroke="#493379" strokeWidth={5} strokeLinecap="round" />
        <g ref={grin} opacity={0}>
          <path d="M-24 39Q0 45 24 39Q20 58 0 58Q-20 58 -24 39Z" fill="#fff" stroke="#493379" strokeWidth={4} strokeLinejoin="round" />
          <path d="M0 43V57" stroke="#493379" strokeWidth={3} />
        </g>
        <g ref={asleep}>
          <path d="M-32 -14Q-21 -3 -10 -14M10 -14Q21 -3 32 -14" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
        </g>
        <g ref={awake} opacity={0}>
          {[-21, 21].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-14} r={14} fill="#fff" />
              <circle cx={x} cy={-13} r={6} fill="#1d1238" />
            </g>
          ))}
        </g>
        <g ref={shades} opacity={0}>
          <path d="M-12 -6Q0 -14 12 -6M-50 -8L-60 -14M50 -8L60 -14" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
          <path d="M-12 -6Q0 -14 12 -6M-50 -8L-60 -14M50 -8L60 -14" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
          {[-30, 30].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M-23 -15H23Q25 -15 24 -8Q20 18 0 18Q-20 18 -24 -8Q-25 -15 -23 -15Z" fill="#1d1238" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
              <path d="M-13 -6L-5 -8M-12 2L2 -9" stroke="#8fa8ff" strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
          <path ref={glint} d={SPARK} fill="#fff" transform="scale(0)" />
        </g>
      </g>

      <g ref={zeds} opacity={0} fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        {[0, 1, 2].map((i) => (
          <path key={i} d="M-11 -11H11L-11 11H11" />
        ))}
      </g>

      {CAMELS.map((c, i) => (
        <g key={i} ref={(el) => { camels.current[i] = el }} transform={`translate(${c.x} ${GROUND}) scale(0.9)`}>
          {LEGS.map((l, n) => (
            <g key={n} ref={(el) => { legs.current[i * 4 + n] = el }} transform={`translate(${l.x} -76)`}>
              <path d="M0 0V68" stroke={l.far ? '#a86b45' : '#d99a5b'} strokeWidth={18} strokeLinecap="round" />
              <path d="M-11 76Q-11 62 2 64Q15 66 14 76Z" fill="#6d4030" />
            </g>
          ))}
          <path d="M-78 -108Q-104 -98 -100 -66" fill="none" stroke="#d99a5b" strokeWidth={9} strokeLinecap="round" />
          <circle cx={-100} cy={-62} r={9} fill="#85502f" />
          <path d="M52 -102C108 -74 114 -122 112 -166" fill="none" stroke="#e8ad6c" strokeWidth={30} strokeLinecap="round" />
          <path d="M-84 -94C-86 -122 -64 -132 -48 -132C-34 -186 28 -186 40 -132C64 -130 82 -120 80 -96C80 -66 48 -56 0 -58C-50 -58 -82 -66 -84 -94Z" fill="#e8ad6c" />
          <path d="M-80 -82C-50 -50 50 -50 78 -84C74 -64 46 -56 0 -58C-44 -58 -72 -64 -80 -82Z" fill="#c9854c" />
          <ellipse cx={100} cy={-189} rx={7} ry={15} fill="#c9854c" transform="rotate(-28 100 -189)" />
          <path d="M96 -170C96 -192 122 -196 134 -184C160 -182 170 -172 166 -160C162 -148 138 -150 122 -152C104 -150 96 -156 96 -170Z" fill="#e8ad6c" />
          <circle cx={125} cy={-174} r={6} fill="#1d1238" />
          <path d="M116 -185Q126 -190 134 -182" fill="none" stroke="#85502f" strokeWidth={4} strokeLinecap="round" />
          <circle cx={158} cy={-169} r={3.5} fill="#85502f" />
          <path d="M144 -158Q154 -155 164 -161" fill="none" stroke="#85502f" strokeWidth={4} strokeLinecap="round" />
          <path d="M-45 -134Q-4 -150 37 -134L42 -92Q-2 -78 -50 -92Z" fill={c.blanket} stroke={c.blanket} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-48 -98Q-2 -84 40 -98" fill="none" stroke={c.trim} strokeWidth={9} strokeLinecap="round" />
          {[-38, -16, 8, 30].map((x) => (
            <circle key={x} cx={x} cy={x === -16 || x === 8 ? -76 : -81} r={6} fill="#ffb443" />
          ))}
          <g ref={(el) => { gifts.current[i] = el }} transform="translate(-5 -176)">
            <rect x={-25} y={-18} width={50} height={36} rx={6} fill={c.box} stroke="#fff4df" strokeWidth={4} />
            <path d="M0 -18V18M-25 -2H25" stroke="#fff4df" strokeWidth={7} />
            <path d="M0 -19C-24 -40 -28 -14 0 -19C28 -14 24 -40 0 -19Z" fill="none" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          </g>
        </g>
      ))}

      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} ref={(el) => { trail.current[i] = el }} d={SPARK} fill={i % 2 ? '#fff4df' : '#ffb443'} opacity={0} />
      ))}

      <g ref={star} transform="translate(560 476)">
        <circle r={82} fill="#ffb443" opacity={0.16} />
        <g ref={rays} opacity={0}>
          <path d="M0 -132Q9 -12 190 0Q9 12 0 150Q-9 12 -190 0Q-9 -12 0 -132Z" fill="#fff4df" opacity={0.5} />
          <path d="M-84 -56L-10 -6L84 -56L10 4L84 76L0 12L-84 76L-10 4Z" fill="#ffb443" opacity={0.8} />
        </g>
        <g ref={starBody}>
          <polygon points={STAR} fill="#fff4df" stroke="#fff4df" strokeWidth={22} strokeLinejoin="round" />
          <polygon points={STAR} fill="#ffb443" stroke="#ffb443" strokeWidth={8} strokeLinejoin="round" />
          <ellipse cx={-13} cy={-5} rx={8} ry={11} fill="#1d1238" />
          <ellipse cx={13} cy={-5} rx={8} ry={11} fill="#1d1238" />
          <g ref={pupils}>
            <circle cx={-13} cy={-5} r={3.5} fill="#fff" />
            <circle cx={13} cy={-5} r={3.5} fill="#fff" />
          </g>
          <path d="M-10 13Q0 23 10 13" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={-26} cy={9} rx={8} ry={5} fill="#f0587c" />
          <ellipse cx={26} cy={9} rx={8} ry={5} fill="#f0587c" />
        </g>
      </g>
    </svg>
  )
}
