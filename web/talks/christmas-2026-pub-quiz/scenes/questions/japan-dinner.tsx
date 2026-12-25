import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.6, 0.035, 1800, 500)
    pluck(v, -5, 0.65, 0.13)
    bell(v, 8, 0.72, 0.06)
    ;[3, 5, 3, 7].forEach((d, i) => pluck(v, d, 1.25 + i * 0.22, 0.07))
  },
  answer: (v) => {
    ;[0.1, 0.24, 0.38, 0.52, 0.66].forEach((at, i) => pluck(v, i % 2 ? -3 : -4, at, 0.08 + i * 0.012))
    air(v, 0.72, 0.6, 0.05, 500, 2600)
    ;[3, 5, 7, 8, 10].forEach((d, i) => pluck(v, d, 1.02 + i * 0.09, 0.09))
    air(v, 1.5, 0.45, 0.035, 900, 3200)
    ;[8, 10, 12].forEach((d, i) => musicBox(v, d, 1.65 + i * 0.15, 0.07))
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, 0, 3], revealAt, 0.03, 2)
    jingle(v, revealAt, 6, 0.14, 0.035)
    ;[10, 12].forEach((d, i) => musicBox(v, d, revealAt + 0.9 + i * 0.18, 0.07))
  },
}

const CX = 800
const TABLE = 696

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const bump = (t: number, from: number, to: number) => Math.sin(span(t, from, to) * Math.PI)

const DRUMSTICKS = [
  { x: -94, y: -146, angle: -50, size: 0.88 },
  { x: 96, y: -146, angle: 52, size: 0.88 },
  { x: -48, y: -160, angle: -22, size: 0.95 },
  { x: 50, y: -160, angle: 24, size: 0.95 },
  { x: 0, y: -166, angle: 2, size: 1 },
]

const FEATHERS = [-108, -72, -36, 0, 36, 72, 108]
const FEATHER_FILLS = ['#f0587c', '#ffb443', '#c9774a', '#f0587c', '#c9774a', '#ffb443', '#f0587c']

const SPARKLES = [
  [565, 500, 1], [1045, 478, 0.85], [520, 640, 0.6], [1085, 620, 0.7], [160, 470, 0.7], [1400, 455, 0.8],
] as const

function Eye({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
      <circle data-pupil r={r * 0.48} fill="#1d1238" />
    </g>
  )
}

export default function JapanDinnerScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const table = useRef<SVGGElement>(null)
  const cloche = useRef<SVGGElement>(null)
  const bucket = useRef<SVGGElement>(null)
  const sticks = useRef<(SVGGElement | null)[]>([])
  const band = useRef<SVGGElement>(null)
  const bow = useRef<SVGGElement>(null)
  const steam = useRef<(SVGPathElement | null)[]>([])
  const turkey = useRef<SVGGElement>(null)
  const tail = useRef<(SVGGElement | null)[]>([])
  const wing = useRef<SVGGElement>(null)
  const openEyes = useRef<SVGGElement>(null)
  const happyEyes = useRef<SVGGElement>(null)
  const sweat = useRef<SVGPathElement>(null)
  const hat = useRef<SVGGElement>(null)
  const sigh = useRef<SVGGElement>(null)
  const fork = useRef<SVGGElement>(null)
  const knife = useRef<SVGGElement>(null)
  const sparkles = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const party = answering && since > 0
    const enter = answering ? 1 : smooth(span(t, 0, 0.55))
    table.current?.setAttribute('transform', `translate(0 ${(1 - enter) * 60})`)
    table.current?.setAttribute('opacity', String(enter))

    // Question phase: the lid drops in, then hops every few seconds
    const drop = answering ? 1 : span(t, 0.25, 0.7) ** 2
    const beat = (t - 2.4) % 4.2
    const hopping = !answering && t > 2.4 && beat < 0.7
    const hop = hopping ? Math.abs(Math.sin((beat / 0.35) * Math.PI)) * (beat < 0.35 ? 1 : 0.45) : 0
    const land = answering ? 0 : bump(t, 0.7, 1.05)
    const rattle = answering ? Math.sin(t * 38) * span(t, 0, 0.7) * (1 - span(t, 0.72, 0.8)) : 0
    const lift = answering ? span(t, 0.75, 1.3) : 0
    const dip = answering ? bump(t, 0.62, 0.86) : 0
    const rise = lift * lift * (1.6 * lift - 0.6)
    cloche.current?.setAttribute(
      'transform',
      `translate(${CX + rise * 420} ${TABLE - (1 - drop) * 800 - hop * 34 - rise * 1100}) ` +
        `rotate(${rise * 40 + rattle * 3.5 + (hopping ? Math.sin(beat * 18) * 3 : 0)}) ` +
        `scale(${1 + land * 0.07 + dip * 0.08} ${1 - land * 0.09 - dip * 0.1})`,
    )
    cloche.current?.setAttribute('opacity', lift < 1 ? '1' : '0')

    const happy = party ? Math.abs(Math.sin(since * 4.2)) * (0.3 + 0.7 * Math.exp(-since * 0.7)) : 0
    const thud = answering ? bump(t, revealAt, revealAt + 0.35) : 0
    bucket.current?.setAttribute('transform', `translate(${CX} ${TABLE}) scale(${1 + thud * 0.07} ${1 - thud * 0.07})`)
    bucket.current?.setAttribute('opacity', answering && t > 0.76 ? '1' : '0')

    DRUMSTICKS.forEach((d, i) => {
      const p = answering ? back(span(t, 1.02 + i * 0.09, 1.38 + i * 0.09)) : 0
      const wobble = party ? Math.sin(since * 3 + i * 1.3) * 3 : 0
      sticks.current[i]?.setAttribute('transform', `translate(${d.x} ${d.y + (1 - p) * 90}) rotate(${d.angle * p + wobble}) scale(${d.size * (0.6 + 0.4 * p)})`)
    })

    const wrap = answering ? smooth(span(t, 1.55, 1.95)) : 0
    band.current?.setAttribute('transform', `translate(-150 0) scale(${wrap} 1) translate(150 0)`)
    band.current?.setAttribute('opacity', wrap > 0 ? '1' : '0')
    const tie = answering ? span(t, revealAt - 0.3, revealAt + 0.12) : 0
    const tied = tie > 0 ? back(tie) : 0
    bow.current?.setAttribute('transform', `translate(0 ${-78 - (1 - smooth(tie)) * 90}) rotate(${(1 - tie) * -50 + (party ? Math.sin(since * 2.6) * 3 : 0)}) scale(${tied})`)

    steam.current.forEach((el, i) => {
      if (!el) return
      const p = (t * 0.45 + i * 0.27) % 1
      const side = i < 2 ? -1 : 1
      const x = CX + side * (252 + p * 34 + (i % 2) * 14)
      const y = TABLE - 16 - p * 150
      el.setAttribute('transform', `translate(${x} ${y}) scale(${side * (0.6 + p * 0.6)} ${0.6 + p * 0.6})`)
      el.setAttribute('opacity', String(!answering && t > 0.9 ? Math.sin(p * Math.PI) * 0.6 : 0))
    })

    const scared = answering ? span(t, 0, 0.25) * (1 - span(t, 1.45, 1.75)) : 0
    const peek = !answering && t > 1.4 ? smooth(bump((t - 1.4) % 4.2, 0, 1.4)) : 0
    const shiver = Math.sin(t * 42) * (scared * 4 + (hopping ? 3 : 0))
    const turkeyIn = answering ? 1 : back(span(t, 0.15, 0.85))
    turkey.current?.setAttribute(
      'transform',
      `translate(${320 - (1 - turkeyIn) * 760 + shiver + peek * 26 - (hopping ? 16 : 0)} ${708 - happy * 34}) rotate(${peek * 6 - scared * 6})`,
    )
    const spread = party ? 1 + 0.12 * back(span(since, 0, 0.4)) : 1 - scared * 0.12 - (hopping ? 0.08 : 0)
    FEATHERS.forEach((angle, i) => {
      const sway = Math.sin(t * (party ? 6 : 1.8) + i * 0.7) * (party ? 4 : 2)
      tail.current[i]?.setAttribute('transform', `translate(-12 -112) rotate(${angle * spread * 0.95 + sway - 10})`)
    })

    const cover = answering ? back(span(t, 0.05, 0.4)) * (1 - smooth(span(t, 1.4, 1.75))) : 0
    const cheer = party ? smooth(span(since, 0, 0.25)) * (132 + Math.sin(since * 9) * 22) : 0
    wing.current?.setAttribute('transform', `translate(-24 -112) rotate(${cheer - 143 * cover})`)
    openEyes.current?.setAttribute('opacity', party ? '0' : '1')
    happyEyes.current?.setAttribute('opacity', party ? '1' : '0')
    const look = hopping ? -1 : 3 + peek * 3
    openEyes.current?.querySelectorAll('[data-pupil]').forEach((el) => el.setAttribute('transform', `translate(${look} ${hopping ? -2 : 2})`))

    const drip = (t % 2.1) / 2.1
    sweat.current?.setAttribute('transform', `translate(100 ${-232 + drip * 34})`)
    sweat.current?.setAttribute('opacity', String(!answering && t > 1 ? Math.sin(drip * Math.PI) : 0))

    const capped = answering ? span(t, revealAt, revealAt + 0.4) : 0
    hat.current?.setAttribute('transform', `translate(22 ${-232 - (1 - back(capped)) * 60}) rotate(-12) scale(${capped > 0 ? 1 : 0})`)

    const puff = answering ? span(t, 1.75, 2.75) : 0
    sigh.current?.setAttribute('transform', `translate(${128 + puff * 46} ${-168 - puff * 34}) scale(${0.5 + puff * 0.7})`)
    sigh.current?.setAttribute('opacity', String(Math.sin(puff * Math.PI)))

    ;[fork.current, knife.current].forEach((el, i) => {
      const side = i ? 1 : -1
      const arrive = answering ? 1 : back(span(t, 0.3 + i * 0.12, 1 + i * 0.12))
      const tapping = !answering && t > 1.2 ? Math.max(0, Math.sin(t * 5.2 + i * Math.PI)) * ((t - 1.2) % 4.2 < 2.2 ? 1 : 0) : 0
      const joy = party ? Math.abs(Math.sin(since * 4.2 + i * 1.4)) * (0.3 + 0.7 * Math.exp(-since * 0.6)) : 0
      const lean = answering ? -9 * smooth(span(t, 1, 1.6)) : 0
      const tilt = side * 4 + lean + tapping * side * 7 + (party ? Math.sin(since * 4.2 + i) * 8 : 0)
      el?.setAttribute('transform', `translate(${1198 + i * 150 + (1 - arrive) * 800} ${708 - tapping * 12 - joy * 40}) rotate(${tilt})`)
      el?.querySelectorAll('[data-pupil]').forEach((p) => p.setAttribute('transform', 'translate(-3 1)'))
    })

    SPARKLES.forEach(([x, y, s], i) => {
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.6 + i * 1.7)
      sparkles.current[i]?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 14})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={table}>
        <rect x={130} y={TABLE + 8} width={1300} height={34} rx={14} fill="#493379" />
        <path d={`M140 ${TABLE + 28}${'q20 22 40 0'.repeat(32)}`} fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={CX} cy={TABLE + 10} rx={285} ry={20} fill="#ffb443" />
        <ellipse cx={CX} cy={TABLE + 5} rx={260} ry={13} fill="#e08f2a" />
      </g>

      <g ref={bucket} opacity={0}>
        <ellipse cy={-170} rx={140} ry={24} fill="#1d1238" />
        {DRUMSTICKS.map((_, i) => (
          <g key={i} ref={(el) => { sticks.current[i] = el }}>
            <g stroke="#fff4df" strokeWidth={6}>
              <circle cx={-11} cy={-116} r={12} fill="#fff4df" />
              <circle cx={11} cy={-116} r={12} fill="#fff4df" />
              <rect x={-10} y={-114} width={20} height={44} rx={6} fill="#fff4df" />
            </g>
            <path d="M-13 -84C-18 -60 -48 -42 -45 -6C-42 24 -18 34 2 32C30 30 48 14 45 -12C42 -46 18 -60 13 -84Q0 -92 -13 -84Z" fill="#e2933b" stroke="#8f4a22" strokeWidth={6} strokeLinejoin="round" />
            <path d="M18 -52C38 -30 46 -8 34 10C24 24 8 30 -8 28C22 8 30 -18 18 -52Z" fill="#c2702c" />
            <path d="M-28 -12Q-30 -36 -12 -54" fill="none" stroke="#ffd98a" strokeWidth={9} strokeLinecap="round" />
            <g fill="#ffd98a">
              <circle cx={-6} cy={-18} r={5} />
              <circle cx={12} cy={-36} r={4} />
              <circle cx={10} cy={-4} r={4} />
            </g>
          </g>
        ))}
        <path d="M-136 -168L136 -168L108 -12Q106 2 90 2L-90 2Q-106 2 -108 -12Z" fill="#4cc9b0" />
        <path d="M70 -164L132 -164L106 -12Q104 0 90 0L46 0Z" fill="#2f9c86" />
        <path d="M-108 -142L-92 -34" fill="none" stroke="#fff4df" strokeWidth={13} strokeLinecap="round" opacity={0.65} />
        <rect x={-150} y={-180} width={300} height={30} rx={15} fill="#4cc9b0" stroke="#fff4df" strokeWidth={7} />

        <g ref={band} opacity={0}>
          <path d="M-126 -100L126 -100L119 -60L-119 -60Z" fill="#f0587c" />
          <rect x={-20} y={-150} width={40} height={151} fill="#f0587c" />
          <path d="M-126 -94H126M-120 -66H120" fill="none" stroke="#d13a60" strokeWidth={5} />
        </g>
        <g ref={bow} transform="scale(0)" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round">
          <path d="M-8 6L-66 72L-42 68L-36 92L8 14Z" fill="#d13a60" />
          <path d="M8 6L66 72L42 68L36 92L-8 14Z" fill="#d13a60" />
          <path d="M-6 0C-48 -66 -128 -62 -122 -8C-118 40 -52 30 -6 8Z" fill="#f0587c" />
          <path d="M6 0C48 -66 128 -62 122 -8C118 40 52 30 6 8Z" fill="#f0587c" />
          <path d="M-30 0C-56 -28 -92 -28 -92 -6C-90 12 -58 10 -30 4ZM30 0C56 -28 92 -28 92 -6C90 12 58 10 30 4Z" fill="#d13a60" stroke="none" />
          <rect x={-22} y={-20} width={44} height={44} rx={14} fill="#f0587c" />
        </g>
      </g>

      <g fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round">
        {Array.from({ length: 4 }, (_, i) => (
          <path key={i} ref={(el) => { steam.current[i] = el }} d="M0 30C-22 10 22 -10 0 -32" opacity={0} />
        ))}
      </g>

      <g ref={cloche} transform={`translate(${CX} -200)`}>
        <circle cy={-250} r={23} fill="#ffb443" stroke="#fff4df" strokeWidth={6} />
        <rect x={-20} y={-234} width={40} height={16} rx={6} fill="#e08f2a" />
        <path d="M-232 0C-232 -140 -142 -224 0 -224C142 -224 232 -140 232 0Z" fill="#c3ceff" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M96 -200C180 -166 228 -98 228 -4L142 -4C160 -88 144 -152 96 -200Z" fill="#8fa8ff" />
        <path d="M-188 -48C-180 -122 -130 -174 -62 -194" fill="none" stroke="#fff4df" strokeWidth={20} strokeLinecap="round" />
        <circle cx={-196} cy={-20} r={10} fill="#fff4df" />
        <rect x={-252} y={-10} width={504} height={26} rx={13} fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} />
      </g>

      <g ref={turkey} transform="translate(-600 708)">
        {FEATHERS.map((_, i) => (
          <g key={i} ref={(el) => { tail.current[i] = el }}>
            <path d="M0 0C-24 -48 -40 -138 0 -146C40 -138 24 -48 0 0Z" fill={FEATHER_FILLS[i]} stroke="#fff4df" strokeWidth={5} />
            <path d="M0 -42V-112" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
          </g>
        ))}
        <path d="M-30 -30V-2M-30 -2H-6M30 -30V-2M30 -2H54" fill="none" stroke="#ffb443" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cy={-88} rx={88} ry={72} fill="#a8633c" stroke="#fff4df" strokeWidth={6} />
        <path d="M-72 -56Q0 -4 76 -60Q62 -20 0 -18Q-54 -20 -72 -56Z" fill="#8a4c2c" />
        <path d="M2 -110C-4 -150 -14 -232 34 -236C86 -236 84 -176 72 -148C66 -130 70 -116 76 -100Q40 -78 2 -110Z" fill="#a8633c" />
        <path d="M4 -128C-6 -170 -10 -232 34 -236C86 -236 84 -176 72 -148C66 -130 70 -116 76 -100" fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
        <path d="M76 -180Q122 -178 118 -168Q104 -156 76 -156Z" fill="#ffb443" stroke="#e08f2a" strokeWidth={4} strokeLinejoin="round" />
        <path d="M76 -162C96 -158 92 -142 96 -132C102 -112 74 -110 74 -130C74 -142 68 -156 76 -162Z" fill="#f0587c" />
        <g ref={openEyes}>
          <Eye x={28} y={-194} r={17} />
          <Eye x={63} y={-196} r={17} />
        </g>
        <g ref={happyEyes} opacity={0} fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round">
          <path d="M15 -190Q28 -208 41 -190M51 -192Q63 -210 75 -192" />
        </g>
        <ellipse cx={30} cy={-168} rx={13} ry={8} fill="#f0587c" opacity={0.8} />
        <path ref={sweat} d="M0 -14C6 -4 11 2 11 8A11 11 0 0 1 -11 8C-11 2 -6 -4 0 -14Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={3} opacity={0} />
        <g ref={hat} transform="scale(0)">
          <path d="M-32 4L0 -62L32 4Q0 16 -32 4Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M-18 -22L12 -34M-26 -6L22 -15" stroke="#ffb443" strokeWidth={8} strokeLinecap="round" />
          <circle cy={-66} r={12} fill="#f0587c" stroke="#fff4df" strokeWidth={4} />
        </g>
        <g ref={wing} transform="translate(-24 -112)">
          <path d="M-12 -12C30 -18 40 32 24 76Q18 100 8 82Q0 106 -10 82Q-24 96 -26 70C-42 30 -38 -6 -12 -12Z" fill="#c9774a" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g ref={sigh} opacity={0} fill="#fff4df">
          <circle r={15} />
          <circle cx={20} cy={-7} r={20} />
          <circle cx={42} cy={2} r={13} />
        </g>
      </g>

      <g ref={fork} transform="translate(2000 708)">
        <g fill="#c3ceff" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round">
          <path d="M-46 -238Q-46 -250 -36 -250Q-26 -250 -26 -238V-196H-16V-238Q-16 -250 -6 -250Q4 -250 4 -238V-196H14V-238Q14 -250 24 -250Q34 -250 34 -238V-196H40V-238Q40 -248 46 -246Q52 -244 52 -232V-172C52 -138 30 -126 16 -118L-10 -118C-24 -126 -46 -138 -46 -172Z" />
          <rect x={-13} y={-124} width={32} height={62} rx={10} />
          <rect x={-18} y={-74} width={42} height={76} rx={20} fill="#f0587c" />
        </g>
        <Eye x={-14} y={-164} r={16} />
        <Eye x={22} y={-164} r={16} />
        <path d="M-10 -140Q4 -128 18 -140" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
      </g>

      <g ref={knife} transform="translate(2000 708)">
        <g stroke="#fff4df" strokeWidth={6} strokeLinejoin="round">
          <path d="M-32 -92V-214C-32 -248 -6 -264 16 -258C36 -250 40 -214 40 -170V-92Z" fill="#c3ceff" />
          <rect x={-22} y={-96} width={44} height={98} rx={20} fill="#ffb443" />
        </g>
        <path d="M22 -238Q30 -220 30 -190V-100" fill="none" stroke="#8fa8ff" strokeWidth={10} strokeLinecap="round" />
        <Eye x={-13} y={-184} r={16} />
        <Eye x={20} y={-184} r={16} />
        <path d="M-10 -156Q4 -144 18 -156" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
      </g>

      {SPARKLES.map((_, i) => (
        <g key={i} ref={(el) => { sparkles.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill={i % 2 ? '#ffb443' : '#fff4df'} />
        </g>
      ))}
    </svg>
  )
}
