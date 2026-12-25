import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    ;[0.15, 0.4, 0.58, 0.72, 0.84, 0.94, 1.03, 1.11, 1.18].forEach((at, i) => pluck(v, i - 2, at, 0.08))
    ;[7, 7, 8].forEach((d, i) => musicBox(v, d, 1.6 + i * 0.24, 0.06))
  },
  answer: (v) => {
    for (let i = 0; i < 16; i++) pluck(v, -5 + i, 0.35 + 1.75 * Math.sqrt(i / 16), 0.07)
    air(v, 1.3, 0.9, 0.035, 300, 1900)
    air(v, revealAt, 0.85, 0.045, 600, 2800)
    pad(v, [0, 2, 3, 5], revealAt, 0.032, 2.3)
    ;[5, 7, 8, 10].forEach((d, i) => bell(v, d, revealAt + i * 0.04, 0.09))
    pluck(v, -3, revealAt + 0.85, 0.12)
    ;[10, 12, 13, 12, 15].forEach((d, i) => musicBox(v, d, revealAt + 1.05 + i * 0.17, 0.06))
  },
}

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const COATS = ['#f0587c', '#8fa8ff', '#ffb443', '#4cc9b0', '#b18cf0', '#fff4df', '#d13a60']
const SKINS = ['#ffd2b0', '#e8ac7e', '#b97a50', '#8a5636', '#f4c49c']
const HATS = ['#f0587c', '#4cc9b0', '#ffb443', '#8fa8ff', '#b18cf0']

const ROWS = [
  { y: 520, s: 0.86, from: 120 },
  { y: 556, s: 0.92, from: 560 },
  { y: 596, s: 0.99, from: 470 },
  { y: 638, s: 1.06, from: 440 },
  { y: 682, s: 1.13, from: 470 },
  { y: 728, s: 1.2, from: 430 },
]

const pick = (seed: number, salt: number, length: number) => Math.floor(Math.abs(Math.sin(seed * 12.9898 + salt * 78.233)) * 43758) % length

type Spot = { x: number; y: number; s: number; early: boolean; seed: number }

const SPOTS: Spot[] = ROWS.flatMap((row, r) => {
  const spots: Spot[] = []
  const gap = 60 * row.s
  for (let x = 95 + (r % 2) * gap * 0.5, i = 0; x < 1520; x += gap, i++) {
    const seed = r * 31 + i * 7
    const early = r >= 1 && x >= row.from && x <= 1430
    spots.push({ x: x + ((seed * 13) % 9) - 4, y: row.y + ((seed * 5) % 7) - 3, s: row.s, early, seed })
  }
  return spots
})

const rank = (spot: Spot) =>
  (spot.early ? 0 : 5000) + Math.hypot(spot.x - 960, (spot.y - 728) * 2.4) + ((spot.seed * 37) % 11) * 24

const ORDER = SPOTS.map((_, i) => i).sort((a, b) => rank(SPOTS[a]!) - rank(SPOTS[b]!))
const BORN = new Array<number>(SPOTS.length)
const PARENT = new Array<Spot>(SPOTS.length)
ORDER.forEach((index, k) => {
  const spot = SPOTS[index]!
  BORN[index] = k
  PARENT[index] = ORDER.slice(0, k)
    .map((i) => SPOTS[i]!)
    .reduce((best, other) => (Math.hypot(other.x - spot.x, other.y - spot.y) < Math.hypot(best.x - spot.x, best.y - spot.y) ? other : best), k ? SPOTS[ORDER[0]!]! : spot)
})

const FIRST_WAVE = 28
const SETTLED = 40

const questionBirth = (k: number) =>
  k < FIRST_WAVE ? 0.15 + 1.05 * (Math.log(k + 1) / Math.log(FIRST_WAVE)) : 1.2 + (k - FIRST_WAVE) * 0.7

const answerBirth = (k: number) =>
  k < SETTLED ? -1 : 0.35 + 1.7 * (Math.log(1 + (k - SETTLED) / 5) / Math.log(1 + (SPOTS.length - SETTLED) / 5))

const CLERK = { x: 250, y: 532, s: 1.15 }

function Person({ seed, armRef }: { seed: number; armRef: (side: number, el: SVGGElement | null) => void }) {
  const coat = COATS[pick(seed, 1, COATS.length)]!
  const skin = SKINS[pick(seed, 2, SKINS.length)]!
  const hat = HATS[pick(seed, 3, HATS.length)]!
  const style = pick(seed, 4, 6)
  return (
    <>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 17} -32)`}>
          <g ref={(el) => armRef(side, el)} transform={`rotate(${-side * 16})`}>
            <path d="M 0 0 L 0 24" stroke="#1d1238" strokeWidth={14} strokeLinecap="round" />
            <path d="M 0 0 L 0 24" stroke={coat} strokeWidth={9} strokeLinecap="round" />
            <circle cy={27} r={6} fill={skin} />
          </g>
        </g>
      ))}
      <path d="M -21 0 L -21 -22 Q -21 -44 0 -44 Q 21 -44 21 -22 L 21 0 Q 0 6 -21 0 Z" fill={coat} stroke="#1d1238" strokeWidth={3.5} strokeLinejoin="round" />
      {style === 0 && <circle cy={-78} r={8} fill="#3a2418" stroke="#1d1238" strokeWidth={3} />}
      {style === 1 && <path d="M -22 -54 Q -26 -82 0 -80 Q 26 -82 22 -54 L 22 -36 L -22 -36 Z" fill="#3a2418" stroke="#1d1238" strokeWidth={3} />}
      <circle cy={-57} r={18} fill={skin} stroke="#1d1238" strokeWidth={3.5} />
      {(style === 0 || style === 1 || style === 2) && <path d="M -18 -60 Q -17 -77 1 -76 Q 18 -76 18 -60 Q 2 -72 -18 -60 Z" fill="#3a2418" />}
      {style === 3 && (
        <>
          <path d="M -19 -62 Q -17 -84 0 -83 Q 17 -84 19 -62 Z" fill={hat} stroke="#1d1238" strokeWidth={3} />
          <circle cy={-85} r={7} fill="#fff4df" stroke="#1d1238" strokeWidth={2.5} />
        </>
      )}
      {style === 4 && <path d="M -19 -63 Q -16 -80 2 -79 Q 18 -78 19 -65 L 32 -63 L 30 -59 L -19 -61 Z" fill={hat} stroke="#1d1238" strokeWidth={3} strokeLinejoin="round" />}
      {style === 5 && <path d="M -4 -74 Q -6 -90 9 -87 Q 2 -83 5 -74" fill="#d88a2a" stroke="#1d1238" strokeWidth={2.5} />}
      <circle cx={-6} cy={-57} r={2.8} fill="#1d1238" />
      <circle cx={7} cy={-57} r={2.8} fill="#1d1238" />
      <path d="M -6 -49 Q 0 -43 7 -49" fill="none" stroke="#1d1238" strokeWidth={2.8} strokeLinecap="round" />
    </>
  )
}

const TALLY = Array.from({ length: 15 }, (_, i) => {
  const row = Math.floor(i / 5)
  const k = i % 5
  const y = -18 + row * 22
  return k === 4 ? `M -25 ${y + 13} L 12 ${y + 2}` : `M ${-20 + k * 9} ${y} l -1 15`
})

export default function LargestPopulationScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const people = useRef<(SVGGElement | null)[]>([])
  const arms = useRef<(SVGGElement | null)[]>([])
  const clerk = useRef<SVGGElement>(null)
  const counting = useRef<SVGGElement>(null)
  const cheering = useRef<SVGGElement>(null)
  const pencil = useRef<SVGGElement>(null)
  const marks = useRef<(SVGPathElement | null)[]>([])
  const cross = useRef<SVGPathElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const worried = useRef<SVGGElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const sweat = useRef<SVGGElement>(null)
  const crate = useRef<SVGGElement>(null)
  const sheets = useRef<(SVGGElement | null)[]>([])
  const confetti = useRef<(SVGRectElement | null)[]>([])
  const angles = useRef<number[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const flight = clamp(since / 0.85)
    const landed = since - 0.85
    const drift = smooth(landed / 2)
    const surfX = 800 + Math.sin(Math.max(landed, 0) * 0.45) * 330 * drift

    SPOTS.forEach((spot, i) => {
      const el = people.current[i]
      if (!el) return
      const k = BORN[i]!
      const born = answering ? answerBirth(k) : questionBirth(k)
      const age = t - born
      if (age < 0 || (!answering && !spot.early)) {
        el.setAttribute('visibility', 'hidden')
        return
      }
      el.setAttribute('visibility', 'visible')
      const parent = PARENT[i]!
      const p = clamp(age / 0.42)
      const x = mix(parent.x, spot.x, smooth(p))
      const hopIn = Math.sin(p * Math.PI) * 34

      const wave = since - Math.abs(spot.x - CLERK.x) / 2600
      const cheer = wave > 0 ? Math.abs(Math.sin(wave * 7)) * Math.exp(-wave * 1.3) * 34 : 0
      const ripple = since > 1.2 ? Math.max(Math.sin(t * 2.4 - spot.x * 0.008), 0) ** 4 : 0
      const bob = Math.abs(Math.sin(t * (answering ? 3.4 : 2.2) + spot.seed)) * (answering ? 5 : 2.5)
      const y = mix(parent.y, spot.y, smooth(p)) - hopIn - cheer - ripple * 14 - bob

      const squash = Math.sin(clamp((age - 0.42) / 0.3) * Math.PI) * 0.14
      const grow = spot.s * (0.35 + 0.65 * back(age / 0.35))
      el.setAttribute('transform', `translate(${x} ${y}) scale(${grow * (1 + squash)} ${grow * (1 - squash)})`)

      const holding = since > 0 && Math.abs(spot.x - surfX) < 120 ? smooth(landed + 0.5) : 0
      const raised = Math.max(wave > 0 ? 1 - smooth((wave - 1.3) / 0.5) : 0, ripple, holding)
      const waving = !answering && (spot.seed + Math.floor(t / 1.7)) % 13 === 0 ? Math.sin(((t / 1.7) % 1) * Math.PI) : 0
      ;[-1, 1].forEach((side, n) => {
        const lift = Math.max(raised, side === 1 ? waving : 0)
        const flap = lift * Math.sin(t * 9 + spot.seed + n) * 14
        const angle = Math.round(-side * (16 + lift * 138) + flap)
        if (angles.current[i * 2 + n] === angle) return
        angles.current[i * 2 + n] = angle
        arms.current[i * 2 + n]?.setAttribute('transform', `rotate(${angle})`)
      })
    })

    const cycle = t % 7
    const lost = !answering && cycle > 4.8 && cycle < 6.6
    const panic = answering && since < 0 ? smooth((t - 0.8) / 1) : 0
    const flying = since >= 0

    const startY = CLERK.y
    const x = flying ? mix(CLERK.x, surfX, flight) : CLERK.x + Math.sin(t * 45) * panic * 3
    const y = flying
      ? mix(startY, 480, flight) - Math.sin(flight * Math.PI) * 60 + (landed > 0 ? Math.sin(t * 3.4) * 8 - Math.exp(-landed * 4) * Math.sin(landed * 14) * 18 : 0)
      : startY + (1 - back((t - 0.05) / 0.55)) * 260 * (answering ? 0 : 1) + (lost ? -Math.sin(clamp((cycle - 4.8) / 0.35) * Math.PI) * 14 : 0)
    const spin = flying ? smooth(flight) * 424 + (landed > 0 ? Math.sin(t * 2.2) * 6 : 0) : Math.sin(t * 1.3) * 1.5 + panic * Math.sin(t * 9) * 4
    clerk.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${spin}) scale(${CLERK.s})`)

    counting.current?.setAttribute('visibility', flying ? 'hidden' : 'visible')
    cheering.current?.setAttribute('visibility', flying ? 'visible' : 'hidden')

    const speed = answering ? 0.13 : 0.32
    const jab = lost ? 0 : Math.max(Math.sin((t / speed) * Math.PI * 2), 0)
    const scan = Math.sin(t * 1.9) * 13
    pencil.current?.setAttribute('transform', `translate(32 -6) rotate(${lost ? 52 : -8 + scan - jab * 7})`)

    const shown = answering ? Math.min(Math.floor(t / 0.13), 15) : Math.min(Math.floor(cycle / 0.32), 15)
    marks.current.forEach((mark, i) => mark?.setAttribute('visibility', i < shown && (answering || cycle < 6.6) ? 'inherit' : 'hidden'))
    cross.current?.setAttribute('stroke-dashoffset', `${1 - (lost ? smooth((cycle - 5.4) / 0.6) : 0)}`)
    cross.current?.setAttribute('visibility', lost && cycle > 5.4 ? 'inherit' : 'hidden')

    const shocked = lost || panic > 0.3
    pupils.current?.setAttribute('transform', `translate(${shocked ? Math.sin(t * 13) * 2.5 : 3 + scan * 0.2} ${shocked ? 0 : 1})`)
    worried.current?.setAttribute('visibility', !flying && shocked ? 'inherit' : 'hidden')
    grin.current?.setAttribute('visibility', !flying && shocked ? 'hidden' : 'inherit')
    sweat.current?.setAttribute('visibility', !flying && shocked ? 'inherit' : 'hidden')
    sweat.current?.setAttribute('transform', `translate(0 ${((t * 1.5) % 1) * 18})`)

    const enter = answering ? 1 : back((t - 0.05) / 0.55)
    crate.current?.setAttribute('transform', `translate(${CLERK.x + Math.sin(t * 40) * panic * 2} ${726 + (1 - enter) * 260})`)

    sheets.current.forEach((sheet, i) => {
      const age = since - i * 0.03
      const vx = -210 + i * 95
      const sx = CLERK.x + vx * (1 - Math.exp(-age * 1.6)) + Math.sin(age * 4 + i) * 18
      const sy = 520 - (170 + (i % 3) * 40) * (1 - Math.exp(-age * 2.6)) + age * age * 45
      sheet?.setAttribute('visibility', age > 0 && sy < 780 ? 'visible' : 'hidden')
      sheet?.setAttribute('transform', `translate(${sx} ${sy}) rotate(${Math.sin(age * 3 + i * 2) * 50}) scale(${Math.cos(age * 5 + i) * 0.35 + 0.65} 1)`)
    })

    confetti.current.forEach((piece, i) => {
      const age = since - (i % 10) * 0.05
      const p = (age * (0.2 + (i % 4) * 0.025) + ((i * 37) % 100) / 260) % 1
      const cx = 110 + ((i * 211) % 1390) + Math.sin(t * 2 + i) * 16
      piece?.setAttribute('visibility', age > 0 ? 'visible' : 'hidden')
      piece?.setAttribute('transform', `translate(${cx} ${410 + p * 320}) rotate(${t * 140 + i * 40}) scale(1 ${Math.cos(t * 5 + i)})`)
      piece?.setAttribute('opacity', `${Math.min(Math.sin(p * Math.PI) * 2, 1)}`)
    })
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={crate} transform={`translate(${CLERK.x} 986)`}>
        <rect x={-72} y={-80} width={144} height={80} rx={9} fill="#c98a55" stroke="#fff4df" strokeWidth={5} />
        <path d="M -60 -66 L 60 -14 M -60 -14 L 60 -66" stroke="#9c6238" strokeWidth={11} />
        <path d="M -66 -68 H 66 M -66 -12 H 66" stroke="#e0a66e" strokeWidth={13} strokeLinecap="round" />
        {[-58, 58].map((nx) => (
          <g key={nx} fill="#1d1238">
            <circle cx={nx} cy={-68} r={3.5} />
            <circle cx={nx} cy={-12} r={3.5} />
          </g>
        ))}
      </g>

      {SPOTS.map((spot, i) => (
        <g key={i} ref={(el) => { people.current[i] = el }} visibility="hidden">
          <Person seed={spot.seed} armRef={(side, el) => { arms.current[i * 2 + (side + 1) / 2] = el }} />
        </g>
      ))}

      <g ref={clerk} transform={`translate(${CLERK.x} 800)`}>
        <g stroke="#fff4df" strokeWidth={4} strokeLinejoin="round">
          <path d="M -27 40 H -5 V 92 H -27 Z M 5 40 H 27 V 92 H 5 Z" fill="#493379" />
          <path d="M -36 101 Q -36 86 -20 87 L -5 89 V 101 Z M 36 101 Q 36 86 20 87 L 5 89 V 101 Z" fill="#1d1238" />
          <path d="M -40 56 L -33 -8 Q -28 -30 0 -30 Q 28 -30 33 -8 L 40 56 Q 0 68 -40 56 Z" fill="#8fa8ff" />
        </g>
        <path d="M 14 -26 Q 29 -22 33 -8 L 40 56 Q 28 60 18 61 Z" fill="#6c85dc" />
        <path d="M -13 -28 L 0 -6 L 13 -28 Z" fill="#fff4df" />
        <path d="M 0 -22 L -15 -31 V -13 Z M 0 -22 L 15 -31 V -13 Z" fill="#f0587c" stroke="#f0587c" strokeWidth={3} strokeLinejoin="round" />
        <circle cy={18} r={4} fill="#1d1238" />
        <circle cy={38} r={4} fill="#1d1238" />

        <circle cy={-64} r={38} fill="#ffd2b0" stroke="#1d1238" strokeWidth={3} />
        <path d="M -37 -72 Q -56 -66 -46 -52 Q -50 -40 -34 -44 Z M 37 -72 Q 56 -66 46 -52 Q 50 -40 34 -44 Z" fill="#d9d3ea" />
        <path d="M -38 -84 Q -34 -116 0 -114 Q 34 -116 38 -84 Q 0 -94 -38 -84 Z" fill="#2f9c86" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
        <path d="M -44 -83 Q 0 -101 44 -83 Q 26 -76 0 -80 Q -26 -76 -44 -83 Z" fill="#4cc9b0" stroke="#1d1238" strokeWidth={3} />
        <g fill="#fff4df" stroke="#1d1238" strokeWidth={4.5}>
          <circle cx={-16} cy={-62} r={14} />
          <circle cx={16} cy={-62} r={14} />
          <path d="M -3 -64 Q 0 -67 3 -64" fill="none" />
        </g>
        <g ref={pupils} fill="#1d1238">
          <circle cx={-16} cy={-62} r={5.5} />
          <circle cx={16} cy={-62} r={5.5} />
        </g>
        <ellipse cy={-47} rx={6} ry={5} fill="#f4a98a" />
        <path ref={grin} d="M -12 -38 Q 0 -27 12 -38" fill="none" stroke="#1d1238" strokeWidth={4.5} strokeLinecap="round" />
        <g ref={worried} visibility="hidden">
          <ellipse cy={-34} rx={9} ry={8} fill="#1d1238" />
          <path d="M -30 -81 L -8 -76 M 30 -81 L 8 -76" stroke="#1d1238" strokeWidth={4} strokeLinecap="round" />
        </g>
        <g ref={sweat} visibility="hidden" fill="#8fa8ff" stroke="#fff4df" strokeWidth={3}>
          <path d="M 52 -92 Q 66 -72 56 -67 Q 44 -68 52 -92 Z" />
          <path d="M -54 -82 Q -42 -64 -52 -59 Q -63 -61 -54 -82 Z" />
        </g>

        <g ref={counting}>
          <g ref={pencil} transform="translate(32 -6)">
            <path d="M 0 0 L 42 -2" stroke="#fff4df" strokeWidth={23} strokeLinecap="round" />
            <path d="M 0 0 L 42 -2" stroke="#8fa8ff" strokeWidth={16} strokeLinecap="round" />
            <path d="M 46 -10 L 92 -10 L 92 4 L 46 4 Z" fill="#ffb443" stroke="#1d1238" strokeWidth={3} />
            <path d="M 92 -10 L 111 -3 L 92 4 Z" fill="#f4c49c" stroke="#1d1238" strokeWidth={3} strokeLinejoin="round" />
            <path d="M 104 -6 L 111 -3 L 104 0 Z" fill="#1d1238" />
            <rect x={36} y={-10} width={11} height={14} rx={3} fill="#f0587c" stroke="#1d1238" strokeWidth={3} />
            <circle cx={52} cy={2} r={11} fill="#ffd2b0" stroke="#1d1238" strokeWidth={3} />
          </g>
          <g transform="translate(-50 20) rotate(-7)">
            <rect x={-40} y={-44} width={76} height={100} rx={8} fill="#c98a55" stroke="#1d1238" strokeWidth={4} />
            <rect x={-33} y={-30} width={62} height={80} rx={3} fill="#fff4df" />
            <rect x={-19} y={-52} width={34} height={17} rx={6} fill="#d9d3ea" stroke="#1d1238" strokeWidth={3} />
            <g stroke="#1d1238" strokeWidth={4} strokeLinecap="round">
              {TALLY.map((d, i) => (
                <path key={i} ref={(el) => { marks.current[i] = el }} d={d} visibility="hidden" />
              ))}
            </g>
            <path ref={cross} d="M -28 -24 L 23 44 M 23 -24 L -28 44" fill="none" stroke="#f0587c" strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} visibility="hidden" />
          </g>
          <circle cx={-18} cy={28} r={11} fill="#ffd2b0" stroke="#1d1238" strokeWidth={3} />
        </g>

        <g ref={cheering} visibility="hidden">
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M 26 -12 Q 62 -18 66 -62" fill="none" stroke="#fff4df" strokeWidth={24} strokeLinecap="round" />
              <path d="M 26 -12 Q 62 -18 66 -62" fill="none" stroke="#8fa8ff" strokeWidth={16} strokeLinecap="round" />
              <circle cx={67} cy={-72} r={13} fill="#ffd2b0" stroke="#1d1238" strokeWidth={3} />
            </g>
          ))}
        </g>
      </g>

      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} ref={(el) => { sheets.current[i] = el }} visibility="hidden">
          <rect x={-20} y={-26} width={40} height={52} rx={4} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
          <path d="M -12 -12 H 12 M -12 0 H 12 M -12 12 H 4" stroke="#493379" strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}

      {Array.from({ length: 36 }, (_, i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={-6} y={-10} width={12} height={20} rx={3} fill={COATS[i % 5]} visibility="hidden" />
      ))}
    </svg>
  )
}
