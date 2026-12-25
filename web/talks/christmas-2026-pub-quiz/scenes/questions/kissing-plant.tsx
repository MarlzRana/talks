import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.9, 0.035, 400, 1600)
    ;[8, 10].forEach((d, i) => musicBox(v, d, 0.8 + i * 0.18, 0.06))
    pluck(v, 0, 1.7, 0.11)
    pluck(v, 2, 2.05, 0.11)
  },
  answer: (v) => {
    ;[0.2, 0.38, 0.56].forEach((at, i) => pluck(v, 2 + i, at, 0.08))
    air(v, 0.8, 0.45, 0.045, 700, 2800)
    ;[10, 12, 13].forEach((d, i) => musicBox(v, d, 0.95 + i * 0.09, 0.07))
    ;[-5, -4].forEach((d) => pluck(v, d, 1.65, 0.14))
    pluck(v, 3, 1.95, 0.09)
    pluck(v, 5, 2.15, 0.09)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [0, 2, 3], revealAt, 0.028, 2.2)
    jingle(v, revealAt + 0.1, 5, 0.13, 0.03)
    ;[8, 10, 12].forEach((d, i) => musicBox(v, d, 3.3 + i * 0.2, 0.06))
  },
}

const CX = 800
const BODY_Y = 655
const ROBIN_Y = 436

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const bump = (t: number, from: number, to: number) => Math.sin(span(t, from, to) * Math.PI)

function track(t: number, keys: [number, number][]) {
  let value = keys[0]![1]
  for (let i = 1; i < keys.length; i++) {
    const [from] = keys[i - 1]!
    const [to, next] = keys[i]!
    value += (next - value) * smooth(span(t, from, to))
  }
  return value
}

const HOPS = [[0.2, 310, 250], [1.4, 250, 190], [3.8, 190, 250], [4.4, 250, 310]] as const

function shuffle(c: number) {
  let d = 310
  let lift = 0
  let squash = 0
  for (const [at, from, to] of HOPS) {
    if (c < at) break
    d = from + (to - from) * smooth(span(c, at, at + 0.5))
    lift = bump(c, at, at + 0.5) * 30
    squash = bump(c, at + 0.5, at + 0.75) * 0.08 - bump(c, at, at + 0.5) * 0.04
  }
  return { d, lift, squash }
}

const HEART = 'M0 14C-30 -6 -20 -28 -8 -24Q0 -21 0 -12Q0 -21 8 -24C20 -28 30 -6 0 14Z'
const LEAF = 'M0 0C12 -6 24 -22 66 -16Q80 -10 70 3C46 22 18 10 0 0Z'

const LEAVES = [
  { x: 0, y: 22, a: 8, s: 0.95 }, { x: 0, y: 22, a: 172, s: 0.95 },
  { x: -20, y: 52, a: 108, s: 0.85 }, { x: -20, y: 52, a: 156, s: 0.9 },
  { x: 20, y: 52, a: 24, s: 0.9 }, { x: 20, y: 52, a: 72, s: 0.85 },
]
const BERRIES = [[-9, 30], [9, 32], [0, 45], [-28, 59], [-13, 66], [27, 60], [13, 68]] as const

const FLAKES = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 263) % 1600,
  y: (i * 151) % 760,
  r: 3 + (i % 3) * 1.5,
  speed: 14 + (i % 5) * 5,
}))

type Parts = Record<string, SVGElement | null>

function Snowman({ id, set }: { id: number; set: (key: string) => (el: SVGElement | null) => void }) {
  const scarf = id ? '#4cc9b0' : '#f0587c'
  const scarfShade = id ? '#2f9c86' : '#d13a60'
  return (
    <g ref={set(`man${id}`)}>
      <path d="M-62 -18L-112 -52M-92 -38L-96 -66M-92 -38L-118 -36" fill="none" stroke="#b57b55" strokeWidth={10} strokeLinecap="round" />
      <circle r={80} fill="#fff4df" />
      <path d="M-66 45A80 80 0 0 0 80 0A80 80 0 0 1 20 77Q-35 88 -66 45Z" fill="#cfd6fa" />
      {[-22, 8, 38].map((y) => (
        <circle key={y} cx={34} cy={y} r={9} fill="#35245f" />
      ))}
      <g ref={set(`head${id}`)}>
        <circle r={62} fill="#fff4df" />
        <path d="M-55 28A62 62 0 0 0 62 0A62 62 0 0 1 10 58Q-30 66 -55 28Z" fill="#cfd6fa" />
        <g ref={set(`face${id}`)}>
          <ellipse ref={set(`blush${id}`)} cx={6} cy={16} rx={17} ry={11} fill="#f0587c" />
          <g ref={set(`open${id}`)} fill="#1d1238">
            <circle cx={12} cy={-16} r={9} />
            <circle cx={43} cy={-18} r={9} />
            <circle cx={15} cy={-19} r={3} fill="#fff4df" />
            <circle cx={46} cy={-21} r={3} fill="#fff4df" />
          </g>
          <path ref={set(`shut${id}`)} d="M-6 -14Q4 -26 14 -14M27 -16Q37 -28 47 -16" fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" opacity={0} />
          <g ref={set(`smile${id}`)} fill="#1d1238">
            {[[14, 27], [25, 35], [38, 37], [49, 32]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r={5} />
            ))}
          </g>
          <ellipse ref={set(`pucker${id}`)} cx={50} cy={29} rx={9} ry={11} fill="#f0587c" stroke="#d13a60" strokeWidth={4} opacity={0} />
        </g>
        <g ref={set(`nose${id}`)}>
          <path d="M0 -12Q30 -9 55 -1Q60 2 54 4Q28 12 0 12Q-8 0 0 -12Z" fill="#ff9436" />
          <path d="M2 12Q28 12 54 4Q30 6 2 3Z" fill="#e0701c" />
          <path d="M17 -8L14 0M33 -5L31 2" stroke="#e0701c" strokeWidth={3} strokeLinecap="round" />
        </g>
        <g ref={set(`hat${id}`)}>
          {id ? (
            <g>
              <path d="M-50 -37C-52 -100 -10 -112 16 -102Q48 -90 48 -43Q0 -62 -50 -37Z" fill="#ffb443" />
              <path d="M-22 -97Q-32 -77 -30 -55M8 -103Q4 -80 8 -57" fill="none" stroke="#e08f2a" strokeWidth={8} strokeLinecap="round" />
              <path d="M-52 -36Q-2 -66 50 -43" fill="none" stroke="#f0587c" strokeWidth={18} strokeLinecap="round" />
              <circle cx={-6} cy={-108} r={19} fill="#fff4df" stroke="#cfd6fa" strokeWidth={5} />
            </g>
          ) : (
            <g transform="translate(-6 -50) rotate(-10)">
              <rect x={-37} y={-68} width={74} height={68} rx={8} fill="#1d1238" stroke="#8fa8ff" strokeWidth={5} />
              <rect x={-35} y={-24} width={70} height={16} fill="#4cc9b0" />
              <rect x={-58} y={-7} width={116} height={16} rx={8} fill="#1d1238" stroke="#8fa8ff" strokeWidth={5} />
              <path d="M-24 -57V-36" stroke="#8fa8ff" strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
      <g ref={set(`tail${id}`)}>
        <path d="M-34 -55Q-62 -28 -60 14L-32 18Q-34 -22 -10 -48Z" fill={scarfShade} />
        <path d="M-55 15V29M-46 17V31M-37 18V32" stroke={scarfShade} strokeWidth={6} strokeLinecap="round" />
      </g>
      <path d="M-50 -63Q0 -39 50 -63Q62 -50 52 -40Q0 -13 -52 -40Q-62 -52 -50 -63Z" fill={scarf} />
      <g ref={set(`arm${id}`)}>
        <path d="M58 -12L106 -30M87 -23L100 -48M87 -23L112 -14" fill="none" stroke="#b57b55" strokeWidth={10} strokeLinecap="round" />
      </g>
    </g>
  )
}

export default function KissingPlantScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const parts = useRef<Parts>({})
  const set = (key: string) => (el: SVGElement | null) => {
    parts.current[key] = el
  }

  useFrame((t) => {
    const put = (key: string, name: string, value: string | number) => parts.current[key]?.setAttribute(name, String(value))
    const since = answering ? t - revealAt : -1
    const kissed = since >= 0

    for (const id of [0, 1]) {
      const side = id ? 1 : -1
      let d: number
      let lift = 0
      let squash = 0
      let lean = 0
      let tilt = 0
      let look = 1
      let shut = false
      let pucker = false
      let blush = 0.75
      let drop = 0

      if (answering) {
        d = track(t, [[0, 250], [1.3, 250], [1.65, 80], [1.9, 122], [2.15, 122], [2.4, 69]])
        lift = bump(t, 1.0 + id * 0.08, 1.35 + id * 0.08) * 18
        squash = bump(t, 1.62, 1.85) * 0.09 + (kissed ? Math.sin(since * 20) * 0.08 * Math.exp(-since * 4) : 0)
        lean = track(t, [[1.3, 0], [1.6, 2], [1.65, 0], [2.15, -3], [2.4, 4]])
        tilt = track(t, [[0.95, 0], [1.2, -20], [1.35, -20], [1.55, 0], [1.9, 0], [2.2, id ? 8 : -10]])
        drop = track(t, [[1.9, 0], [2.2, id ? -7 : 7]])
        const peck = kissed && since > 1.6 ? bump((since - 1.6) % 3.2, 0, 0.5) : 0
        d += peck * 12
        shut = (t > 1.65 && t < 1.95) || t > 2.25
        pucker = t > 1.95
        blush = 0.75 + 0.25 * span(t, 1.65, 2.4)
      } else {
        const c = (Math.max(0, t - 1) - id * 0.35 + 6.4) % 6.4
        const hop = shuffle(t < 1 + id * 0.35 ? 0 : c)
        const enter = 1 - (1 - span(t, id * 0.1, 0.9 + id * 0.1)) ** 3
        d = 1200 + (hop.d - 1200) * enter
        lift = hop.lift + bump(t % 0.3, 0, 0.3) * 16 * (1 - enter)
        squash = hop.squash
        look = t < 1 ? 1 : 1 - 2 * smooth(span(c, 3, 3.45)) + 2 * smooth(span(c, 5.2, 5.65))
        tilt = track(c, [[2.1, 0], [2.4, -17], [2.7, -17], [2.95, 0], [3.1, 0], [3.5, 9], [5.2, 9], [5.6, 0]])
        shut = (t + id * 1.7) % 3.4 < 0.14
        blush = 0.45 + 0.55 * clamp((310 - hop.d) / 120)
      }

      const breathe = Math.sin(t * 2.2 + id * 2) * 0.012
      const sway = kissed ? Math.sin(since * 1.6) * 6 * clamp(since) : 0
      const melt = kissed ? smooth(span(since, 0.8, 4)) * 0.04 : 0
      put(`man${id}`, 'transform',
        `translate(${CX + side * d + sway} ${BODY_Y - lift + 78}) scale(${-side} 1) rotate(${lean}) scale(${1 + squash + melt} ${1 - squash - melt + breathe}) translate(0 -78)`)
      put(`head${id}`, 'transform', `translate(0 ${-108 + drop}) rotate(${tilt})`)
      put(`face${id}`, 'transform', `translate(${(look - 1) * 27} 0)`)
      put(`nose${id}`, 'transform', `translate(${look * 28} 4) scale(${(look < 0 ? -1 : 1) * Math.max(0.2, Math.abs(look))} 1)`)
      put(`open${id}`, 'opacity', shut ? 0 : 1)
      put(`shut${id}`, 'opacity', shut ? 1 : 0)
      put(`smile${id}`, 'opacity', pucker ? 0 : 1)
      put(`pucker${id}`, 'opacity', pucker ? 1 : 0)
      put(`blush${id}`, 'opacity', blush)

      const toss = kissed ? back(span(since, 0, 0.45)) : 0
      const hatLift = kissed ? bump(since, 0, 0.7) * 34 : lift * 0.25
      put(`hat${id}`, 'transform', `translate(${-22 * toss} ${-hatLift - 6 * toss}) rotate(${-17 * toss} 0 -55)`)
      put(`tail${id}`, 'transform', `rotate(${Math.sin(t * 2.4 + id) * 4 + lift * 0.5} -26 -52)`)
      put(`arm${id}`, 'transform', `rotate(${(kissed ? -34 * back(span(since, 0, 0.5)) : Math.sin(t * 2 + id) * 5)} 58 -12)`)
    }

    const fly = answering ? 1 : back(span(t, 0.2, 1.1))
    const flutter = kissed ? bump(since, 0, 0.6) * -10 : 0
    const rise = answering ? 46 * smooth(span(t, 1.8, 2.3)) : 0
    const robinY = ROBIN_Y + Math.sin(t * 3.2) * 5 - (1 - fly) * 500 - rise + flutter
    put('robin', 'transform', `translate(${CX + Math.sin(t * 1.3) * 7} ${robinY})`)
    put('wing', 'transform', `rotate(${Math.sin(t * 17) * 34 + 8} 4 -4)`)

    const burst = answering ? span(t, 0.85, 1.15) : 0
    const wiggle = answering
      ? Math.sin(t * 34) * 15 * span(t, 0.1, 0.8)
      : Math.sin(t * 1.9) * 5 + Math.sin(t * 30) * 9 * bump(t % 4.3, 2.4, 3)
    put('sack', 'transform', `translate(0 18) rotate(${wiggle}) scale(${1 + burst * 0.5})`)
    put('sack', 'opacity', 1 - burst)

    const grow = burst > 0 ? back(span(t, 0.85, 1.35)) : 0
    const swing = Math.sin(t * 2.3) * 5 + (answering ? Math.sin((t - 0.85) * 11) * 22 * Math.exp(-Math.max(0, t - 0.85) * 2.2) : 0)
    put('sprig', 'transform', `translate(0 18) rotate(${swing}) scale(${grow})`)
    put('sprig', 'opacity', grow > 0 ? 1 : 0)

    for (let i = 0; i < 10; i++) {
      const p = answering ? span(t, 0.85, 1.6) : 0
      const a = (i / 10) * Math.PI * 2 + 0.3
      const r = 30 + 150 * (1 - (1 - p) ** 2)
      put(`scrap${i}`, 'transform', `translate(${CX + Math.cos(a) * r} ${ROBIN_Y + 56 + Math.sin(a) * r * 0.6 + p * p * 90}) rotate(${p * 400 + i * 40})`)
      put(`scrap${i}`, 'opacity', p > 0 && p < 1 ? 1 - p * p : 0)
    }

    const bonk = answering ? span(t, 1.62, 2.0) : 0
    put('bonk', 'transform', `translate(${CX} 552) scale(${0.6 + 0.5 * back(clamp(bonk * 2))})`)
    put('bonk', 'opacity', bonk > 0 && bonk < 1 ? 1 - bonk ** 3 : 0)

    for (let i = 0; i < 14; i++) {
      const first = i < 8
      const age = first ? since : since - 0.9 - (i - 8) * 0.55
      const p = !kissed || age < 0 ? -1 : first ? age / 1.5 : (age % 3.3) / 2.6
      const side = i % 2 ? 1 : -1
      const reach = first ? 150 + (i >> 1) * 85 : 170 + (i % 3) * 70
      const ease = 1 - (1 - clamp(p)) ** 2
      const x = CX + side * (30 + reach * ease) + Math.sin(age * 3 + i) * 10
      const y = 550 - ease * (first ? 40 + ((i >> 1) % 3) * 45 : 125) + (first ? p * p * 40 : 0)
      const size = (first ? 1.5 - (i % 3) * 0.2 : 0.9 + (i % 3) * 0.2) * back(clamp(p * 4))
      put(`heart${i}`, 'transform', `translate(${x} ${y}) rotate(${side * 14 + Math.sin(age * 2 + i) * 10}) scale(${p >= 0 ? size : 0})`)
      put(`heart${i}`, 'opacity', p >= 0 && p <= 1 ? 1 - p ** 3 : 0)
    }

    const puddle = kissed ? smooth(span(since, 0.8, 4)) : 0
    put('puddle', 'transform', `translate(${CX} 734) scale(${puddle})`)

    FLAKES.forEach((f, i) => {
      put(`flake${i}`, 'transform', `translate(${f.x + Math.sin(t * 0.7 + i) * 22} ${((f.y + t * f.speed) % 780) - 20})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g fill="#fff4df" opacity={0.28}>
        {FLAKES.map((f, i) => (
          <circle key={i} ref={set(`flake${i}`)} r={f.r} transform={`translate(${f.x} ${f.y})`} />
        ))}
      </g>

      <path d="M-400 752Q100 712 520 732Q800 744 1080 730Q1500 708 2000 750V762Q800 748 -400 764Z" fill="#493379" />
      {[[150, 1.1], [285, 0.72], [1330, 0.82], [1400, 0.56]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 732) scale(${s})`}>
          <rect x={-13} y={-24} width={26} height={30} rx={6} fill="#b57b55" />
          <path d="M0 -205L48 -138H25L68 -82H40L86 -22Q0 -4 -86 -22L-40 -82H-68L-25 -138H-48Z" fill="#2f9c86" stroke="#2f9c86" strokeWidth={14} strokeLinejoin="round" />
          <path d="M0 -205L48 -138H25L68 -82H40L86 -22Q45 -13 0 -13Z" fill="#257f6e" />
          <path d="M0 -209L28 -170Q14 -162 4 -174Q-9 -159 -28 -170Z" fill="#fff4df" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
          <path d="M-58 -78Q-40 -86 -24 -82M24 -134Q34 -136 40 -134M40 -76Q52 -78 62 -76" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}

      <g ref={set('puddle')} transform="scale(0)">
        <ellipse rx={250} ry={17} fill="#8fa8ff" />
        <path d="M-222 -1Q-190 -9 -150 -11M165 9Q200 8 222 2" fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
      </g>

      <Snowman id={0} set={set} />
      <Snowman id={1} set={set} />

      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} ref={set(`scrap${i}`)} x={-12} y={-9} width={24} height={18} rx={4} fill={i % 3 ? '#d9a06a' : '#fff4df'} opacity={0} />
      ))}

      <g ref={set('robin')} transform={`translate(${CX} -100)`}>
        <g ref={set('sprig')} opacity={0}>
          <path d="M0 0V24M0 20L-20 52M0 20L20 52" fill="none" stroke="#b9d66a" strokeWidth={9} strokeLinecap="round" />
          {LEAVES.map((l, i) => (
            <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.a}) scale(${l.s})`}>
              <path d={LEAF} fill="#8fd46c" stroke="#3f8f52" strokeWidth={4} strokeLinejoin="round" />
              <path d="M6 1Q34 -1 60 -6" fill="none" stroke="#3f8f52" strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
          {BERRIES.map(([x, y]) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
              <circle r={10.5} fill="#fffdf6" stroke="#8fa8ff" strokeWidth={3} />
              <circle cx={-3} cy={-3} r={3} fill="#cfd6fa" />
            </g>
          ))}
          <path d="M0 12C-14 -6 -38 0 -32 15Q-24 26 0 12C14 -6 38 0 32 15Q24 26 0 12ZM-3 14L-18 38L-4 34ZM3 14L18 38L4 34Z" fill="#f0587c" stroke="#d13a60" strokeWidth={4} strokeLinejoin="round" />
          <circle cy={12} r={8} fill="#d13a60" />
        </g>
        <g ref={set('sack')}>
          <path d="M0 0V16" stroke="#fff4df" strokeWidth={5} />
          <path d="M-13 24L-24 10Q0 18 24 10L13 24C46 34 56 76 40 92Q0 108 -40 92C-56 76 -46 34 -13 24Z" fill="#d9a06a" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M22 36C48 54 52 82 36 90Q18 98 -2 96C30 82 36 62 22 36Z" fill="#b97f4d" />
          <path d="M-16 24H16" stroke="#f0587c" strokeWidth={9} strokeLinecap="round" />
          <path d="M-28 58Q-27 45 -18 38" fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
        </g>

        <path d="M-22 -2L-58 -18L-54 8Z" fill="#8a5a43" stroke="#8a5a43" strokeWidth={8} strokeLinejoin="round" />
        <path d="M-6 16L-3 24M11 16L5 24" stroke="#ffb443" strokeWidth={5} strokeLinecap="round" />
        <ellipse cy={-5} rx={34} ry={27} fill="#a9714b" stroke="#fff4df" strokeWidth={4} />
        <path d="M32 -12C36 14 14 24 -8 21C6 14 6 -12 20 -20Z" fill="#ff7048" />
        <circle cx={17} cy={-14} r={5.5} fill="#1d1238" />
        <circle cx={19} cy={-16} r={1.8} fill="#fff4df" />
        <path d="M31 -15L50 -9L31 -2Z" fill="#ffb443" stroke="#ffb443" strokeWidth={4} strokeLinejoin="round" />
        <g ref={set('wing')}>
          <path d="M8 -8C-4 -32 -32 -34 -46 -22Q-28 8 8 -8Z" fill="#8a5a43" stroke="#fff4df" strokeWidth={3} strokeLinejoin="round" />
        </g>
      </g>

      <g ref={set('bonk')} opacity={0} stroke="#ffb443" strokeWidth={11} strokeLinecap="round">
        <path d="M-10 -34L-22 -62M10 -34L22 -62M-10 34L-22 62M10 34L22 62M0 -38V-70M0 38V70" />
      </g>

      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} ref={set(`heart${i}`)} d={HEART} fill={i % 3 === 2 ? '#ff93ad' : '#f0587c'} stroke="#fff4df" strokeWidth={3} opacity={0} />
      ))}
    </svg>
  )
}
