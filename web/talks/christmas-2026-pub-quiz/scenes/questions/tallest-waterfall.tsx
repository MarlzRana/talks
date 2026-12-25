import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

const DRIP_LANDS = 1.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 1.3, 0.04, 2600, 700)
    ;[3, 5, 7].forEach((d, i) => pluck(v, d, 0.3 + i * 0.14, 0.07))
    musicBox(v, 12, DRIP_LANDS, 0.11)
    musicBox(v, 8, DRIP_LANDS + 0.12, 0.06)
  },
  answer: (v) => {
    air(v, 0.5, revealAt - 0.4, 0.05, 90, 600)
    ;[-5, -3, -2, 0, 2, 3].forEach((d, i) => pluck(v, d, 0.9 + i * 0.16, 0.06 + i * 0.01))
    pluck(v, 10, 1.55, 0.1)
    air(v, revealAt - 0.5, 0.55, 0.05, 3400, 700)
    air(v, revealAt, 1.2, 0.05, 1800, 300)
    pad(v, [0, 2, 3, 5], revealAt, 0.03, 2.2)
    ;[5, 7, 8, 10].forEach((d, i) => bell(v, d, revealAt + i * 0.03, 0.08))
    pluck(v, 12, revealAt + 1.05, 0.11)
    pluck(v, 10, revealAt + 1.18, 0.09)
    ;[10, 12, 13, 15].forEach((d, i) => musicBox(v, d, revealAt + 1.4 + i * 0.18, 0.05))
  },
}

const FLOOR = 718
const FALL_X = 800
const HEAD = { x: 812, y: 556 }
const MIST_Y = 414

const MIST = [
  { x: -112, y: 8, r: 24 }, { x: -76, y: -6, r: 36 }, { x: -30, y: -10, r: 44 }, { x: 22, y: -4, r: 48 },
  { x: 72, y: -8, r: 36 }, { x: 112, y: 8, r: 24 }, { x: -46, y: 16, r: 30 }, { x: 46, y: 18, r: 32 },
]

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const bump = (t: number, from: number, length: number) => Math.sin(Math.PI * clamp((t - from) / length))
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const wave = (y: number) => {
  let d = `M -640 ${y}`
  for (let x = -640; x < 2240; x += 160) d += ` q 40 -16 80 0 t 80 0`
  return d
}

const sea = (y: number, depth: number) => {
  let d = `${wave(y)} L 2240 ${y + depth}`
  for (let x = 2240; x > -640; x -= 160) d += ` q -40 16 -80 0 t -80 0`
  return `${d} Z`
}

const frond = (angle: number, length: number, fill: string) => (
  <g key={angle} transform={`rotate(${angle})`}>
    <path d={`M 0 0 C ${-length * 0.24} ${-length * 0.34} ${-length * 0.16} ${-length * 0.8} 0 ${-length} C ${length * 0.16} ${-length * 0.8} ${length * 0.24} ${-length * 0.34} 0 0 Z`} fill={fill} />
    <path d={`M 0 -8 L 0 ${-length * 0.82}`} stroke="#1d1238" strokeWidth={3} strokeLinecap="round" opacity={0.45} />
  </g>
)

export default function TallestWaterfallScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const id = useId()
  const water = `${id}water`
  const thinClip = `${id}thin`
  const bathClip = `${id}bath`

  const thinReveal = useRef<SVGRectElement>(null)
  const thin = useRef<SVGGElement>(null)
  const bigReveal = useRef<SVGRectElement>(null)
  const big = useRef<SVGGElement>(null)
  const bigHead = useRef<SVGGElement>(null)
  const streaks = useRef<(SVGPathElement | null)[]>([])
  const mist = useRef<(SVGCircleElement | null)[]>([])
  const cloud = useRef<SVGGElement>(null)
  const drip = useRef<SVGPathElement>(null)
  const plink = useRef<SVGGElement>(null)
  const bath = useRef<SVGGElement>(null)
  const capy = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const eyeOpen = useRef<SVGGElement>(null)
  const eyeShut = useRef<SVGPathElement>(null)
  const pupil = useRef<SVGGElement>(null)
  const lid = useRef<SVGPathElement>(null)
  const ear = useRef<SVGGElement>(null)
  const brush = useRef<SVGGElement>(null)
  const frog = useRef<SVGGElement>(null)
  const frogEyes = useRef<SVGGElement>(null)
  const frogPupils = useRef<SVGGElement>(null)
  const frogFoot = useRef<SVGGElement>(null)
  const frogFrown = useRef<SVGPathElement>(null)
  const frogGrin = useRef<SVGPathElement>(null)
  const umbrella = useRef<SVGGElement>(null)
  const duck = useRef<SVGGElement>(null)
  const drops = useRef<(SVGCircleElement | null)[]>([])
  const spray = useRef<(SVGEllipseElement | null)[]>([])
  const bubbles = useRef<(SVGGElement | null)[]>([])
  const flood = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const hit = since >= 0
    const enter = (at: number, length = 0.55) => (answering ? 1 : back((t - at) / length))
    const rumble = answering ? smooth((t - 0.7) / 1.2) * (hit ? 0 : 1) : 0
    const recoil = hit ? Math.exp(-since * 3.5) * Math.cos(since * 13) : 0
    const bliss = smooth((since - 0.5) / 0.4)

    thinReveal.current?.setAttribute('height', `${200 + (answering ? 1 : smooth(t / 0.8)) * 640}`)
    thin.current?.setAttribute('transform', `translate(${FALL_X + Math.sin(t * 34) * rumble * 4} 0) scale(${1 + rumble * 0.35 + Math.sin(t * 3) * 0.04} 1)`)
    thin.current?.setAttribute('opacity', `${1 - smooth(since / 0.2)}`)
    streaks.current.forEach((line, i) => line?.setAttribute('stroke-dashoffset', `${-t * (420 + (i % 3) * 110) - i * 67}`))

    const plunge = answering ? clamp((t - (revealAt - 0.45)) / 0.45) : 0
    const end = mix(-160, HEAD.y - 40, plunge * plunge)
    const width = mix(1, 0.56, smooth((since - 0.35) / 0.9)) + Math.sin(t * 9) * 0.025
    bigReveal.current?.setAttribute('height', `${end + 200}`)
    big.current?.setAttribute('transform', `translate(${FALL_X} 0) scale(${width} 1)`)
    big.current?.setAttribute('visibility', plunge > 0 ? 'visible' : 'hidden')
    bigHead.current?.setAttribute('transform', `translate(${FALL_X} ${end}) scale(${width * (1 + (hit ? 0.25 * Math.exp(-since * 2) : 0))} ${1 + Math.sin(t * 17) * 0.08})`)
    bigHead.current?.setAttribute('visibility', plunge > 0 ? 'visible' : 'hidden')

    MIST.forEach((puff, i) => {
      const appear = answering ? 1 : smooth((t - 0.55 - i * 0.04) / 0.5)
      const scatter = smooth(since / 0.5)
      const el = mist.current[i]
      el?.setAttribute('cx', `${FALL_X + puff.x * (1 + scatter * 1.6) + Math.sin(t * 0.8 + i) * 7}`)
      el?.setAttribute('cy', `${MIST_Y + puff.y + Math.sin(t * 1.3 + i * 2) * 4 + scatter * 24}`)
      el?.setAttribute('r', `${puff.r * appear * (1 + Math.sin(t * 1.9 + i) * 0.06)}`)
    })
    cloud.current?.setAttribute('opacity', `${0.34 * (1 - smooth(since / 0.5))}`)

    const period = 2.6
    const phaseAt = (t - DRIP_LANDS + period * 2) % period
    const dripping = answering ? t < 0.2 : t > 0.9
    const fall = clamp((phaseAt - (period - 0.55)) / 0.55)
    drip.current?.setAttribute('transform', `translate(${HEAD.x + 6} ${mix(MIST_Y + 24, 466, fall * fall)}) scale(${smooth(fall * 3)})`)
    drip.current?.setAttribute('visibility', dripping && fall > 0 ? 'visible' : 'hidden')
    const landed = !answering && t >= DRIP_LANDS ? phaseAt : 9
    plink.current?.setAttribute('transform', `translate(${HEAD.x + 6} 470) scale(${0.5 + landed * 2.2})`)
    plink.current?.setAttribute('opacity', `${landed < 0.45 ? 1 - landed / 0.45 : 0}`)

    const flinch = landed < 0.5 ? Math.sin((landed / 0.5) * Math.PI) : 0
    const duckDown = hit ? Math.exp(-since * 2.6) * Math.sin(Math.min(since * 7, Math.PI)) : 0
    const rise = answering ? 1 : back((t - 0.2) / 0.6)
    bath.current?.setAttribute('transform', `translate(${FALL_X} ${FLOOR}) scale(${1 + recoil * 0.07} ${1 - recoil * 0.09}) translate(${-FALL_X} ${-FLOOR})`)
    capy.current?.setAttribute('transform', `translate(0 ${(1 - rise) * 130 + Math.sin(t * 1.7) * 2.5 + flinch * 5 + duckDown * 62})`)

    const cycle = t % 7.8
    const glanceUp = answering ? smooth((t - 1.1) / 0.35) * (hit ? 0 : 1) : smooth((cycle - 4.4) / 0.4) - smooth((cycle - 5.9) / 0.4)
    const tilt = hit ? mix(8 * Math.exp(-since * 2), -9 + Math.sin(t * 2) * 3, bliss) : -glanceUp * 17
    head.current?.setAttribute('transform', `translate(${HEAD.x} ${HEAD.y}) rotate(${tilt})`)
    const shut = (hit && since > 0.03) || flinch > 0.2 || (t + 1.2) % 3.9 < 0.14
    eyeOpen.current?.setAttribute('visibility', shut ? 'hidden' : 'visible')
    eyeShut.current?.setAttribute('visibility', shut ? 'visible' : 'hidden')
    eyeShut.current?.setAttribute('d', bliss > 0.5 ? 'M -2 -21 Q 14 -42 30 -21' : 'M -1 -28 Q 14 -17 29 -28')
    pupil.current?.setAttribute('transform', `translate(${glanceUp * 3} ${-glanceUp * 6})`)
    lid.current?.setAttribute('transform', `translate(0 ${-glanceUp * 11})`)
    ear.current?.setAttribute('transform', `translate(-60 -46) rotate(${-18 + bump(t % 3.3, 2.6, 0.3) * 24 - rumble * 14})`)
    const scrub = answering ? 0 : smooth((cycle - 1.9) / 0.3) - smooth((cycle - 3.6) / 0.3)
    brush.current?.setAttribute('transform', `translate(650 606) rotate(${-14 + Math.sin(t * 11) * 9 * scrub + (hit ? Math.sin(t * 3) * 8 * bliss : 0)})`)

    const lift = smooth((since - 0.15) / 0.6)
    const hopIn = answering ? 1 : smooth((t - 0.35) / 0.7)
    const frogX = mix(1960, 1222, hopIn) + lift * (40 + Math.sin(t * 0.9) * 26)
    const frogY = FLOOR - bump(hopIn, 0, 0.5) * 70 - bump(hopIn, 0.5, 0.5) * 40 + lift * Math.sin(t * 2.4) * 7 - (hit ? bump(since, 0.1, 0.6) * 55 : 0)
    frog.current?.setAttribute('transform', `translate(${frogX} ${frogY}) rotate(${lift * Math.sin(t * 2.1) * 6}) scale(1.08)`)
    frogEyes.current?.setAttribute('transform', `translate(0 -124) scale(1 ${(t + 0.4) % 3.1 < 0.13 ? 0.12 : 1}) translate(0 124)`)
    frogPupils.current?.setAttribute('transform', `translate(${lift > 0.5 ? 3 : -5} ${-(answering ? smooth((t - 0.9) / 0.3) : glanceUp) * (hit ? 0 : 6)})`)
    const tapping = answering ? 0 : smooth((t - 1.6) / 0.3)
    frogFoot.current?.setAttribute('transform', `rotate(${-Math.max(Math.sin(t * 8), 0) * 16 * tapping * (cycle < 4.4 ? 1 : 0)} -34 -6)`)
    frogFrown.current?.setAttribute('visibility', hit ? 'hidden' : 'visible')
    frogGrin.current?.setAttribute('visibility', hit ? 'visible' : 'hidden')
    umbrella.current?.setAttribute('transform', `translate(50 -58) rotate(${mix(-14, 12, lift) + recoil * 18}) scale(${answering ? back((t - 1.5) / 0.35) : 0})`)

    const leap = clamp((since - 0.35) / 0.7)
    const onHead = leap >= 1
    const headRad = (tilt * Math.PI) / 180
    const perchX = HEAD.x - 28 * Math.cos(headRad) + 98 * Math.sin(headRad)
    const perchY = HEAD.y - 28 * Math.sin(headRad) - 98 * Math.cos(headRad)
    const duckX = mix(430, perchX, smooth(leap))
    const duckY = mix(626, perchY, smooth(leap)) - Math.sin(leap * Math.PI) * 130
    const squash = bump(since, 1.05, 0.35) * 0.3
    const quack = !answering ? bump(t % 6.5, 5.2, 0.35) * 14 : 0
    duck.current?.setAttribute(
      'transform',
      `translate(${duckX} ${duckY - quack + (answering ? 0 : (1 - enter(0.3)) * -40)}) rotate(${onHead ? tilt + Math.sin(t * 3) * 5 : smooth(leap) * 360}) scale(${1.1 + squash} ${1.1 - squash})`,
    )

    drops.current.forEach((drop, i) => {
      const age = since - (i % 5) * 0.025
      const vx = (((i * 73) % 34) / 34 - 0.5) * 1150
      const vy = -(150 + ((i * 47) % 330))
      const x = FALL_X + vx * age
      const y = HEAD.y - 50 + vy * age + 520 * age * age
      drop?.setAttribute('cx', `${x}`)
      drop?.setAttribute('cy', `${y}`)
      drop?.setAttribute('visibility', age >= 0 && y < FLOOR ? 'visible' : 'hidden')
    })

    spray.current.forEach((drop, i) => {
      const p = (t * 1.5 + i * 0.137) % 1
      const side = i % 2 ? 1 : -1
      const reach = 70 + ((i * 29) % 70)
      drop?.setAttribute('transform', `translate(${FALL_X + side * (30 + p * reach)} ${HEAD.y - 52 - Math.sin(p * Math.PI * 0.8) * (30 + (i % 3) * 14) + p * p * 70}) rotate(${side * (35 + p * 100)})`)
      drop?.setAttribute('opacity', `${smooth((since - 0.5) / 0.4) * (1 - p * p)}`)
    })

    bubbles.current.forEach((bubble, i) => {
      const p = (t * 0.17 + i * 0.173) % 1
      const side = i % 2 ? 1 : -1
      const x = FALL_X + side * (190 + ((i * 61) % 420)) + Math.sin(t * 1.5 + i) * 14
      const size = hit ? smooth((since - 0.3 - i * 0.05) / 0.5) * Math.sin(p * Math.PI) : 0
      bubble?.setAttribute('transform', `translate(${x} ${660 - p * 210}) scale(${size})`)
    })

    flood.current?.setAttribute('transform', `translate(${-((t * 40) % 160)} ${mix(90, 0, back((since - 0.05) / 0.7)) + Math.sin(t * 2.2) * 3})`)
    flood.current?.setAttribute('visibility', hit ? 'visible' : 'hidden')
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <linearGradient id={water} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="560">
          <stop offset="0" stopColor="#8fa8ff" stopOpacity={0.2} />
          <stop offset="0.68" stopColor="#8fa8ff" stopOpacity={0.26} />
          <stop offset="0.86" stopColor="#8fa8ff" stopOpacity={0.95} />
        </linearGradient>
        <linearGradient id={`${water}foam`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="560">
          <stop offset="0" stopColor="#fff4df" stopOpacity={0.22} />
          <stop offset="0.68" stopColor="#fff4df" stopOpacity={0.26} />
          <stop offset="0.86" stopColor="#fff4df" stopOpacity={0.9} />
        </linearGradient>
      </defs>
      <linearGradient id={`${water}thin`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="440">
        <stop offset="0" stopColor="#8fa8ff" stopOpacity={0.24} />
        <stop offset="0.82" stopColor="#8fa8ff" stopOpacity={0.55} />
        <stop offset="1" stopColor="#8fa8ff" stopOpacity={0} />
      </linearGradient>
      <linearGradient id={`${water}spray`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="440">
        <stop offset="0" stopColor="#fff4df" stopOpacity={0.24} />
        <stop offset="0.82" stopColor="#fff4df" stopOpacity={0.6} />
        <stop offset="1" stopColor="#fff4df" stopOpacity={0} />
      </linearGradient>
      <clipPath id={thinClip}>
        <rect ref={thinReveal} x={-300} y={-200} width={600} height={0} />
      </clipPath>
      <clipPath id={bathClip}>
        <rect x={400} y={200} width={800} height={440} />
      </clipPath>

      <g ref={thin} transform={`translate(${FALL_X} 0)`}>
        <g clipPath={`url(#${thinClip})`}>
          <path d="M -26 -200 L 26 -200 C 30 80 34 270 56 440 L -56 440 C -34 270 -30 80 -26 -200 Z" fill={`url(#${water}thin)`} />
          {[-17, 2, 18].map((x, i) => (
            <path key={x} ref={(el) => { streaks.current[i] = el }} d={`M ${x} -200 C ${x} 80 ${x * 1.2} 300 ${x * 2.1} 436`} fill="none" stroke={`url(#${water}spray)`} strokeWidth={6} strokeLinecap="round" strokeDasharray="60 110" />
          ))}
        </g>
      </g>

      <clipPath id={`${id}big`}>
        <rect ref={bigReveal} x={-300} y={-200} width={600} height={0} />
      </clipPath>
      <g ref={big} visibility="hidden">
        <g clipPath={`url(#${id}big)`}>
          <path d="M -82 -200 L 82 -200 C 96 40 72 180 94 320 C 108 420 92 480 104 560 L -104 560 C -92 480 -108 420 -94 320 C -72 180 -96 40 -82 -200 Z" fill={`url(#${water})`} />
          {[-66, -36, -8, 24, 50, 72].map((x, i) => (
            <path key={x} ref={(el) => { streaks.current[i + 3] = el }} d={`M ${x} -200 L ${x * 1.15} 560`} fill="none" stroke={`url(#${water}foam)`} strokeWidth={i % 2 ? 9 : 14} strokeLinecap="round" strokeDasharray={i % 2 ? '50 90' : '110 70'} />
          ))}
        </g>
      </g>
      <g ref={bigHead} visibility="hidden" fill="#8fa8ff">
        <circle cx={-78} cy={6} r={34} />
        <circle cx={-32} cy={26} r={42} />
        <circle cx={32} cy={24} r={44} />
        <circle cx={80} cy={4} r={33} />
        <path d="M -100 10 Q -90 -16 -64 -14 M 60 -18 Q 92 -20 102 6" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
      </g>

      <g ref={cloud} opacity={0.34} fill="#cfd8ff">
        {MIST.map((puff, i) => (
          <circle key={puff.x} ref={(el) => { mist.current[i] = el }} r={0} />
        ))}
      </g>

      {[{ x: 150, flip: 1 }, { x: 1460, flip: -1 }].map(({ x, flip }) => (
        <g key={x} transform={`translate(${x} ${FLOOR}) scale(${flip} 1)`}>
          {frond(-58, 150, '#2f9c86')}
          {frond(52, 170, '#2f9c86')}
          {frond(-22, 225, '#4cc9b0')}
          {frond(20, 200, '#3db59d')}
          <path d="M -106 8 Q -100 -56 -34 -52 Q 6 -84 54 -48 Q 110 -48 112 8 Z" fill="#6a4ea8" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
          <path d="M -80 -22 Q -70 -40 -46 -40 M -2 -54 Q 18 -62 34 -50" fill="none" stroke="#8d72cc" strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}

      <ellipse cx={FALL_X} cy={FLOOR + 4} rx={250} ry={13} fill="#1d1238" opacity={0.55} />
      <ellipse cx={380} cy={FLOOR + 3} rx={130} ry={10} fill="#1d1238" opacity={0.55} />

      <g stroke="#1d1238" strokeWidth={4} strokeLinejoin="round">
        <path d="M 304 654 L 286 718 L 306 718 L 326 654 Z M 456 654 L 474 718 L 454 718 L 434 654 Z" fill="#b97a48" />
        <rect x={272} y={640} width={216} height={24} rx={12} fill="#d89a62" />
        <rect x={298} y={566} width={46} height={76} rx={14} fill="#f0587c" />
        <rect x={310} y={546} width={22} height={22} rx={5} fill="#fff4df" />
        <rect x={352} y={592} width={38} height={50} rx={12} fill="#4cc9b0" />
        <path d="M 362 592 L 362 576 L 388 576 L 388 584 L 378 584 L 378 592 Z" fill="#fff4df" />
      </g>
      <path d="M 309 586 L 309 620 M 361 606 L 361 626" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" opacity={0.6} />

      <g ref={bath}>
        <g clipPath={`url(#${bathClip})`}>
          <g ref={capy}>
            <path d="M 640 668 C 628 590 690 552 764 560 C 800 564 850 590 860 668 Z" fill="#b97a48" stroke="#fff4df" strokeWidth={5} />
            <g ref={head} transform={`translate(${HEAD.x} ${HEAD.y})`}>
              <path d="M -84 -30 C -68 -62 -22 -58 30 -54 C 72 -56 112 -44 116 -12 L 114 30 C 112 52 90 60 62 56 C 24 72 -46 70 -72 46 C -94 24 -96 -6 -84 -30 Z" fill="#c98d5a" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
              <path d="M 76 -48 C 100 -44 114 -32 115 -12 L 113 30 C 112 48 96 56 76 56 C 60 24 60 -16 76 -48 Z" fill="#8f5c3c" />
              <path d="M 93 -27 q 9 -9 14 2 M 112 25 Q 92 34 70 26 M 100 30 L 100 12" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
              <ellipse cx={30} cy={16} rx={17} ry={10} fill="#f0587c" opacity={0.4} />
              <g ref={eyeOpen}>
                <ellipse cx={14} cy={-27} rx={14} ry={15} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
                <g ref={pupil}>
                  <circle cx={17} cy={-25} r={8} fill="#1d1238" />
                  <circle cx={20} cy={-28} r={2.6} fill="#fff4df" />
                </g>
                <path ref={lid} d="M -2 -30 Q 0 -44 14 -44 Q 28 -44 30 -30 Z" fill="#b97a48" stroke="#1d1238" strokeWidth={3} strokeLinejoin="round" />
              </g>
              <path ref={eyeShut} d="M -1 -28 Q 14 -17 29 -28" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" visibility="hidden" />
              <path d="M -80 -38 C -110 -86 -52 -110 -26 -94 C 4 -110 46 -84 24 -54 Q -24 -52 -80 -38 Z" fill="#f0587c" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
              <g fill="#fff4df">
                <circle cx={-62} cy={-70} r={7} />
                <circle cx={-32} cy={-82} r={8} />
                <circle cx={-2} cy={-72} r={6} />
                <circle cx={-30} cy={-62} r={5} />
                <circle cx={14} cy={-66} r={4} />
              </g>
              <path d="M -82 -38 q 11 12 22 -4 q 11 10 22 -6 q 11 10 22 -5 q 10 10 21 -3 q 11 8 21 -2" fill="none" stroke="#d13a60" strokeWidth={11} strokeLinecap="round" />
              <g ref={ear} transform="translate(-60 -46)">
                <ellipse cy={-12} rx={13} ry={20} fill="#b97a48" stroke="#fff4df" strokeWidth={4} />
                <ellipse cy={-10} rx={5} ry={11} fill="#8f5c3c" />
              </g>
            </g>
          </g>
        </g>

        <g ref={brush} transform="translate(650 606) rotate(-14)">
          <rect x={-9} y={-104} width={18} height={118} rx={9} fill="#d89a62" stroke="#1d1238" strokeWidth={4} />
          <rect x={-42} y={-142} width={28} height={60} rx={6} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
          <path d="M -42 -127 L -20 -127 M -42 -112 L -20 -112 M -42 -97 L -20 -97" stroke="#8fa8ff" strokeWidth={4} />
          <rect x={-20} y={-148} width={34} height={72} rx={16} fill="#ffb443" stroke="#1d1238" strokeWidth={4} />
          <ellipse cy={-6} rx={25} ry={20} fill="#b97a48" stroke="#fff4df" strokeWidth={4} />
          <path d="M -8 -8 L -8 6 M 6 -8 L 6 7" stroke="#1d1238" strokeWidth={4} strokeLinecap="round" />
        </g>

        <g stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" fill="#ffb443">
          <path d="M 624 676 C 590 686 596 706 610 708 Q 592 724 616 722 L 650 720 Q 640 700 662 690 Z" />
          <path d="M 976 676 C 1010 686 1004 706 990 708 Q 1008 724 984 722 L 950 720 Q 960 700 938 690 Z" />
        </g>
        <path d="M 584 612 L 1016 612 C 1012 682 970 704 900 704 L 700 704 C 630 704 588 682 584 612 Z" fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
        <path d="M 598 650 C 620 690 650 701 700 701 L 900 701 C 950 701 980 690 1002 650 C 950 676 900 680 800 680 C 700 680 650 676 598 650 Z" fill="#e3cfb4" />
        <path d="M 622 632 Q 630 662 654 674" fill="none" stroke="#8fa8ff" strokeWidth={9} strokeLinecap="round" />
        <rect x={562} y={596} width={476} height={30} rx={15} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
        <path d="M 582 618 L 1018 618" stroke="#e3cfb4" strokeWidth={7} strokeLinecap="round" />
        <g fill="#fff4df" stroke="#8fa8ff" strokeWidth={3}>
          <circle cx={590} cy={594} r={18} />
          <circle cx={616} cy={589} r={13} />
          <circle cx={912} cy={595} r={14} />
          <circle cx={940} cy={588} r={22} />
          <circle cx={972} cy={594} r={16} />
          <circle cx={996} cy={598} r={10} />
        </g>
      </g>

      <path ref={drip} d="M 0 -20 C 8 -6 12 0 12 7 A 12 12 0 1 1 -12 7 C -12 0 -8 -6 0 -20 Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={3} visibility="hidden" />
      <g ref={plink} opacity={0} stroke="#fff4df" strokeWidth={4} strokeLinecap="round">
        <path d="M -12 -2 L -26 -10 M 12 -2 L 26 -10 M 0 -10 L 0 -24" />
      </g>

      {Array.from({ length: 16 }, (_, i) => (
        <ellipse key={i} ref={(el) => { spray.current[i] = el }} rx={6} ry={13} fill={i % 3 ? '#8fa8ff' : '#fff4df'} opacity={0} />
      ))}

      <g ref={frog} transform="translate(1960 718) scale(1.08)">
        <g stroke="#1d1238" strokeWidth={4} strokeLinejoin="round">
          <path d="M 30 -56 C 90 -64 92 -12 52 -6 L 82 4 L 26 4 Z" fill="#2f9c86" />
          <path d="M -30 -56 C -90 -64 -92 -12 -52 -6 L -34 -6 Z" fill="#2f9c86" />
          <g ref={frogFoot}>
            <path d="M -30 -12 L -92 -4 Q -96 8 -80 4 Q -74 14 -62 5 Q -52 12 -30 4 Z" fill="#2f9c86" />
          </g>
          <path d="M -54 -52 C -60 -96 -54 -124 -30 -124 L 30 -124 C 54 -124 60 -96 54 -52 C 50 -14 30 0 0 0 C -30 0 -50 -14 -54 -52 Z" fill="#4cc9b0" />
          <ellipse cy={-40} rx={33} ry={34} fill="#fff4df" stroke="none" />
          <circle cx={-29} cy={-124} r={25} fill="#4cc9b0" />
          <circle cx={29} cy={-124} r={25} fill="#4cc9b0" />
        </g>
        <g ref={frogEyes}>
          <circle cx={-29} cy={-126} r={17} fill="#fff4df" />
          <circle cx={29} cy={-126} r={17} fill="#fff4df" />
          <g ref={frogPupils} fill="#1d1238">
            <circle cx={-29} cy={-124} r={8} />
            <circle cx={29} cy={-124} r={8} />
          </g>
        </g>
        <path ref={frogFrown} d="M -28 -86 Q 0 -96 28 -86" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
        <path ref={frogGrin} d="M -28 -96 Q 0 -60 28 -96 Z" fill="#1d1238" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" visibility="hidden" />
        <g ref={umbrella} transform="scale(0)">
          <path d="M 0 16 L 0 -132" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
          <path d="M -104 -112 C -100 -206 100 -206 104 -112 Q 78 -132 52 -112 Q 26 -132 0 -112 Q -26 -132 -52 -112 Q -78 -132 -104 -112 Z" fill="#f0587c" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M 0 -181 C -34 -168 -50 -140 -52 -114 Q -26 -132 0 -114 Q 26 -132 52 -114 C 50 -140 34 -168 0 -181 Z" fill="#ffb443" />
          <circle cy={-186} r={7} fill="#fff4df" />
        </g>
        <path d="M 36 -68 Q 66 -74 52 -52" fill="none" stroke="#2f9c86" strokeWidth={17} strokeLinecap="round" />
        <g stroke="#1d1238" strokeWidth={4} strokeLinejoin="round">
          <path d="M -98 -58 Q -98 -78 -80 -76 Q -62 -76 -60 -60 L -58 -12 L -100 -12 Z" fill="#8fa8ff" />
          <path d="M -97 -34 L -61 -34 M -97 -23 L -61 -23" stroke="#fff4df" strokeWidth={6} />
          <path d="M -92 -10 L -92 0 M -80 -10 L -80 0 M -68 -10 L -68 0" stroke="#8fa8ff" strokeWidth={5} strokeLinecap="round" />
          <path d="M -42 -74 Q -74 -62 -108 -66" fill="none" stroke="#1d1238" strokeWidth={21} strokeLinecap="round" />
          <path d="M -42 -74 Q -74 -62 -108 -66" fill="none" stroke="#2f9c86" strokeWidth={14} strokeLinecap="round" />
        </g>
      </g>

      <g ref={duck} transform="translate(430 626) scale(1.1)">
        <g stroke="#1d1238" strokeWidth={3.5} strokeLinejoin="round">
          <path d="M -36 -14 Q -46 -28 -38 -34 Q -28 -22 -14 -22 L 16 -22 Q 36 -18 30 0 Q 24 14 -4 14 Q -34 14 -36 -14 Z" fill="#ffb443" />
          <circle cx={12} cy={-32} r={20} fill="#ffb443" />
          <path d="M 28 -36 Q 48 -36 46 -28 Q 40 -20 28 -24 Z" fill="#f0587c" />
          <path d="M -22 -8 Q -4 -20 10 -4 Q -6 8 -22 -8 Z" fill="#ffcb75" />
        </g>
        <circle cx={17} cy={-37} r={4} fill="#1d1238" />
      </g>

      <g ref={flood} visibility="hidden">
        <path d={sea(700, 38)} fill="#5670d2" opacity={0.94} />
        <path d={wave(700)} fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} d={`M ${-560 + i * 160} ${718 + (i % 2) * 7} q 24 -9 48 0`} fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
        ))}
      </g>

      {Array.from({ length: 34 }, (_, i) => (
        <circle key={i} ref={(el) => { drops.current[i] = el }} r={6 + (i % 4) * 3} fill={i % 3 ? '#8fa8ff' : '#fff4df'} visibility="hidden" />
      ))}

      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} ref={(el) => { bubbles.current[i] = el }} transform="scale(0)">
          <circle r={11 + (i % 3) * 6} fill="#8fa8ff" fillOpacity={0.2} stroke="#fff4df" strokeWidth={3} />
          <circle cx={-4} cy={-4} r={3} fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
