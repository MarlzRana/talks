import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.7, 0.03, 500, 1800)
    ;[-5, -2].forEach((d) => pluck(v, d, 1.2, 0.12))
    bell(v, 10, 1.2, 0.05)
    for (let i = 0; i < 9; i++) pluck(v, i % 2 ? 9 : 8, 1.75 + i * 0.065, 0.04)
  },
  answer: (v) => {
    air(v, 0.2, 0.8, 0.035, 400, 2000)
    ;[-5, -3].forEach((d) => pluck(v, d, 1, 0.13))
    ;[10, 13].forEach((d) => bell(v, d, 1, 0.06))
    air(v, 1.5, 0.8, 0.045, 500, 3200)
    ;[3, 5, 7, 8, 10, 12].forEach((d, i) => musicBox(v, d, 1.7 + i * 0.11, 0.06))
    ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, revealAt, 0.08))
    pad(v, [-5, 0, 3], revealAt, 0.025, 2)
    ;[12, 10, 13, 15].forEach((d, i) => musicBox(v, d, revealAt + 0.45 + i * 0.2, 0.05))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

type Point = [number, number, number]

const ring = (count: number, r: number, y: number): Point[] =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2
    return [Math.cos(a) * r, y, Math.sin(a) * r]
  })

const TABLE = ring(8, 100, -78)
const GIRDLE = ring(16, 178, 0)
const CULET: Point = [0, 158, 0]
const FACES: Point[][] = [
  TABLE,
  ...TABLE.flatMap((top, i) => {
    const g = (j: number) => GIRDLE[(2 * i + j + 16) % 16]!
    return [
      [top, TABLE[(i + 1) % 8]!, g(1)],
      [top, g(-1), g(0)],
      [top, g(0), g(1)],
    ]
  }),
  ...GIRDLE.map((p, i) => [p, GIRDLE[(i + 1) % 16]!, CULET]),
]
const SHADES = ['#5670c8', '#6c87e6', '#8fa8ff', '#adc1ff', '#d3deff', '#fff4df']
const FIRE = ['#f0587c', '#ffb443', '#4cc9b0']

const RAYS = ['#f0587c', '#ff8a5c', '#ffb443', '#4cc9b0', '#8fa8ff', '#b98cff']

const SPARKLES = [
  [590, 462, 1], [1012, 448, 0.8], [640, 668, 0.65], [975, 690, 0.9], [800, 428, 0.55], [1450, 455, 0.7], [130, 640, 0.7],
] as const

const HIT = 1.2
const DRILL = 1.95
const LOOP = 4.5

export default function HardestSubstanceScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const hammer = useRef<SVGGElement>(null)
  const drill = useRef<SVGGElement>(null)
  const bit = useRef<(SVGPathElement | null)[]>([])
  const cloth = useRef<SVGGElement>(null)
  const gem = useRef<SVGGElement>(null)
  const facets = useRef<(SVGPolygonElement | null)[]>([])
  const beam = useRef<SVGGElement>(null)
  const rays = useRef<(SVGPolygonElement | null)[]>([])
  const sparkles = useRef<(SVGGElement | null)[]>([])
  const bonk = useRef<SVGGElement>(null)
  const grind = useRef<SVGGElement>(null)
  const plaster = useRef<SVGGElement>(null)
  const hammerFaces = useRef<(SVGGElement | null)[]>([])
  const drillFaces = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const enter = answering ? 1 : back(span(t, 0, 0.9))
    const since = t - revealAt

    let angle = -18 + Math.sin(t * 2) * 1.5
    let hop = 0
    let hammerFace = 0
    let impact = 0
    let drillX = 1254
    let jitter = 0
    let bend = 0
    let drillFace = 0
    let grinding = false
    let clothKick = 0

    if (answering) {
      if (t < 0.7) angle = lerp(-18, -42, smooth(span(t, 0, 0.7)))
      else if (t < 1) angle = lerp(-42, 37, span(t, 0.7, 1) ** 2)
      else {
        angle = lerp(37, -24, back(span(t, 1, 1.55))) + Math.sin(t * 24) * 7 * Math.exp(-(t - 1) * 3.5)
        hammerFace = 1
      }
      drillX = lerp(1254, 1208, smooth(span(t, 0.45, 0.85)))
      grinding = t > 0.85 && t < 1.25
      bend = smooth(span(t, 0.95, 1.4))
      if (t >= 1) drillFace = 1
      drillX = lerp(drillX, 1258, back(span(t, 1.25, 1.7)))
      impact = t >= 1 ? 1 - span(t, 1.05, 1.4) : 0
      clothKick = t >= 1 ? Math.sin((t - 1) * 26) * Math.exp(-(t - 1) * 5) : 0
      if (since > 0) {
        hammerFace = 2
        drillFace = 2
        hop = Math.abs(Math.sin(since * 4.2)) * 22 * Math.exp(-since * 0.7)
        angle = -20 + Math.sin(since * 2.1) * 4
      }
    } else if (t > 0.5) {
      const h = ((t - HIT + 1) % LOOP) - 1
      if (h > -0.65 && h <= -0.22) angle = lerp(angle, -40, smooth(span(h, -0.65, -0.22)))
      else if (h > -0.22 && h <= 0) angle = lerp(-40, 37, span(h, -0.22, 0) ** 2)
      else if (h > 0 && h < 1.3) {
        angle = lerp(37, angle, back(span(h, 0, 0.7))) + Math.sin(h * 24) * 6 * Math.exp(-h * 3.5)
        hammerFace = 1
        impact = 1 - span(h, 0.08, 0.4)
        clothKick = Math.sin(h * 26) * Math.exp(-h * 5)
      }
      const d = ((t - DRILL + 1) % LOOP) - 1
      drillX = lerp(1254, 1208, smooth(span(d, -0.45, 0)) * (1 - smooth(span(d, 0.85, 1.25))))
      grinding = d > 0 && d < 0.85
      bend = d < 0.85 ? 0.42 * smooth(span(d, 0.15, 0.85)) : 0.42 * Math.cos((d - 0.85) * 18) * Math.exp(-(d - 0.85) * 4)
      if (d > 0.35 && d < 1.9) drillFace = 1
    }
    if (grinding) jitter = Math.sin(t * 75) * 4

    hammer.current?.setAttribute('transform', `translate(${430 - (1 - enter) * 800} ${716 - hop}) rotate(${angle})`)
    const bob = grinding ? 0 : Math.sin(t * 2.3) * 5
    drill.current?.setAttribute(
      'transform',
      `translate(${drillX + (1 - enter) * 900 + jitter} ${578 + bob - hop + jitter * 0.6}) rotate(${grinding ? jitter * 0.5 : Math.sin(t * 1.7) * 2})`,
    )
    hammerFaces.current.forEach((el, i) => el?.setAttribute('opacity', i === hammerFace ? '1' : '0'))
    drillFaces.current.forEach((el, i) => el?.setAttribute('opacity', i === drillFace ? '1' : '0'))
    plaster.current?.setAttribute('opacity', answering && t > 1.05 ? '1' : '0')

    let x = -92
    let y = -12
    let path = `M${x} ${y}`
    for (let i = 1; i <= 24; i++) {
      const s = i / 24
      const a = bend * s ** 1.2 * 4.6
      x -= Math.cos(a) * 6
      y -= Math.sin(a) * 6
      path += `L${x.toFixed(1)} ${y.toFixed(1)}`
    }
    bit.current.forEach((el) => el?.setAttribute('d', path))

    bonk.current?.setAttribute('opacity', String(impact))
    bonk.current?.setAttribute('transform', `translate(628 566) scale(${0.7 + 0.5 * (1 - impact)})`)
    grind.current?.setAttribute('opacity', grinding ? '1' : '0')
    grind.current?.setAttribute('transform', `translate(976 566) scale(${1 + 0.25 * Math.sin(t * 40)}) rotate(${Math.sin(t * 31) * 14})`)

    const crouch = answering ? Math.sin(span(t, 1.35, 1.65) * Math.PI) : 0
    const fly = answering ? span(t, 1.6, 2.35) ** 2 : 0
    const sx = 1 + clothKick * 0.03 + crouch * 0.07 - fly * 0.25
    const sy = 1 - clothKick * 0.03 - crouch * 0.1 + fly * 0.2
    const drop = answering ? 0 : (1 - back(span(t, 0.05, 0.75))) * -40
    cloth.current?.setAttribute('transform', `translate(${800 + fly * 260} ${690 + drop - fly * 1100}) rotate(${fly * 35}) scale(${sx * (answering ? 1 : enter)} ${sy * (answering ? 1 : enter)})`)
    cloth.current?.setAttribute('opacity', fly >= 1 ? '0' : '1')

    const shown = answering && t > 1.6
    const pop = since > 0 ? Math.sin(since * 11) * Math.exp(-since * 3.5) * 0.12 : 0
    const float = since > 0 ? Math.sin(since * 1.8) * 5 * span(since, 0, 1) : 0
    gem.current?.setAttribute('opacity', shown ? '1' : '0')
    gem.current?.setAttribute('transform', `translate(800 ${540 - float}) scale(${1 + pop} ${1 - pop * 0.6})`)

    if (shown) {
      const spin = t * 0.55 + 2.2 * smooth(span(t, 1.6, 3.2))
      const tilt = 0.24
      const turn = ([px, py, pz]: Point): Point => {
        const rx = px * Math.cos(spin) - pz * Math.sin(spin)
        const rz = px * Math.sin(spin) + pz * Math.cos(spin)
        return [rx, py * Math.cos(tilt) + rz * Math.sin(tilt), rz * Math.cos(tilt) - py * Math.sin(tilt)]
      }
      const middle = turn([0, 20, 0])
      FACES.forEach((face, i) => {
        const el = facets.current[i]
        if (!el) return
        const p = face.map(turn)
        const [a, b, c] = [p[0]!, p[1]!, p[2]!]
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const
        const w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const
        const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]] as const
        const out = Math.sign(n[0] * (a[0] - middle[0]) + n[1] * (a[1] - middle[1]) + n[2] * (a[2] - middle[2]))
        const length = out * Math.hypot(...n) || 1
        const [nx, ny, nz] = [n[0] / length, n[1] / length, n[2] / length]
        if (nz <= 0) return el.setAttribute('opacity', '0')
        const light = -0.55 * nx - 0.6 * ny + 0.58 * nz
        const alternate = i % 2 ? 0.16 : -0.12
        const shade = Math.round(clamp(0.18 + light * 0.72 + alternate) * (SHADES.length - 1))
        const glint = since > 0 && Math.sin(t * 2.6 + i * 2.3) > 0.9
        el.setAttribute('points', p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' '))
        el.setAttribute('fill', glint ? FIRE[i % FIRE.length]! : SHADES[shade]!)
        el.setAttribute('opacity', '1')
      })
    }

    const inbound = answering ? smooth(span(t, 2.1, revealAt)) : 0
    beam.current?.setAttribute('opacity', inbound > 0 ? '1' : '0')
    beam.current?.querySelectorAll('line').forEach((line) => {
      line.setAttribute('x2', String(lerp(-340, 690, inbound)))
      line.setAttribute('y2', String(lerp(440, 548, inbound)))
    })
    const out = answering ? smooth(span(t, revealAt, revealAt + 0.45)) : 0
    rays.current.forEach((el, i) => {
      if (!el) return
      const sway = Math.sin(t * 1.3 + i * 0.6) * 7
      const edge = (k: number, p: number) => {
        const near = 540 + k * 7
        const far = 562 + (428 + k * 49 + sway - 562) * 1.6
        return `${lerp(880, 1900, p)},${lerp(near, far, p)}`
      }
      el.setAttribute('points', `${edge(i, 0)} ${edge(i, out)} ${edge(i + 1, out)} ${edge(i + 1, 0)}`)
      el.setAttribute('opacity', out > 0 ? '0.85' : '0')
    })

    sparkles.current.forEach((el, i) => {
      const [sx, sy, size] = SPARKLES[i]!
      const born = answering ? back(span(t, revealAt + i * 0.08, revealAt + 0.4 + i * 0.08)) : 0
      const twinkle = 0.85 + 0.3 * Math.sin(t * 3 + i * 1.9)
      el?.setAttribute('transform', `translate(${sx} ${sy}) scale(${size * born * twinkle}) rotate(${Math.sin(t + i) * 15})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={beam} opacity={0} strokeLinecap="round">
        <line x1={-340} y1={440} stroke="#fff4df" strokeWidth={42} opacity={0.25} />
        <line x1={-340} y1={440} stroke="#fff4df" strokeWidth={18} />
      </g>
      {RAYS.map((fill, i) => (
        <polygon key={fill} ref={(el) => { rays.current[i] = el }} fill={fill} opacity={0} />
      ))}

      <ellipse cx={800} cy={722} rx={250} ry={16} fill="#1d1238" opacity={0.6} />
      <path d="M592 684Q800 650 1008 684Q1030 704 1008 722Q800 742 592 722Q570 704 592 684Z" fill="#f0587c" />
      <path d="M580 708Q800 730 1020 708Q1020 716 1008 722Q800 742 592 722Q580 716 580 708Z" fill="#d13a60" />
      <path d="M620 686Q700 672 760 671" fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
      {[588, 1012].map((tx) => (
        <g key={tx} transform={`translate(${tx} 710)`} fill="#ffb443">
          <path d="M-7 0L-17 30H17L7 0Z" />
          <circle r={12} />
        </g>
      ))}

      <g ref={gem} opacity={0} stroke="#fff4df" strokeWidth={3.5} strokeLinejoin="round">
        {FACES.map((_, i) => (
          <polygon key={i} ref={(el) => { facets.current[i] = el }} />
        ))}
      </g>

      <g ref={cloth} transform="translate(800 690) scale(0)">
        <path d="M-190 0C-172 -60 -192 -185 -112 -234C-54 -270 54 -270 112 -234C192 -185 172 -60 190 0Q142 24 95 0Q47 24 0 0Q-47 24 -95 0Q-142 24 -190 0Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <g fill="#2f9c86">
          <path d="M-95 -3C-88 -60 -112 -130 -86 -186C-132 -130 -150 -66 -148 4Q-118 14 -95 -3Z" />
          <path d="M95 -3C100 -70 122 -128 96 -196C158 -150 162 -66 186 -4Q142 22 95 -3Z" />
        </g>
        <path d="M-126 -186Q-96 -232 -40 -246" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" opacity={0.7} />
        <g fill="none" strokeLinecap="round">
          <path d="M-42 -156C-42 -212 52 -212 48 -154C46 -122 2 -124 2 -84" stroke="#1d1238" strokeWidth={42} />
          <path d="M-42 -156C-42 -212 52 -212 48 -154C46 -122 2 -124 2 -84" stroke="#ffb443" strokeWidth={24} />
        </g>
        <circle cx={2} cy={-36} r={19} fill="#ffb443" stroke="#1d1238" strokeWidth={9} />
      </g>

      <g ref={hammer} transform="translate(-600 716)">
        <rect x={-23} y={-222} width={46} height={230} rx={20} fill="#d99a58" />
        <path d="M5 -216H23V-12Q23 8 5 8Z" fill="#b5773c" />
        <rect x={-27} y={-72} width={54} height={80} rx={20} fill="#f0587c" />
        <path d="M-25 -50L25 -62M-25 -24L25 -36" stroke="#d13a60" strokeWidth={8} strokeLinecap="round" />
        <g transform="translate(0 -248)">
          <path d="M-62 -48C-108 -54 -134 -24 -138 30C-112 0 -92 -4 -62 6Z" fill="#6c82d6" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
          <rect x={-72} y={-58} width={144} height={116} rx={30} fill="#8fa8ff" stroke="#fff4df" strokeWidth={7} />
          <rect x={60} y={-52} width={34} height={104} rx={14} fill="#6c82d6" stroke="#fff4df" strokeWidth={7} />
          <path d="M-48 -40H22" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0.8} />

          <g ref={(el) => { hammerFaces.current[0] = el }}>
            <path d="M-46 -26L-14 -14M46 -26L14 -14" stroke="#1d1238" strokeWidth={9} strokeLinecap="round" />
            <circle cx={-24} cy={2} r={10} fill="#1d1238" />
            <circle cx={28} cy={2} r={10} fill="#1d1238" />
            <path d="M-20 34Q4 22 28 34" fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" />
          </g>
          <g ref={(el) => { hammerFaces.current[1] = el }} opacity={0} fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M-38 -14L-12 4M-12 -14L-38 4M16 -14L42 4M42 -14L16 4" />
            <path d="M-26 32Q-13 20 0 32T28 32" />
          </g>
          <g ref={(el) => { hammerFaces.current[2] = el }} opacity={0}>
            <path d="M-40 0Q-25 -20 -10 0M14 0Q29 -20 44 0" fill="none" stroke="#1d1238" strokeWidth={9} strokeLinecap="round" />
            <path d="M-18 20H24Q20 46 3 46Q-14 46 -18 20Z" fill="#1d1238" />
            <ellipse cx={-48} cy={22} rx={13} ry={9} fill="#f0587c" />
            <ellipse cx={50} cy={22} rx={13} ry={9} fill="#f0587c" />
          </g>

          <g ref={plaster} opacity={0} transform="translate(30 -46) rotate(28)">
            <rect x={-38} y={-13} width={76} height={26} rx={13} fill="#ffb443" stroke="#1d1238" strokeWidth={4} />
            <rect x={-13} y={-13} width={26} height={26} fill="#fff4df" />
          </g>
        </g>
      </g>

      <g ref={drill} transform="translate(2000 578)">
        <path ref={(el) => { bit.current[0] = el }} fill="none" stroke="#fff4df" strokeWidth={21} strokeLinecap="round" strokeLinejoin="round" />
        <path ref={(el) => { bit.current[1] = el }} fill="none" stroke="#6c82d6" strokeWidth={11} strokeDasharray="8 13" strokeLinejoin="round" />
        <path d="M22 30L96 30L112 112H44Z" fill="#d13a60" />
        <rect x={28} y={102} width={108} height={40} rx={14} fill="#493379" stroke="#fff4df" strokeWidth={6} />
        <path d="M26 52Q2 56 12 82" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
        <path d="M-94 -36L-58 -52V28L-94 12Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <rect x={-64} y={-78} width={196} height={130} rx={50} fill="#f0587c" stroke="#fff4df" strokeWidth={7} />
        <path d="M-52 16Q34 40 126 8Q112 48 76 48H-10Q-40 46 -52 16Z" fill="#d13a60" />
        <path d="M98 -48V8M114 -38V-2" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" />
        <path d="M-30 -60Q14 -70 56 -62" fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0.7} />

        <g ref={(el) => { drillFaces.current[0] = el }}>
          <path d="M-36 -44L-6 -32M62 -44L32 -32" stroke="#1d1238" strokeWidth={9} strokeLinecap="round" />
          <circle cx={-16} cy={-16} r={11} fill="#1d1238" />
          <circle cx={40} cy={-16} r={11} fill="#1d1238" />
          <path d="M-4 16Q12 28 28 16" fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" />
        </g>
        <g ref={(el) => { drillFaces.current[1] = el }} opacity={0} fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M-30 -30L-6 -18L-30 -6M54 -30L30 -18L54 -6" />
          <path d="M-6 22Q12 6 30 22" />
        </g>
        <g ref={(el) => { drillFaces.current[2] = el }} opacity={0}>
          <circle cx={-16} cy={-20} r={17} fill="#fff4df" />
          <circle cx={40} cy={-20} r={17} fill="#fff4df" />
          <circle cx={-21} cy={-20} r={9} fill="#1d1238" />
          <circle cx={35} cy={-20} r={9} fill="#1d1238" />
          <ellipse cx={10} cy={20} rx={13} ry={15} fill="#1d1238" />
        </g>
      </g>

      <g ref={bonk} opacity={0} fill="none" stroke="#fff4df" strokeWidth={13} strokeLinecap="round">
        <path d="M-12 -52L-22 -100M-40 -34L-76 -66M-14 56L-24 104M-42 38L-80 68" />
      </g>
      <g ref={grind} opacity={0} strokeLinecap="round" strokeWidth={11}>
        <path d="M6 -28L22 -66M26 -12L64 -30M28 18L66 38M8 32L22 72" stroke="#ffb443" />
        <path d="M22 4H52M-6 -36L-10 -62M-6 40L-12 66" stroke="#fff4df" />
      </g>

      {SPARKLES.map((_, i) => (
        <g key={i} ref={(el) => { sparkles.current[i] = el }} transform="scale(0)">
          <path d="M0 -38Q7 -7 38 0Q7 7 0 38Q-7 7 -38 0Q-7 -7 0 -38Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
