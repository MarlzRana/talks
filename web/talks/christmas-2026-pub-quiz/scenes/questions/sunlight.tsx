import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.03, 500, 1800)
    ;[5, 7, 8].forEach((d, i) => pluck(v, d, 0.5 + i * 0.16, 0.08))
    ;[1.5, 1.95].forEach((at, i) => musicBox(v, 2 - i * 2, at, 0.05))
  },
  answer: (v) => {
    ;[0.15, 0.4].forEach((at) => pluck(v, 0, at, 0.11))
    pluck(v, 5, 0.65, 0.13)
    air(v, 0.65, 1.55, 0.05, 400, 3600)
    bell(v, 7, 1.08, 0.07)
    bell(v, 9, 1.72, 0.07)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.085))
    pad(v, [0, 2, 3], revealAt, 0.03, 2.2)
    ;[10, 12, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.45 + i * 0.13, 0.08))
  },
}

const SUN = { x: 215, y: 575 }
const EARTH = { x: 1255, y: 578 }
const LAUNCH = 0.65
const PATH = [[448, 596], [600, 628], [870, 490], [1070, 596]] as const
const START = PATH[0][0]
const END = PATH[PATH.length - 1]![0]

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

function pathY(x: number) {
  const i = Math.max(1, PATH.findIndex(([px]) => px >= x))
  const [x0, y0] = PATH[i - 1]!
  const [x1, y1] = PATH[i]!
  return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * span(x, x0, x1))) / 2
}

const passTime = (x: number) => LAUNCH + ((x - START) / (END - START)) * (revealAt - LAUNCH)

const PLANETS = [
  { x: 600, y: 523, r: 46, fill: '#d9c3b0', shade: '#b39a8a', from: -260 },
  { x: 870, y: 627, r: 68, fill: '#ffcf8a', shade: '#e8a45c', from: 420 },
]

const SPARKS = [
  [455, 450, 0.6], [715, 455, 0.9], [715, 700, 0.6], [1020, 690, 0.8], [1050, 455, 0.7], [1462, 500, 1], [1450, 690, 0.7],
] as const

const Eye = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#1d1238" />
    <circle cx={r * 0.3} cy={-r * 0.35} r={r * 0.32} fill="#fff4df" />
  </g>
)

export default function SunlightScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const sun = useRef<SVGGElement>(null)
  const rays = useRef<SVGGElement>(null)
  const flag = useRef<SVGGElement>(null)
  const runner = useRef<SVGGElement>(null)
  const body = useRef<SVGGElement>(null)
  const tail = useRef<SVGGElement>(null)
  const legs = useRef<(SVGGElement | null)[]>([])
  const trail = useRef<(SVGPathElement | null)[]>([])
  const planets = useRef<(SVGGElement | null)[]>([])
  const spinners = useRef<(SVGGElement | null)[]>([])
  const gazes = useRef<(SVGGElement | null)[]>([])
  const smiles = useRef<(SVGPathElement | null)[]>([])
  const gasps = useRef<(SVGEllipseElement | null)[]>([])
  const earth = useRef<SVGGElement>(null)
  const dim = useRef<SVGCircleElement>(null)
  const asleep = useRef<SVGGElement>(null)
  const awake = useRef<SVGGElement>(null)
  const cap = useRef<SVGGElement>(null)
  const shades = useRef<SVGGElement>(null)
  const glint = useRef<SVGGElement>(null)
  const snores = useRef<(SVGGElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const arrived = answering && since > 0
    const running = answering && t > LAUNCH && since < 0

    const sunIn = answering ? 1 : back(span(t, 0, 0.7))
    sun.current?.setAttribute('transform', `translate(${SUN.x} ${SUN.y}) scale(${sunIn * (1 + 0.012 * Math.sin(t * 2.4))})`)
    rays.current?.setAttribute('transform', `rotate(${t * 9})`)
    const wave = answering
      ? -35 * smooth(span(t, 0.1, 0.55)) + 60 * back(span(t, LAUNCH - 0.1, LAUNCH + 0.25))
      : Math.sin(t * 2.2) * 6
    flag.current?.setAttribute('transform', `translate(80 -55) rotate(${wave + (arrived ? Math.sin(t * 5) * 8 : 0)})`)

    const crouch = answering ? smooth(span(t, 0.1, 0.55)) * (t < LAUNCH ? 1 : 0) : 0
    const u = answering ? span(t, LAUNCH, revealAt) : 0
    const x = START + (END - START) * u
    const hop = arrived ? Math.abs(Math.sin(since * 4)) * 24 * Math.exp(-since * 0.35) : 0
    const warm = !answering ? Math.abs(Math.sin(t * 4.5)) * 16 * (t % 4 < 2.1 ? 1 : 0) : 0
    const y = pathY(x) - hop - warm + crouch * 14
    const tilt = running ? (Math.atan2(pathY(x + 8) - pathY(x - 8), 16) * 110) / Math.PI : -crouch * 8
    const runIn = answering ? 1 : back(span(t, 0.3, 0.95))
    runner.current?.setAttribute('transform', `translate(${x - crouch * 16} ${y}) rotate(${tilt}) scale(${runIn})`)

    const stretch = running ? 0.18 : crouch * -0.14 + (!answering && warm < 3 ? -0.05 : 0)
    body.current?.setAttribute('transform', `scale(${1 + stretch} ${1 - stretch * 0.8})`)
    const flicker = 1 + 0.08 * Math.sin(t * 17)
    const length = running ? 1.45 : arrived ? 0.55 : 0.7 + crouch * 0.4
    tail.current?.setAttribute('transform', `scale(${length * flicker} ${2 - flicker})`)
    legs.current.forEach((el, i) => {
      const side = i ? 1 : -1
      const swing = running ? Math.sin(t * 34 + i * Math.PI) * 65 : side * -8 + crouch * 35
      el?.setAttribute('transform', `translate(${side * 18} 38) rotate(${swing})`)
    })

    const fade = 1 - smooth(span(since, 0.2, 1.1))
    let d = ''
    if (answering && u > 0) {
      for (let px = START - 110; px < x - 30; px += 12) d += `${d ? 'L' : 'M'}${px} ${pathY(px).toFixed(1)}`
    }
    trail.current.forEach((el, i) => {
      el?.setAttribute('d', d)
      el?.setAttribute('opacity', String(i === 2 ? span(since, 0.1, 0.6) : fade))
    })
    trail.current[2]?.setAttribute('stroke-dashoffset', String(-t * 110))

    PLANETS.forEach((p, i) => {
      const arrive = answering ? 1 : back(span(t, 0.1 + i * 0.12, 0.9 + i * 0.12))
      const passed = answering ? t - passTime(p.x) : -1
      const spin = passed > 0 ? 720 * (1 - (1 - span(passed, 0, 1.3)) ** 3) : 0
      const knock = passed > 0 ? Math.sin(passed * 14) * 20 * Math.exp(-passed * 3.5) * (i ? 1 : -1) : 0
      const bob = Math.sin(t * 1.6 + i * 2.6) * 7
      planets.current[i]?.setAttribute('transform', `translate(${p.x} ${p.y + bob + knock + (1 - arrive) * p.from})`)
      spinners.current[i]?.setAttribute('transform', `rotate(${spin})`)
      const look = answering ? (x > p.x ? 1 : -1) : -1
      gazes.current[i]?.setAttribute('transform', `translate(${look * p.r * 0.1} 0)`)
      const shocked = passed > 0 && passed < 1.4
      smiles.current[i]?.setAttribute('opacity', shocked ? '0' : '1')
      gasps.current[i]?.setAttribute('opacity', shocked ? '1' : '0')
    })

    const earthIn = answering ? 1 : back(span(t, 0.15, 0.95))
    const thump = arrived ? Math.sin(since * 16) * 0.11 * Math.exp(-since * 4) : 0
    const breathe = arrived ? 0 : Math.sin(t * 2.1) * 0.022
    const joy = arrived ? Math.sin(since * 3.2) * 4 * span(since, 0.6, 1.2) : 0
    earth.current?.setAttribute(
      'transform',
      `translate(${EARTH.x + (1 - earthIn) * 800} ${EARTH.y}) rotate(${joy}) scale(${1 - breathe * 0.5 + thump} ${1 + breathe - thump})`,
    )
    dim.current?.setAttribute('opacity', String(0.34 * (1 - (answering ? span(since, -0.05, 0.3) : 0))))
    asleep.current?.setAttribute('opacity', arrived ? '0' : '1')
    awake.current?.setAttribute('opacity', arrived ? '1' : '0')

    const fly = arrived ? span(since, 0, 1.4) : 0
    cap.current?.setAttribute(
      'transform',
      `translate(${fly * 760} ${-Math.sin(fly * Math.PI * 0.8) * 130 + fly * fly * 190}) rotate(${fly * 420 + (arrived ? 0 : Math.sin(t * 2.1) * 2.5)} 40 -120)`,
    )

    const drop = answering ? span(t, revealAt + 0.15, revealAt + 0.6) : 0
    shades.current?.setAttribute('transform', `translate(0 ${-12 - (1 - back(drop)) * 120}) rotate(${(1 - drop) * -18})`)
    shades.current?.setAttribute('opacity', String(span(drop, 0, 0.25)))
    const sweep = since > 0.7 ? ((since - 0.7) % 2.8) / 0.5 : 2
    glint.current?.setAttribute('transform', `translate(58 -32) scale(${sweep < 1 ? Math.sin(sweep * Math.PI) : 0}) rotate(${sweep * 90})`)

    snores.current.forEach((el, i) => {
      const p = (t * 0.42 + i / 3) % 1
      el?.setAttribute('transform', `translate(${1150 - p * 75 + Math.sin(p * 7) * 10} ${500 - p * 80}) scale(${0.45 + p * 0.65})`)
      el?.setAttribute('opacity', String(arrived || t < 1 ? 0 : Math.sin(p * Math.PI) * (answering ? 1 - span(t, 1.8, 2.2) : 1)))
    })

    sparks.current.forEach((el, i) => {
      const [sx, sy, s] = SPARKS[i]!
      const shown = answering ? back(span(since, i * 0.06, 0.4 + i * 0.06)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.8 + i * 1.9)
      el?.setAttribute('transform', `translate(${sx} ${sy}) scale(${s * shown * twinkle})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path ref={(el) => { trail.current[0] = el }} stroke="#ffb443" strokeWidth={34} />
        <path ref={(el) => { trail.current[1] = el }} stroke="#fff4df" strokeWidth={13} />
        <path ref={(el) => { trail.current[2] = el }} stroke="#ffb443" strokeWidth={14} strokeDasharray="22 33" opacity={0} />
      </g>

      <g ref={sun}>
        <g ref={rays}>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M-20 -126Q0 ${i % 2 ? -154 : -176} 20 -126Z`} fill={i % 2 ? '#e08f2a' : '#ffb443'} stroke={i % 2 ? '#e08f2a' : '#ffb443'} strokeWidth={10} strokeLinejoin="round" transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <circle r={115} fill="#ffb443" />
        <path d="M-108 40A115 115 0 0 0 108 40Q0 112 -108 40Z" fill="#f59f32" />
        <path d="M-86 -44A98 98 0 0 1 -30 -94" fill="none" stroke="#fff4df" strokeWidth={13} strokeLinecap="round" opacity={0.8} />
        <Eye x={-25} y={-18} r={14} />
        <Eye x={37} y={-18} r={14} />
        <path d="M-27 18Q10 68 47 18Z" fill="#1d1238" stroke="#1d1238" strokeWidth={8} strokeLinejoin="round" />
        <ellipse cx={-52} cy={18} rx={19} ry={12} fill="#f0587c" />
        <ellipse cx={72} cy={18} rx={19} ry={12} fill="#f0587c" />
        <g ref={flag}>
          <path d="M0 0L42 -62" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
          <path d="M42 -62Q72 -66 92 -46Q112 -30 134 -36L108 4Q88 12 68 -6Q48 -22 20 -30Z" fill="#f0587c" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <circle r={19} fill="#ffb443" stroke="#e08f2a" strokeWidth={6} />
        </g>
      </g>

      <g transform="translate(428 690)">
        <path d="M-66 0L-48 -26L-12 0Z" fill="#4cc9b0" stroke="#4cc9b0" strokeWidth={10} strokeLinejoin="round" />
        <path d="M-78 6H72" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
      </g>

      {PLANETS.map((p, i) => (
        <g key={i} ref={(el) => { planets.current[i] = el }} transform={`translate(${p.x} ${p.y})`}>
          <g ref={(el) => { spinners.current[i] = el }}>
            <circle r={p.r} fill={p.fill} />
            <path d={`M0 ${-p.r}A${p.r} ${p.r} 0 0 1 0 ${p.r}A${p.r * 1.45} ${p.r * 1.45} 0 0 0 0 ${-p.r}Z`} fill={p.shade} />
            {i ? (
              <g fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.75}>
                <path d="M-50 -30Q-20 -48 8 -34T52 -36" />
                <path d="M-46 42Q-18 28 6 42T46 38" />
              </g>
            ) : (
              <g fill={p.shade}>
                <circle cx={-18} cy={-28} r={9} />
                <circle cx={22} cy={28} r={7} />
                <circle cx={-27} cy={21} r={5} />
              </g>
            )}
            <g ref={(el) => { gazes.current[i] = el }}>
              <Eye x={-p.r * 0.28} y={-p.r * 0.08} r={p.r * 0.13} />
              <Eye x={p.r * 0.28} y={-p.r * 0.08} r={p.r * 0.13} />
            </g>
            <path ref={(el) => { smiles.current[i] = el }} d={`M${-p.r * 0.2} ${p.r * 0.24}Q0 ${p.r * 0.44} ${p.r * 0.2} ${p.r * 0.24}`} fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
            <ellipse ref={(el) => { gasps.current[i] = el }} cy={p.r * 0.36} rx={p.r * 0.13} ry={p.r * 0.18} fill="#1d1238" opacity={0} />
          </g>
        </g>
      ))}

      <g ref={earth} transform={`translate(${EARTH.x} ${EARTH.y})`}>
        <circle r={128} fill="#5f93ea" />
        <g fill="#4cc9b0">
          <path d="M-104 -70C-70 -112 -20 -118 -8 -92C4 -68 -34 -66 -40 -46C-46 -22 -80 -36 -102 -20C-124 -16 -122 -50 -104 -70Z" />
          <path d="M44 -112C82 -96 112 -66 122 -30C104 -18 92 -44 70 -44C48 -46 56 -70 38 -82C24 -96 28 -114 44 -112Z" />
          <path d="M-86 66C-58 50 -30 70 -10 82C16 92 2 122 -18 126C-52 122 -78 100 -86 66Z" />
          <path d="M72 62C92 44 120 40 118 54C110 82 92 100 72 108C54 104 60 76 72 62Z" />
        </g>
        <path d="M0 -128A128 128 0 0 1 0 128A180 180 0 0 0 0 -128Z" fill="#1d1238" opacity={0.2} />
        <circle ref={dim} r={128} fill="#1d1238" opacity={0.34} />
        <circle r={128} fill="none" stroke="#fff4df" strokeWidth={8} />
        <ellipse cx={-72} cy={30} rx={21} ry={13} fill="#f0587c" />
        <ellipse cx={72} cy={30} rx={21} ry={13} fill="#f0587c" />

        <g ref={asleep} fill="none" stroke="#1d1238" strokeWidth={9} strokeLinecap="round">
          <path d="M-62 -6Q-42 14 -22 -6M22 -6Q42 14 62 -6" />
          <ellipse cy={45} rx={12} ry={15} fill="#1d1238" />
        </g>
        <g ref={awake} opacity={0}>
          <Eye x={-42} y={-10} r={17} />
          <Eye x={42} y={-10} r={17} />
          <path d="M-44 34Q0 100 44 34Z" fill="#1d1238" stroke="#1d1238" strokeWidth={9} strokeLinejoin="round" />
          <path d="M-20 62Q0 50 20 62Q0 76 -20 62Z" fill="#f0587c" />
        </g>

        <g ref={shades} opacity={0}>
          <path d="M-18 -12Q0 -24 18 -12M-90 -16L-122 -30M90 -16L122 -30" fill="none" stroke="#ffb443" strokeWidth={11} strokeLinecap="round" />
          {[-52, 52].map((cx) => (
            <g key={cx} transform={`translate(${cx} 0)`}>
              <path d="M-40 -24H40Q44 34 0 34Q-44 34 -40 -24Z" fill="#1d1238" stroke="#ffb443" strokeWidth={10} strokeLinejoin="round" />
              <path d="M-24 -8L-6 -12M-24 8L6 -10" stroke="#8fa8ff" strokeWidth={7} strokeLinecap="round" />
            </g>
          ))}
          <g ref={glint} transform="scale(0)">
            <path d="M0 -32Q5 -5 32 0Q5 5 0 32Q-5 5 -32 0Q-5 -5 0 -32Z" fill="#fff4df" />
          </g>
        </g>

        <g ref={cap}>
          <path d="M-84 -100C-60 -168 24 -180 80 -156C128 -136 158 -96 162 -46L136 -50C124 -92 100 -108 72 -100Z" fill="#f0587c" stroke="#f0587c" strokeWidth={8} strokeLinejoin="round" />
          <path d="M72 -100C92 -122 86 -142 62 -154C110 -146 148 -106 156 -52L136 -50C124 -92 100 -108 72 -100Z" fill="#d13a60" />
          <path d="M-86 -97Q-8 -138 76 -99" fill="none" stroke="#fff4df" strokeWidth={28} strokeLinecap="round" />
          <circle cx={151} cy={-36} r={23} fill="#fff4df" />
        </g>
      </g>

      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => { snores.current[i] = el }} opacity={0}>
          <path d="M-18 -20H18L-18 20H18" fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}

      <g ref={runner} transform={`translate(${START} ${PATH[0][1]})`}>
        <g ref={tail}>
          <path d="M0 -44C-40 -48 -70 -30 -112 -34C-92 -18 -92 -12 -78 -6C-100 2 -116 4 -134 16C-90 18 -60 46 0 44Z" fill="#ffb443" stroke="#ffb443" strokeWidth={8} strokeLinejoin="round" />
          <path d="M0 -26C-30 -26 -48 -12 -76 -16C-62 -4 -66 2 -82 12C-48 8 -34 28 0 26Z" fill="#fff4df" />
        </g>
        {[0, 1].map((i) => (
          <g key={i} ref={(el) => { legs.current[i] = el }} transform={`translate(${i ? 18 : -18} 38)`}>
            <path d="M0 0V36" stroke="#fff4df" strokeWidth={13} strokeLinecap="round" />
            <path d="M-12 32H10Q28 34 28 46H-12Z" fill="#f0587c" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          </g>
        ))}
        <g ref={body}>
          <circle r={50} fill="#fff4df" stroke="#ffb443" strokeWidth={10} />
          <path d="M-44 -14Q0 -38 44 -14" fill="none" stroke="#f0587c" strokeWidth={13} strokeLinecap="round" />
          <Eye x={-4} y={2} r={9} />
          <Eye x={27} y={2} r={9} />
          <path d="M0 21Q13 36 27 21" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={-22} cy={19} rx={10} ry={7} fill="#f0587c" />
        </g>
      </g>

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
