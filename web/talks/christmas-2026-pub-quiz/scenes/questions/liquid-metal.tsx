import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.03, 400, 1600)
    ;[0, 3, 2, 5].forEach((d, i) => pluck(v, d, 0.6 + i * 0.22, 0.08))
    ;[10, 12].forEach((d, i) => musicBox(v, d, 1.7 + i * 0.14, 0.06))
  },
  answer: (v) => {
    air(v, 0.25, 0.9, 0.035, 500, 1900)
    ;[1.1, 1.3, 1.55].forEach((at, i) => {
      pluck(v, -4 + i * 2, at, 0.13)
      pluck(v, 1 + i * 2, at + 0.07, 0.06)
    })
    ;[5, 7, 8].forEach((d, i) => musicBox(v, d, 1.75 + i * 0.13, 0.07))
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [-5, -2, 0], revealAt, 0.03, 2.2)
    musicBox(v, 12, revealAt + 0.45, 0.06)
    ;[10, 7].forEach((d, i) => pluck(v, d, revealAt + 1.5 + i * 0.5, 0.05))
  },
}

const FLOOR = 712

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const DROPS = [
  { home: 370, side: -1, r: 76, phase: 0, to: { x: 628, y: 590, r: 56 }, leaves: 0.45, lands: 1.3 },
  { home: 370, side: 1, r: 64, phase: 0, to: { x: 742, y: 604, r: 90 }, leaves: 0.25, lands: 1.1 },
  { home: 1240, side: -1, r: 64, phase: 2.4, to: { x: 858, y: 604, r: 90 }, leaves: 0.3, lands: 1.1 },
  { home: 1240, side: 1, r: 76, phase: 2.4, to: { x: 972, y: 590, r: 56 }, leaves: 0.5, lands: 1.3 },
]

// 0-3 the four drops, 4 the leaper that becomes the head, 5 the front spill, 6-7 drips, 8-9 puddles
const BLOBS = 10

const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  angle: -Math.PI + (i / 21) * Math.PI,
  reach: 260 + ((i * 7) % 5) * 55,
  fill: ['#ffb443', '#f0587c', '#4cc9b0', '#8fa8ff', '#fff4df'][i % 5]!,
}))

const spread = (t: number, phase: number) => 46 + 58 * (0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 4.2 + 1.6 + phase))

export default function LiquidMetalScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const chair = useRef<SVGGElement>(null)
  const body = useRef<SVGGElement>(null)
  const blobs = useRef<(SVGEllipseElement | null)[]>([])
  const shines = useRef<(SVGGElement | null)[]>([])
  const faces = useRef<(SVGGElement | null)[]>([])
  const eyes = useRef<(SVGGElement | null)[]>([])
  const bigFace = useRef<SVGGElement>(null)
  const awake = useRef<SVGGElement>(null)
  const blissful = useRef<SVGGElement>(null)
  const crown = useRef<SVGGElement>(null)
  const confetti = useRef<(SVGRectElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const set = (i: number, x: number, y: number, rx: number, ry: number) => {
      const el = blobs.current[i]
      if (!el) return
      el.setAttribute('cx', String(x))
      el.setAttribute('cy', String(y))
      el.setAttribute('rx', String(Math.max(0, rx)))
      el.setAttribute('ry', String(Math.max(0, ry)))
    }
    const shine = (i: number, x: number, y: number, r: number) =>
      shines.current[i]?.setAttribute('transform', `translate(${x - r * 0.42} ${y - r * 0.48}) rotate(-35) scale(${r / 70})`)

    const enter = answering ? 1 : back(span(t, 0, 0.7))
    chair.current?.setAttribute('transform', `translate(800 725) scale(${enter}) translate(-800 -725)`)

    DROPS.forEach((d, i) => {
      const wobble = Math.sin(t * 5 + i * 1.9) * 0.06
      const roll = answering ? 0 : (1 - smooth(span(t, 0.1, 1))) * (d.home < 800 ? -900 : 900)
      const home = d.home + d.side * spread(answering ? 0 : t, d.phase) + roll
      let rx = d.r * (1 + wobble)
      let ry = d.r * 0.9 * (1 - wobble)
      let x = home
      let y = FLOOR - ry
      let faceShown = 1
      if (answering) {
        const p = span(t, d.leaves, d.lands)
        const air = Math.sin(Math.PI * p)
        const landed = t - d.lands
        const jiggle = landed > 0 ? Math.sin(landed * 16) * 0.16 * Math.exp(-landed * 4) : 0
        const crouch = Math.sin(Math.PI * span(t, d.leaves - 0.2, d.leaves)) * 0.18
        const r = mix(d.r, d.to.r, smooth(p))
        rx = r * (1 + wobble * (1 - p) - air * 0.14 + jiggle + crouch)
        ry = r * mix(0.9, 1, p) * (1 - wobble * (1 - p) + air * 0.16 - jiggle - crouch)
        x = mix(home, d.to.x, smooth(p))
        y = mix(FLOOR - ry, d.to.y, p) - air * 130
        faceShown = 1 - span(t, d.lands - 0.15, d.lands + 0.1)
      }
      set(i, x, y, rx, ry)
      shine(i, x, y, rx)
      faces.current[i]?.setAttribute('transform', `translate(${x} ${y}) scale(${d.r / 70})`)
      faces.current[i]?.setAttribute('opacity', String(faceShown))
      const blink = (t + i * 1.3) % 3.7 < 0.14 ? 0.12 : 1
      eyes.current[i]?.setAttribute('transform', `translate(0 -8) scale(1 ${blink}) translate(0 8)`)
    })

    // the leaper hops back and forth over the empty chair
    let hx = DROPS[0]!.home
    let hy = FLOOR - 36
    let hrx = 34
    let hry = 32
    if (!answering) {
      const clock = Math.max(0, t - 1.2)
      const u = span(clock % 3.6, 0, 1.2)
      const rightwards = Math.floor(clock / 3.6) % 2 === 0
      const air = Math.sin(Math.PI * u)
      const travel = rightwards ? u : 1 - u
      hx = mix(370, 1240, travel) + (1 - smooth(span(t, 0.1, 1))) * -900
      hy = FLOOR - 36 - air * 250
      hrx = 34 * (1 + air * 0.15)
      hry = 32 * (1 - air * 0.08)
    } else {
      const p = span(t, 0.7, 1.55)
      const air = Math.sin(Math.PI * p)
      const grow = back(span(t, 1.45, 1.95))
      const breathe = since > 0 ? Math.sin(since * 2.2) * 0.02 : 0
      const r = mix(34, 108, grow)
      hx = mix(370, 800, smooth(p))
      hy = mix(FLOOR - 36, 566, p) - air * 190
      hrx = r * (1 - air * 0.1 + breathe)
      hry = r * (1 + air * 0.12 - breathe)
    }
    set(4, hx, hy, hrx, hry)
    shine(4, hx, hy, hrx)

    const spill = answering ? back(span(t, 1.5, 2.2)) : 0
    set(5, 800, 600 + 52 * spill, 74 * spill, 54 * spill)
    ;[0, 1].forEach((i) => {
      const x = i ? 1012 : 588
      const age = answering ? since - 0.3 - i * 1.6 : 0
      const p = age > 0 ? (age % 3.4) / 3.4 : 0
      const r = age > 0 ? 22 * Math.min(1, p * 5) * (1 - span(p, 0.85, 1)) : 0
      set(6 + i, x, 595 + 112 * p ** 2, r, r * (1 + p * 0.5))
      const pool = answering ? smooth(span(since, 1.2 + i * 1.6, 4 + i * 1.6)) : 0
      set(8 + i, x, FLOOR - 4, 58 * pool, 17 * pool)
    })

    const squat = answering
      ? since < 0
        ? 0.11 * Math.sin((Math.PI / 2) * span(t, 1.75, 2.12)) * (1 - span(t, 2.12, revealAt))
        : -0.09 * Math.sin(since * 13) * Math.exp(-since * 4)
      : 0
    body.current?.setAttribute('transform', `translate(800 ${FLOOR}) scale(${1 + squat} ${1 - squat}) translate(-800 ${-FLOOR})`)

    const face = answering ? span(t, 1.55, 1.75) : 0
    bigFace.current?.setAttribute('transform', `translate(${hx} ${hy}) scale(${hrx / 108} ${hry / 108})`)
    bigFace.current?.setAttribute('opacity', String(face))
    awake.current?.setAttribute('opacity', since < 0 ? '1' : '0')
    blissful.current?.setAttribute('opacity', since < 0 ? '0' : '1')

    const fall = answering ? span(t, 1.7, revealAt) : 0
    const hop = since > 0 ? Math.abs(Math.sin(since * 9)) * 22 * Math.exp(-since * 4) : 0
    const tilt = since > 0 ? -9 + 5 * Math.sin(since * 6) * Math.exp(-since * 2) : -40 * (1 - fall)
    const top = since > 0 ? hy - hry : 458
    crown.current?.setAttribute('transform', `translate(800 ${mix(150, top + 18, fall ** 2) - hop}) rotate(${tilt})`)
    crown.current?.setAttribute('opacity', String(span(fall, 0, 0.25)))

    CONFETTI.forEach((c, i) => {
      const el = confetti.current[i]
      if (!el) return
      if (!answering || since < 0 || since > 2.6) return el.setAttribute('opacity', '0')
      const out = 1 - Math.exp(-since * 3.2)
      const x = 800 + Math.cos(c.angle) * c.reach * 1.5 * out
      const y = 560 + Math.sin(c.angle) * c.reach * 0.6 * out + 70 * since * since
      el.setAttribute('transform', `translate(${x} ${Math.min(y, FLOOR)}) rotate(${since * 260 + i * 40})`)
      el.setAttribute('opacity', String(1 - span(since, 1.6, 2.6)))
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <filter id="liquid-metal-goo" filterUnits="userSpaceOnUse" x={-400} y={250} width={2400} height={600} colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={13} />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 28 -13" result="shape" />
          <feFlood floodColor="#7785ad" />
          <feComposite in2="shape" operator="in" result="shadow" />
          <feOffset in="shape" dx={-7} dy={-17} />
          <feComposite in2="shape" operator="in" result="lit" />
          <feFlood floodColor="#c3cde3" />
          <feComposite in2="lit" operator="in" result="face" />
          <feOffset in="shape" dx={5} dy={9} result="lowered" />
          <feComposite in="shape" in2="lowered" operator="out" result="rim" />
          <feFlood floodColor="#ffffff" />
          <feComposite in2="rim" operator="in" result="gleam" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="face" />
            <feMergeNode in="gleam" />
          </feMerge>
        </filter>
      </defs>

      <rect x={-400} y={FLOOR - 4} width={2400} height={40} fill="#35245f" />
      <ellipse cx={800} cy={FLOOR + 6} rx={300} ry={20} fill="#2f9c86" />
      <ellipse cx={800} cy={FLOOR + 4} rx={250} ry={13} fill="#4cc9b0" />

      <g>
        <circle cx={140} cy={498} r={92} fill="#ffb443" opacity={0.12} />
        <rect x={134} y={520} width={12} height={188} rx={6} fill="#8fa8ff" />
        <ellipse cx={140} cy={710} rx={52} ry={12} fill="#8fa8ff" />
        <path d="M108 446H172Q182 446 186 456L212 530Q216 542 202 542H78Q64 542 68 530L94 456Q98 446 108 446Z" fill="#ffb443" />
        <path d="M150 446H172Q182 446 186 456L212 530Q216 542 202 542H172Z" fill="#e08f2a" />
        <path d="M104 464L88 514" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
      </g>

      <g transform="translate(1425 450)">
        <rect x={-30} y={-14} width={60} height={180} rx={30} fill="#493379" />
        <rect x={-11} y={0} width={22} height={124} rx={11} fill="#fff4df" />
        <circle cy={132} r={23} fill="#fff4df" />
        <circle cy={132} r={15} fill="#f0587c" />
        <rect x={-5} y={62} width={10} height={70} rx={5} fill="#f0587c" />
        {[22, 46, 70, 94].map((y) => (
          <rect key={y} x={14} y={y} width={11} height={5} rx={2.5} fill="#fff4df" />
        ))}
      </g>

      <g ref={chair}>
        <path d="M625 700L612 724M975 700L988 724" stroke="#ffb443" strokeWidth={18} strokeLinecap="round" />
        <path d="M625 660V510Q625 444 700 444H900Q975 444 975 510V660Z" fill="#d13a60" />
        <path d="M650 650V514Q650 468 706 468H894Q950 468 950 514V650Z" fill="#f0587c" />
        {[735, 800, 865].map((x) => (
          <circle key={x} cx={x} cy={506} r={8} fill="#d13a60" />
        ))}
        <rect x={610} y={624} width={380} height={82} rx={24} fill="#d13a60" />
        <rect x={650} y={612} width={300} height={42} rx={20} fill="#f0587c" />
        {[560, 940].map((x) => (
          <g key={x}>
            <rect x={x + 8} y={602} width={84} height={104} rx={20} fill="#d13a60" />
            <rect x={x} y={574} width={100} height={52} rx={26} fill="#f0587c" />
            <path d={`M${x + 22} 589H${x + 66}`} stroke="#fff4df" strokeWidth={8} strokeLinecap="round" opacity={0.55} />
          </g>
        ))}
      </g>

      <g ref={body}>
        <g filter="url(#liquid-metal-goo)">
          {Array.from({ length: BLOBS }, (_, i) => (
            <ellipse key={i} ref={(el) => { blobs.current[i] = el }} rx={0} ry={0} fill="#c3cde3" />
          ))}
        </g>

        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} ref={(el) => { shines.current[i] = el }} transform="scale(0)">
            <ellipse rx={17} ry={9} fill="#fff" opacity={0.9} />
            <circle cx={28} cy={1} r={4.5} fill="#fff" opacity={0.9} />
          </g>
        ))}

        {DROPS.map((_, i) => (
          <g key={i} ref={(el) => { faces.current[i] = el }} opacity={0}>
            <g ref={(el) => { eyes.current[i] = el }} fill="#1d1238">
              <ellipse cx={-19} cy={-8} rx={8} ry={11} />
              <ellipse cx={19} cy={-8} rx={8} ry={11} />
              <circle cx={-16} cy={-12} r={3} fill="#fff" />
              <circle cx={22} cy={-12} r={3} fill="#fff" />
            </g>
            <path d="M-12 14Q0 26 12 14" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}

        <g ref={bigFace} opacity={0}>
          <g ref={awake}>
            <g fill="#1d1238">
              <ellipse cx={-34} cy={-10} rx={13} ry={17} />
              <ellipse cx={34} cy={-10} rx={13} ry={17} />
              <ellipse cy={38} rx={13} ry={15} />
            </g>
            <circle cx={-29} cy={-17} r={5} fill="#fff" />
            <circle cx={39} cy={-17} r={5} fill="#fff" />
          </g>
          <g ref={blissful} opacity={0}>
            <path d="M-54 -6Q-34 -30 -14 -6M14 -6Q34 -30 54 -6" fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round" />
            <path d="M-34 22Q0 32 34 22Q28 62 0 62Q-28 62 -34 22Z" fill="#1d1238" stroke="#1d1238" strokeWidth={6} strokeLinejoin="round" />
            <path d="M-17 52Q0 40 17 52Q0 66 -17 52Z" fill="#f0587c" />
          </g>
          <ellipse cx={-66} cy={24} rx={18} ry={11} fill="#f0587c" opacity={0.8} />
          <ellipse cx={66} cy={24} rx={18} ry={11} fill="#f0587c" opacity={0.8} />
        </g>
      </g>

      <g ref={crown} opacity={0}>
        <path d="M-70 0L-78 -62L-42 -34L-20 -70L4 -36L30 -70L46 -34L80 -60L70 0Q0 14 -70 0Z" fill="#ffb443" stroke="#ffb443" strokeWidth={8} strokeLinejoin="round" />
        <path d="M-70 -14Q0 0 71 -14L70 0Q0 14 -70 0Z" fill="#e08f2a" stroke="#e08f2a" strokeWidth={6} strokeLinejoin="round" />
        <circle cx={-38} cy={-17} r={7} fill="#4cc9b0" />
        <circle cx={2} cy={-13} r={8} fill="#f0587c" />
        <circle cx={42} cy={-17} r={7} fill="#4cc9b0" />
      </g>

      {CONFETTI.map((c, i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={-7} y={-12} width={14} height={24} rx={4} fill={c.fill} opacity={0} />
      ))}
    </svg>
  )
}
