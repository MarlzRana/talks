import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 1.1, 0.04, 400, 2200)
    ;[0, 1, 2, 3, 4, 5, 7, 8].forEach((d, i) => pluck(v, d, 0.2 + i * 0.11, 0.08))
    ;[10, 13].forEach((d, i) => musicBox(v, d, 1.3 + i * 0.2, 0.06))
  },
  answer: (v) => {
    air(v, 0.1, 0.8, 0.035, 500, 2000)
    ;[-3, -2, 0, 2, 3, 5, 7, 8].forEach((d, i) => pluck(v, d, 0.65 + i * 0.1, 0.09))
    air(v, revealAt - 0.45, 0.45, 0.04, 600, 2800)
    pad(v, [0, 2, 3, 5], revealAt, 0.03, 2.2)
    ;[10, 13].forEach((d) => bell(v, d, revealAt, 0.13))
    ;[5, 7, 8].forEach((d, i) => bell(v, d, revealAt + 0.04 + i * 0.03, 0.07))
    jingle(v, revealAt + 0.1, 5, 0.13, 0.03)
    ;[8, 10, 12, 15].forEach((d, i) => musicBox(v, d, revealAt + 0.7 + i * 0.18, 0.06))
  },
}

const GROUND = 712
const SPEED = 270
const STAND = 860
const NOZZLE = 200
const SIZE = 1.05

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const bump = (t: number, from: number, length: number) => Math.sin(Math.PI * clamp((t - from) / length))
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const wrap = (n: number, size: number) => ((n % size) + size) % size

const SCENERY = [
  { x: 120, kind: 'round', s: 1 },
  { x: 330, kind: 'pine', s: 0.75 },
  { x: 650, kind: 'rock', s: 1 },
  { x: 930, kind: 'pine', s: 1.05 },
  { x: 1330, kind: 'round', s: 0.75 },
  { x: 1650, kind: 'sign', s: 1 },
  { x: 1980, kind: 'pine', s: 0.9 },
  { x: 2230, kind: 'rock', s: 0.8 },
  { x: 2480, kind: 'round', s: 0.9 },
]

const HILLS = `M -1200 ${GROUND} ${Array.from({ length: 6 }, () => 'q 100 -150 220 -130 t 210 70 q 90 -50 180 -30 t 190 90').join(' ')} Z`

const LEAF = 'M 0 -22 L 5 -11 L 12 -15 L 10 -3 L 21 -7 L 16 3 L 20 7 L 4 11 L 6 17 L 1.5 15 L 1.5 24 L -1.5 24 L -1.5 15 L -6 17 L -4 11 L -20 7 L -16 3 L -21 -7 L -10 -3 L -12 -15 L -5 -11 Z'
const STAR = 'M 0 -21 L 6 -7 L 21 -6 L 10 4 L 13 19 L 0 11 L -13 19 L -10 4 L -21 -6 L -6 -7 Z'

const FLAKES = [
  [150, 500], [285, 448], [235, 590], [120, 650], [355, 540], [330, 665], [690, 445],
  [910, 445], [1270, 445], [1540, 455], [1245, 575], [1470, 450], [1555, 610], [1285, 665],
] as const

function Mug({ fill, motif }: { fill: string; motif: string }) {
  return (
    <g>
      <path d="M -32 -18 q -32 2 -28 24 q 4 20 30 16" fill="none" stroke={fill} strokeWidth={13} strokeLinecap="round" />
      <path d="M -36 -40 L 36 -40 L 32 30 Q 30 44 16 44 L -16 44 Q -30 44 -32 30 Z" fill={fill} stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
      <path d={motif} transform="translate(0 2) scale(1.05)" fill="#fff4df" />
      <path d="M -40 -38 q -2 -20 18 -18 q 6 -18 24 -8 q 22 -10 24 10 q 18 2 14 16 Z" fill="#fff4df" stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
    </g>
  )
}

export default function LongestBorderScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clip = useId()
  const hills = useRef<SVGPathElement>(null)
  const scenery = useRef<(SVGGElement | null)[]>([])
  const scenes = useRef<SVGGElement>(null)
  const painted = useRef<SVGLineElement>(null)
  const ahead = useRef<SVGLineElement>(null)
  const dashes = useRef<(SVGRectElement | null)[]>([])
  const painter = useRef<SVGGElement>(null)
  const upper = useRef<SVGGElement>(null)
  const legs = useRef<(SVGGElement | null)[]>([])
  const beard = useRef<SVGGElement>(null)
  const arm = useRef<SVGPathElement>(null)
  const hand = useRef<SVGCircleElement>(null)
  const eye = useRef<SVGCircleElement>(null)
  const lid = useRef<SVGPathElement>(null)
  const sweat = useRef<(SVGPathElement | null)[]>([])
  const cart = useRef<SVGGElement>(null)
  const wheels = useRef<(SVGGElement | null)[]>([])
  const zeds = useRef<(SVGPathElement | null)[]>([])
  const beasts = useRef<(SVGGElement | null)[]>([])
  const heads = useRef<(SVGGElement | null)[]>([])
  const limbs = useRef<(SVGGElement | null)[]>([])
  const mugs = useRef<(SVGGElement | null)[]>([])
  const eyes = useRef<(SVGGElement | null)[]>([])
  const joy = useRef<(SVGGElement | null)[]>([])
  const burst = useRef<SVGGElement>(null)
  const flakes = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    // Every ten seconds the painter stops for a breather
    const cycle = t % 10
    const rest = answering ? 0 : smooth((cycle - 7) / 0.3) - smooth((cycle - 8.7) / 0.3)
    const ran = t - Math.floor(t / 10) * 1.7 - Math.min(Math.max(cycle - 7.15, 0), 1.7)
    const dist = answering ? 600 * Math.min(t, 0.6) : SPEED * ran

    const enter = answering ? 1 : smooth(t / 1.1)
    const leave = answering ? smooth((t - 0.15) / 0.85) : 0
    const sit = answering ? back((t - 1) / 0.45) : 0
    const seated = clamp(sit)
    const x = mix(mix(-450, STAND, enter), 1445, leave)
    const nozzle = mix(-450, STAND, enter) + NOZZLE * SIZE

    hills.current?.setAttribute('transform', `translate(${-wrap(dist * 0.25, 800)} 0)`)
    SCENERY.forEach((item, i) => {
      const sx = wrap(item.x - dist, 2800) - 500
      scenery.current[i]?.setAttribute('transform', `translate(${sx} ${GROUND}) scale(${item.s})`)
    })
    scenes.current?.setAttribute('opacity', `${0.72 * (answering ? 1 - smooth((t - 0.7) / 0.6) : 1)}`)

    painted.current?.setAttribute('x2', `${nozzle}`)
    painted.current?.setAttribute('stroke-dashoffset', `${dist}`)
    painted.current?.setAttribute('opacity', `${answering ? 1 - smooth((t - 0.6) / 0.25) : 1}`)
    ahead.current?.setAttribute('x1', `${nozzle + 90}`)
    ahead.current?.setAttribute('stroke-dashoffset', `${dist}`)
    ahead.current?.setAttribute('opacity', `${answering ? 0.55 * (1 - smooth(t / 0.5)) : 0.55}`)

    dashes.current.forEach((dash, i) => {
      const p = answering ? smooth((t - 0.65 - i * 0.1) / 0.55) : 0
      const fromX = 179 + i * 120
      const px = mix(fromX, 800, p)
      const py = mix(GROUND, 436 + i * 40, p) - Math.sin(p * Math.PI) * 90
      const pulse = 1 + bump(since, i * 0.05, 0.35) * 0.5
      dash?.setAttribute('transform', `translate(${px} ${py}) rotate(${p * 90}) scale(${mix(1, 0.4, p)} ${pulse})`)
      dash?.setAttribute('visibility', answering && t >= 0.6 ? 'visible' : 'hidden')
    })

    const running = answering ? (leave < 1 ? 1 : 0) : 1 - rest
    const stride = answering ? t * 13 : dist / 30 + (enter < 1 ? t * 14 : 0)
    const bob = -Math.abs(Math.sin(stride)) * 9 * running
    const flip = answering && t > 1 ? -1 : 1
    painter.current?.setAttribute('transform', `translate(${x} ${GROUND - 4}) scale(${SIZE * flip * mix(1, 0.86, seated)} ${SIZE * mix(1, 0.86, seated)})`)
    const snore = seated * Math.sin(t * 2.2) * 3
    upper.current?.setAttribute('transform', `translate(0 ${bob + sit * 60 + snore}) rotate(${mix(7 * running, -9, seated)} 0 -80)`)
    legs.current.forEach((leg, i) => {
      const swing = Math.sin(stride + i * Math.PI) * 38 * running
      leg?.setAttribute('transform', `translate(${i ? 12 : -12} ${-80 + bob * 0.4 + sit * 60}) rotate(${mix(swing, -88 + i * 12, seated)})`)
    })

    const length = answering ? 1 : Math.min(0.35 + t / 26, 1.25)
    const flow = 16 * running + Math.sin(t * 9) * 4 * running + Math.sin(t * 2) * 2
    beard.current?.setAttribute('transform', `translate(26 -186) rotate(${mix(flow, 8, seated)}) scale(1 ${length + seated * Math.sin(t * 2.2) * 0.03})`)

    const wipe = rest > 0 ? rest : 0
    const lap = seated
    const hx = mix(mix(100, 34 + Math.sin(t * 9) * 16, wipe), 56, lap)
    const hy = mix(mix(-112, -236, wipe), -92, lap)
    arm.current?.setAttribute('d', `M -2 -146 Q ${mix(34, 66, wipe)} ${mix(-96, -154, wipe)} ${hx} ${hy}`)
    hand.current?.setAttribute('cx', `${hx}`)
    hand.current?.setAttribute('cy', `${hy}`)

    const asleep = answering && t > 1.4
    const blink = asleep || wipe > 0.5 || t % 3.3 < 0.13
    eye.current?.setAttribute('visibility', blink ? 'hidden' : 'inherit')
    lid.current?.setAttribute('visibility', blink ? 'inherit' : 'hidden')

    sweat.current.forEach((drop, i) => {
      const p = (t * 1.1 + i / 3) % 1
      drop?.setAttribute('transform', `translate(${-22 - p * 74} ${-240 - Math.sin(p * Math.PI) * 30 + p * 36 + i * 9}) rotate(${60 - p * 70}) scale(${1.1 - p * 0.4})`)
      drop?.setAttribute('opacity', `${answering ? 0 : Math.sin(p * Math.PI) * smooth(t - 1)}`)
    })

    const rolled = answering ? Math.max(t - 0.15, 0) ** 2 * 900 : 0
    cart.current?.setAttribute('transform', `translate(${x + rolled} ${GROUND - 4 + Math.sin(stride * 2) * 1.5 * running}) scale(${SIZE})`)
    wheels.current.forEach((wheel, i) => {
      const [wx, wy, r] = i ? [152, -17, 18] : [226, -30, 30]
      wheel?.setAttribute('transform', `translate(${wx} ${wy}) rotate(${((dist + rolled) / r) * 57.3})`)
    })

    zeds.current.forEach((zed, i) => {
      const p = (t * 0.35 + i / 3) % 1
      zed?.setAttribute('transform', `translate(${1420 - p * 70 + Math.sin(p * 7) * 10} ${560 - p * 115}) scale(${0.5 + p * 0.7})`)
      zed?.setAttribute('opacity', `${answering ? Math.sin(p * Math.PI) * smooth((t - 1.6) / 0.6) : 0}`)
    })

    // Wind back, then lunge so the mugs meet exactly on the reveal
    const wind = smooth((t - 1.75) / 0.25) - smooth((t - 2.04) / 0.16)
    const lunge = answering ? clamp((t - 2.04) / (revealAt - 2.04)) ** 2 : 0
    const again = since > 2 ? bump((since - 2) % 4, 0, 0.5) : 0
    const recoil = since >= 0 ? Math.exp(-since * 5) * Math.sin(since * 18) : 0
    const reach = mix(164, 230, lunge) - (answering ? wind * 40 : 0) - recoil * 22 - again * 16 + (since > 2 ? bump((since - 2) % 4, 0.45, 0.2) * 6 : 0)
    const lift = -138 - lunge * 14 + again * 8

    beasts.current.forEach((beast, i) => {
      const up = answering ? back((t - 1.15 - i * 0.18) / 0.55) : 0
      const squash = recoil * 0.05 + Math.sin(t * 2 + i * 2) * 0.008
      beast?.setAttribute('transform', `translate(${i ? 1068 : 532} ${GROUND + 6 + (1 - up) * 340}) scale(${(i ? -1 : 1) * (1 - squash)} ${1 + squash})`)
      beast?.setAttribute('visibility', answering && t > 1.15 + i * 0.18 ? 'visible' : 'hidden')
      const nod = lunge * 4 + Math.sin(t * 1.7 + i * 1.9) * 2.5 - recoil * 7
      heads.current[i]?.setAttribute('transform', `rotate(${nod} 0 -130)`)
      limbs.current[i]?.querySelectorAll('path').forEach((path) => path.setAttribute('d', `M 52 -92 Q ${reach * 0.6} -58 ${reach - 44} ${lift + 20}`))
      mugs.current[i]?.setAttribute('transform', `translate(${reach} ${lift}) rotate(${lunge * 9 - (answering ? wind * 14 : 0) - recoil * 8})`)
      const happy = answering && since >= 0 && since < 1.6
      eyes.current[i]?.setAttribute('visibility', happy || (t + i) % 3.6 < 0.13 ? 'hidden' : 'inherit')
      joy.current[i]?.setAttribute('visibility', happy || (t + i) % 3.6 < 0.13 ? 'inherit' : 'hidden')
    })

    const pop = answering ? clamp(since / 0.6) : 0
    burst.current?.setAttribute('transform', `translate(800 530) scale(${0.5 + back(pop) * 0.7})`)
    burst.current?.setAttribute('opacity', `${pop > 0 ? 1 - smooth((since - 0.35) / 0.5) : 0}`)

    flakes.current.forEach((flake, i) => {
      const [fx, fy] = FLAKES[i]!
      const p = answering ? clamp((since - (i % 7) * 0.03) / 0.8) : 0
      const out = 1 - (1 - p) ** 3
      const drift = Math.sin(t * 1.2 + i * 1.3)
      flake?.setAttribute('transform', `translate(${mix(800, fx, out) + drift * 8 * p} ${mix(540, fy, out) + Math.cos(t * 1.5 + i) * 7 * p}) rotate(${(1 - out) * 300 + drift * 18}) scale(${back(p * 1.6) * (0.85 + (i % 3) * 0.2)})`)
      flake?.setAttribute('visibility', p > 0 ? 'visible' : 'hidden')
    })
  }, answering ? 5 : 6)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id={clip}>
        <rect x={-640} y={-200} width={2880} height={GROUND + 206} />
      </clipPath>

      <path ref={hills} d={HILLS} fill="#35245f" />

      <g ref={scenes}>
        {SCENERY.map((item, i) => (
          <g key={item.x} ref={(el) => { scenery.current[i] = el }} transform="translate(-900 0)" stroke="#1d1238" strokeWidth={4} strokeLinejoin="round">
            {item.kind === 'round' && (
              <>
                <path d="M -10 0 L -7 -80 L 7 -80 L 10 0 Z" fill="#8a5a6e" />
                <path d="M 0 -186 C 42 -186 56 -152 50 -136 C 78 -112 62 -64 24 -68 C 12 -52 -16 -52 -28 -68 C -66 -62 -80 -114 -50 -136 C -56 -160 -36 -186 0 -186 Z" fill="#2f9c86" />
                <path d="M -34 -128 q -2 -34 30 -42" fill="none" stroke="#4cc9b0" strokeWidth={10} strokeLinecap="round" />
              </>
            )}
            {item.kind === 'pine' && (
              <>
                <path d="M -9 0 L -9 -34 L 9 -34 L 9 0 Z" fill="#8a5a6e" />
                <path d="M 0 -200 L 38 -138 L 20 -140 L 54 -88 L 34 -90 L 68 -30 L -68 -30 L -34 -90 L -54 -88 L -20 -140 L -38 -138 Z" fill="#2f9c86" />
                <path d="M -6 -176 L -24 -148 M -16 -128 L -36 -98" fill="none" stroke="#4cc9b0" strokeWidth={9} strokeLinecap="round" />
              </>
            )}
            {item.kind === 'rock' && <path d="M -56 0 Q -50 -46 -10 -44 Q 10 -66 34 -40 Q 60 -32 62 0 Z" fill="#6b58a8" />}
            {item.kind === 'sign' && (
              <>
                <path d="M -7 0 L -7 -130 L 7 -130 L 7 0 Z" fill="#8a5a6e" />
                <path d="M -54 -160 L 34 -160 L 64 -132 L 34 -104 L -54 -104 Z" fill="#d89a62" />
                <g fill="#1d1238" stroke="none"><circle cx={-26} cy={-132} r={7} /><circle cy={-132} r={7} /><circle cx={26} cy={-132} r={7} /></g>
              </>
            )}
          </g>
        ))}
      </g>

      <path d={`M -700 ${GROUND} L 2300 ${GROUND} L 2300 ${GROUND + 24} L -700 ${GROUND + 24} Z`} fill="#493379" />

      <line ref={painted} x1={-700} x2={-240} y1={GROUND} y2={GROUND} stroke="#fff4df" strokeWidth={20} strokeDasharray="78 42" />
      <line ref={ahead} x1={1200} x2={2300} y1={GROUND} y2={GROUND} stroke="#fff4df" strokeWidth={10} strokeDasharray="2 30" strokeLinecap="round" opacity={0.55} />

      <g ref={painter} transform="translate(-450 708)">
        {[0, 1].map((i) => (
          <g key={i} ref={(el) => { legs.current[i] = el }} transform="translate(0 -80)">
            <path d="M 0 0 L 0 62" stroke={i ? '#8fa8ff' : '#6b7fd0'} strokeWidth={30} strokeLinecap="round" />
            <path d="M -16 56 L 10 56 Q 34 62 34 80 L -18 80 Z" fill="#d88a2a" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
          </g>
        ))}
        <g ref={upper}>
          <path d="M -46 -72 Q -54 -164 0 -170 Q 50 -166 46 -72 Q 0 -60 -46 -72 Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M -38 -154 L -8 -166 L -2 -68 L -44 -74 Z M 26 -162 L 42 -140 L 45 -73 L 22 -69 Z" fill="#ffb443" />
          <path d="M -46 -102 L -5 -98 M 24 -98 L 45 -102" stroke="#fff4df" strokeWidth={10} />
          <circle cx={10} cy={-204} r={42} fill="#ffd2b0" />
          <circle cx={-16} cy={-200} r={10} fill="#f0a98c" />
          <circle ref={eye} cx={30} cy={-214} r={7} fill="#1d1238" />
          <path ref={lid} d="M 20 -215 q 10 9 20 0" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" visibility="hidden" />
          <g ref={beard} transform="translate(26 -186)">
            <path d="M -42 -6 Q -54 36 -30 62 Q -40 84 -12 94 Q -14 128 14 148 Q 16 120 32 108 Q 54 92 42 70 Q 62 48 46 24 Q 54 6 36 -6 Q 0 12 -42 -6 Z" fill="#fff4df" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
            <path d="M -22 28 q 0 24 14 36 M 18 30 q 12 20 0 44 M 0 80 q -2 22 10 36" fill="none" stroke="#c9bcd9" strokeWidth={6} strokeLinecap="round" />
          </g>
          <path d="M 36 -188 Q 18 -200 -2 -184 Q 14 -170 36 -180 Q 58 -168 76 -186 Q 56 -200 36 -188 Z" fill="#fff4df" stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
          <ellipse cx={52} cy={-201} rx={18} ry={15} fill="#f0a98c" stroke="#1d1238" strokeWidth={3} />
          <path d="M -36 -226 Q -36 -276 12 -276 Q 56 -274 56 -228 Z" fill="#ffb443" stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
          <path d="M 6 -274 Q 22 -262 22 -230" fill="none" stroke="#d88a2a" strokeWidth={9} strokeLinecap="round" />
          <rect x={-46} y={-236} width={120} height={14} rx={7} fill="#ffb443" stroke="#1d1238" strokeWidth={4} />
          <path ref={arm} d="M -2 -146 Q 34 -96 100 -112" fill="none" stroke="#2f9c86" strokeWidth={26} strokeLinecap="round" />
          <circle ref={hand} cx={100} cy={-112} r={15} fill="#ffd2b0" stroke="#1d1238" strokeWidth={3} />
        </g>
        {[0, 1, 2].map((i) => (
          <path key={i} ref={(el) => { sweat.current[i] = el }} d="M 0 -16 Q 12 2 8 9 Q 0 18 -8 9 Q -12 2 0 -16 Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={3} opacity={0} />
        ))}
      </g>

      <g ref={cart} transform="translate(-450 708)">
        <path d="M 98 -112 L 124 -114 L 160 -62" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 148 -92 Q 148 -104 160 -104 L 238 -104 Q 250 -104 250 -92 L 244 -36 L 154 -36 Z" fill="#f0587c" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M 153 -58 L 246 -58 L 244 -38 L 155 -38 Z" fill="#d13a60" />
        <rect x={168} y={-120} width={58} height={16} rx={6} fill="#d13a60" stroke="#fff4df" strokeWidth={4} />
        <path d="M 176 -104 q 0 30 9 30 q 9 0 8 -18 q 8 8 14 -12" fill="#fff4df" />
        <path d="M 192 -36 L 208 -36 L 205 -12 L 195 -12 Z" fill="#fff4df" />
        {[30, 18].map((r, i) => (
          <g key={r} ref={(el) => { wheels.current[i] = el }} transform={`translate(${i ? 152 : 226} ${-r})`}>
            <circle r={r} fill="#1d1238" stroke="#fff4df" strokeWidth={5} />
            <path d={`M ${-r * 0.65} 0 L ${r * 0.65} 0 M 0 ${-r * 0.65} L 0 ${r * 0.65}`} stroke="#8fa8ff" strokeWidth={5} strokeLinecap="round" />
            <circle r={r * 0.25} fill="#ffb443" />
          </g>
        ))}
      </g>

      {[0, 1, 2].map((i) => (
        <path key={i} ref={(el) => { zeds.current[i] = el }} d="M -14 -16 L 14 -16 L -14 16 L 14 16" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={0} />
      ))}

      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} ref={(el) => { dashes.current[i] = el }} x={-39} y={-10} width={78} height={20} rx={3} fill="#fff4df" visibility="hidden" />
      ))}

      <g clipPath={`url(#${clip})`}>
        {/* moose */}
        <g ref={(el) => { beasts.current[0] = el }} visibility="hidden">
          <path d="M -112 20 Q -118 -130 -20 -140 Q 84 -142 96 20 Z" fill="#a8693f" stroke="#fff4df" strokeWidth={5} />
          <path d="M -56 20 Q -54 -74 0 -80 Q 48 -76 50 20 Z" fill="#c98d62" />
          <g ref={(el) => { heads.current[0] = el }}>
            {[-1, 1].map((side) => (
              <path key={side} transform={`translate(${side * 46} -226) scale(${side} 1)`} d="M -6 6 Q 30 8 44 -12 Q 22 -40 34 -66 Q 50 -58 54 -36 Q 56 -70 78 -78 Q 88 -58 78 -32 Q 92 -58 114 -54 Q 116 -30 98 -16 Q 116 -22 128 -8 Q 104 30 52 30 Q 20 30 -6 26 Z" fill="#e9c08a" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
            ))}
            <path d="M -52 -204 Q -96 -214 -98 -190 Q -80 -168 -48 -182 Z M 52 -204 Q 96 -214 98 -190 Q 80 -168 48 -182 Z" fill="#a8693f" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
            <path d="M -60 -176 Q -62 -244 0 -244 Q 62 -244 60 -176 Q 56 -110 0 -108 Q -54 -110 -60 -176 Z" fill="#a8693f" stroke="#fff4df" strokeWidth={5} />
            <path d="M -34 -234 Q -30 -290 6 -288 Q 40 -286 38 -234 Z" fill="#f0587c" stroke="#1d1238" strokeWidth={4} />
            <rect x={-42} y={-242} width={88} height={20} rx={10} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
            <circle cx={6} cy={-292} r={15} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
            <path d="M -34 -148 Q -30 -178 18 -176 Q 82 -172 80 -132 Q 76 -92 22 -94 Q -36 -96 -34 -148 Z" fill="#d9a477" stroke="#1d1238" strokeWidth={4} />
            <ellipse cx={14} cy={-148} rx={7} ry={11} fill="#1d1238" />
            <ellipse cx={56} cy={-148} rx={7} ry={11} fill="#1d1238" />
            <path d="M 4 -118 Q 30 -100 56 -118" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
            <g ref={(el) => { eyes.current[0] = el }}>
              <circle cx={-20} cy={-196} r={15} fill="#fff4df" /><circle cx={28} cy={-198} r={15} fill="#fff4df" />
              <circle cx={-15} cy={-195} r={8} fill="#1d1238" /><circle cx={33} cy={-197} r={8} fill="#1d1238" />
            </g>
            <g ref={(el) => { joy.current[0] = el }} visibility="hidden" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round">
              <path d="M -34 -192 q 14 -18 28 0 M 14 -194 q 14 -18 28 0" />
            </g>
          </g>
          <g ref={(el) => { limbs.current[0] = el }} fill="none" strokeLinecap="round">
            <path stroke="#fff4df" strokeWidth={46} />
            <path stroke="#8a5232" strokeWidth={36} />
          </g>
          <g ref={(el) => { mugs.current[0] = el }}>
            <Mug fill="#f0587c" motif={LEAF} />
            <ellipse cx={-30} cy={18} rx={20} ry={17} fill="#8a5232" stroke="#fff4df" strokeWidth={4} />
          </g>
        </g>

        {/* eagle, mirrored to face the line */}
        <g ref={(el) => { beasts.current[1] = el }} visibility="hidden">
          <path d="M -108 20 Q -124 -126 -14 -146 Q 92 -138 92 20 Z" fill="#7a4a38" stroke="#fff4df" strokeWidth={5} />
          <path d="M -84 -54 q 14 22 30 0 q 14 22 30 0 M -66 -18 q 14 22 30 0 q 14 22 30 0 q 14 22 30 0" fill="none" stroke="#a8693f" strokeWidth={7} strokeLinecap="round" />
          <g ref={(el) => { heads.current[1] = el }}>
            <path d="M -62 -190 Q -62 -252 2 -254 Q 66 -250 64 -188 Q 66 -150 76 -114 L 50 -124 L 38 -98 L 16 -122 L -4 -96 L -24 -122 L -48 -100 L -54 -128 L -82 -116 Q -60 -156 -62 -190 Z" fill="#fff4df" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
            <path d="M 44 -206 Q 106 -214 122 -180 Q 130 -158 112 -138 Q 106 -162 88 -162 Q 62 -156 42 -164 Z" fill="#ffb443" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
            <path d="M 46 -180 Q 78 -174 100 -178" fill="none" stroke="#d88a2a" strokeWidth={6} strokeLinecap="round" />
            <g ref={(el) => { eyes.current[1] = el }}>
              <circle cx={22} cy={-198} r={15} fill="#ffb443" />
              <circle cx={26} cy={-197} r={9} fill="#1d1238" />
              <circle cx={29} cy={-201} r={3} fill="#fff4df" />
            </g>
            <g ref={(el) => { joy.current[1] = el }} visibility="hidden" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round">
              <path d="M 8 -194 q 15 -18 30 0" />
            </g>
            <g transform="rotate(-6 0 -240)" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round">
              <path d="M -50 -238 Q -50 -306 -22 -304 Q 0 -288 22 -304 Q 50 -306 50 -238 Z" fill="#d89a62" />
              <path d="M -49 -258 Q 0 -246 49 -258 L 50 -240 Q 0 -228 -50 -240 Z" fill="#f0587c" />
              <path d="M -108 -258 Q -70 -232 0 -236 Q 70 -232 108 -258 Q 104 -214 0 -218 Q -104 -214 -108 -258 Z" fill="#d89a62" />
            </g>
          </g>
          <g ref={(el) => { limbs.current[1] = el }} fill="none" strokeLinecap="round">
            <path stroke="#fff4df" strokeWidth={46} />
            <path stroke="#5e372b" strokeWidth={36} />
          </g>
          <g ref={(el) => { mugs.current[1] = el }}>
            <Mug fill="#5670d2" motif={STAR} />
            <path d="M -52 4 Q -20 -4 -10 8 Q -22 10 -18 17 Q -28 18 -22 27 Q -34 26 -30 36 Q -50 36 -56 24 Z" fill="#5e372b" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
          </g>
        </g>
      </g>

      <g ref={burst} opacity={0} stroke="#ffb443" strokeWidth={11} strokeLinecap="round">
        <path d="M -42 -46 L -68 -86 M 0 -58 L 0 -108 M 42 -46 L 68 -86 M -46 104 L -68 134 M 46 104 L 68 134" />
      </g>

      {FLAKES.map(([fx], i) => (
        <g key={i} ref={(el) => { flakes.current[i] = el }} visibility="hidden">
          <path d={fx < 800 ? LEAF : STAR} fill={fx < 800 ? (i % 2 ? '#f0587c' : '#ffb443') : i % 2 ? '#8fa8ff' : '#fff4df'} stroke={fx < 800 ? '#fff4df' : '#1d1238'} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  )
}
