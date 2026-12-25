import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1.2, 0.03, 350, 1100)
    ;[5, 7, 5, 8].forEach((d, i) => pluck(v, d, 0.45 + i * 0.22, 0.07))
    ;[-5, -2].forEach((d, i) => pluck(v, d, 1.75 + i * 0.18, 0.1))
  },
  answer: (v) => {
    ;[0.1, 0.27, 0.42, 0.55, 0.66, 0.76].forEach((at, i) => pluck(v, i - 1, at, 0.06))
    ;[0.9, 1.12, 1.34].forEach((at, i) => pluck(v, -5 + i * 2, at, 0.13))
    air(v, 1.55, 0.95, 0.05, 280, 2400)
    ;[3, 5, 7, 8].forEach((d, i) => musicBox(v, d, 1.6 + i * 0.13, 0.07))
    ;[0, 3, 5, 10].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [-5, 0, 3], revealAt, 0.03, 2.2)
    ;[12, 10, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.8 + i * 0.18, 0.06))
  },
}

const WATER = 668
const HEAD_X = 825
const TAIL_X = 172
const SUNK = 140
const HEAD_Y = 582
const PEEK_X = 1010

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

// dx is where the duck sits on its hump, measured from the hump's middle
const DUCKS = [
  { x: 548, s: 1.12, hump: 0, dx: 3, body: '#fff4df', shade: '#e4cfa6' },
  { x: 402, s: 0.62, hump: 1, dx: 64, body: '#ffd65c', shade: '#eeac33' },
  { x: 332, s: 0.62, hump: 1, dx: -6, body: '#ffd65c', shade: '#eeac33' },
  { x: 262, s: 0.62, hump: 1, dx: -72, body: '#ffd65c', shade: '#eeac33' },
]

const HUMPS = [
  { x: 545, at: 0.9 },
  { x: 334, at: 1.12 },
]

const PEDALOS = [
  { x: 790, hull: '#f0587c', shade: '#d13a60', coat: '#ffb443', hat: '#4cc9b0' },
  { x: 1255, hull: '#ffb443', shade: '#e08f2a', coat: '#f0587c', hat: '#8fa8ff' },
]

const TREES = [
  [112, 560, 1], [212, 585, 0.72], [1385, 578, 0.82], [1490, 555, 1.05],
] as const

const STARS = [
  [655, 460, 0.9], [990, 455, 1], [1085, 545, 0.6], [590, 520, 0.6], [180, 470, 0.7], [1410, 450, 0.8],
] as const

export default function SerpentineScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const ducks = useRef<(SVGGElement | null)[]>([])
  const boats = useRef<(SVGGElement | null)[]>([])
  const wheels = useRef<(SVGGElement | null)[]>([])
  const calm = useRef<(SVGGElement | null)[]>([])
  const shocked = useRef<(SVGGElement | null)[]>([])
  const humps = useRef<(SVGGElement | null)[]>([])
  const tail = useRef<SVGGElement>(null)
  const neck = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const pupil = useRef<SVGGElement>(null)
  const eye = useRef<SVGGElement>(null)
  const wink = useRef<SVGPathElement>(null)
  const foam = useRef<(SVGPathElement | null)[]>([])
  const ripples = useRef<(SVGEllipseElement | null)[]>([])
  const bubbles = useRef<(SVGCircleElement | null)[]>([])
  const drops = useRef<(SVGCircleElement | null)[]>([])
  const glints = useRef<(SVGPathElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt

    const peekBeat = (t - 1.6) % 8
    const peek = !answering && t > 1.6 ? smooth(span(peekBeat, 0, 0.5)) * (1 - smooth(span(peekBeat, 2.4, 2.8))) : 0
    const rise = answering ? back(span(t, 1.55, revealAt + 0.05)) : 0
    const sway = answering && since > 0 ? Math.sin(since * 1.9) : 0
    const headX = answering ? HEAD_X + sway * 7 : PEEK_X
    const headY = answering
      ? WATER + 110 - (WATER + 110 - HEAD_Y) * rise + sway * 3
      : WATER + 70 - 76 * peek
    head.current?.setAttribute('transform', `translate(${headX} ${headY})`)
    neck.current?.setAttribute('transform', `translate(${headX - HEAD_X} ${headY - HEAD_Y})`)

    const look = !answering ? Math.sin(peekBeat * 3.4) * 7 : 4
    pupil.current?.setAttribute('transform', `translate(${look} 0)`)
    const winking = answering && since > 0.5 && since % 3.2 > 0.5 && since % 3.2 < 1.05
    eye.current?.setAttribute('opacity', winking ? '0' : '1')
    wink.current?.setAttribute('opacity', winking ? '1' : '0')

    const lift = HUMPS.map((h) => (answering ? back(span(t, h.at, h.at + 0.5)) : 0))
    HUMPS.forEach((h, i) => {
      const bob = Math.sin(t * 1.8 + i * 2) * 4 * lift[i]!
      humps.current[i]?.setAttribute('transform', `translate(${h.x} ${WATER + (1 - lift[i]!) * SUNK + bob})`)
    })
    const flick = answering ? back(span(t, 1.34, 1.85)) : 0
    tail.current?.setAttribute('transform', `translate(${TAIL_X} ${WATER + (1 - flick) * 170}) rotate(${Math.sin(t * 2.6) * 9 * flick}) scale(-1 1)`)

    DUCKS.forEach((d, i) => {
      const enter = answering ? 1 : smooth(span(t, 0.05 + i * 0.07, 0.85 + i * 0.07))
      const x = d.x + (answering ? 0 : Math.sin(t * 0.45) * 24) - (1 - enter) * 1000
      const float = WATER + Math.sin(t * 2.4 + i * 1.3) * 3
      const humpBob = Math.sin(t * 1.8 + d.hump * 2) * 4
      const surface = WATER + (1 - lift[d.hump]!) * SUNK - 88 + (d.dx * d.dx) / 210 + humpBob
      const y = answering ? Math.min(float, surface) : float
      const land = HUMPS[d.hump]!.at + 0.35 + i * 0.05
      const hop = answering ? Math.sin(Math.PI * span(t, land, land + 0.4)) * 34 : 0
      const tilt = Math.sin(t * 2.4 + i) * 3 + (answering ? (d.dx / 6) * clamp(lift[d.hump]!) : 0)
      ducks.current[i]?.setAttribute('transform', `translate(${x} ${y - hop}) rotate(${tilt}) scale(${d.s})`)
    })

    PEDALOS.forEach((p, i) => {
      const enter = answering ? 1 : smooth(span(t, 0.1 + i * 0.1, 1 + i * 0.1))
      const x = p.x + (answering ? 0 : Math.sin(t * 0.4 + i * 2.5) * 22) + (1 - enter) * (i ? 900 : 1300)
      let y = WATER + 4 + Math.sin(t * 2 + i * 2) * 3
      let tilt = Math.sin(t * 1.5 + i) * 2
      if (answering && i === 0) {
        const rumble = Math.sin(t * 38) * 4 * span(t, 0.2, 1.2) * (1 - span(t, 1.7, 1.9))
        const top = headY - 52
        const lifted = clamp((y - top) / 70)
        y = Math.min(y, top)
        tilt = tilt * (1 - lifted) + rumble * (1 - lifted) + (-6 + sway * 3) * lifted
        boats.current[i]?.setAttribute('transform', `translate(${x + (headX - p.x - 12) * lifted} ${y}) rotate(${tilt}) scale(${1 - 0.06 * lifted})`)
      } else {
        const swell = answering ? Math.sin(Math.max(0, t - 1.8) * 7) * Math.exp(-Math.max(0, t - 1.8) * 1.6) : 0
        boats.current[i]?.setAttribute('transform', `translate(${x} ${y - swell * 14}) rotate(${tilt + swell * 9}) scale(1)`)
      }
      const speed = answering && i === 0 && t > 1.7 ? 620 : 110
      wheels.current[i]?.setAttribute('transform', `translate(-82 -26) rotate(${t * speed})`)
      const surprised = answering && t > (i ? 1.75 : 0.5)
      calm.current[i]?.setAttribute('opacity', surprised ? '0' : '1')
      shocked.current[i]?.setAttribute('opacity', surprised ? '1' : '0')
    })

    const emerge = answering
      ? [[HEAD_X, 1.55], [HUMPS[0]!.x, HUMPS[0]!.at], [HUMPS[1]!.x, HUMPS[1]!.at], [TAIL_X, 1.34]]
      : [[PEEK_X, 1.6]]
    foam.current.forEach((el, i) => {
      const source = emerge[i]
      const shown = !source ? 0 : answering ? span(t, source[1]!, source[1]! + 0.25) : peek
      const wide = answering && (i === 1 || i === 2) ? 1 : 0.65
      const x = !answering ? PEEK_X + 15 : i === 0 ? headX : source?.[0]
      el?.setAttribute('transform', `translate(${x ?? 0} ${WATER + 6 + Math.sin(t * 3 + i) * 1.5}) scale(${wide} 1)`)
      el?.setAttribute('opacity', String(shown))
    })

    ripples.current.forEach((el, i) => {
      if (!el) return
      const source = emerge[Math.floor(i / 2)]
      if (!source) return el.setAttribute('opacity', '0')
      const [x, at] = source
      const age = answering ? t - at! - (i % 2) * 0.3 : peekBeat - (i % 2) * 0.45
      const p = age < 0 || t < at! ? -1 : (answering && age > 1.4 ? (age % 2) / 1.4 : age / 1.4)
      if (p < 0 || p > 1) return el.setAttribute('opacity', '0')
      el.setAttribute('cx', String(x))
      el.setAttribute('rx', String(50 + 90 * p))
      el.setAttribute('ry', String(8 + 12 * p))
      el.setAttribute('opacity', String((1 - p) * 0.9))
    })

    bubbles.current.forEach((el, i) => {
      if (!el) return
      const p = ((t * 1.5 + i * 0.37) % 1)
      const active = answering ? t < 1.7 : peekBeat > 2.4 && peekBeat < 3.6 && t > 1.6
      const centre = answering ? HEAD_X : PEEK_X
      el.setAttribute('cx', String(centre + ((i * 47) % 150) - 75))
      el.setAttribute('cy', String(WATER + 24 - p * (answering ? 62 : 38)))
      el.setAttribute('r', String((5 + (i % 4) * 3) * (answering ? 1 : 0.7) * Math.sin(Math.PI * p)))
      el.setAttribute('opacity', active ? '0.9' : '0')
    })

    drops.current.forEach((el, i) => {
      if (!el) return
      const age = t - 1.68 - (i % 3) * 0.05
      if (!answering || age < 0 || age > 1.1) return el.setAttribute('opacity', '0')
      const side = i % 2 ? 1 : -1
      const vx = side * (90 + ((i * 53) % 190))
      const vy = 330 + ((i * 71) % 220)
      el.setAttribute('cx', String(HEAD_X + side * 55 + vx * age))
      el.setAttribute('cy', String(WATER - vy * age + 500 * age * age))
      el.setAttribute('opacity', String(1 - span(age, 0.7, 1.1)))
    })

    glints.current.forEach((el, i) => el?.setAttribute('opacity', String(0.25 + 0.3 * (1 + Math.sin(t * 1.4 + i * 2.1)) * 0.5)))

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.2 * Math.sin(t * 2.5 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 4 : 2.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <clipPath id="serpentine-surface">
          <rect x={-400} y={0} width={2400} height={WATER + 6} />
        </clipPath>
      </defs>

      {TREES.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x={-11} y={10} width={22} height={90} rx={9} fill="#35245f" />
          <circle cy={-34} r={62} fill="#493379" />
          <circle cx={-44} cy={6} r={44} fill="#493379" />
          <circle cx={44} cy={6} r={44} fill="#493379" />
          <path d="M-38 -58Q-18 -86 14 -84" fill="none" stroke="#6a4fa0" strokeWidth={12} strokeLinecap="round" />
        </g>
      ))}

      <path d="M50 672C60 612 260 598 500 608C700 616 900 596 1130 604C1380 610 1545 622 1550 674C1555 728 1350 742 1100 736C850 730 700 748 460 738C220 732 45 728 50 672Z" fill="#2f7f72" />
      <path d="M82 674C95 628 270 617 500 626C700 634 900 615 1130 622C1360 628 1512 638 1518 674C1522 716 1340 726 1100 721C850 716 700 732 460 723C240 718 80 712 82 674Z" fill="#4a5cab" />
      {[[190, 700], [455, 640], [680, 712], [960, 704], [1080, 638], [1385, 690]].map(([x, y], i) => (
        <path key={i} ref={(el) => { glints.current[i] = el }} d={`M${x} ${y}q18 -8 36 0t36 0`} fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
      ))}

      <g fill="none" stroke="#cdd8ff" strokeWidth={5}>
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} ref={(el) => { ripples.current[i] = el }} cy={WATER + 6} opacity={0} />
        ))}
      </g>

      <g clipPath="url(#serpentine-surface)">
        <g ref={tail} transform="translate(0 900)">
          <path d="M-34 40C-40 -20 -44 -70 -4 -104C18 -122 46 -116 50 -96C26 -100 12 -86 14 -64C18 -30 34 -6 34 40Z" fill="#4cc9b0" />
          <path d="M42 -100C40 -134 68 -150 96 -138C90 -112 70 -94 42 -100Z" fill="#ffb443" stroke="#ffb443" strokeWidth={8} strokeLinejoin="round" />
          <circle cx={-8} cy={-48} r={9} fill="#2f9c86" />
          <circle cx={-12} cy={-14} r={11} fill="#2f9c86" />
        </g>
        {HUMPS.map((_, i) => (
          <g key={i} ref={(el) => { humps.current[i] = el }} transform="translate(0 900)">
            <path d="M-84 -48L-72 -86L-46 -70ZM-24 -86L0 -116L24 -86ZM46 -70L72 -86L84 -48Z" fill="#ffb443" stroke="#ffb443" strokeWidth={10} strokeLinejoin="round" />
            <path d="M-78 40C-78 -81 78 -81 78 40" fill="none" stroke="#4cc9b0" strokeWidth={70} />
            <path d="M-92 30C-92 -96 92 -96 92 30" fill="none" stroke="#8fe3d2" strokeWidth={8} strokeLinecap="round" />
            <circle cx={-52} cy={-22} r={10} fill="#2f9c86" />
            <circle cx={6} cy={-46} r={13} fill="#2f9c86" />
            <circle cx={58} cy={-18} r={9} fill="#2f9c86" />
          </g>
        ))}
        <g ref={neck} transform="translate(0 300)">
          <path d="M768 602L728 610L760 636ZM754 644L716 664L752 678ZM750 688L716 718L752 722Z" fill="#ffb443" stroke="#ffb443" strokeWidth={10} strokeLinejoin="round" />
          <path d="M796 790C770 700 770 630 814 586" fill="none" stroke="#4cc9b0" strokeWidth={86} strokeLinecap="round" />
          <path d="M826 780C804 704 804 650 832 612" fill="none" stroke="#fff4df" strokeWidth={28} strokeLinecap="round" />
          <path d="M796 648L826 644M790 678L818 678M793 708L822 710" stroke="#e4cfa6" strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>

      <g ref={(el) => { ducks.current[0] = el }} transform="translate(-600 0)"><Duck {...DUCKS[0]!} /></g>
      {DUCKS.slice(1).map((d, i) => (
        <g key={i} ref={(el) => { ducks.current[i + 1] = el }} transform="translate(-600 0)"><Duck {...d} /></g>
      ))}

      <g clipPath="url(#serpentine-surface)">
        <g ref={head} transform="translate(0 900)">
          <path d="M-46 -38Q-78 -66 -86 -34Q-70 -32 -56 -12Z" fill="#ffb443" stroke="#ffb443" strokeWidth={10} strokeLinejoin="round" />
          <path d="M-64 -6C-64 -54 -28 -62 4 -56C36 -50 52 -34 80 -32C116 -30 126 6 108 28C90 50 40 56 -4 50C-44 44 -64 28 -64 -6Z" fill="#4cc9b0" />
          <path d="M-34 -40Q-14 -52 8 -46" fill="none" stroke="#8fe3d2" strokeWidth={9} strokeLinecap="round" />
          <g ref={eye}>
            <circle cx={12} cy={-22} r={23} fill="#fff4df" />
            <g ref={pupil}>
              <circle cx={14} cy={-22} r={12} fill="#1d1238" />
              <circle cx={18} cy={-27} r={4} fill="#fff4df" />
            </g>
          </g>
          <path ref={wink} d="M-8 -20Q12 -38 32 -20" fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" opacity={0} />
          <ellipse cx={95} cy={-10} rx={5} ry={7} fill="#1d1238" />
          <path d="M42 16Q74 40 106 10" fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" />
          <ellipse cx={28} cy={20} rx={15} ry={9} fill="#f0587c" />
        </g>
      </g>

      {PEDALOS.map((p, i) => (
        <g key={i} ref={(el) => { boats.current[i] = el }} transform="translate(-600 0)">
          <path d="M-50 -34L-44 -88Q-42 -98 -32 -97Q-24 -96 -25 -86L-28 -34Z" fill="#fff4df" />
          <path d="M-32 -32C-32 -70 -22 -84 0 -84C24 -84 30 -62 30 -32Z" fill={p.coat} />
          <circle cx={4} cy={-100} r={25} fill="#f7c9a0" />
          <path d="M-22 -104C-20 -138 28 -138 30 -108Z" fill={p.hat} />
          <rect x={-25} y={-113} width={58} height={12} rx={6} fill="#fff4df" />
          <circle cx={2} cy={-133} r={10} fill="#fff4df" />
          <path d="M42 -34L58 -66" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
          <g ref={(el) => { calm.current[i] = el }}>
            <path d="M2 -66Q24 -46 54 -63" fill="none" stroke={p.coat} strokeWidth={15} strokeLinecap="round" />
            <circle cx={56} cy={-64} r={9} fill="#f7c9a0" />
            <circle cx={8} cy={-94} r={3.5} fill="#1d1238" />
            <circle cx={22} cy={-94} r={3.5} fill="#1d1238" />
            <path d="M9 -85Q16 -78 23 -85" fill="none" stroke="#1d1238" strokeWidth={4} strokeLinecap="round" />
          </g>
          <g ref={(el) => { shocked.current[i] = el }} opacity={0}>
            <path d="M-16 -66Q-44 -76 -50 -108M16 -66Q46 -74 52 -108" fill="none" stroke={p.coat} strokeWidth={15} strokeLinecap="round" />
            <circle cx={-50} cy={-111} r={10} fill="#f7c9a0" />
            <circle cx={52} cy={-111} r={10} fill="#f7c9a0" />
            <circle cx={8} cy={-95} r={5} fill="#1d1238" />
            <circle cx={23} cy={-95} r={5} fill="#1d1238" />
            <path d="M7 -84Q16 -67 27 -84Z" fill="#1d1238" stroke="#1d1238" strokeWidth={3} strokeLinejoin="round" />
          </g>
          <path d="M-118 -38H104Q134 -38 122 -14Q108 10 80 10H-92Q-116 8 -118 -38Z" fill={p.hull} />
          <path d="M-113 -12H121Q106 10 80 10H-92Q-108 9 -113 -12Z" fill={p.shade} />
          <path d="M-104 -28H108" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" />
          <g ref={(el) => { wheels.current[i] = el }} transform="translate(-82 -26)">
            <circle r={33} fill="#1d1238" stroke="#fff4df" strokeWidth={8} />
            <path d="M-31 0H31M0 -31V31M-22 -22L22 22M-22 22L22 -22" stroke="#fff4df" strokeWidth={6} />
            <circle r={9} fill={p.hull} />
          </g>
          <path d="M-126 -28C-126 -84 -38 -84 -38 -28" fill="none" stroke={p.hull} strokeWidth={15} strokeLinecap="round" />
        </g>
      ))}

      {Array.from({ length: 4 }, (_, i) => (
        <path key={i} ref={(el) => { foam.current[i] = el }} d="M-120 0q20 -11 40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#cdd8ff" strokeWidth={10} strokeLinecap="round" opacity={0} />
      ))}

      <g fill="#cdd8ff">
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} ref={(el) => { bubbles.current[i] = el }} opacity={0} />
        ))}
        {Array.from({ length: 18 }, (_, i) => (
          <circle key={i} ref={(el) => { drops.current[i] = el }} r={6 + (i % 3) * 3} opacity={0} />
        ))}
      </g>

      {[[96, 718, 1], [1462, 722, -1]].map(([x, y, side], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${side} 1)`}>
          <path d="M-18 14Q-22 -40 -40 -70M0 16Q0 -50 4 -96M18 14Q24 -34 44 -58" fill="none" stroke="#4cc9b0" strokeWidth={9} strokeLinecap="round" />
          <rect x={-5} y={-104} width={18} height={42} rx={9} fill="#e08f2a" />
          <rect x={-49} y={-82} width={16} height={34} rx={8} fill="#e08f2a" transform="rotate(-18 -41 -65)" />
        </g>
      ))}

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}

function Duck({ body, shade }: { body: string; shade: string }) {
  return (
    <>
      <path d="M-78 -62C-62 -44 -40 -38 -12 -44C20 -52 62 -40 60 -20C58 4 30 14 -4 14C-44 14 -68 -8 -78 -62Z" fill={body} />
      <path d="M20 -30Q24 -52 30 -62L58 -54Q50 -40 54 -28Z" fill={body} />
      <circle cx={40} cy={-66} r={29} fill={body} />
      <path d="M62 -74Q98 -68 94 -59Q88 -50 62 -54Z" fill="#f08a2a" stroke="#f08a2a" strokeWidth={5} strokeLinejoin="round" />
      <circle cx={49} cy={-73} r={6} fill="#1d1238" />
      <circle cx={51} cy={-75} r={2} fill="#fff4df" />
      <path d="M-40 -26Q-4 -42 28 -20Q8 6 -18 -2Q-34 -8 -40 -26Z" fill={shade} />
    </>
  )
}
