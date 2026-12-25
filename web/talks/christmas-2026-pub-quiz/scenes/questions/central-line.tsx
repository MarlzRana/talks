import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.6

const DASH_AT = 1.15
const HIT_AT = 1.98

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1, 0.035, 400, 1600)
    ;[0, 2, 3, 5].forEach((d, i) => pluck(v, d, 0.5 + i * 0.14, 0.1))
    ;[10, 8].forEach((d, i) => musicBox(v, d, 1.35 + i * 0.18, 0.06))
  },
  answer: (v) => {
    air(v, 0.15, 0.45, 0.04, 500, 2000)
    ;[-3, -5].forEach((d, i) => pluck(v, d, 0.65 + i * 0.07, 0.13))
    air(v, DASH_AT, revealAt - DASH_AT, 0.045, 350, 2600)
    ;[0, 2, 3, 5, 7, 8].forEach((d, i) => pluck(v, d, DASH_AT + 0.1 + i * 0.14, 0.09))
    ;[10, 13].forEach((d, i) => musicBox(v, d, HIT_AT + i * 0.08, 0.1))
    ;[0, 1, 2, 3].forEach((i) => air(v, HIT_AT + 0.05 + i * 0.13, 0.11, 0.045, 1600, 700, 2))
    pad(v, [0, 2, 3, 5], revealAt, 0.035, 2.2)
    ;[5, 7, 8, 10].forEach((d, i) => bell(v, d, revealAt + i * 0.03, 0.09))
    ;[-2, -3].forEach((d, i) => pluck(v, d, revealAt + 1 + i * 0.22, 0.1))
  },
}

const LINE = 590
const FEET = LINE - 18
const START = 380
const STOP = 1400
const PIGEON = 1030

const RED = '#e8363d'
const GREY = '#aeabba'
const POTS = [
  { x: 520, fill: RED, shade: '#b8232f' },
  { x: 660, fill: '#3d7be0', shade: '#2b5cb0' },
  { x: 800, fill: '#2fae62', shade: '#22864a' },
  { x: 940, fill: '#ffd23f', shade: '#dca81e' },
]
const STOPS = [110, 590, 850, 1340]
const TICKS = [-150, 250, 470, 720, 970, 1200, 1480, 1660]
const DRIPS = [180, 440, 700, 910, 1240, 1420]
const BRANCHES = [
  { d: 'M -400 702 H 110 L 360 452 H 760 L 900 592 L 1030 722 H 2000', colour: '#817d96', stops: [[470, 452], [1200, 722]] },
  { d: 'M -400 448 H 200 L 434 682 H 1180 L 1322 540 L 1420 442 H 2000', colour: '#66617f', stops: [[270, 518], [1090, 682]] },
  { d: 'M 1020 725 V 660 L 1210 470 H 2000', colour: '#9995ab', stops: [[1020, 720], [1460, 470]] },
]

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const bump = (t: number, from: number, length: number) => Math.sin(Math.PI * clamp((t - from) / length))
const mix = (a: number, b: number, p: number) => a + (b - a) * p

export default function CentralLineScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clip = useId()
  const branches = useRef<(SVGPathElement | null)[]>([])
  const branchStops = useRef<(SVGGElement | null)[]>([])
  const base = useRef<SVGGElement>(null)
  const paint = useRef<SVGRectElement>(null)
  const stops = useRef<(SVGGElement | null)[]>([])
  const ticks = useRef<(SVGRectElement | null)[]>([])
  const drips = useRef<(SVGPathElement | null)[]>([])
  const pots = useRef<(SVGGElement | null)[]>([])
  const stream = useRef<SVGPathElement>(null)
  const splats = useRef<(SVGCircleElement | null)[]>([])
  const mouse = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const happy = useRef<SVGPathElement>(null)
  const tail = useRef<SVGPathElement>(null)
  const roller = useRef<SVGGElement>(null)
  const sleeve = useRef<SVGRectElement>(null)
  const pigeon = useRef<SVGGElement>(null)
  const neck = useRef<SVGGElement>(null)
  const lid = useRef<SVGPathElement>(null)
  const brow = useRef<SVGPathElement>(null)
  const feathers = useRef<(SVGPathElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const dash = answering ? smooth((t - DASH_AT) / (revealAt - DASH_AT)) : 0
    const enter = answering ? 1 : smooth(t / 1.1)

    BRANCHES.forEach((_, i) => {
      const drawn = answering ? 1 : smooth((t - i * 0.12) / 0.9)
      branches.current[i]?.setAttribute('stroke-dashoffset', `${1 - drawn}`)
      branchStops.current[i]?.setAttribute('opacity', `${answering ? 1 : smooth((t - 0.9 - i * 0.1) / 0.4)}`)
    })
    base.current?.setAttribute('transform', `translate(${-(1 - (answering ? 1 : smooth(t / 0.9))) * 2400} 0)`)

    const flick = answering ? smooth(since / 0.3) : 0
    const rollerX = mix(mix(-240, START, enter), STOP, dash)
    const left = mix(START, -600, dash)
    const right = mix(START + (STOP - START) * dash, 2300, flick)
    const painted = answering && t > DASH_AT
    paint.current?.setAttribute('x', `${left}`)
    paint.current?.setAttribute('width', `${painted ? right - left : 0}`)

    STOPS.forEach((x, i) => {
      const reached = painted && x < right
      const shown = answering ? 1 : back((t - 0.6 - i * 0.1) / 0.4)
      const pop = answering ? bump(t, revealAt + i * 0.08, 0.4) * 0.45 : 0
      stops.current[i]?.setAttribute('transform', `translate(${x} ${LINE}) scale(${shown * (1 + pop)})`)
      stops.current[i]?.setAttribute('stroke', reached ? RED : '#1d1238')
    })
    TICKS.forEach((x, i) => ticks.current[i]?.setAttribute('fill', painted && x > left && x < right ? RED : GREY))
    DRIPS.forEach((x, i) => {
      const length = answering ? smooth((since - 0.1 - (i % 3) * 0.25) / 1.4) * (16 + (i % 3) * 11) : 0
      drips.current[i]?.setAttribute('d', `M ${x} ${LINE + 14} v ${length}`)
      drips.current[i]?.setAttribute('opacity', `${length > 0 ? 1 : 0}`)
    })

    const turn = Math.floor(Math.max(t - 1.3, 0) / 1.5) % 4
    POTS.forEach((pot, i) => {
      let x = pot.x
      let y = 730
      let angle = 0
      let squash = 0
      if (!answering) {
        const arrive = back((t - 0.4 - i * 0.14) / 0.5)
        y += (1 - arrive) * 260
        const hopAge = t > 1.3 && turn === i ? (t - 1.3) % 1.5 : -1
        if (hopAge >= 0) {
          y -= bump(hopAge, 0.15, 0.55) * 34
          angle = bump(hopAge, 0.15, 0.55) * Math.sin(hopAge * 14) * 7
          squash = bump(hopAge, 0, 0.15) * 0.1 + bump(hopAge, 0.7, 0.2) * 0.12
        }
      } else if (i === 0) {
        const go = smooth((t - 0.15) / 0.5)
        const home = smooth((t - 1) / 0.55)
        const away = go - home
        x = mix(pot.x, START + 92, away)
        y = mix(730, 530, away) - bump(t, 0.15, 0.5) * 60 - bump(t, 1, 0.55) * 60
        angle = -118 * (smooth((t - 0.35) / 0.3) - smooth((t - 0.95) / 0.3))
        squash = bump(t, 1.55, 0.22) * 0.14
      } else {
        const sulk = smooth((t - 1.2 - i * 0.1) / 0.5)
        angle = sulk * (i - 1.6) * 6
        squash = sulk * 0.08 - bump(t, revealAt, 0.4) * 0.12
      }
      pots.current[i]?.setAttribute('transform', `translate(${x} ${y}) rotate(${angle} 0 -48) scale(${1 + squash * 0.6} ${1 - squash})`)
    })

    const pouring = answering ? smooth((t - 0.58) / 0.1) - smooth((t - 0.92) / 0.12) : 0
    stream.current?.setAttribute('opacity', `${pouring > 0 ? 1 : 0}`)
    stream.current?.setAttribute('stroke-width', `${pouring * 24}`)
    splats.current.forEach((splat, i) => {
      const age = answering ? t - 0.68 - (i % 3) * 0.05 : -1
      const vx = ((i * 73) % 11) * 34 - 170
      const vy = -110 - ((i * 37) % 90)
      splat?.setAttribute('cx', `${START + vx * age}`)
      splat?.setAttribute('cy', `${LINE - 20 + vy * age + 420 * age * age}`)
      splat?.setAttribute('visibility', age > 0 && age < 0.55 ? 'visible' : 'hidden')
    })

    const running = dash > 0 && dash < 1
    const windUp = answering ? bump(t, 0.85, 0.35) : 0
    const bob = running ? -Math.abs(Math.sin(t * 17)) * 9 : Math.sin(t * 2.4) * 2
    const lean = (running ? 9 * Math.sin(Math.PI * dash) : 0) - windUp * 9
    const cheer = answering ? bump(t, revealAt, 0.45) * 26 : 0
    mouse.current?.setAttribute('transform', `translate(${rollerX - 150 - windUp * 14} ${FEET + bob - cheer}) rotate(${lean})`)
    roller.current?.setAttribute('transform', `translate(${rollerX} ${LINE + (answering ? 0 : Math.sin(t * 2.4))})`)
    sleeve.current?.setAttribute('fill', answering && t > 0.7 ? RED : '#fff4df')

    const looking = !answering && t > 1.3
    const sheepish = answering && since > 0.8
    head.current?.setAttribute('transform', `translate(8 -100) rotate(${looking ? 8 + turn * 2 : sheepish ? -7 : Math.sin(t * 1.7) * 3})`)
    pupils.current?.setAttribute('transform', `translate(${looking ? 2 + turn : sheepish ? -5 : 3} ${looking ? 4 : 0})`)
    const grin = answering && since >= 0 && since < 0.8
    eyes.current?.setAttribute('visibility', grin || t % 3.4 < 0.12 ? 'hidden' : 'visible')
    happy.current?.setAttribute('visibility', grin || t % 3.4 < 0.12 ? 'visible' : 'hidden')
    tail.current?.setAttribute('transform', `rotate(${Math.sin(t * (running ? 14 : 2.2)) * 9} -36 -24)`)

    const flying = answering ? clamp((t - HIT_AT) / (revealAt - HIT_AT)) : 0
    const dyed = answering && t > HIT_AT
    const drop = answering ? 1 : clamp((t - 0.7) / 0.5)
    const height = Math.sin(Math.PI * flying) * 175 + (1 - drop * drop) * 700
    const land = answering ? bump(t, revealAt, 0.3) * 0.22 : bump(t, 1.2, 0.25) * 0.18
    pigeon.current?.setAttribute('transform', `translate(${PIGEON} ${FEET - height}) scale(${1 + land * 0.6} ${1 - land}) rotate(${flying < 1 ? -360 * smooth(flying) : 0} 0 -62)`)
    pigeon.current?.style.setProperty('--body', dyed ? RED : '#c3c6d6')
    pigeon.current?.style.setProperty('--wing', dyed ? '#b8232f' : '#8e91aa')
    pigeon.current?.style.setProperty('--neck', dyed ? '#f4636a' : '#7fb8b4')

    const peckCycle = t % 3.1
    const peck = !answering && t > 1.6 ? bump(peckCycle, 0.2, 0.3) + bump(peckCycle, 0.6, 0.3) : answering && t < HIT_AT ? bump(t, 0.9, 0.3) + bump(t, 1.4, 0.3) : 0
    const glare = answering && since > 0.55
    const lookDown = answering && since > 3 && (since - 3) % 4 < 1.1
    neck.current?.setAttribute('transform', `rotate(${peck * 58 + (lookDown ? 34 : 0)} 28 -68)`)
    lid.current?.setAttribute('visibility', glare && !lookDown ? 'visible' : 'hidden')
    brow.current?.setAttribute('visibility', glare && !lookDown ? 'visible' : 'hidden')

    feathers.current.forEach((feather, i) => {
      const age = answering ? t - HIT_AT - (i % 3) * 0.04 : -1
      const fall = clamp(age / 2.4)
      const side = i % 2 ? 1 : -1
      const x = PIGEON + side * (30 + i * 17) * smooth(age / 0.5) + Math.sin(age * 4 + i) * 14
      const y = FEET - 90 - Math.sin(Math.PI * clamp(age / 0.7)) * (60 + (i % 3) * 25) + fall * 170
      feather?.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.sin(age * 4 + i) * 45 + i * 40})`)
      feather?.setAttribute('opacity', `${age > 0 ? 1 - smooth((age - 1.7) / 0.7) : 0}`)
    })
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        {BRANCHES.map((branch, i) => (
          <path key={branch.d} ref={(el) => { branches.current[i] = el }} d={branch.d} pathLength={1} strokeDasharray="1 1" stroke={branch.colour} strokeWidth={15} />
        ))}
      </g>
      {BRANCHES.map((branch, i) => (
        <g key={branch.d} ref={(el) => { branchStops.current[i] = el }} fill="#271a4a" stroke={branch.colour} strokeWidth={6}>
          {branch.stops.map(([x, y]) => <circle key={x} cx={x} cy={y} r={11} />)}
        </g>
      ))}

      <clipPath id={clip}>
        <rect ref={paint} x={START} y={LINE - 60} width={0} height={120} />
      </clipPath>
      <g ref={base}>
        <rect x={-600} y={LINE - 23} width={2900} height={46} fill="#fff4df" />
        {TICKS.map((x, i) => (
          <g key={x}>
            <rect x={x - 12} y={LINE + 14} width={24} height={28} rx={5} fill="#fff4df" />
            <rect ref={(el) => { ticks.current[i] = el }} x={x - 7} y={LINE + 10} width={14} height={27} rx={3} fill={GREY} />
          </g>
        ))}
        <rect x={-600} y={LINE - 17} width={2900} height={34} fill={GREY} />
      </g>
      <g clipPath={`url(#${clip})`}>
        <rect x={-600} y={LINE - 17} width={2900} height={34} fill={RED} />
        <rect x={-600} y={LINE - 12} width={2900} height={6} fill="#ff6b6f" />
      </g>
      <g stroke={RED} strokeWidth={11} strokeLinecap="round">
        {DRIPS.map((x, i) => <path key={x} ref={(el) => { drips.current[i] = el }} opacity={0} />)}
      </g>
      {STOPS.map((x, i) => (
        <g key={x} ref={(el) => { stops.current[i] = el }} stroke="#1d1238" transform={`translate(${x} ${LINE}) scale(0)`}>
          <circle r={25} fill="#fff4df" strokeWidth={9} />
        </g>
      ))}

      <g ref={mouse} transform={`translate(-400 ${FEET})`}>
        <path ref={tail} d="M -34 -22 C -96 0 -130 -48 -96 -82" fill="none" stroke="#f2a7ae" strokeWidth={11} strokeLinecap="round" />
        <ellipse cx={-20} cy={-5} rx={22} ry={10} fill="#f2a7ae" />
        <ellipse cx={26} cy={-5} rx={22} ry={10} fill="#f2a7ae" />
        <path d="M -44 -12 Q -48 -88 2 -88 Q 48 -86 44 -12 Q 0 4 -44 -12 Z" fill="#d9ad88" />
        <path d="M -44 -44 L -20 -48 L -18 -66 L 24 -66 L 26 -48 L 44 -46 L 44 -12 Q 0 4 -44 -12 Z" fill="#4cc9b0" />
        <path d="M -30 -80 L -16 -62 M 30 -80 L 22 -62" stroke="#2f9c86" strokeWidth={9} strokeLinecap="round" />
        <rect x={-13} y={-40} width={28} height={18} rx={5} fill="#2f9c86" />
        <g ref={head} transform="translate(8 -100)">
          <circle cx={-34} cy={-26} r={29} fill="#d9ad88" />
          <circle cx={-34} cy={-26} r={17} fill="#f2a7ae" />
          <circle cx={20} cy={-40} r={27} fill="#d9ad88" />
          <circle cx={20} cy={-40} r={15} fill="#f2a7ae" />
          <path d="M -38 2 Q -36 -36 6 -34 Q 34 -28 62 2 Q 66 14 50 18 Q 20 38 -10 32 Q -38 26 -38 2 Z" fill="#e8c3a0" />
          <circle cx={60} cy={6} r={9} fill="#f0587c" />
          <g ref={eyes}>
            <circle cx={2} cy={-8} r={11} fill="#fff4df" />
            <circle cx={28} cy={-8} r={11} fill="#fff4df" />
            <g ref={pupils} fill="#1d1238">
              <circle cx={2} cy={-8} r={6} />
              <circle cx={28} cy={-8} r={6} />
            </g>
          </g>
          <path ref={happy} d="M -7 -6 q 9 -12 18 0 M 19 -6 q 9 -12 18 0" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" visibility="hidden" />
          <path d="M 24 20 Q 36 30 48 18" fill="none" stroke="#1d1238" strokeWidth={4} strokeLinecap="round" />
          <path d="M 40 8 L 82 -4 M 42 14 L 84 18" stroke="#fff4df" strokeWidth={3} strokeLinecap="round" />
          <path d="M -30 -24 Q -20 -58 12 -52 Q 30 -46 30 -30 Q 0 -38 -30 -24 Z" fill="#ffb443" />
          <path d="M 18 -36 Q 44 -42 52 -26 Q 34 -28 22 -26 Z" fill="#d88a2a" />
        </g>
        <path d="M 14 -68 Q 30 -38 56 -48" fill="none" stroke="#e8c3a0" strokeWidth={18} strokeLinecap="round" />
        <circle cx={58} cy={-49} r={12} fill="#e8c3a0" />
      </g>

      <g ref={roller} transform={`translate(-240 ${LINE})`}>
        <path d="M 0 -40 V -54 L -54 -63" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -52 -62 L -100 -70" stroke="#ffb443" strokeWidth={17} strokeLinecap="round" />
        <rect ref={sleeve} x={-23} y={-42} width={46} height={82} rx={17} fill="#fff4df" stroke="#1d1238" strokeWidth={5} />
        <path d="M -9 -26 V 24 M 8 -16 V 10" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" opacity={0.18} />
        <path d="M -16 -42 H 16 M -16 40 H 16" stroke="#8e91aa" strokeWidth={10} strokeLinecap="round" />
      </g>

      <path ref={stream} d={`M ${START + 58} 510 Q ${START + 6} 508 ${START} ${LINE - 36}`} fill="none" stroke={RED} strokeLinecap="round" opacity={0} />

      {POTS.map((pot, i) => (
        <g key={pot.x} ref={(el) => { pots.current[i] = el }} transform={`translate(${pot.x} 990)`}>
          <path d="M -46 -84 C -44 -136 44 -136 46 -84" fill="none" stroke="#fff4df" strokeWidth={6} />
          <path d="M -48 -86 L -42 -10 Q 0 10 42 -10 L 48 -86 Z" fill={pot.fill} stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M 20 -80 L 44 -82 L 39 -12 Q 30 -7 18 -5 Z" fill={pot.shade} />
          <ellipse cy={-86} rx={49} ry={14} fill={pot.fill} stroke="#fff4df" strokeWidth={7} />
          <path d="M -30 -76 Q -30 -44 -21 -44 Q -12 -44 -13 -62 Q -11 -74 2 -72 L 0 -78 Z" fill={pot.fill} stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
          <path d="M -37 -40 L -34 -20" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
        </g>
      ))}

      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} ref={(el) => { splats.current[i] = el }} r={6 + (i % 3) * 4} fill={RED} visibility="hidden" />
      ))}

      <g ref={pigeon} transform={`translate(${PIGEON} -300)`}>
        <path d="M -10 -28 L -14 -2 M 20 -28 L 18 -2 M -28 0 H 2 M 6 0 H 36" fill="none" stroke="#ffb443" strokeWidth={8} strokeLinecap="round" />
        <path d="M -50 -68 L -112 -80 Q -116 -58 -102 -42 L -46 -34 Z" style={{ fill: 'var(--wing)' }} stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
        <path d="M -68 -58 Q -52 -102 8 -96 Q 72 -88 62 -56 Q 46 -18 -4 -20 Q -52 -22 -68 -58 Z" style={{ fill: 'var(--body)' }} stroke="#1d1238" strokeWidth={4} />
        <path d="M -48 -68 Q -6 -88 24 -62 Q -4 -32 -70 -44 Q -54 -50 -48 -68 Z" style={{ fill: 'var(--wing)' }} stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
        <g ref={neck}>
          <path d="M 12 -80 Q 30 -100 24 -126 L 64 -122 Q 56 -92 62 -62 Q 34 -58 12 -80 Z" style={{ fill: 'var(--neck)' }} />
          <circle cx={44} cy={-126} r={29} style={{ fill: 'var(--body)' }} stroke="#1d1238" strokeWidth={4} />
          <path d="M 68 -134 L 100 -120 L 68 -112 Z" fill="#ffb443" stroke="#ffb443" strokeWidth={5} strokeLinejoin="round" />
          <circle cx={70} cy={-132} r={7} fill="#fff4df" />
          <circle cx={50} cy={-132} r={12} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
          <circle cx={54} cy={-130} r={6} fill="#1d1238" />
          <path ref={lid} d="M 37 -134 A 13 13 0 0 1 63 -134 Z" style={{ fill: 'var(--wing)' }} visibility="hidden" />
          <path ref={brow} d="M 34 -148 L 66 -135" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" visibility="hidden" />
        </g>
      </g>

      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} ref={(el) => { feathers.current[i] = el }} d="M -18 0 Q -4 -13 18 0 Q -4 11 -18 0 Z" fill={i % 3 === 0 ? RED : '#c3c6d6'} stroke="#fff4df" strokeWidth={2} opacity={0} />
      ))}
    </svg>
  )
}
