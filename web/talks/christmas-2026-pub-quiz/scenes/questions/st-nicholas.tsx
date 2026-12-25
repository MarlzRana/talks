import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

const FIRST_TOSS = 0.15
const PERIOD = 1.2
const FLIGHT = 0.7
const RUSH = Array.from({ length: 8 }, (_, i) => 0.1 + i * 0.13)

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    ;[0, 1].forEach((k) => {
      const at = FIRST_TOSS + k * PERIOD
      air(v, at, 0.5, 0.025, 700, 2200)
      pluck(v, 10 + k * 2, at + FLIGHT, 0.1)
      musicBox(v, 8 + k * 2, at + FLIGHT + 0.05, 0.05)
    })
  },
  answer: (v) => {
    RUSH.forEach((at, i) => pluck(v, 5 + i, at + FLIGHT, 0.08))
    ;[1.7, 1.95].forEach((at) => pluck(v, -5, at, 0.13))
    air(v, 2.1, 0.5, 0.05, 300, 2600)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [-5, 0, 3], revealAt, 0.025, 1.8)
    jingle(v, revealAt, 6, 0.11, 0.035)
    ;[-2, 0, -3, -1, -4].forEach((d, i) => pluck(v, d, 3.15 + i * 0.075, 0.12))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

const MOUTH = { x: 840, y: 548 }
const HAND = { x: 262, y: 535 }

const SPARKS = [
  [470, 455, 0.8], [1045, 440, 1], [1330, 455, 0.7], [455, 680, 0.6], [1350, 640, 0.9], [650, 425, 0.6],
] as const

const PILE = [[-36, 0], [0, 0], [36, 0], [-18, -15], [18, -15], [0, -30], [68, 2]] as const

const SPRAY = Array.from({ length: 14 }, (_, i) => {
  const [dx, dy] = PILE[Math.floor(i / 2)]!
  const rest = { x: (i % 2 ? 1095 : 668) + dx, y: 718 + dy }
  const vy = -(470 + ((i * 137) % 330))
  const landing = (-vy + Math.sqrt(vy * vy + 3200 * (rest.y - MOUTH.y))) / 1600
  return { vx: (rest.x - MOUTH.x) / landing, vy, landing }
})

const FEATHERS = [-102, 102, -77, 77, -51, 51, -26, 26, 0]

const STOCKING = 'M-68 8H68V86Q70 108 104 112Q164 122 158 156Q152 184 106 184L6 182Q-68 178 -68 108Z'

function Stocking({ fill, shade, trim }: { fill: string; shade: string; trim: string }) {
  return (
    <g>
      <path d={STOCKING} fill={fill} stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
      <path d="M-64 112Q-24 112 -20 179Q-64 168 -64 112Z" fill={trim} />
      <path d="M122 118Q158 130 154 156Q148 180 114 180Q96 146 122 118Z" fill={trim} />
      <path d="M40 12H64V90Q66 116 104 118Q70 130 52 112Q40 100 40 80Z" fill={shade} />
      <path d="M-46 50V92" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" opacity={0.6} />
      <path d="M-18 76l9 18 19 3-14 14 3 20-17-10-17 10 3-20-14-14 19-3Z" fill="#fff4df" />
      <path
        d="M-72 -8H72Q86 -8 84 6Q94 20 80 28Q72 44 54 34Q36 48 18 36Q0 48 -18 36Q-36 48 -54 34Q-72 44 -80 28Q-94 20 -84 6Q-86 -8 -72 -8Z"
        fill="#fff4df"
      />
      <path d="M-70 22Q0 34 70 22" fill="none" stroke="#e8d6b4" strokeWidth={7} strokeLinecap="round" />
    </g>
  )
}

function Peg({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} -6)`}>
      <rect x={-9} y={-22} width={18} height={42} rx={6} fill="#ffb443" />
      <rect x={-9} y={-4} width={18} height={6} fill="#c97a22" />
    </g>
  )
}

function Coin() {
  return (
    <g>
      <circle r={24} fill="#ffb443" stroke="#d9861c" strokeWidth={6} />
      <circle r={13} fill="none" stroke="#d9861c" strokeWidth={4} />
      <path d="M-15 -6A16 16 0 0 1 -4 -16" fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

export default function StNicholasScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const room = useRef<SVGGElement>(null)
  const rope = useRef<SVGPathElement>(null)
  const arm = useRef<SVGGElement>(null)
  const big = useRef<SVGGElement>(null)
  const inside = useRef<SVGGElement>(null)
  const sides = useRef<(SVGGElement | null)[]>([])
  const flying = useRef<(SVGGElement | null)[]>([])
  const heap = useRef<(SVGGElement | null)[]>([])
  const bird = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const mitre = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const lids = useRef<SVGGElement>(null)
  const jaw = useRef<SVGPathElement>(null)
  const wattle = useRef<SVGGElement>(null)
  const feathers = useRef<(SVGGElement | null)[]>([])
  const wings = useRef<(SVGGElement | null)[]>([])
  const spray = useRef<(SVGGElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const burst = since >= 0

    room.current?.setAttribute('transform', `translate(${answering ? 0 : -520 * (1 - smooth(span(t, 0, 0.7)))} 0)`)

    const flights: number[] = []
    let landed = answering ? 3 : 0
    let thump = 0
    let up: number
    if (answering) {
      RUSH.forEach((start) => {
        const age = t - start
        flights.push(age / FLIGHT)
        if (age > FLIGHT) {
          landed++
          thump += Math.exp(-(age - FLIGHT) * 9) * Math.sin((age - FLIGHT) * 22)
        }
      })
      up = 1 - smooth(span(t, 1.25, 1.55))
    } else {
      const k = Math.floor((t - FIRST_TOSS) / PERIOD)
      const u = t - FIRST_TOSS - k * PERIOD
      for (let j = 0; j < 2; j++) flights.push(k - j >= 0 ? (u + j * PERIOD) / FLIGHT : -1)
      landed = Math.max(0, k + (u > FLIGHT ? 1 : 0))
      const hit = u - FLIGHT
      if (k >= 0 && hit > 0) thump = Math.exp(-hit * 7) * Math.sin(hit * 20)
      up = t < FIRST_TOSS ? 1 : u < 0.28 ? 1 : u < 0.55 ? 1 - smooth(span(u, 0.28, 0.55)) : smooth(span(u, 0.85, 1.12))
    }

    const flick = answering
      ? Math.sin(t * 24) * 18 * (1 - span(t, 1.05, 1.2))
      : Math.sin(span((t - FIRST_TOSS + 0.1) % PERIOD, 0, 0.3) * Math.PI) * 24
    arm.current?.setAttribute('transform', `translate(248 ${575 + (1 - up) * 190}) rotate(${flick})`)

    flying.current.forEach((el, i) => {
      const p = flights[i] ?? -1
      if (!el) return
      if (p < 0 || p > 1) return el.setAttribute('opacity', '0')
      const x = HAND.x + (MOUTH.x - HAND.x) * p
      const y = HAND.y + (MOUTH.y + 12 - HAND.y) * p - 4 * 125 * p * (1 - p)
      const spin = Math.cos(t * 11 + i)
      el.setAttribute('opacity', '1')
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${p * 200}) scale(${Math.max(0.2, Math.abs(spin))} 1)`)
    })

    const weight = answering ? smooth(span(t, 0.8, 1.8)) : 0
    const rumble = answering ? span(t, 1.35, 1.7) * (1 - span(t, 2.05, 2.2)) : 0
    const crouch = answering ? smooth(span(t, 2.05, 2.35)) * (burst ? 0 : 1) : 0
    const boing = burst ? Math.sin(since * 17) * 0.16 * Math.exp(-since * 4) : 0
    const sag = weight * 8 + crouch * 10 + thump * 5

    rope.current?.setAttribute('d', `M340 500Q900 ${590 + sag * 2} 1420 500`)

    const appear = answering ? 1 : back(span(t, 0.15, 0.85))
    const fat = 1 + weight * (burst ? 0.05 : 0.14) + thump * 0.06 + crouch * 0.1 - boing
    const tall = 1 - thump * 0.05 - crouch * 0.12 + boing
    const shake = Math.sin(t * 47) * 4.5 * rumble
    const bigAt = `translate(${MOUTH.x} ${MOUTH.y + sag}) rotate(${shake + Math.sin(t * 1.2) * 1.2}) scale(${appear * fat} ${appear * tall})`
    big.current?.setAttribute('transform', bigAt)
    inside.current?.setAttribute('transform', bigAt)

    sides.current.forEach((el, i) => {
      const pop = answering ? 1 : back(span(t, 0.3 + i * 0.15, 1 + i * 0.15))
      const kick = burst ? Math.sin(since * 9) * 20 * Math.exp(-since * 1.8) : 0
      const sway = Math.sin(t * 1.4 + i * 2.2) * 3 + kick * (i ? -1 : 1)
      el?.setAttribute('transform', `translate(${i ? 1200 : 560} ${i ? 533 : 529}) rotate(${sway}) scale(${0.68 * pop})`)
    })

    heap.current.forEach((el, i) => {
      el?.setAttribute('opacity', !burst && i < landed ? '1' : '0')
    })

    const peek = answering ? back(span(t, 1.6, 1.85)) : 0
    const duck = answering ? smooth(span(t, 2.1, 2.3)) : 0
    const leap = burst ? back(span(t, revealAt, revealAt + 0.4)) : 0
    const hidden = 100 - peek * 55 + duck * 45
    const lift = burst ? 100 * (1 - leap) : hidden
    const breathe = burst ? Math.sin(since * 3) * 3 : 0
    bird.current?.setAttribute('opacity', answering && t > 1.6 ? '1' : '0')
    bird.current?.setAttribute('transform', `translate(${MOUTH.x + shake} ${MOUTH.y + sag + lift + breathe}) scale(${1 + 0.12 * clamp(leap)})`)

    const gobbling = since > 0.7 && (since - 0.7) % 2.8 < 0.55
    const chatter = gobbling ? Math.abs(Math.sin(since * 22)) : 0
    const tilt = burst ? Math.sin(since * 1.6) * 6 + (gobbling ? Math.sin(since * 30) * 4 : 0) : 0
    head.current?.setAttribute('transform', `rotate(${tilt} 0 -30)`)
    jaw.current?.setAttribute('transform', `translate(0 ${chatter * 10})`)
    wattle.current?.setAttribute('transform', `translate(10 -48) rotate(${burst ? Math.sin(since * 9) * (6 + 24 * Math.exp(-since)) : 0})`)

    const look = !burst && answering ? Math.sin((t - 1.7) * 11) * 4 * span(t, 1.75, 1.85) : 0
    eyes.current?.setAttribute('transform', `translate(${look} 0)`)
    lids.current?.setAttribute('opacity', (burst && since % 3.1 > 2.95) || (t > 1.98 && t < 2.08) ? '1' : '0')

    const drop = span(t, revealAt + 0.15, revealAt + 0.55)
    const hatBounce = since > 0.55 ? Math.sin((since - 0.55) * 16) * 9 * Math.exp(-(since - 0.55) * 4) : 0
    mitre.current?.setAttribute('opacity', burst && drop > 0 ? '1' : '0')
    mitre.current?.setAttribute('transform', `translate(0 ${-93 - 230 * (1 - drop * drop) + Math.abs(hatBounce)}) rotate(${-7 + (1 - drop) * 60 + hatBounce})`)

    feathers.current.forEach((el, i) => {
      const open = burst ? back(span(t, revealAt + 0.05 + (8 - i) * 0.025, revealAt + 0.5 + (8 - i) * 0.025)) : 0
      const flutter = burst ? Math.sin(since * 2.4 - Math.abs(FEATHERS[i]!) / 30) * 2.5 : 0
      el?.setAttribute('transform', `rotate(${FEATHERS[i]! * open + flutter}) scale(${clamp(open * 1.6) * (0.4 + 0.6 * open)})`)
    })

    wings.current.forEach((el, i) => {
      const side = i ? 1 : -1
      const out = burst ? back(span(t, revealAt + 0.1, revealAt + 0.5)) : 0
      const wave = gobbling ? Math.sin(since * 24) * 14 : 0
      el?.setAttribute('opacity', out > 0 ? '1' : '0')
      el?.setAttribute('transform', `translate(${MOUTH.x + side * 58} ${MOUTH.y + sag - 4}) scale(${side * out * 1.1} ${out * 1.1}) rotate(${-wave - (1 - clamp(out)) * 70})`)
    })

    spray.current.forEach((el, i) => {
      if (!el) return
      const c = SPRAY[i]!
      const age = since - (i % 4) * 0.04
      if (!answering || age < 0) return el.setAttribute('opacity', '0')
      const s = Math.min(age, c.landing)
      const x = MOUTH.x + c.vx * s
      const y = MOUTH.y + c.vy * s + 800 * s * s
      const resting = age >= c.landing
      const flip = resting ? 1 : Math.max(0.2, Math.abs(Math.cos(age * 12 + i)))
      el.setAttribute('opacity', '1')
      el.setAttribute('transform', `translate(${x} ${y}) scale(${0.85 * flip} ${resting ? 0.42 : 0.85})`)
    })

    sparks.current.forEach((el, i) => {
      const [x, y, s] = SPARKS[i]!
      const shown = burst ? back(span(t, revealAt + 0.2 + i * 0.08, revealAt + 0.6 + i * 0.08)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.6 + i * 1.9)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 14})`)
    })
  }, answering ? 4.5 : 0.6)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id="st-nicholas-window">
        <path d="M128 704V545A112 112 0 0 1 352 545V704Z" />
      </clipPath>

      <path ref={rope} d="M340 500Q900 590 1420 500" fill="none" stroke="#e8d6b4" strokeWidth={8} strokeLinecap="round" />
      <g>
        <rect x={1408} y={478} width={24} height={252} rx={10} fill="#a8714f" />
        <rect x={1422} y={490} width={8} height={232} rx={4} fill="#85543a" />
        <circle cx={1420} cy={478} r={20} fill="#ffb443" />
      </g>

      <g ref={room}>
        <path d="M128 704V545A112 112 0 0 1 352 545V704Z" fill="#1d1238" />
        <g clipPath="url(#st-nicholas-window)">
          <path d="M296 472A30 30 0 1 0 322 516A25 25 0 0 1 296 472Z" fill="#fff4df" />
          {[[170, 505], [215, 468], [160, 590], [325, 580]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={5} fill="#fff4df" />
          ))}
          <path d="M120 668Q180 626 244 662Q300 634 360 660V710H120Z" fill="#493379" />
          <g ref={arm}>
            <path d="M-34 190L-24 24H30L40 190Z" fill="#8fa8ff" />
            <rect x={-33} y={12} width={72} height={30} rx={15} fill="#fff4df" />
            <path d="M-26 16C-42 -26 -28 -62 6 -62C34 -62 42 -36 34 16Z" fill="#4cc9b0" />
            <path d="M28 -8C52 -40 70 -18 54 0Q44 14 30 14Z" fill="#4cc9b0" />
            <path d="M-20 -26Q-18 -46 0 -50" fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
          </g>
        </g>
        <path d="M128 704V545A112 112 0 0 1 352 545V704" fill="none" stroke="#a8714f" strokeWidth={26} />
        <path d="M116 704V545A124 124 0 0 1 364 545V704" fill="none" stroke="#fff4df" strokeWidth={7} />
        <rect x={94} y={696} width={292} height={28} rx={12} fill="#a8714f" />
        <path d="M100 702Q104 684 132 690Q160 676 188 692Q206 696 196 702ZM290 702Q300 684 326 692Q356 678 380 702Z" fill="#fff4df" />
      </g>

      {[
        { fill: '#4cc9b0', shade: '#2f9c86', trim: '#ffb443' },
        { fill: '#8fa8ff', shade: '#6c82d6', trim: '#f0587c' },
      ].map((colours, i) => (
        <g key={i} ref={(el) => { sides.current[i] = el }}>
          <Stocking {...colours} />
          <Peg x={-50} />
          <Peg x={50} />
        </g>
      ))}

      <g ref={inside}>
        <ellipse cy={-6} rx={76} ry={17} fill="#8e2444" stroke="#fff4df" strokeWidth={6} />
      </g>

      <g>
        {[[-42, -13], [36, -15], [-8, -22], [14, -12], [-24, -9], [52, -8], [-54, -7], [30, -28], [-30, -26], [4, -32], [-2, -8]].map(([x, y], i) => (
          <g key={i} transform={`translate(${MOUTH.x + x!} ${MOUTH.y + y!})`}>
            <g ref={(el) => { heap.current[i] = el }} opacity={0}>
              <g transform={`rotate(${x}) scale(0.9)`}><Coin /></g>
            </g>
          </g>
        ))}
      </g>

      {RUSH.map((_, i) => (
        <g key={i} ref={(el) => { flying.current[i] = el }} opacity={0}>
          <Coin />
        </g>
      ))}

      <g ref={bird} opacity={0}>
        <g transform="translate(0 -12)">
          {FEATHERS.map((a, i) => (
            <g key={a} ref={(el) => { feathers.current[i] = el }} transform="scale(0)">
              <path d="M0 0C-16 -40 -40 -92 -36 -124C-30 -166 30 -166 36 -124C40 -92 16 -40 0 0Z" fill="#a8623f" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
              <path d="M-28 -124C-24 -154 24 -154 28 -124Q0 -108 -28 -124Z" fill={i % 2 ? '#ffb443' : '#f0587c'} />
              <path d="M0 -36V-100" stroke="#84482f" strokeWidth={8} strokeLinecap="round" />
            </g>
          ))}
        </g>
        <ellipse cy={8} rx={62} ry={58} fill="#8a4c33" stroke="#fff4df" strokeWidth={6} />
        <path d="M-30 -20Q0 -2 30 -20M-40 2Q-20 16 0 4Q20 16 40 2" fill="none" stroke="#a8623f" strokeWidth={8} strokeLinecap="round" />

        <g ref={head}>
          <path d="M-24 -12Q-18 -34 -30 -56H30Q18 -34 24 -12Z" fill="#b9744c" />
          <circle cy={-62} r={40} fill="#b9744c" stroke="#fff4df" strokeWidth={5} />
          <g ref={eyes}>
            <circle cx={-15} cy={-70} r={13} fill="#fff4df" />
            <circle cx={15} cy={-70} r={13} fill="#fff4df" />
            <circle cx={-13} cy={-69} r={7} fill="#1d1238" />
            <circle cx={13} cy={-69} r={7} fill="#1d1238" />
            <circle cx={-10} cy={-72} r={2.5} fill="#fff4df" />
            <circle cx={16} cy={-72} r={2.5} fill="#fff4df" />
          </g>
          <g ref={lids} opacity={0}>
            <circle cx={-15} cy={-70} r={14} fill="#b9744c" />
            <circle cx={15} cy={-70} r={14} fill="#b9744c" />
            <path d="M-26 -70Q-15 -62 -4 -70M4 -70Q15 -62 26 -70" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
          </g>
          <path ref={jaw} d="M-13 -48Q0 -30 13 -48Z" fill="#d9861c" />
          <path d="M-19 -55Q0 -66 19 -55Q8 -45 0 -38Q-8 -45 -19 -55Z" fill="#ffb443" />
          <g ref={wattle}>
            <path d="M-3 -6C6 -2 6 10 10 20C16 36 -4 42 -8 28C-12 16 -4 4 -3 -6Z" fill="#f0587c" />
          </g>
          <g ref={mitre} opacity={0}>
            <path d="M-32 2C-44 -26 -22 -50 0 -64C22 -50 44 -26 32 2Q0 -8 -32 2Z" fill="#fff4df" stroke="#d9861c" strokeWidth={6} strokeLinejoin="round" />
            <path d="M0 -58V-6" stroke="#ffb443" strokeWidth={11} />
            <path d="M-31 -4Q0 -15 31 -4" fill="none" stroke="#ffb443" strokeWidth={11} strokeLinecap="round" />
            <path d="M0 -40L10 -28L0 -16L-10 -28Z" fill="#f0587c" />
          </g>
        </g>
      </g>

      <g ref={big}>
        <Stocking fill="#f0587c" shade="#d13a60" trim="#4cc9b0" />
        <Peg x={-68} />
        <Peg x={68} />
      </g>

      {[0, 1].map((i) => (
        <g key={i} ref={(el) => { wings.current[i] = el }} opacity={0}>
          <path d="M-8 -12C30 -44 78 -46 96 -30Q80 -26 92 -12Q72 -12 78 4Q56 0 54 16C28 30 -6 18 -8 -12Z" fill="#a8623f" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <path d="M14 -10Q38 -20 62 -18M16 6Q32 4 46 0" fill="none" stroke="#84482f" strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}

      {SPRAY.map((_, i) => (
        <g key={i} ref={(el) => { spray.current[i] = el }} opacity={0}>
          <Coin />
        </g>
      ))}

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
