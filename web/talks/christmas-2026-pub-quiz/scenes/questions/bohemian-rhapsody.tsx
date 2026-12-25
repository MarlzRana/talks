import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.15, 0.25, 0.04, 2500, 5000)
    ;[3, 7, 5, 8, 7, 10].forEach((d, i) => musicBox(v, d, 0.45 + i * 0.24, 0.08))
    ;[-5, -2, -5].forEach((d, i) => pluck(v, d, 0.45 + i * 0.48, 0.11))
  },
  answer: (v) => {
    air(v, 0.4, 0.14, 0.05, 3800, 600)
    air(v, 0.55, 0.14, 0.04, 700, 3200)
    for (let i = 0; i < 11; i++) pluck(v, i % 2 ? -5 : -4, 0.9 + i * 0.1, 0.04 + i * 0.006)
    air(v, 1.55, 0.7, 0.045, 3000, 400)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.085))
    pad(v, [-5, 0, 3], revealAt, 0.03, 2.2)
    ;[5, 5, 8, 10].forEach((d, i) => musicBox(v, d, revealAt + 0.35 + i * 0.17, 0.08))
    bell(v, 12, revealAt + 1.15, 0.07)
  },
}

const CX = 760
const CY = 605
const R = 150
const RY = 45
const BAND = 62
const SPIKE = 72
const POINTS = 6
const TAU = Math.PI * 2

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

const rim = (a: number, spin: number) => {
  const step = TAU / POINTS
  const off = Math.abs(((((a - spin) % step) + step * 1.5) % step) - step / 2)
  return BAND + SPIKE * (1 - off / (step / 2)) ** 1.5
}

function wall(spin: number, from: number) {
  const angles = Array.from({ length: 73 }, (_, i) => from + (i / 72) * Math.PI)
  const top = angles.map((a) => `${(R * Math.cos(a)).toFixed(1)} ${(RY * Math.sin(a) - rim(a, spin)).toFixed(1)}`)
  const base = angles.reverse().map((a) => `${(R * Math.cos(a)).toFixed(1)} ${(RY * Math.sin(a)).toFixed(1)}`)
  return `M${top.join('L')}L${base.join('L')}Z`
}

const SPEAKERS = [
  { x: 260, side: 1, body: '#4cc9b0', shade: '#2f9c86' },
  { x: 1340, side: -1, body: '#8fa8ff', shade: '#6c82d6' },
]

const NOTE_COLOURS = ['#ffb443', '#4cc9b0', '#f0587c', '#8fa8ff', '#fff4df', '#4cc9b0']

const SPARKS = [
  [500, 470, 1], [560, 590, 0.6], [628, 440, 0.7], [925, 445, 0.9], [990, 535, 0.65], [1070, 455, 0.8],
  [110, 450, 0.7], [1490, 455, 0.7],
] as const

const STAR = 'M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z'

export default function BohemianRhapsodyScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const deck = useRef<SVGGElement>(null)
  const disc = useRef<SVGGElement>(null)
  const arm = useRef<SVGPathElement>(null)
  const armShine = useRef<SVGPathElement>(null)
  const head = useRef<SVGGElement>(null)
  const shadow = useRef<SVGEllipseElement>(null)
  const crown = useRef<SVGGElement>(null)
  const rear = useRef<SVGPathElement>(null)
  const front = useRef<SVGPathElement>(null)
  const tips = useRef<(SVGGElement | null)[]>([])
  const backTips = useRef<(SVGGElement | null)[]>([])
  const jewels = useRef<(SVGGElement | null)[]>([])
  const speakers = useRef<(SVGGElement | null)[]>([])
  const cones = useRef<(SVGGElement | null)[]>([])
  const shut = useRef<(SVGGElement | null)[]>([])
  const open = useRef<(SVGGElement | null)[]>([])
  const notes = useRef<(SVGGElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const playing = !answering || t < 0.4 || since > 0
    const enter = answering ? 1 : back(span(t, 0, 0.8))
    const thump = since > 0 ? Math.exp(-since * 6) * Math.sin(since * 22) : 0

    deck.current?.setAttribute('transform', `translate(${CX} ${725 + thump * 12}) scale(${enter}) translate(${-CX} -725)`)

    const scratch = answering && t > 0.4 && t < 0.75 ? Math.sin((t - 0.4) * 36) * 25 : 0
    const turned = !answering ? t * 200 : 200 * Math.min(t, 0.4) + scratch + 200 * Math.max(0, since)
    disc.current?.setAttribute('transform', `rotate(${turned % 360})`)

    const lift = answering ? smooth(span(t, 0.5, 1.05)) : 0
    const hx = 950 + 165 * lift
    const hy = 628 + 40 * lift - 75 * Math.sin(lift * Math.PI) + (playing && !answering ? Math.sin(t * 7) * 1.5 : 0)
    const d = `M1100 548Q${1095 + 20 * lift} ${hy - 8} ${hx} ${hy}`
    arm.current?.setAttribute('d', d)
    armShine.current?.setAttribute('d', d)
    head.current?.setAttribute('transform', `translate(${hx} ${hy}) rotate(${-20 + 65 * lift})`)

    const looming = answering ? span(t, 0.95, revealAt) : 0
    shadow.current?.setAttribute('rx', String(R * (0.25 + 0.85 * looming)))
    shadow.current?.setAttribute('ry', String(RY * (0.25 + 0.85 * looming)))
    shadow.current?.setAttribute('opacity', String(looming * 0.6))

    const fall = answering ? span(t, 1.55, revealAt) : 0
    const height = since > 0 ? Math.abs(Math.sin(since * 7)) * 45 * Math.exp(-since * 4) : 850 * (1 - fall * fall)
    const squash = since > 0 ? 0.24 * Math.exp(-since * 5) * Math.cos(since * 17) : -0.14 * fall
    const tilt = since > 0 ? Math.sin(since * 2.2) * 2.5 : Math.sin(fall * Math.PI) * -12
    crown.current?.setAttribute('transform', `translate(${CX} ${CY - height}) rotate(${tilt}) scale(${1 + squash} ${1 - squash})`)
    crown.current?.setAttribute('opacity', fall > 0 ? '1' : '0')

    const spin = Math.PI / 2 + (since > 0 ? since * 1.1 + 5 * (1 - Math.exp(-since * 1.6)) : 0)
    rear.current?.setAttribute('d', wall(spin, Math.PI))
    front.current?.setAttribute('d', wall(spin, 0))
    for (let i = 0; i < POINTS; i++) {
      const a = spin + (i * TAU) / POINTS
      const near = Math.sin(a) >= 0
      const place = `translate(${R * Math.cos(a)} ${RY * Math.sin(a) - BAND - SPIKE - 8})`
      tips.current[i]?.setAttribute('transform', place)
      tips.current[i]?.setAttribute('opacity', near ? '1' : '0')
      backTips.current[i]?.setAttribute('transform', place)
      backTips.current[i]?.setAttribute('opacity', near ? '0' : '1')

      const j = a + Math.PI / POINTS
      const facing = Math.sin(j)
      jewels.current[i]?.setAttribute(
        'transform',
        `translate(${R * Math.cos(j)} ${RY * facing - BAND / 2 - 2}) scale(${Math.max(0, facing)} 1)`,
      )
    }

    const beat = Math.abs(Math.sin(t * Math.PI * 2.1))
    const startled = answering && t > 0.45 && since < 0.2
    SPEAKERS.forEach((s, i) => {
      const arrive = answering ? 1 : smooth(span(t, 0.05 + i * 0.1, 0.9 + i * 0.1))
      const slide = (1 - arrive) * -s.side * 800
      const dance = playing && since < 0 ? 1 : 0
      const cycle = since > 0.45 ? (since - 0.45) % 5 : -1
      const bow = cycle < 0 ? 0 : back(span(cycle, 0, 0.6)) * (1 - smooth(span(cycle, 1.7, 2.3)))
      const groove = since > 0 ? smooth(span(cycle, 2.3, 2.8)) * (1 - smooth(span(cycle, 4.5, 5))) : dance
      const hop = since > 0 && since < 0.45 ? Math.sin((since / 0.45) * Math.PI) * 34 : 0
      const sway = Math.sin(t * Math.PI * 2.1 + i * Math.PI) * 3 * groove
      const squish = beat * 0.035 * groove
      const pivot = s.x + s.side * 110
      speakers.current[i]?.setAttribute(
        'transform',
        `translate(${slide} ${-hop}) rotate(${s.side * bow * 15} ${pivot} 715) rotate(${sway} ${s.x} 715) translate(${s.x} 715) scale(${1 + squish} ${1 - squish})`,
      )
      const pulse = startled ? 1.18 : 1 + beat * 0.12 * groove
      cones.current[i]?.setAttribute('transform', `translate(0 -92) scale(${pulse})`)
      shut.current[i]?.setAttribute('opacity', startled ? '0' : '1')
      open.current[i]?.setAttribute('opacity', startled ? '1' : '0')
    })

    notes.current.forEach((el, i) => {
      if (!el) return
      const s = SPEAKERS[i % 2]!
      const age = (since > 0 ? since - 0.4 : t - 0.8) - i * 0.42
      const p = age < 0 || (answering && since < 0.4 && t > 0.4) ? -1 : (age % 2.6) / 2.6
      if (p < 0) return el.setAttribute('opacity', '0')
      const x = s.x + s.side * (135 + p * 175) + Math.sin(p * TAU + i) * 18
      const y = 570 - p * 125 - (i % 3) * 8
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.sin(p * TAU * 1.5 + i) * 14}) scale(${0.6 + p * 0.5})`)
      el.setAttribute('opacity', String(Math.min(1, p * 6, (1 - p) * 3)))
    })

    sparks.current.forEach((el, i) => {
      const [x, y, s] = SPARKS[i]!
      const shown = back(span(since, i * 0.05, 0.4 + i * 0.05))
      const fly = 1 - (1 - span(since, 0, 0.6)) ** 3
      const twinkle = 1 + 0.25 * Math.sin(t * 2.8 + i * 1.7)
      el?.setAttribute(
        'transform',
        `translate(${CX + (x - CX) * fly} ${560 + (y - 560) * fly}) scale(${since > 0 ? s * shown * twinkle : 0}) rotate(${Math.sin(t + i) * 14})`,
      )
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {SPEAKERS.map((s, i) => (
        <g key={i} ref={(el) => { speakers.current[i] = el }}>
          <rect x={-88} y={-14} width={34} height={24} rx={8} fill="#fff4df" />
          <rect x={54} y={-14} width={34} height={24} rx={8} fill="#fff4df" />
          <rect x={-110} y={-262} width={220} height={256} rx={38} fill={s.body} />
          <path d={`M${s.side * -110} -224V-44Q${s.side * -110} -6 ${s.side * -72} -6H${s.side * -62}V-262H${s.side * -72}Q${s.side * -110} -262 ${s.side * -110} -224Z`} fill={s.shade} />
          <path d="M-72 -244H40" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0.55} />

          <g ref={(el) => { shut.current[i] = el }} fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round">
            <path d="M-62 -195Q-40 -220 -18 -195M18 -195Q40 -220 62 -195" />
          </g>
          <g ref={(el) => { open.current[i] = el }} opacity={0}>
            {[-40, 40].map((x) => (
              <g key={x} transform={`translate(${x} -204)`}>
                <circle r={24} fill="#fff4df" />
                <circle cx={s.side * 5} cy={-7} r={11} fill="#1d1238" />
              </g>
            ))}
          </g>
          <ellipse cx={-78} cy={-167} rx={17} ry={10} fill="#f0587c" />
          <ellipse cx={78} cy={-167} rx={17} ry={10} fill="#f0587c" />

          <g ref={(el) => { cones.current[i] = el }} transform="translate(0 -92)">
            <circle r={70} fill="#fff4df" />
            <circle r={56} fill="#1d1238" />
            <circle r={40} fill="none" stroke="#493379" strokeWidth={8} />
            <circle r={20} fill="#f0587c" />
            <circle cx={-6} cy={-7} r={6} fill="#fff4df" />
          </g>
        </g>
      ))}

      <g ref={deck}>
        <rect x={466} y={704} width={56} height={24} rx={8} fill="#fff4df" />
        <rect x={1078} y={704} width={56} height={24} rx={8} fill="#fff4df" />
        <path d="M434 672H1166V696Q1166 716 1146 716H454Q434 716 434 696Z" fill="#d13a60" />
        <path d="M486 518H1114Q1134 518 1137 536L1165 668Q1170 690 1146 690H454Q430 690 435 668L463 536Q466 518 486 518Z" fill="#f0587c" />
        <path d="M492 532H600" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
        <circle cx={492} cy={702} r={7} fill="#fff4df" />
        <circle cx={522} cy={702} r={7} fill="#4cc9b0" />

        <ellipse cx={CX} cy={CY + 12} rx={254} ry={76} fill="#d13a60" />
        <ellipse cx={CX} cy={CY + 6} rx={250} ry={75} fill="#fff4df" />
        <g transform={`translate(${CX} ${CY}) scale(1 0.3)`}>
          <circle r={240} fill="#1d1238" />
          <g ref={disc}>
            {[212, 184, 156, 128].map((r) => (
              <circle key={r} r={r} fill="none" stroke="#493379" strokeWidth={5} />
            ))}
            {[0, 180].map((a) => (
              <path key={a} d="M198 0A198 198 0 0 1 99 171.5M142 0A142 142 0 0 1 71 123" fill="none" stroke="#8fa8ff" strokeWidth={14} strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
            <circle r={98} fill="#4cc9b0" />
            <path d="M-98 0A98 98 0 0 0 98 0Z" fill="#2f9c86" />
            <circle cx={55} cy={-30} r={20} fill="#fff4df" />
            <circle cx={-55} cy={30} r={12} fill="#fff4df" />
          </g>
        </g>
        <rect x={CX - 7} y={CY - 20} width={14} height={24} rx={7} fill="#fff4df" />
        <ellipse ref={shadow} cx={CX} cy={CY} fill="#000" opacity={0} />

        <ellipse cx={1100} cy={566} rx={42} ry={18} fill="#d13a60" />
        <rect x={1084} y={540} width={32} height={28} rx={10} fill="#8fa8ff" />
        <path ref={arm} d="M1100 548Q1095 620 950 628" fill="none" stroke="#e8d6b4" strokeWidth={17} strokeLinecap="round" />
        <path ref={armShine} d="M1100 548Q1095 620 950 628" fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" />
        <circle cx={1100} cy={544} r={22} fill="#fff4df" />
        <circle cx={1100} cy={544} r={9} fill="#6c82d6" />
        <g ref={head} transform="translate(950 628) rotate(-20)">
          <rect x={-28} y={-15} width={50} height={30} rx={9} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
        </g>
      </g>

      <g ref={crown} opacity={0}>
        <path ref={rear} fill="#d98b1c" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        {Array.from({ length: POINTS }, (_, i) => (
          <g key={i} ref={(el) => { backTips.current[i] = el }}>
            <circle r={13} fill="#e09a1f" stroke="#fff4df" strokeWidth={5} />
          </g>
        ))}
        <path d="M-132 -20C-138 -112 -70 -142 0 -142C70 -142 138 -112 132 -20Q0 30 -132 -20Z" fill="#d13a60" />
        <path d="M-96 -80Q-72 -122 -26 -128" fill="none" stroke="#f0587c" strokeWidth={14} strokeLinecap="round" />
        <path ref={front} fill="#ffc93c" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <path d={`M${-R} -10A${R} ${RY} 0 0 0 ${R} -10`} fill="none" stroke="#e09a1f" strokeWidth={13} />
        <path d={`M${-R} -${BAND - 6}A${R} ${RY} 0 0 0 ${R} -${BAND - 6}`} fill="none" stroke="#ffe9a0" strokeWidth={7} />
        {Array.from({ length: POINTS }, (_, i) => (
          <g key={i} ref={(el) => { jewels.current[i] = el }}>
            <ellipse rx={19} ry={17} fill={i % 2 ? '#8fa8ff' : '#f0587c'} stroke="#fff4df" strokeWidth={5} />
            <circle cx={-6} cy={-5} r={4.5} fill="#fff4df" />
          </g>
        ))}
        {Array.from({ length: POINTS }, (_, i) => (
          <g key={i} ref={(el) => { tips.current[i] = el }}>
            <circle r={15} fill="#ffc93c" stroke="#fff4df" strokeWidth={5} />
            <circle cx={-4} cy={-4} r={4} fill="#fff4df" />
          </g>
        ))}
      </g>

      {NOTE_COLOURS.map((fill, i) => (
        <g key={i} ref={(el) => { notes.current[i] = el }} opacity={0} fill={fill} stroke={fill}>
          {i % 3 === 1 ? (
            <>
              <path d="M-13 18V-24L31 -34V8" fill="none" strokeWidth={8} strokeLinejoin="round" />
              <path d="M-13 -20L31 -30" fill="none" strokeWidth={14} />
              <ellipse cx={-24} cy={20} rx={15} ry={12} stroke="none" />
              <ellipse cx={20} cy={10} rx={15} ry={12} stroke="none" />
            </>
          ) : (
            <>
              <ellipse cx={-8} cy={18} rx={17} ry={13} stroke="none" />
              <path d="M6 18V-32Q10 -14 28 -4" fill="none" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
        </g>
      ))}

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d={STAR} fill={i % 2 ? '#ffb443' : '#fff4df'} />
        </g>
      ))}
    </svg>
  )
}
