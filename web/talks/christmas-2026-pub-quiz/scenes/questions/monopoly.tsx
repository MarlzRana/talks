import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 0.7, 0.03, 500, 1600)
    ;[0.3, 0.38, 0.68, 0.74, 0.96].forEach((at, i) => pluck(v, i % 2 ? -3 : -5, at, 0.11))
    ;[0, 2, 3, 5, 7].forEach((d, i) => pluck(v, d, 1.05 + i * 0.11, 0.08))
    musicBox(v, 8, 1.75, 0.07)
  },
  answer: (v) => {
    air(v, 0.15, 0.7, 0.04, 500, 2000)
    ;[0.98, 1.08].forEach((at) => pluck(v, -5, at, 0.13))
    ;[3, 5, 7, 8, 10, 7, 5].forEach((d, i) => musicBox(v, d, 0.9 + i * 0.17, 0.06))
    air(v, 1.9, 0.6, 0.045, 300, 2400)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [-5, 0, 3], revealAt, 0.03, 2.2)
    jingle(v, revealAt, 6, 0.12, 0.035)
    pluck(v, -5, revealAt + 0.45, 0.12)
    ;[10, 12].forEach((d, i) => bell(v, d, revealAt + 0.75 + i * 0.1, 0.08))
  },
}

const BASE = 708

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const HOUSES = [
  { x: 390, away: -48, roof: '#f0587c', shade: '#d13a60' },
  { x: 595, away: -62, roof: '#4cc9b0', shade: '#2f9c86' },
  { x: 800, away: 0, roof: '#ffb443', shade: '#e08f2a' },
  { x: 1005, away: 62, roof: '#8fa8ff', shade: '#6c82d6' },
  { x: 1210, away: 48, roof: '#f0587c', shade: '#d13a60' },
]
const WINNER = 2

const DICE = [
  { from: -360, x: 172, end: 146, tilt: -8, faces: [3, 5, 2, 4, 1], dir: 1 },
  { from: 1960, x: 1374, end: 1446, tilt: 9, faces: [5, 2, 4, 1, 3], dir: -1 },
]

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
}

const SPARKS = [
  [610, 470, 1], [1010, 455, 0.85], [285, 485, 0.7], [1325, 480, 0.9], [130, 520, 0.6], [1470, 540, 0.6], [1120, 500, 0.5], [500, 505, 0.55],
] as const

export default function MonopolyScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const houses = useRef<(SVGGElement | null)[]>([])
  const eyes = useRef<(SVGGElement | null)[]>([])
  const pupils = useRef<(SVGGElement | null)[]>([])
  const doors = useRef<(SVGGElement | null)[]>([])
  const gasps = useRef<(SVGGElement | null)[]>([])
  const dice = useRef<(SVGGElement | null)[]>([])
  const faces = useRef<(SVGGElement | null)[][]>([[], []])
  const grand = useRef<SVGGElement>(null)
  const lit = useRef<(SVGGElement | null)[]>([])
  const crown = useRef<SVGGElement>(null)
  const carpet = useRef<SVGPathElement>(null)
  const beam = useRef<SVGPathElement>(null)
  const pool = useRef<SVGEllipseElement>(null)
  const puffs = useRef<(SVGCircleElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const shocked = answering ? back(span(t, revealAt + 0.3, revealAt + 0.65)) : 0

    let lookAt: number | null = null
    DICE.forEach((d, i) => {
      let x = d.x
      let lift = 0
      let angle = d.tilt
      let face = d.faces[0]!
      let squash = 0
      if (answering) {
        const p = span(t, 0.15 + i * 0.1, 0.98 + i * 0.1)
        x = mix(d.x, d.end, smooth(p))
        lift = Math.sin(p * Math.PI) * 190
        angle += 720 * smooth(p) * d.dir
        face = p <= 0 ? d.faces[0]! : p < 1 ? 1 + (Math.floor(t * 12 + i * 3) % 6) : 6
        const hit = t - (0.98 + i * 0.1)
        squash = hit > 0 ? Math.sin(hit * 22) * 0.14 * Math.exp(-hit * 7) : 0
      } else {
        const p = span(t, i * 0.08, 1.05 + i * 0.08)
        x = mix(d.from, d.x, 1 - (1 - p) ** 2)
        lift = Math.abs(Math.sin(p * Math.PI * 2.5)) * (1 - p) * 210
        angle += (1 - p) ** 2 * -900 * d.dir
        if (p < 0.8) face = 1 + (Math.floor(t * 12 + i * 3) % 6)
        const since0 = t - 3.2 - i * 3
        if (since0 >= 0) {
          const beat = since0 % 6
          const rolls = Math.floor(since0 / 6)
          const hop = span(beat, 0, 0.75)
          lift = Math.sin(hop * Math.PI) * 100
          angle += 360 * smooth(hop) * d.dir
          face = d.faces[(rolls + (hop > 0.5 ? 1 : 0)) % d.faces.length]!
          squash = beat > 0.75 ? Math.sin((beat - 0.75) * 22) * 0.12 * Math.exp(-(beat - 0.75) * 7) : 0
          if (beat < 1.4) lookAt = d.x
        }
      }
      const corner = Math.abs(Math.sin((angle * Math.PI) / 90)) * 22
      dice.current[i]?.setAttribute(
        'transform',
        `translate(${x} ${BASE - lift - corner}) scale(${1 + squash} ${1 - squash}) translate(0 -55) rotate(${angle}) scale(0.9)`,
      )
      faces.current[i]!.forEach((el, n) => el?.setAttribute('opacity', n + 1 === face ? '1' : '0'))
    })

    const sweep = smooth(span(t, 0.85, 1.45))
    const settle = smooth(span(t, 1.5, 2.05))
    const spot = mix(mix(400, 1200, sweep), 800, settle)
    const spotOn = answering ? span(t, 0.7, 0.9) : 0
    const wide = smooth(span(t, revealAt - 0.1, revealAt + 0.4))
    const half = mix(105, 215, wide)
    beam.current?.setAttribute('d', `M770 -60H830L${spot + half} ${BASE}H${spot - half}Z`)
    beam.current?.setAttribute('opacity', String(spotOn * mix(0.13, 0.08, wide)))
    pool.current?.setAttribute('cx', String(spot))
    pool.current?.setAttribute('rx', String(half))
    pool.current?.setAttribute('opacity', String(spotOn * 0.3))

    HOUSES.forEach((h, i) => {
      const pop = answering ? 1 : back(span(t, 0.15 + i * 0.11, 0.7 + i * 0.11))
      const shift = answering ? back(span(t, revealAt - 0.1, revealAt + 0.45)) : 0
      const noticed = answering && since < -0.1 ? clamp(1 - Math.abs(h.x - spot) / 130) * spotOn : 0
      const breathe = Math.sin(t * 2.2 + i * 1.4) * 0.012
      let x = h.x + h.away * shift
      let sx = 1 - breathe
      let sy = 1 + breathe + noticed * 0.08
      let lean = 0
      let y = BASE - noticed * 26
      if (i === WINNER) {
        const strain = answering ? span(t, 1.8, revealAt - 0.1) : 0
        x += Math.sin(t * 60) * 5 * strain
        sx += strain * 0.18
        sy -= strain * 0.2
      } else if (shocked) {
        lean = Math.sign(h.away) * 7 * shocked
        y -= Math.sin(span(t, revealAt + 0.05, revealAt + 0.5) * Math.PI) * 45
      }
      const el = houses.current[i]
      el?.setAttribute('transform', `translate(${x} ${y}) rotate(${lean}) scale(${pop * sx} ${pop * sy})`)
      if (i === WINNER) el?.setAttribute('opacity', answering && since > -0.1 ? '0' : '1')

      const blink = (t + i * 1.37) % 4.1 < 0.13 ? 0.12 : 1
      eyes.current[i]?.setAttribute('transform', `translate(0 -120) scale(${1 + shocked * 0.14} ${blink * (1 + shocked * 0.14)})`)

      let px = Math.sin(t * 0.7 + i * 2.1) > 0.3 ? 7 : Math.sin(t * 0.7 + i * 2.1) < -0.3 ? -7 : 0
      let py = 0
      if (lookAt !== null) px = lookAt < h.x ? -8 : 8
      if (answering) {
        const target = since > -0.1 ? 800 : spot
        px = Math.max(-8, Math.min(8, (target - h.x) / 20))
        py = since > -0.1 ? -5 : -3
        if (i === WINNER) py = -7
      }
      pupils.current[i]?.setAttribute('transform', `translate(${px} ${py})`)

      doors.current[i]?.setAttribute('opacity', shocked > 0.05 ? '0' : '1')
      gasps.current[i]?.setAttribute('transform', `translate(0 -58) scale(${shocked} ${shocked * (1 + 0.05 * Math.sin(t * 5 + i))})`)
    })

    const grow = answering ? span(t, revealAt - 0.1, revealAt + 0.45) : 0
    const size = 0.55 + 0.45 * back(grow)
    const wobble = since > 0 ? Math.sin(since * 17) * 0.05 * Math.exp(-since * 4) : 0
    const proud = since > 0 ? Math.sin(since * 2.2) * 0.008 : 0
    const landing = t - revealAt - 0.75
    const bonk = landing > 0 ? Math.sin(landing * 24) * 0.05 * Math.exp(-landing * 7) : 0
    grand.current?.setAttribute('transform', `translate(800 ${BASE}) scale(${size * (1 - wobble + bonk - proud)} ${size * (1 + wobble - bonk + proud)})`)
    grand.current?.setAttribute('opacity', grow > 0 ? '1' : '0')

    lit.current.forEach((el, i) => el?.setAttribute('opacity', String(span(t, revealAt + 0.15 + i * 0.11, revealAt + 0.3 + i * 0.11))))

    const fall = span(t, revealAt + 0.3, revealAt + 0.75)
    const rock = landing > 0 ? Math.sin(landing * 9) * 11 * Math.exp(-landing * 2.5) : 0
    crown.current?.setAttribute('transform', `translate(0 ${-250 - (1 - fall * fall) * 520}) rotate(${rock + (1 - fall) * -40})`)
    crown.current?.setAttribute('opacity', fall > 0 ? '1' : '0')

    const roll = answering ? smooth(span(t, revealAt + 0.2, revealAt + 0.7)) : 0
    const end = BASE + 30 * roll
    const flare = 34 + 24 * roll
    carpet.current?.setAttribute('d', `M766 ${BASE - 3}H834L${800 + flare} ${end}H${800 - flare}Z`)
    carpet.current?.setAttribute('opacity', roll > 0 ? '1' : '0')

    puffs.current.forEach((el, i) => {
      const p = answering ? span(t, revealAt - 0.12, revealAt + 0.6) : 0
      const a = Math.PI * (1 + i / 9)
      const reach = 90 + 190 * (1 - (1 - p) ** 3)
      el?.setAttribute('cx', String(800 + Math.cos(a) * reach))
      el?.setAttribute('cy', String(BASE - 40 + Math.sin(a) * reach * 0.85))
      el?.setAttribute('r', String((i % 2 ? 40 : 52) * (1 - p)))
      el?.setAttribute('opacity', p > 0 && p < 1 ? '0.9' : '0')
    })

    sparks.current.forEach((el, i) => {
      const [x, y, s] = SPARKS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.6 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 14})`)
    })
  }, answering ? 4.5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <path ref={beam} fill="#fff4df" opacity={0} />

      <rect x={-500} y={BASE - 4} width={2600} height={26} fill="#35245f" />
      <path d={`M-500 ${BASE + 9}H2100`} stroke="#493379" strokeWidth={10} strokeLinecap="round" strokeDasharray="56 30" />
      <ellipse ref={pool} cy={BASE + 4} ry={17} fill="#fff4df" opacity={0} />

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d="M0 -32Q6 -6 32 0Q6 6 0 32Q-6 6 -32 0Q-6 -6 0 -32Z" fill={i % 3 ? '#fff4df' : '#ffb443'} />
        </g>
      ))}

      {HOUSES.map((h, i) => (
        <g key={i} ref={(el) => { houses.current[i] = el }} transform="scale(0)">
          <rect x={30} y={-220} width={28} height={66} rx={5} fill="#c78f55" />
          <rect x={25} y={-229} width={38} height={16} rx={6} fill={h.shade} />
          <path d="M70 0L94 -15V-154L70 -140Z" fill="#b57c45" stroke="#b57c45" strokeWidth={4} strokeLinejoin="round" />
          <path d="M0 -210L24 -225L98 -152L74 -137Z" fill={h.shade} stroke={h.shade} strokeWidth={14} strokeLinejoin="round" />
          <path d="M-72 0V-140L0 -210L72 -140V0Z" fill="#e9bd80" stroke="#e9bd80" strokeWidth={6} strokeLinejoin="round" />
          <path d="M-60 -20Q-42 -27 -30 -21M36 -34Q50 -30 62 -36M-18 -176Q0 -182 16 -175M-64 -76Q-54 -72 -44 -77" fill="none" stroke="#cf9a5c" strokeWidth={5} strokeLinecap="round" />
          <path d="M-80 -134L0 -212L80 -134" fill="none" stroke={h.roof} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-68 -152L-18 -201" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
          <g ref={(el) => { eyes.current[i] = el }} transform="translate(0 -120)">
            {[-30, 30].map((x) => (
              <circle key={x} cx={x} r={23} fill="#fff4df" stroke="#8a5a34" strokeWidth={7} />
            ))}
            <g ref={(el) => { pupils.current[i] = el }} fill="#1d1238">
              <circle cx={-30} r={10} />
              <circle cx={30} r={10} />
            </g>
          </g>
          <g ref={(el) => { doors.current[i] = el }}>
            <path d="M-22 0V-52Q-22 -74 0 -74Q22 -74 22 -52V0Z" fill="#8a5a34" />
            <circle cx={11} cy={-33} r={5} fill="#ffb443" />
          </g>
          <g ref={(el) => { gasps.current[i] = el }} transform="scale(0)">
            <ellipse cy={10} rx={24} ry={38} fill="#1d1238" stroke="#8a5a34" strokeWidth={7} />
            <ellipse cy={32} rx={13} ry={9} fill="#f0587c" />
          </g>
        </g>
      ))}

      <path ref={carpet} fill="#f0587c" stroke="#ffb443" strokeWidth={5} strokeLinejoin="round" opacity={0} />

      <g ref={grand} opacity={0}>
        <path d="M118 0L146 -18V-196L118 -188Z" fill="#3550b8" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <rect x={-92} y={-270} width={30} height={60} rx={5} fill="#d13a60" stroke="#fff4df" strokeWidth={5} />
        <rect x={62} y={-270} width={30} height={60} rx={5} fill="#d13a60" stroke="#fff4df" strokeWidth={5} />
        <rect x={-120} y={-192} width={240} height={192} rx={6} fill="#4d6be0" stroke="#fff4df" strokeWidth={6} />
        <path d="M-132 -194L-98 -250H98L132 -194Z" fill="#493379" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-92 -234H92M-106 -214H106" stroke="#35245f" strokeWidth={6} strokeLinecap="round" />
        <rect x={-136} y={-200} width={272} height={18} rx={8} fill="#fff4df" />

        {[-62, 62].map((x) => (
          <circle key={x} cx={x} cy={-134} r={31} fill="#1d1238" stroke="#fff4df" strokeWidth={8} />
        ))}
        {[-93, 93].map((x) => (
          <rect key={x} x={x - 16} y={-76} width={32} height={50} rx={14} fill="#1d1238" stroke="#fff4df" strokeWidth={6} />
        ))}
        {[-62, 62].map((x, i) => (
          <g key={x} ref={(el) => { lit.current[i] = el }} opacity={0}>
            <circle cx={x} cy={-134} r={27} fill="#ffb443" />
            <path d={`M${x - 16} -134Q${x} -153 ${x + 16} -134`} fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" />
            <ellipse cx={x * 1.45} cy={-103} rx={15} ry={9} fill="#f0587c" />
          </g>
        ))}
        {[-93, 93].map((x, i) => (
          <g key={x} ref={(el) => { lit.current[i + 2] = el }} opacity={0}>
            <rect x={x - 13} y={-73} width={26} height={44} rx={12} fill="#ffb443" />
            <path d={`M${x} -73V-29M${x - 13} -51H${x + 13}`} stroke="#fff4df" strokeWidth={4} />
          </g>
        ))}
        <path d="M-24 -117Q0 -96 24 -117" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />

        <path d="M-30 0V-52Q-30 -74 0 -74Q30 -74 30 -52V0Z" fill="#d13a60" />
        <path d="M0 -72V0" stroke="#1d1238" strokeWidth={3} />
        <circle cx={-8} cy={-32} r={5} fill="#ffb443" />
        <circle cx={8} cy={-32} r={5} fill="#ffb443" />
        {[-44, 44].map((x) => (
          <g key={x} fill="#fff4df">
            <rect x={x - 9} y={-74} width={18} height={72} rx={4} />
            <rect x={x - 14} y={-78} width={28} height={10} rx={4} />
            <rect x={x - 14} y={-9} width={28} height={10} rx={4} />
          </g>
        ))}
        <path d="M-64 -76L0 -96L64 -76Z" fill="#fff4df" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <circle cy={-83} r={5} fill="#ffb443" />

        {[-144, 144].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <rect x={-4} y={-48} width={8} height={24} fill="#2f9c86" />
            <circle cy={-60} r={23} fill="#4cc9b0" />
            <circle cx={-7} cy={-68} r={7} fill="#fff4df" opacity={0.5} />
            <path d="M-19 -30H19L13 2H-13Z" fill="#ffb443" stroke="#ffb443" strokeWidth={6} strokeLinejoin="round" />
          </g>
        ))}

        <g ref={crown} opacity={0}>
          <path d="M-42 0L-52 -42L-22 -24L0 -52L22 -24L52 -42L42 0Z" fill="#ffb443" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <rect x={-44} y={-10} width={88} height={16} rx={7} fill="#e08f2a" />
          <circle cx={-52} cy={-44} r={8} fill="#fff4df" />
          <circle cy={-54} r={8} fill="#fff4df" />
          <circle cx={52} cy={-44} r={8} fill="#fff4df" />
          <circle cy={-22} r={8} fill="#f0587c" />
        </g>
      </g>

      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} ref={(el) => { puffs.current[i] = el }} fill="#fff4df" opacity={0} />
      ))}

      {DICE.map((_, i) => (
        <g key={i} ref={(el) => { dice.current[i] = el }} transform="translate(-600 0)">
          <rect x={-58} y={-58} width={116} height={116} rx={26} fill="#d9c6a0" />
          <rect x={-58} y={-58} width={104} height={104} rx={23} fill="#fff4df" />
          <path d="M-44 -30Q-42 -44 -28 -45" fill="none" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" />
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <g key={n} ref={(el) => { faces.current[i]![n - 1] = el }} opacity={0} fill={n === 1 ? '#f0587c' : '#1d1238'}>
              {PIPS[n]!.map(([px, py]) => (
                <circle key={`${px}${py}`} cx={-6 + px * 27} cy={-6 + py * 27} r={n === 1 ? 17 : 11} />
              ))}
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}
