import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.8

const BONK = 0.45
const LAND = [1.45, 2.1, revealAt] as const
const GOAL = revealAt + 0.7

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.9, 0.03, 400, 1400)
    ;[0, 2, 3].forEach((d, i) => pluck(v, d, 0.36 + i * 0.36, 0.1 - i * 0.015))
    ;[7, 8, 10].forEach((d, i) => musicBox(v, d, 1.5 + i * 0.18, 0.07))
  },
  answer: (v) => {
    air(v, 0.1, 0.35, 0.04, 500, 1800)
    pluck(v, -3, BONK, 0.14)
    air(v, BONK + 0.05, 0.75, 0.05, 900, 3000)
    ;[3, 5, 7].forEach((d, i) => {
      pluck(v, d, LAND[i]!, 0.12)
      bell(v, d + 5, LAND[i]!, 0.08)
    })
    pad(v, [0, 2, 3, 5], revealAt, 0.03, 1.8)
    air(v, revealAt + 0.1, 0.6, 0.04, 600, 2400)
    pluck(v, -5, GOAL, 0.13)
    ;[8, 10, 12, 13, 15].forEach((d, i) => musicBox(v, d, GOAL + 0.08 + i * 0.12, 0.07))
  },
}

const GROUND = 712
const R = 78
const REST = GROUND - R

const point = ([lon, lat]: number[]) => `${800 + (lon! + 110) * 6.8} ${706 - (lat! - 14) * 4.65}`
const shape = (points: number[][]) => `M ${points.map(point).join(' L ')} Z`

const CANADA = [
  shape([[-141, 69.6], [-128, 70.2], [-115, 68], [-100, 68], [-96, 71.5], [-90, 68.5], [-85, 69.8], [-82, 68], [-91, 64], [-94.5, 59], [-92, 57], [-85, 55.3], [-82, 55], [-82, 52.5], [-80, 51.3], [-79, 54.5], [-76.5, 56], [-78.5, 59], [-78, 62.3], [-73, 62.3], [-68, 58.5], [-65, 60.3], [-62, 57], [-56, 53], [-56, 51.5], [-60, 50.2], [-66, 50.2], [-69, 48.5], [-64, 49], [-64, 47], [-60, 46], [-66, 44], [-67, 45], [-68, 47.3], [-70, 46.5], [-71.5, 45], [-75, 45], [-79, 43.5], [-79, 43], [-82.5, 42], [-82.5, 45], [-84.5, 46.5], [-88, 48], [-95, 49], [-123, 49], [-128, 51], [-130, 55], [-134, 58.5], [-137, 59], [-141, 60.3]]),
  shape([[-59, 47.8], [-56, 51.5], [-53, 48], [-53, 46.8], [-56, 47]]),
  shape([[-117, 70.3], [-116, 73], [-106, 73], [-102, 69.3], [-109, 69.5]]),
  shape([[-90, 73.3], [-80, 73.5], [-70, 71], [-62, 67], [-65, 63], [-72, 64.5], [-78, 64.8], [-73, 68], [-82, 70], [-89, 71]]),
].join(' ')

const USA = [
  shape([[-123, 49], [-95, 49], [-88, 48], [-84.5, 46.5], [-82.5, 45], [-82.5, 42], [-79, 43], [-79, 43.5], [-75, 45], [-71.5, 45], [-70, 46.5], [-68, 47.3], [-67, 45], [-70, 43.5], [-70, 41.8], [-74, 40.5], [-76, 37], [-75.5, 35.5], [-81, 31.5], [-80, 26], [-81, 25.2], [-83, 29], [-85, 30], [-90, 29], [-94, 29.5], [-97, 28], [-97, 26], [-99.5, 27.5], [-101.5, 29.8], [-103, 29], [-106.5, 31.8], [-111, 31.3], [-114.8, 32.5], [-117, 32.5], [-120.5, 34.5], [-124, 40], [-124.5, 48]]),
  shape([[-141, 69.6], [-141, 60.3], [-137, 59], [-134, 58.5], [-130, 55], [-133, 55.5], [-137, 58], [-140, 59.5], [-146, 61], [-151, 59.3], [-155, 57.5], [-164, 54.6], [-158, 58.5], [-162, 59], [-165, 61], [-164, 63], [-161, 64.5], [-168, 65.7], [-163, 67], [-166, 68.5], [-156.5, 71.3], [-148, 70.3]]),
].join(' ')

const MEXICO = shape([[-117, 32.5], [-114.8, 32.5], [-111, 31.3], [-106.5, 31.8], [-103, 29], [-101.5, 29.8], [-99.5, 27.5], [-97, 26], [-97.8, 22], [-96, 19], [-94, 18.2], [-91, 18.7], [-90.5, 21], [-87, 21.5], [-88, 18.5], [-91, 17.8], [-90.5, 16], [-92.2, 14.5], [-96, 15.7], [-101, 17.3], [-105.5, 20], [-106, 23], [-109.5, 26.5], [-113, 31], [-114.8, 31.8], [-114.3, 30], [-112, 27], [-109.5, 23], [-112.5, 24.8], [-115, 28], [-116, 30.5]])

const HOSTS = [
  { d: CANADA, colour: '#f0587c', cx: 834, cy: 501 },
  { d: USA, colour: '#ffb443', cx: 868, cy: 585 },
  { d: MEXICO, colour: '#4cc9b0', cx: 854, cy: 664 },
]

const OTHERS = [
  shape([[-92.2, 14.5], [-90.5, 16], [-88.3, 16], [-83.3, 15], [-84, 13], [-87, 13]]),
  shape([[-85, 22], [-80, 23.2], [-74, 20.2], [-78, 20], [-81, 22]]),
]

const LAKES = [
  shape([[-92, 46.8], [-90, 48], [-88, 48.6], [-86, 47.9], [-84.6, 46.6], [-86.5, 46.4], [-88, 47], [-90, 46.6]]),
  shape([[-87.6, 42], [-88, 44], [-86.8, 45.7], [-85.4, 45.6], [-86.3, 44], [-86.4, 42.2]]),
  shape([[-84.3, 45.8], [-82, 46], [-80.2, 45], [-81.5, 43.4], [-82.6, 43.2], [-83.2, 45]]),
]

type Spot = { x: number; y: number; r: number }
type Leg = { at: number; end: number; from: Spot; to: Spot; arc: number }

const START: Spot = { x: 520, y: REST, r: R }
const ANSWER_LEGS: Leg[] = [
  { at: 0.1, end: BONK, from: START, to: { x: 705, y: 585, r: 72 }, arc: 75 },
  { at: BONK, end: LAND[0], from: { x: 705, y: 585, r: 72 }, to: { x: 834, y: 470, r: 36 }, arc: 85 },
  { at: LAND[0], end: LAND[1], from: { x: 834, y: 470, r: 36 }, to: { x: 868, y: 554, r: 36 }, arc: 85 },
  { at: LAND[1], end: LAND[2], from: { x: 868, y: 554, r: 36 }, to: { x: 854, y: 632, r: 36 }, arc: 130 },
  { at: LAND[2], end: GOAL, from: { x: 854, y: 632, r: 36 }, to: { x: 1385, y: GROUND - 56, r: 56 }, arc: 165 },
]

const QUESTION_LOOP = 8
const RIGHT: Spot = { x: 1085, y: REST, r: R }
const QUESTION_LEGS: Leg[] = [
  { at: 0.2, end: 0.7, from: START, to: START, arc: 55 },
  { at: 0.7, end: 1.15, from: START, to: START, arc: 35 },
  { at: 2.8, end: 3.8, from: START, to: RIGHT, arc: 135 },
  { at: 4.4, end: 4.9, from: RIGHT, to: RIGHT, arc: 55 },
  { at: 4.9, end: 5.35, from: RIGHT, to: RIGHT, arc: 35 },
  { at: 6.8, end: 7.8, from: RIGHT, to: START, arc: 135 },
]

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const squashAfter = (age: number) => (age < 0 ? 0 : Math.exp(-age * 9) * Math.cos(age * 20) * 0.2)

function follow(legs: Leg[], t: number) {
  let spot = legs[0]!.from
  let squash = 0
  let lift = 0
  for (const leg of legs) {
    if (t < leg.at) break
    const p = clamp((t - leg.at) / (leg.end - leg.at))
    const air = 4 * p * (1 - p)
    spot = { x: mix(leg.from.x, leg.to.x, p), y: mix(leg.from.y, leg.to.y, p) - air * leg.arc, r: mix(leg.from.r, leg.to.r, p) }
    lift = air
    squash = p < 1 ? -0.07 * Math.abs(1 - 2 * p) : squashAfter(t - leg.end)
  }
  return { ...spot, squash, lift }
}

const PENTAGON = 'M 0 -21 L 20 -6 L 12 17 L -12 17 L -20 -6 Z'
const STAR = 'M 0 -13 L 4 -4 L 13 -3 L 6 3 L 8 13 L 0 8 L -8 13 L -6 3 L -13 -3 L -4 -4 Z'
const CONFETTI = ['#ffb443', '#f0587c', '#4cc9b0', '#8fa8ff', '#fff4df']

export default function WorldCupHostsScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const id = useId()
  const ball = useRef<SVGGElement>(null)
  const skin = useRef<SVGGElement>(null)
  const patches = useRef<SVGGElement>(null)
  const hat = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const lids = useRef<SVGPathElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const mouth = useRef<SVGPathElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const shadow = useRef<SVGEllipseElement>(null)
  const clipRect = useRef<SVGRectElement>(null)
  const paper = useRef<SVGGElement>(null)
  const rolls = useRef<(SVGGElement | null)[]>([])
  const ribbon = useRef<SVGGElement>(null)
  const ribbonBits = useRef<(SVGGElement | null)[]>([])
  const hosts = useRef<(SVGGElement | null)[]>([])
  const lit = useRef<(SVGPathElement | null)[]>([])
  const rings = useRef<(SVGCircleElement | null)[]>([])
  const confetti = useRef<(SVGGElement | null)[]>([])
  const net = useRef<SVGGElement>(null)
  const stars = useRef<(SVGPathElement | null)[]>([])

  useFrame((t) => {
    const enter = clamp(t / 1.1)
    let state
    if (answering) {
      state = follow(ANSWER_LEGS, t)
      if (t > GOAL) {
        const hop = Math.abs(Math.sin((t - GOAL) * 3.4))
        state.y -= hop * 38 * smooth((t - GOAL - 0.3) / 0.6)
        state.lift = hop * 0.4
        if (t > GOAL + 0.3) state.squash = (1 - hop) ** 6 * 0.12
      }
    } else if (t < 1.1) {
      const bounce = Math.abs(Math.sin(enter * Math.PI * 3))
      state = { x: mix(-420, START.x, 1 - (1 - enter) ** 2), y: REST - bounce * 130 * (1 - enter * 0.6), r: R, squash: (1 - bounce) ** 5 * 0.16, lift: bounce }
    } else {
      state = follow(QUESTION_LEGS, (t - 1.1) % QUESTION_LOOP)
    }

    const { x, y, r, squash, lift } = state
    const size = r / R
    ball.current?.setAttribute('transform', `translate(${x} ${y}) scale(${size})`)
    skin.current?.setAttribute('transform', `translate(0 ${R}) scale(${1 + squash} ${1 - squash}) translate(0 ${-R})`)
    patches.current?.setAttribute('transform', `rotate(${((x - START.x) / R) * 57.3})`)
    hat.current?.setAttribute('transform', `translate(0 ${-lift * 18}) rotate(${-8 + Math.sin(t * 2.2) * 3 - lift * 10})`)
    shadow.current?.setAttribute('cx', `${x}`)
    shadow.current?.setAttribute('rx', `${r * (1 - lift * 0.45)}`)
    shadow.current?.setAttribute('opacity', `${answering && t > BONK && t < GOAL ? 0 : 0.45}`)

    const happy = answering && t > LAND[0]
    const blink = !happy && t % 3.4 < 0.13
    eyes.current?.setAttribute('visibility', blink || (happy && t > GOAL) ? 'hidden' : 'inherit')
    lids.current?.setAttribute('visibility', blink || (happy && t > GOAL) ? 'inherit' : 'hidden')
    lids.current?.setAttribute('d', happy ? 'M -36 -6 Q -22 -26 -8 -6 M 8 -6 Q 22 -26 36 -6' : 'M -34 -8 L -10 -8 M 10 -8 L 34 -8')
    pupils.current?.setAttribute('transform', `translate(${x < 800 ? 5 : -5} ${answering ? 0 : Math.sin(t * 0.8) * 2 - 2})`)
    mouth.current?.setAttribute('visibility', happy ? 'hidden' : 'inherit')
    grin.current?.setAttribute('visibility', happy ? 'inherit' : 'hidden')

    const open = answering ? back((t - BONK - 0.05) / 0.75) : 0
    const half = 28 + open * 442
    clipRect.current?.setAttribute('x', `${800 - half}`)
    clipRect.current?.setAttribute('width', `${half * 2}`)
    paper.current?.setAttribute('visibility', open > 0 ? 'visible' : 'hidden')

    const arrive = answering ? 1 : back((t - 0.15) / 0.6)
    const nudge = !answering && t > 2 ? Math.max(Math.sin(t * 1.57), 0) ** 12 * Math.sin(t * 22) * 2.5 : 0
    const bonk = answering && t > BONK ? Math.exp(-(t - BONK) * 8) * Math.sin((t - BONK) * 30) * 4 : 0
    rolls.current.forEach((roll, i) => {
      const side = i ? 1 : -1
      const thin = 1 - clamp(open) * 0.3
      roll?.setAttribute('transform', `translate(${800 + side * half} ${GROUND + 8}) rotate(${nudge + bonk}) scale(${thin * arrive} ${arrive})`)
    })

    ribbon.current?.setAttribute('visibility', answering && t > BONK ? 'hidden' : 'visible')
    ribbon.current?.setAttribute('transform', `translate(800 572) rotate(${nudge * 1.5}) scale(${arrive})`)
    ribbonBits.current.forEach((bit, i) => {
      const age = answering ? t - BONK : -1
      const side = i % 2 ? 1 : -1
      const fx = 800 + side * (90 + i * 45) * age
      const fy = 572 - (i < 2 ? 260 : 120) * age + 420 * age * age
      bit?.setAttribute('transform', `translate(${fx} ${fy}) rotate(${age * side * 500})`)
      bit?.setAttribute('visibility', age > 0 && age < 0.55 ? 'visible' : 'hidden')
      bit?.setAttribute('opacity', `${1 - smooth((age - 0.25) / 0.3)}`)
    })

    HOSTS.forEach((host, i) => {
      const age = answering ? t - LAND[i]! : -1
      const wave = t > revealAt + 1.2 ? Math.max(Math.sin((t - revealAt) * 3 - i * 0.9), 0) ** 8 * 0.05 : 0
      const pop = age < 0 ? 1 : 1 + Math.exp(-age * 6) * Math.sin(age * 16) * 0.22 + (answering ? wave : 0)
      hosts.current[i]?.setAttribute('transform', `translate(${host.cx} ${host.cy}) scale(${pop}) translate(${-host.cx} ${-host.cy})`)
      lit.current[i]?.setAttribute('opacity', `${smooth(age / 0.15)}`)
      const ring = rings.current[i]
      ring?.setAttribute('r', `${30 + smooth(age / 0.6) * 110}`)
      ring?.setAttribute('opacity', `${age > 0 ? 1 - clamp(age / 0.6) : 0}`)
    })

    confetti.current.forEach((piece, i) => {
      const age = answering ? t - revealAt : -1
      const side = i % 2 ? 1 : -1
      const fx = 800 + side * (120 + ((i * 97) % 420)) * age * 1.1
      const fy = 540 - (170 + ((i * 53) % 190)) * age + 210 * age * age
      piece?.setAttribute('transform', `translate(${fx} ${fy}) rotate(${age * side * (160 + i * 11)}) scale(1 ${Math.cos(age * 7 + i)})`)
      piece?.setAttribute('visibility', age > 0 && fy < GROUND ? 'visible' : 'hidden')
    })

    const hit = answering ? t - GOAL : -1
    const bulge = hit < 0 ? 0 : Math.exp(-hit * 5) * Math.cos(hit * 17) * 0.22
    net.current?.setAttribute('transform', `translate(1310 0) scale(${1 + bulge} 1) translate(-1310 0)`)

    stars.current.forEach((star, i) => {
      const age = answering ? t - GOAL - i * 0.08 : -1
      const angle = -2.9 + i * 0.56
      const out = smooth(age / 0.5)
      star?.setAttribute('transform', `translate(${1380 + Math.cos(angle) * out * 115} ${615 + Math.sin(angle) * out * 140}) rotate(${age * 120}) scale(${age > 0 ? back(age / 0.35) * (1 + Math.sin(t * 4 + i) * 0.15) : 0})`)
    })
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id={`${id}map`}>
        <rect ref={clipRect} x={772} y={405} width={56} height={330} />
      </clipPath>
      <clipPath id={`${id}ball`}>
        <circle r={R} />
      </clipPath>

      <rect x={-700} y={GROUND} width={3000} height={24} rx={12} fill="#35245f" />
      <path d={`M -700 ${GROUND} H 2300`} stroke="#493379" strokeWidth={8} />

      <g stroke="#1d1238" strokeWidth={4} strokeLinejoin="round">
        <path d="M 170 632 v -20 q 0 -12 12 -12 h 36 q 12 0 12 12 v 20" fill="none" stroke="#fff4df" strokeWidth={10} />
        <rect x={104} y={628} width={196} height={84} rx={16} fill="#4cc9b0" />
        <path d="M 106 684 h 192 v 12 q 0 14 -14 14 h -164 q -14 0 -14 -14 Z" fill="#2f9c86" stroke="none" />
        <path d="M 142 630 v 80 M 262 630 v 80" stroke="#fff4df" strokeWidth={12} />
        <g transform="rotate(-5 205 590)">
          <path d="M 180 560 v -14 q 0 -10 10 -10 h 30 q 10 0 10 10 v 14" fill="none" stroke="#fff4df" strokeWidth={9} />
          <rect x={132} y={558} width={146} height={68} rx={14} fill="#f0587c" />
          <path d="M 134 604 h 142 v 8 q 0 12 -12 12 h -118 q -12 0 -12 -12 Z" fill="#d13a60" stroke="none" />
          <circle cx={172} cy={590} r={17} fill="#ffb443" />
          <rect x={214} y={574} width={42} height={28} rx={6} fill="#fff4df" transform="rotate(12 235 588)" />
          <path d={STAR} transform="translate(235 589) scale(0.7)" fill="#8fa8ff" stroke="none" />
        </g>
      </g>

      <g ref={net}>
        <path d="M 1310 535 L 1415 535 L 1466 712 L 1310 712 Z" fill="#1d1238" opacity={0.55} />
        <path
          d="M 1336 535 L 1349 712 M 1362 535 L 1388 712 M 1389 535 L 1427 712 M 1310 570 H 1425 M 1310 605 H 1435 M 1310 640 H 1445 M 1310 675 H 1455"
          fill="none" stroke="#8fa8ff" strokeWidth={4} opacity={0.8}
        />
        <path d="M 1310 535 L 1415 535 L 1466 712" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M 1310 712 V 535" stroke="#fff4df" strokeWidth={16} strokeLinecap="round" />

      <g ref={paper} clipPath={`url(#${id}map)`} visibility="hidden">
        <rect x={330} y={414} width={940} height={310} fill="#fff4df" />
        <rect x={330} y={424} width={940} height={290} fill="#5670d2" />
        <path d="M 330 495 H 1270 M 330 570 H 1270 M 330 645 H 1270 M 450 424 V 714 M 620 424 V 714 M 980 424 V 714 M 1150 424 V 714" stroke="#8fa8ff" strokeWidth={2} opacity={0.5} />
        {[[405, 560], [540, 640], [1130, 575], [1180, 665], [620, 685], [1060, 690]].map(([wx, wy]) => (
          <path key={`${wx} ${wy}`} d={`M ${wx} ${wy} q 12 -10 24 0 t 24 0`} fill="none" stroke="#fff4df" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
        ))}
        <g transform="translate(430 640)" stroke="#1d1238" strokeWidth={3} strokeLinejoin="round">
          <circle r={38} fill="#fff4df" />
          <path d="M 0 -52 L 10 -10 L 52 0 L 10 10 L 0 52 L -10 10 L -52 0 L -10 -10 Z" fill="#ffb443" />
          <circle r={8} fill="#f0587c" />
        </g>
        <g clipPath={`url(#${id}map)`}>
          {OTHERS.map((d) => <path key={d} d={d} fill="#b7a9cf" stroke="#1d1238" strokeWidth={3} strokeLinejoin="round" />)}
        </g>
        {HOSTS.map((host, i) => (
          <g key={host.colour} ref={(el) => { hosts.current[i] = el }}>
            <path d={host.d} fill="#e3d3b4" stroke="#1d1238" strokeWidth={6} strokeLinejoin="round" />
            <path ref={(el) => { lit.current[i] = el }} d={host.d} fill={host.colour} stroke="#fff4df" strokeWidth={3.5} strokeLinejoin="round" opacity={0} />
          </g>
        ))}
        {LAKES.map((d) => <path key={d} d={d} fill="#5670d2" />)}
      </g>

      {HOSTS.map((host, i) => (
        <circle key={host.colour} ref={(el) => { rings.current[i] = el }} cx={host.cx} cy={host.cy} r={0} fill="none" stroke="#fff4df" strokeWidth={8} opacity={0} />
      ))}

      {[0, 1].map((i) => (
        <g key={i} ref={(el) => { rolls.current[i] = el }} transform={`translate(${772 + i * 56} ${GROUND + 8}) scale(${answering ? 1 : 0})`}>
          <rect x={-9} y={-322} width={18} height={326} rx={9} fill="#d88a2a" stroke="#1d1238" strokeWidth={3} />
          <rect x={-28} y={-300} width={56} height={296} rx={14} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
          <rect x={6} y={-296} width={17} height={288} rx={8} fill="#e3d3b4" />
          <path d="M -15 -284 V -24" stroke="#8fa8ff" strokeWidth={8} strokeLinecap="round" />
          <ellipse cy={-298} rx={26} ry={9} fill="#e3d3b4" stroke="#1d1238" strokeWidth={4} />
          <path d="M -13 -298 q 12 -8 24 0 q -8 6 -16 1" fill="none" stroke="#1d1238" strokeWidth={3} strokeLinecap="round" />
          <circle cy={-324} r={13} fill="#ffb443" stroke="#1d1238" strokeWidth={3} />
          <circle cy={4} r={11} fill="#ffb443" stroke="#1d1238" strokeWidth={3} />
        </g>
      ))}

      <g ref={ribbon} stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" transform="translate(800 572) scale(0)">
        <rect x={-60} y={-17} width={120} height={34} rx={8} fill="#f0587c" />
        <path d="M -6 8 L -34 72 L -16 66 L -6 80 L 8 10 Z" fill="#d13a60" />
        <path d="M 6 8 L 30 68 L 34 52 L 50 54 L 14 6 Z" fill="#d13a60" />
        <path d="M 0 0 C -30 -48 -72 -30 -54 -4 C -42 14 -16 8 0 0 Z" fill="#f0587c" />
        <path d="M 0 0 C 30 -48 72 -30 54 -4 C 42 14 16 8 0 0 Z" fill="#f0587c" />
        <circle r={15} fill="#d13a60" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} ref={(el) => { ribbonBits.current[i] = el }} visibility="hidden">
          <path d="M -28 0 q 14 -18 28 0 t 28 0" fill="none" stroke="#f0587c" strokeWidth={14} strokeLinecap="round" />
        </g>
      ))}

      {Array.from({ length: 30 }, (_, i) => (
        <g key={i} ref={(el) => { confetti.current[i] = el }} visibility="hidden">
          <rect x={-10} y={-6} width={20} height={12} rx={3} fill={CONFETTI[i % CONFETTI.length]} />
        </g>
      ))}

      <ellipse ref={shadow} cx={-420} cy={GROUND + 6} rx={R} ry={11} fill="#1d1238" opacity={0.45} />

      <g ref={ball} transform="translate(-420 634)">
        <g ref={skin}>
          <circle r={R} fill="#fff4df" />
          <g clipPath={`url(#${id}ball)`}>
            <path d={`M 62 -48 A ${R} ${R} 0 0 1 -48 62 Q 66 62 62 -48 Z`} fill="#c9bfe0" />
            <g ref={patches} fill="#493379">
              {[0, 72, 144, 216, 288].map((a) => (
                <g key={a} transform={`rotate(${a + 36})`}>
                  <path d={PENTAGON} transform="translate(0 -76)" />
                  <path d="M 0 -55 V -46" stroke="#493379" strokeWidth={4} strokeLinecap="round" />
                </g>
              ))}
            </g>
          </g>
          <circle r={R} fill="none" stroke="#1d1238" strokeWidth={6} />
          <g ref={eyes}>
            <ellipse cx={-22} cy={-10} rx={16} ry={19} fill="#fff" stroke="#1d1238" strokeWidth={4} />
            <ellipse cx={22} cy={-10} rx={16} ry={19} fill="#fff" stroke="#1d1238" strokeWidth={4} />
            <g ref={pupils} fill="#1d1238">
              <circle cx={-22} cy={-8} r={8} />
              <circle cx={22} cy={-8} r={8} />
            </g>
          </g>
          <path ref={lids} d="M -34 -8 L -10 -8 M 10 -8 L 34 -8" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" visibility="hidden" />
          <ellipse cx={-44} cy={18} rx={11} ry={7} fill="#f0587c" opacity={0.6} />
          <ellipse cx={44} cy={18} rx={11} ry={7} fill="#f0587c" opacity={0.6} />
          <path ref={mouth} d="M -14 25 Q 0 37 14 25" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
          <path ref={grin} d="M -22 19 Q 0 58 22 19 Z" fill="#d13a60" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" visibility="hidden" />
          <g ref={hat} stroke="#1d1238" strokeWidth={4} strokeLinejoin="round">
            <path d="M -46 -66 Q -44 -114 0 -114 Q 44 -114 46 -66 Z" fill="#ffb443" />
            <path d="M -46 -76 Q 0 -86 46 -76 L 46 -66 Q 0 -76 -46 -66 Z" fill="#4cc9b0" />
            <path d="M -72 -56 Q -60 -76 0 -76 Q 60 -76 72 -56 Q 0 -74 -72 -56 Z" fill="#ffb443" />
          </g>
        </g>
      </g>

      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} ref={(el) => { stars.current[i] = el }} d={STAR} fill={i % 2 ? '#fff4df' : '#ffb443'} transform="scale(0)" />
      ))}
    </svg>
  )
}
