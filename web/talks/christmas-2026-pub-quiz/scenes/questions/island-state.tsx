import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1.3, 0.035, 350, 1100)
    ;[0, 3, 2].forEach((d, i) => musicBox(v, d, 0.35 + i * 0.22, 0.08))
    ;[8, 10, 13].forEach((d, i) => pluck(v, d, 1.35 + i * 0.14, 0.05))
  },
  answer: (v) => {
    air(v, 0.1, 1.4, 0.035, 200, 700)
    ;[0, 2, 3].forEach((d, i) => {
      pluck(v, d, RISE_AT[i]!, 0.13)
      pluck(v, d + 5, RISE_AT[i]! + 0.09, 0.09)
    })
    ;[-5, -3, -2, 0, 2].forEach((d, i) => pluck(v, d, RISE_AT[3]! + i * 0.13, 0.1))
    air(v, revealAt - 0.55, 0.55, 0.04, 500, 2200)
    air(v, revealAt, 0.7, 0.05, 3200, 500)
    pad(v, [0, 2, 3, 5], revealAt, 0.03, 2.2)
    ;[5, 7, 8, 10].forEach((d, i) => bell(v, d, revealAt + i * 0.03, 0.09))
    ;[10, 12, 13, 15].forEach((d, i) => musicBox(v, d, revealAt + 0.55 + i * 0.18, 0.06))
  },
}

const SEA = 662
const RISE_AT = [0.5, 0.8, 1.15, 1.5]

const VOLCANOES = [
  { x: 225, w: 270, h: 125, c: 30 },
  { x: 495, w: 330, h: 165, c: 36 },
  { x: 800, w: 350, h: 100, c: 72 },
  { x: 1230, w: 520, h: 215, c: 58 },
]
const BIG = VOLCANOES[3]!
const BOAT_PERCH = VOLCANOES[2]!

const PALMS = [
  { x: 150, y: 640, s: 0.8, flip: -1 },
  { x: 590, y: 618, s: 0.9, flip: 1 },
  { x: 1045, y: 640, s: 0.85, flip: -1 },
  { x: 1425, y: 636, s: 1, flip: 1 },
]

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const bump = (t: number, from: number, length: number) => Math.sin(Math.PI * clamp((t - from) / length))

const wave = (y: number, amp: number, depth: number) => {
  let d = `M -640 ${y}`
  for (let x = -640; x < 2240; x += 160) d += ` q 40 ${-amp} 80 0 t 80 0`
  d += ` L 2240 ${y + depth}`
  for (let x = 2240; x > -640; x -= 160) d += ` q -40 ${amp} -80 0 t -80 0`
  return `${d} Z`
}

const slope = ({ w, h, c }: (typeof VOLCANOES)[number]) =>
  `M ${-w / 2} 45 C ${-w * 0.3} 5 ${-c * 1.7} ${-h * 0.75} ${-c} ${-h} Q 0 ${-h + 16} ${c} ${-h} C ${c * 1.7} ${-h * 0.75} ${w * 0.3} 5 ${w / 2} 45 Z`

const shade = ({ w, h, c }: (typeof VOLCANOES)[number]) =>
  `M ${c * 0.35} ${-h + 7} L ${c} ${-h} C ${c * 1.7} ${-h * 0.75} ${w * 0.3} 5 ${w / 2} 45 L ${w * 0.17} 45 C ${w * 0.17} ${-h * 0.25} ${c * 0.5} ${-h * 0.6} ${c * 0.35} ${-h + 7} Z`

const lava = ({ h, c }: (typeof VOLCANOES)[number]) =>
  `M ${-c} ${-h} Q 0 ${-h - 16} ${c} ${-h} L ${c + 7} ${-h + 16} q -4 22 -15 4 q -5 -12 -15 0 L ${c * 0.25} ${-h + 46} q -9 20 -18 0 L ${-c * 0.2} ${-h + 22} q -10 -10 -18 2 q -12 20 -20 -2 L ${-c - 6} ${-h + 14} Z`

export default function IslandStateScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clip = useId()
  const volcanoes = useRef<(SVGGElement | null)[]>([])
  const flows = useRef<(SVGGElement | null)[]>([])
  const faces = useRef<(SVGGElement | null)[]>([])
  const pupils = useRef<(SVGGElement | null)[]>([])
  const open = useRef<(SVGGElement | null)[]>([])
  const shut = useRef<(SVGPathElement | null)[]>([])
  const mouths = useRef<(SVGEllipseElement | null)[]>([])
  const smiles = useRef<(SVGPathElement | null)[]>([])
  const bubbles = useRef<(SVGCircleElement | null)[]>([])
  const blobs = useRef<(SVGCircleElement | null)[]>([])
  const smoke = useRef<(SVGCircleElement | null)[]>([])
  const palms = useRef<(SVGGElement | null)[]>([])
  const splashes = useRef<(SVGGElement | null)[]>([])
  const boat = useRef<SVGGElement>(null)
  const lookout = useRef<SVGGElement>(null)
  const alarm = useRef<SVGGElement>(null)
  const sneeze = useRef<SVGGElement>(null)
  const backSea = useRef<SVGPathElement>(null)
  const frontSea = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = t - revealAt
    backSea.current?.setAttribute('transform', `translate(${Math.sin(t * 0.5) * 40} ${Math.sin(t * 1.3) * 3})`)
    frontSea.current?.setAttribute('transform', `translate(${(t * 22) % 160} ${Math.sin(t * 1.3 + 2) * 3})`)

    VOLCANOES.forEach((volcano, i) => {
      const rise = answering ? clamp((t - RISE_AT[i]!) / (i === 3 ? 0.55 : 0.5)) : 0
      const up = back(rise)
      const big = i === 3
      const inhale = big && answering ? smooth((t - 1.9) / 0.3) * (since < 0 ? 1 : 0) : 0
      const recoil = big && since >= 0 ? Math.exp(-since * 4) * Math.cos(since * 14) : 0
      const stretch = bump(t, RISE_AT[i]!, 0.45) * 0.09 * (answering ? 1 : 0) + inhale * 0.08 - recoil * 0.11
      volcanoes.current[i]?.setAttribute(
        'transform',
        `translate(${volcano.x} ${SEA + (1 - up) * (volcano.h + 70)}) scale(${1 - stretch * 0.6} ${1 + stretch})`,
      )
      volcanoes.current[i]?.setAttribute('visibility', rise > 0 ? 'visible' : 'hidden')
      flows.current[i]?.setAttribute('opacity', `${big ? smooth(since / 0.4) : 0}`)

      const peeks = !answering && (i === 1 || i === 3)
      const startsPeeking = i === 1 || i === 3
      const cycle = (t + (big ? 4.5 : 0)) % 9
      const duck = peeks ? smooth((cycle - 7.2) / 0.4) - smooth((cycle - 8.4) / 0.5) : 0
      const enter = answering ? 1 : back((t - (big ? 1 : 0.7)) / 0.5)
      const peekY = SEA - 18 + (1 - enter) * 60 + duck * 60 + Math.sin(t * 1.6 + i) * 3
      const faceY = SEA - volcano.h * (i === 2 ? 0.48 : 0.5) - stretch * volcano.h * 0.5
      const y = startsPeeking ? peekY + (faceY - peekY) * up : faceY + (1 - up) * (volcano.h + 70)
      const scale = big ? 1.35 : 1
      faces.current[i]?.setAttribute('transform', `translate(${volcano.x} ${y}) scale(${scale})`)
      faces.current[i]?.setAttribute('visibility', rise > 0 || peeks || (answering && startsPeeking) ? 'visible' : 'hidden')

      const squeeze = big && answering && t > 1.9 && since < 0.7
      const blink = (t + i * 1.3) % 3.7 < 0.13
      open.current[i]?.setAttribute('visibility', squeeze || blink ? 'hidden' : 'inherit')
      shut.current[i]?.setAttribute('visibility', squeeze || blink ? 'inherit' : 'hidden')
      const glance = answering && rise >= 1 ? (i < 2 ? 1 : i === 2 ? 0 : -1) * 4 : Math.sin(t * 0.9 + i * 2) > 0 ? 4 : -4
      pupils.current[i]?.setAttribute('transform', `translate(${glance} ${i === 2 && rise >= 1 ? -5 : 0})`)

      const mouth = mouths.current[i]
      const gape = big && answering ? (since < 0 ? smooth((t - 1.8) / 0.4) : Math.max(1 - since * 1.4, 0)) : 0
      const happy = answering && since > (big ? 0.75 : 0.2 + i * 0.1)
      mouth?.setAttribute('opacity', `${happy ? 0 : smooth((rise - 0.6) / 0.4)}`)
      smiles.current[i]?.setAttribute('visibility', happy ? 'inherit' : 'hidden')
      mouth?.setAttribute('rx', `${11 + gape * 7}`)
      mouth?.setAttribute('ry', `${6 + gape * 16}`)

      const splash = splashes.current[i]
      const s = answering ? clamp((t - RISE_AT[i]! - 0.05) / 0.65) : 0
      splash?.setAttribute('transform', `translate(${volcano.x} ${SEA + 6}) scale(${0.5 + s * 0.6} ${Math.sin(s * Math.PI)})`)
      splash?.setAttribute('visibility', s > 0 && s < 1 ? 'visible' : 'hidden')
    })

    const arrive = answering ? 1 : smooth(t / 1.2)
    const lift = answering ? back((t - RISE_AT[2]!) / 0.5) : 0
    const lifted = clamp(lift)
    const boatX = -450 + (800 + 450) * arrive + (answering ? 0 : Math.sin(t * 0.35) * 45 * smooth((t - 1) / 2))
    const floatY = SEA + 8 + Math.sin(t * 1.8) * 5
    const perchY = SEA - BOAT_PERCH.h - 24
    const tilt = Math.sin(t * 1.8 + 1) * 3 * (1 - lifted) + lifted * (Math.sin(t * 2.6) * 5 - 5) + bump(t, revealAt, 0.5) * 9 * (answering ? 1 : 0)
    const hop = answering ? bump(t, revealAt, 0.45) * 22 : 0
    boat.current?.setAttribute('transform', `translate(${boatX} ${floatY + (perchY - floatY) * lift - hop}) rotate(${tilt}) scale(1.18)`)
    const facing = answering && t > 1.4 ? Math.tanh((t - 1.55) * 9) : Math.tanh(Math.sin(t * 1.05) * 14)
    lookout.current?.setAttribute('transform', `translate(-34 -34) scale(${Math.abs(facing) < 0.15 ? 0.15 : facing} 1)`)
    alarm.current?.setAttribute('transform', `translate(-86 -128) scale(${answering ? back((t - 1.3) / 0.35) * (1 - smooth((t - 3.4) / 0.3)) : 0})`)

    bubbles.current.forEach((bubble, i) => {
      const spot = VOLCANOES[[1, 3, 0, 3, 1, 2][i % 6]!]!
      const p = (t * (answering ? 1.5 : 0.45) + i * 0.29) % 1
      const gone = answering ? smooth((t - RISE_AT[VOLCANOES.indexOf(spot)]!) / 0.2) : 0
      bubble?.setAttribute('cx', `${spot.x + ((i * 53) % 130) - 65}`)
      bubble?.setAttribute('cy', `${SEA + 8 - p * 55}`)
      bubble?.setAttribute('r', `${(4 + ((i * 7) % 8)) * Math.sin(p * Math.PI)}`)
      bubble?.setAttribute('opacity', `${(1 - gone) * smooth(t - 0.6 + (answering ? 1 : 0))}`)
    })

    const craterY = SEA - BIG.h
    blobs.current.forEach((blob, i) => {
      const burst = i < 18
      const age = burst ? since : since < 1 ? -1 : (since - 1 + i * 0.37) % 1.9
      const vx = burst ? ((i * 67) % 18) * 30 - 255 : (i % 2 ? 1 : -1) * (100 + (i % 3) * 30)
      const vy = burst ? -(190 + ((i * 41) % 130)) : -(110 + (i % 3) * 25)
      const y = craterY - 8 + vy * age + 240 * age * age
      const shown = answering && age >= 0 && y < SEA
      blob?.setAttribute('cx', `${BIG.x + vx * age}`)
      blob?.setAttribute('cy', `${y}`)
      blob?.setAttribute('visibility', shown ? 'visible' : 'hidden')
    })

    smoke.current.forEach((puff, i) => {
      const p = (t * 0.22 + i / 5) % 1
      puff?.setAttribute('cx', `${BIG.x + 20 + p * 230 + Math.sin(p * 9 + i) * 12}`)
      puff?.setAttribute('cy', `${craterY - 10 - p * 70}`)
      puff?.setAttribute('r', `${14 + p * 34}`)
      puff?.setAttribute('opacity', `${answering ? smooth((since - 0.2) / 0.8) * Math.sin(p * Math.PI) * 0.4 : 0}`)
    })

    const burstAge = answering ? clamp(since / 0.5) : 0
    sneeze.current?.setAttribute('transform', `translate(${BIG.x} ${craterY - 12}) scale(${0.6 + back(burstAge) * 0.6})`)
    sneeze.current?.setAttribute('opacity', `${burstAge > 0 ? 1 - smooth((since - 0.35) / 0.4) : 0}`)

    PALMS.forEach((palm, i) => {
      const grow = answering ? back((since - 0.15 - i * 0.14) / 0.55) : 0
      const sway = Math.sin(t * 1.4 + i * 1.7) * 3
      palms.current[i]?.setAttribute('transform', `translate(${palm.x} ${palm.y}) rotate(${sway}) scale(${grow * palm.s * palm.flip} ${grow * palm.s})`)
    })
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id={clip}>
        <rect x={-640} y={-200} width={2880} height={SEA + 224} />
      </clipPath>

      <path ref={backSea} d={wave(SEA - 14, 22, 62)} fill="#8fa8ff" opacity={0.75} />

      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} ref={(el) => { smoke.current[i] = el }} fill="#fff4df" opacity={0} />
      ))}

      <g clipPath={`url(#${clip})`}>
        {VOLCANOES.map((volcano, i) => (
          <g key={volcano.x} ref={(el) => { volcanoes.current[i] = el }} visibility="hidden">
            <path d={slope(volcano)} fill="#c4765a" />
            <path d={shade(volcano)} fill="#9c5445" />
            <path d={`M ${-volcano.w * 0.43} 30 Q ${-volcano.w * 0.3} ${-volcano.h * 0.34} ${-volcano.w * 0.19} ${-volcano.h * 0.2} q 22 24 46 2 q 30 30 62 4 q 28 28 58 0 q 26 22 48 -4 Q ${volcano.w * 0.33} ${-volcano.h * 0.2} ${volcano.w * 0.43} 30 Z`} fill="#4cc9b0" />
            <path d={slope(volcano)} fill="none" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
            <ellipse cy={-volcano.h + 4} rx={volcano.c - 6} ry={9} fill="#f0587c" stroke="#1d1238" strokeWidth={4} />
            <g ref={(el) => { flows.current[i] = el }} opacity={0}>
              <path d={lava(volcano)} fill="#ffb443" stroke="#f0587c" strokeWidth={6} strokeLinejoin="round" />
            </g>
          </g>
        ))}
      </g>

      {PALMS.map((palm, i) => (
        <g key={palm.x} ref={(el) => { palms.current[i] = el }} transform="scale(0)">
          <path d="M -9 4 Q 2 -52 22 -96 L 36 -92 Q 16 -46 12 4 Z" fill="#d89a62" stroke="#fff4df" strokeWidth={3} />
          <g fill="#4cc9b0" stroke="#1d1238" strokeWidth={3} strokeLinejoin="round">
            <path d="M 30 -98 Q -4 -140 -46 -96 Q -6 -108 30 -98 Z" />
            <path d="M 30 -98 Q 64 -144 104 -98 Q 66 -110 30 -98 Z" />
            <path d="M 30 -98 Q -28 -102 -34 -56 Q -2 -92 30 -98 Z" fill="#2f9c86" />
            <path d="M 30 -98 Q 86 -104 90 -54 Q 62 -90 30 -98 Z" fill="#2f9c86" />
            <path d="M 30 -98 Q 4 -146 38 -160 Q 56 -130 30 -98 Z" />
          </g>
          <circle cx={21} cy={-90} r={10} fill="#ffb443" />
          <circle cx={39} cy={-87} r={10} fill="#d88a2a" />
        </g>
      ))}

      <g ref={boat} transform="translate(-450 660)">
        <path d="M 12 -10 L 12 -140" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
        <path d="M 22 -128 Q 96 -92 98 -34 L 22 -34 Z" fill="#fff4df" />
        <path d="M 22 -82 Q 70 -76 87 -62 L 94 -48 Q 60 -60 22 -60 Z" fill="#4cc9b0" />
        <path d="M 12 -142 L -30 -130 L 12 -118 Z" fill="#ffb443" />
        <g ref={lookout}>
          <path d="M -24 30 Q -24 -14 0 -14 Q 24 -14 24 30 Z" fill="#4cc9b0" />
          <circle cy={-32} r={23} fill="#ffd2b0" />
          <path d="M -23 -40 Q -18 -68 4 -66 Q 24 -62 23 -40 Z" fill="#f0587c" />
          <rect x={-26} y={-44} width={52} height={10} rx={5} fill="#fff4df" />
          <circle cx={-3} cy={-68} r={9} fill="#fff4df" />
          <circle cx={6} cy={-27} r={4} fill="#1d1238" />
          <g transform="rotate(-8 14 -28)">
            <rect x={10} y={-35} width={32} height={15} rx={4} fill="#ffb443" stroke="#1d1238" strokeWidth={3} />
            <rect x={40} y={-39} width={28} height={23} rx={5} fill="#d88a2a" stroke="#1d1238" strokeWidth={3} />
            <ellipse cx={68} cy={-27.5} rx={5} ry={11} fill="#8fa8ff" />
          </g>
          <circle cx={20} cy={-16} r={9} fill="#ffd2b0" />
        </g>
        <path d="M -108 -28 L 112 -28 Q 102 30 56 34 L -62 34 Q -98 24 -108 -28 Z" fill="#f0587c" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M -93 6 L 99 6 Q 90 22 74 28 L -73 28 Q -86 20 -93 6 Z" fill="#d13a60" />
        <path d="M -96 -10 L 101 -10" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
        <g ref={alarm} transform="scale(0)">
          <path d="M -9 -34 L 9 -34 L 4 8 L -4 8 Z" fill="#ffb443" stroke="#ffb443" strokeWidth={6} strokeLinejoin="round" />
          <circle cy={26} r={8} fill="#ffb443" />
        </g>
      </g>

      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} ref={(el) => { bubbles.current[i] = el }} r={0} fill="none" stroke="#fff4df" strokeWidth={3} />
      ))}

      <g clipPath={`url(#${clip})`}>
        {VOLCANOES.map((volcano, i) => (
          <g key={volcano.x} ref={(el) => { faces.current[i] = el }} visibility="hidden">
            <g ref={(el) => { open.current[i] = el }}>
              <circle cx={-22} r={17} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
              <circle cx={22} r={17} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
              <g ref={(el) => { pupils.current[i] = el }} fill="#1d1238">
                <circle cx={-22} r={8} />
                <circle cx={22} r={8} />
              </g>
            </g>
            <path ref={(el) => { shut.current[i] = el }} d="M -36 -7 L -12 1 L -36 8 M 36 -7 L 12 1 L 36 8" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" visibility="hidden" />
            <ellipse ref={(el) => { mouths.current[i] = el }} cy={32} rx={11} ry={6} fill="#1d1238" opacity={0} />
            <path ref={(el) => { smiles.current[i] = el }} d="M -17 25 Q 0 50 17 25 Z" fill="#1d1238" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" visibility="hidden" />
          </g>
        ))}
      </g>

      <g ref={frontSea}>
        <path d={wave(SEA + 8, 20, 54)} fill="#5670d2" />
        <path d={wave(SEA + 8, 20, 54).split(' L ')[0]} fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M ${-560 + i * 172} ${SEA + 36 + (i % 3) * 8} q 24 -10 48 0`} fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
        ))}
      </g>

      {VOLCANOES.map((volcano, i) => (
        <g key={volcano.x} ref={(el) => { splashes.current[i] = el }} fill="#fff4df" visibility="hidden">
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${side * volcano.w * 0.4} 0) scale(${side} 1)`}>
              <ellipse cx={10} cy={-30} rx={10} ry={20} transform="rotate(25 10 -30)" />
              <ellipse cx={42} cy={-18} rx={8} ry={16} transform="rotate(55 42 -18)" />
              <circle cx={28} cy={-62} r={8} />
              <circle cx={66} cy={-42} r={6} />
            </g>
          ))}
        </g>
      ))}

      <g ref={sneeze} opacity={0} stroke="#ffb443" strokeWidth={12} strokeLinecap="round">
        <path d="M -78 -8 L -132 -22 M -60 -40 L -100 -76 M 60 -40 L 100 -76 M 78 -8 L 132 -22 M 0 -54 L 0 -96" />
      </g>

      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} ref={(el) => { blobs.current[i] = el }} r={7 + (i % 4) * 3} fill={i % 3 === 0 ? '#f0587c' : '#ffb443'} stroke="#fff4df" strokeWidth={2} visibility="hidden" />
      ))}
    </svg>
  )
}
