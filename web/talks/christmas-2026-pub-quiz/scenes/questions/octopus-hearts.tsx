import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.035, 300, 1400)
    ;[3, 5, 7].forEach((d, i) => musicBox(v, d, 0.3 + i * 0.12, 0.07))
    ;[1.0, 1.9].forEach((at) => {
      pluck(v, -5, at, 0.14)
      pluck(v, -4, at + 0.18, 0.1)
    })
  },
  answer: (v) => {
    air(v, 0.3, 0.8, 0.04, 300, 1800)
    ;[1.2, 1.7].forEach((at, i) => {
      pluck(v, -5 + i * 2, at, 0.14)
      musicBox(v, 5 + i * 2, at, 0.09)
    })
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.08))
    pluck(v, -5, revealAt, 0.14)
    pad(v, [-5, 0, 3], revealAt, 0.03, 2.2)
    ;[3.1, 3.95].forEach((at) => {
      pluck(v, -5, at, 0.11)
      pluck(v, -4, at + 0.18, 0.08)
    })
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const lubDub = (x: number) => {
  const s = ((x % 1) + 1) % 1
  return Math.exp(-(((s - 0.1) * 16) ** 2)) + 0.6 * Math.exp(-(((s - 0.34) * 16) ** 2))
}

type Curve = readonly number[]

const mirror = (c: Curve) => c.map((n, i) => (i % 2 ? n : 1600 - n))
const blend = (a: Curve, b: Curve, p: number) => a.map((n, i) => mix(n, b[i]!, p))

const REST_A = [705, 585, 570, 660, 530, 500, 610, 525]
const WAVE = [895, 585, 1030, 620, 1090, 540, 1055, 465]
const HOLD = [705, 585, 560, 660, 450, 650, 484, 535]
const REST_B = [715, 615, 610, 735, 520, 620, 455, 690]
const REST_C = [740, 630, 710, 750, 610, 735, 550, 695]
const REST_D = [775, 630, 790, 720, 720, 740, 665, 710]
const HUG = [690, 610, 615, 660, 680, 748, 772, 702]

function limb(c: Curve, side: number) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c as number[]
  const left: string[] = []
  const right: string[] = []
  let suckers = ''
  const steps = 20
  for (let i = 0; i <= steps; i++) {
    const s = i / steps
    const u = 1 - s
    const x = u ** 3 * x0! + 3 * u * u * s * x1! + 3 * u * s * s * x2! + s ** 3 * x3!
    const y = u ** 3 * y0! + 3 * u * u * s * y1! + 3 * u * s * s * y2! + s ** 3 * y3!
    const dx = u * u * (x1! - x0!) + 2 * u * s * (x2! - x1!) + s * s * (x3! - x2!)
    const dy = u * u * (y1! - y0!) + 2 * u * s * (y2! - y1!) + s * s * (y3! - y2!)
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const w = mix(33, 9, s)
    left.push(`${(x + nx * w).toFixed(1)} ${(y + ny * w).toFixed(1)}`)
    right.push(`${(x - nx * w).toFixed(1)} ${(y - ny * w).toFixed(1)}`)
    if (i > 6 && i % 3 === 0) {
      const r = w * 0.3
      const cx = x + nx * w * 0.5 * side
      const cy = y + ny * w * 0.5 * side
      suckers += `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`
    }
  }
  return { body: `M${left.join('L')}A9 9 0 0 0 ${right.reverse().join('L')}A33 33 0 0 0 ${left[0]}Z`, suckers }
}

const HEART = 'M0 55C-18 42 -64 12 -64 -20C-64 -44 -47 -57 -30 -57C-16 -57 -5 -49 0 -37C5 -49 16 -57 30 -57C47 -57 64 -44 64 -20C64 12 18 42 0 55Z'

const HEARTS = [
  { x: 482, y: 485, size: 0.95, at: 1.2 },
  { x: 1118, y: 485, size: 0.95, at: 1.7 },
  { x: 800, y: 664, size: 1.15, at: revealAt },
]

const SPOTS = [
  [858, 462], [918, 596], [938, 668], [800, 452], [898, 500], [990, 706],
] as const

const BUBBLES = [
  [105, 14], [430, 9], [585, 7], [1045, 10], [1180, 8], [1420, 13],
] as const

export default function OctopusHeartsScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const octopus = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const hugging = useRef<SVGGElement>(null)
  const arms = useRef<(SVGPathElement | null)[]>([])
  const suckers = useRef<(SVGPathElement | null)[]>([])
  const pupils = useRef<SVGGElement>(null)
  const openEyes = useRef<SVGGElement>(null)
  const happyEyes = useRef<SVGPathElement>(null)
  const hmm = useRef<SVGPathElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const monitor = useRef<SVGGElement>(null)
  const traces = useRef<(SVGPathElement | null)[]>([])
  const crab = useRef<SVGGElement>(null)
  const claws = useRef<(SVGGElement | null)[]>([])
  const puzzle = useRef<SVGGElement>(null)
  const tube = useRef<SVGPathElement>(null)
  const tubeShine = useRef<SVGPathElement>(null)
  const disc = useRef<SVGGElement>(null)
  const thump = useRef<SVGGElement>(null)
  const hearts = useRef<(SVGGElement | null)[]>([])
  const bursts = useRef<(SVGGElement | null)[]>([])
  const bubbles = useRef<(SVGCircleElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const rise = answering ? 1 : back(span(t, 0, 0.8))
    const breath = answering ? Math.sin(span(t, 0.35, 1.2) * (Math.PI / 2)) * (1 - smooth(span(t, 1.15, 1.45))) : 0
    const beat = since > 0 ? lubDub(since / 0.85) : 0
    const bob = Math.sin(t * 1.8) * 4
    const hop = since > 0 ? Math.sin(span(since, 0, 0.45) * Math.PI) * 14 : 0

    octopus.current?.setAttribute('transform', `translate(0 ${(1 - rise) * 420 - hop})`)
    const sx = 1 + breath * 0.09 + beat * 0.025 + Math.sin(t * 1.8) * 0.012
    const sy = 1 + breath * 0.05 - Math.sin(t * 1.8) * 0.012
    head.current?.setAttribute('transform', `translate(800 ${640 + bob * 0.4}) scale(${sx} ${sy}) translate(-800 -640)`)

    const holdL = answering ? smooth(span(t, 0.85, 1.25)) : 0
    const holdR = answering ? smooth(span(t, 1.35, 1.75)) : 0
    const hug = answering ? smooth(span(t, 1.8, revealAt)) : 0
    const wag = Math.sin(t * 5.5) * (0.35 + 0.65 * Math.max(0, Math.sin(t * 0.9 + 0.6)))
    const swing = [0, 0, 0, 0, wag * 30, 0, wag * 55, Math.abs(wag) * 16]
    const wave = WAVE.map((n, k) => n + swing[k]!)
    const sway = (c: Curve, i: number) => {
      const s = Math.sin(t * 1.7 + i * 1.3)
      return c.map((n, k) => n + (k === 4 ? s * 12 : k === 6 ? s * 16 : k === 7 ? Math.cos(t * 1.7 + i) * 8 : 0))
    }
    const lift = (c: Curve) => c.map((n, k) => (k % 2 && k > 1 ? n + bob : n))
    const curves: [Curve, number][] = [
      [blend(sway(REST_A, 0), lift(HOLD), holdL), -1],
      [blend(wave, lift(mirror(HOLD)), holdR), 1],
      [sway(REST_B, 1), -1],
      [sway(mirror(REST_B), 4), 1],
      [sway(REST_C, 2), -1],
      [sway(mirror(REST_C), 5), 1],
      [blend(sway(REST_D, 3), HUG, hug), -1],
      [blend(sway(mirror(REST_D), 6), mirror(HUG), hug), 1],
    ]
    ;[...curves, ...curves.slice(6)].forEach(([c, side], i) => {
      const shape = limb(c, side)
      arms.current[i]?.setAttribute('d', shape.body)
      suckers.current[i]?.setAttribute('d', shape.suckers)
    })
    hugging.current?.setAttribute('opacity', hug > 0.15 ? '1' : '0')

    const blink = t % 3.7 > 3.55 ? 0.12 : 1
    const happy = since > 0.05
    openEyes.current?.setAttribute('opacity', happy ? '0' : '1')
    happyEyes.current?.setAttribute('opacity', happy ? '1' : '0')
    openEyes.current?.setAttribute('transform', `translate(0 535) scale(1 ${blink}) translate(0 -535)`)
    pupils.current?.setAttribute('transform', `translate(${answering ? Math.sin(t * 9) * 3 * breath : 8 + Math.sin(t * 0.8) * 3} ${answering ? 0 : 3})`)
    hmm.current?.setAttribute('opacity', happy ? '0' : '1')
    grin.current?.setAttribute('opacity', happy ? '1' : '0')

    const cycle = 1.5
    const n = Math.floor(Math.max(0, t - 0.7) / cycle)
    const local = t < 0.7 ? 0 : (t - 0.7) % cycle
    const travel = smooth(span(local, 0, 0.4))
    const from = SPOTS[(n + SPOTS.length - 1) % SPOTS.length]!
    const to = SPOTS[n % SPOTS.length]!
    let px = mix(n === 0 ? 1150 : from[0], to[0], travel)
    let py = mix(n === 0 ? 600 : from[1], to[1], travel) - Math.sin(travel * Math.PI) * 45
    let listening = t > 1.1 && local > 0.4 ? 1 : 0
    if (answering) {
      const land = smooth(span(t, 0.1, 0.45))
      const away = smooth(span(t, 0.95, 1.3))
      px = mix(mix(1150, 912, land), 1185, away)
      py = mix(mix(600, 596, land), 610, away) - Math.sin(away * Math.PI) * 50
      listening = t > 0.45 && t < 0.95 ? 1 : 0
    }

    const jump = since > 0 ? Math.abs(Math.sin(span(since, 0, 1) * Math.PI * 2)) * 34 * (1 - span(since, 0.5, 1)) : 0
    const arrive = answering ? 1 : smooth(span(t, 0.1, 0.9))
    const scuttle = (1 - arrive) * 750
    const cx = 1300 + scuttle
    const cy = 668 - jump - Math.abs(Math.sin(t * 12)) * 10 * (1 - arrive)
    crab.current?.setAttribute('transform', `translate(${cx} ${cy})`)
    const raise = since > -0.3 && answering ? back(span(since, -0.3, 0.15)) : 0
    claws.current.forEach((el, i) => {
      const side = i ? 1 : -1
      const idle = Math.sin(t * 2.4 + i * 2) * 6
      el?.setAttribute('transform', `translate(${side * (78 + raise * 6)} ${-8 - raise * 42}) rotate(${side * (idle + raise * (8 + Math.sin(t * 7) * 8))})`)
    })

    const wonder = !answering && t > 1.3 ? back(span(local, 0.5, 0.8)) * (1 - span(local, 1.35, 1.5)) : 0
    puzzle.current?.setAttribute('transform', `translate(1386 ${560 + Math.sin(t * 3) * 4}) rotate(10) scale(${Math.max(0, wonder)})`)

    const tx = px + scuttle
    const d = `M${cx - 30} ${cy - 30}C${cx - 90} ${cy + 80} ${tx + 130} ${py + 110} ${tx + 20} ${py + 10}`
    tube.current?.setAttribute('d', d)
    tubeShine.current?.setAttribute('d', d)
    const press = listening ? lubDub((t - 1.0) / 0.9) : 0
    disc.current?.setAttribute('transform', `translate(${tx} ${py}) scale(${1 + press * 0.18})`)
    thump.current?.setAttribute('transform', `translate(${tx} ${py}) scale(${0.9 + press * 0.3})`)
    thump.current?.setAttribute('opacity', String(listening ? clamp(press * 1.4) : 0))

    monitor.current?.setAttribute('transform', `translate(${-30 - (answering ? 0 : (1 - smooth(span(t, 0.1, 0.9))) * 750)} 0)`)
    const count = !answering || t < HEARTS[0]!.at ? 1 : t < HEARTS[1]!.at ? 1 : t < revealAt ? 2 : 3
    traces.current.forEach((el, i) => {
      if (!el) return
      const mid = count === 1 ? 560 : count === 2 ? 532 + i * 58 : 521 + i * 42
      const height = count === 1 ? 52 : count === 2 ? 30 : 21
      let path = ''
      for (let x = 160; x <= 352; x += 4) {
        const v = lubDub((x - t * 90) / 110 + i * 0.3)
        const dip = lubDub((x - t * 90) / 110 + i * 0.3 - 0.07)
        path += `${x === 160 ? 'M' : 'L'}${x} ${(mid - v * height + dip * height * 0.35).toFixed(1)}`
      }
      el.setAttribute('d', path)
      el.setAttribute('opacity', i < count ? '1' : '0')
    })

    hearts.current.forEach((el, i) => {
      const h = HEARTS[i]!
      const p = answering ? span(t, h.at - 0.35, h.at) : 0
      const fly = smooth(p)
      const x = mix(800, h.x, fly)
      const y = mix(590, h.y, fly) - Math.sin(fly * Math.PI) * (i < 2 ? 50 : 0) + (i < 2 ? bob : 0)
      const age = t - h.at
      const pop = age > 0 ? Math.sin(age * 16) * 0.22 * Math.exp(-age * 5) : 0
      const size = p > 0 ? h.size * (0.2 + 0.8 * fly) * (1 + pop + beat * 0.1) : 0
      el?.setAttribute('transform', `translate(${x} ${y}) rotate(${i === 2 ? 0 : (i ? 1 : -1) * 10}) scale(${size})`)
      el?.setAttribute('opacity', p > 0 ? '1' : '0')
      const flash = answering && age > 0 ? span(age, 0, 0.6) : 0
      const burst = bursts.current[i]
      burst?.setAttribute('transform', `translate(${h.x} ${h.y}) scale(${h.size * (0.9 + 0.35 * smooth(flash))})`)
      burst?.setAttribute('opacity', String(flash > 0 && flash < 1 ? 1 - flash : beat * 0.8 * (since > 0.6 ? 1 : 0)))
    })

    bubbles.current.forEach((el, i) => {
      const p = (t * (0.07 + (i % 3) * 0.015) + i * 0.37) % 1
      el?.setAttribute('cx', String(BUBBLES[i]![0] + Math.sin(t * 1.5 + i) * 14))
      el?.setAttribute('cy', String(720 - p * 320))
      el?.setAttribute('opacity', String(Math.sin(p * Math.PI) * 0.6))
    })
  }, answering ? 4 : 2)

  const arm = (i: number) => (
    <g key={i}>
      <path ref={(el) => { arms.current[i] = el }} fill="#4cc9b0" stroke="#2f9c86" strokeWidth={6} strokeLinejoin="round" />
      <path ref={(el) => { suckers.current[i] = el }} fill="#fff4df" />
    </g>
  )

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <path d="M-320 740Q80 690 420 718Q800 700 1140 720Q1500 692 1920 740Z" fill="#35245f" />
      <g fill="none" stroke="#493379" strokeWidth={22} strokeLinecap="round">
        <path d="M70 722C30 660 100 630 62 560M105 724C130 680 95 660 122 622M1492 722C1530 660 1465 620 1505 540M1455 724C1430 690 1462 668 1442 640" />
      </g>
      <g fill="none" stroke="#8fa8ff" strokeWidth={4}>
        {BUBBLES.map(([, r], i) => (
          <circle key={i} ref={(el) => { bubbles.current[i] = el }} r={r} opacity={0} />
        ))}
      </g>

      <g ref={monitor}>
        <path d="M256 640V712M200 714H312" stroke="#8fa8ff" strokeWidth={18} strokeLinecap="round" />
        <circle cx={204} cy={722} r={12} fill="#fff4df" />
        <circle cx={308} cy={722} r={12} fill="#fff4df" />
        <rect x={130} y={462} width={252} height={196} rx={30} fill="#8fa8ff" />
        <rect x={146} y={478} width={220} height={164} rx={18} fill="#1d1238" />
        <path d="M150 560H362M204 482V638M256 482V638M308 482V638" stroke="#35245f" strokeWidth={3} />
        {['#4cc9b0', '#ffb443', '#f0587c'].map((colour, i) => (
          <path key={colour} ref={(el) => { traces.current[i] = el }} fill="none" stroke={colour} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>

      <g ref={octopus}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map(arm)}
        <g ref={head}>
          <path d="M800 424C890 424 944 482 944 552C944 618 888 652 800 652C712 652 656 618 656 552C656 482 710 424 800 424Z" fill="#4cc9b0" stroke="#2f9c86" strokeWidth={6} />
          <path d="M938 540C944 618 888 649 800 649C738 649 692 632 670 601C708 622 750 628 800 626C876 623 926 593 938 540Z" fill="#2f9c86" opacity={0.6} />
          <path d="M690 505C703 470 731 448 764 440" fill="none" stroke="#fff4df" strokeWidth={13} strokeLinecap="round" opacity={0.7} />
          <circle cx={858} cy={459} r={11} fill="#2f9c86" />
          <circle cx={886} cy={484} r={7} fill="#2f9c86" />

          <g ref={openEyes}>
            <ellipse cx={753} cy={535} rx={34} ry={39} fill="#fff4df" />
            <ellipse cx={847} cy={535} rx={34} ry={39} fill="#fff4df" />
            <g ref={pupils}>
              {[753, 847].map((x) => (
                <g key={x}>
                  <circle cx={x} cy={538} r={19} fill="#1d1238" />
                  <circle cx={x + 7} cy={530} r={7} fill="#fff4df" />
                </g>
              ))}
            </g>
          </g>
          <path ref={happyEyes} opacity={0} d="M725 545Q753 508 781 545M819 545Q847 508 875 545" fill="none" stroke="#1d1238" strokeWidth={12} strokeLinecap="round" />
          <ellipse cx={712} cy={580} rx={22} ry={13} fill="#f0587c" opacity={0.75} />
          <ellipse cx={888} cy={580} rx={22} ry={13} fill="#f0587c" opacity={0.75} />
          <path ref={hmm} d="M778 589Q800 602 822 589" fill="none" stroke="#1d1238" strokeWidth={9} strokeLinecap="round" />
          <path ref={grin} opacity={0} d="M768 576Q800 584 832 576Q826 610 800 610Q774 610 768 576Z" fill="#1d1238" stroke="#1d1238" strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g ref={(el) => { hearts.current[2] = el }} opacity={0}>
          <Heart />
        </g>
        <g ref={hugging} opacity={0}>{[8, 9].map(arm)}</g>
      </g>

      {[0, 1].map((i) => (
        <g key={i} ref={(el) => { hearts.current[i] = el }} opacity={0}>
          <Heart />
        </g>
      ))}

      {HEARTS.slice(0, 2).map((_, i) => (
        <g key={i} ref={(el) => { bursts.current[i] = el }} opacity={0} stroke="#ffb443" strokeWidth={10} strokeLinecap="round">
          <path d="M-78 -30L-104 -42M-80 10H-108M78 -30L104 -42M80 10H108M-42 -66L-54 -82M42 -66L54 -82" />
        </g>
      ))}

      <path ref={tube} fill="none" stroke="#fff4df" strokeWidth={17} strokeLinecap="round" />
      <path ref={tubeShine} fill="none" stroke="#8fa8ff" strokeWidth={8} strokeLinecap="round" />

      <g ref={crab}>
        <g stroke="#e08f2a" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M-60 26L-92 40L-100 62M-42 40L-60 58L-62 68M60 26L92 40L100 62M42 40L60 58L62 68" />
        </g>
        {[-1, 1].map((side, i) => (
          <g key={side} ref={(el) => { claws.current[i] = el }} transform={`translate(${side * 78} -8)`}>
            <path d={`M${-side * 20} 16L0 0`} stroke="#e08f2a" strokeWidth={18} strokeLinecap="round" />
            <g transform={`scale(${side} 1)`}>
              <path d="M2 14C-24 2 -24 -34 2 -50L10 -22L26 -46C48 -28 42 6 22 16Q12 20 2 14Z" fill="#ffb443" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
            </g>
          </g>
        ))}
        <path d="M-24 -30V-66M24 -30V-66" stroke="#e08f2a" strokeWidth={13} strokeLinecap="round" />
        <ellipse cy={14} rx={78} ry={50} fill="#ffb443" />
        <path d="M-76 22C-60 76 60 76 76 22C40 52 -40 52 -76 22Z" fill="#e08f2a" />
        {[-24, 24].map((x) => (
          <g key={x}>
            <circle cx={x} cy={-72} r={21} fill="#fff4df" stroke="#1d1238" strokeWidth={5} />
            <circle cx={x - 5} cy={-70} r={9} fill="#1d1238" />
          </g>
        ))}
        <path d="M-52 -14Q0 -36 52 -14" fill="none" stroke="#1d1238" strokeWidth={9} strokeLinecap="round" />
        <circle cy={-30} r={19} fill="#8fa8ff" stroke="#fff4df" strokeWidth={7} />
        <circle cy={-30} r={5} fill="#1d1238" />
        <path d="M-18 24Q0 36 18 24" fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={-44} cy={18} rx={13} ry={8} fill="#f0587c" />
        <ellipse cx={44} cy={18} rx={13} ry={8} fill="#f0587c" />
      </g>

      <g ref={thump} opacity={0} fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round">
        <path d="M-40 -22Q-52 0 -40 22M40 -22Q52 0 40 22M-60 -32Q-78 0 -60 32M60 -32Q78 0 60 32" />
      </g>
      <g ref={disc}>
        <circle r={29} fill="#fff4df" stroke="#1d1238" strokeWidth={5} />
        <circle r={16} fill="#8fa8ff" />
        <path d="M-9 -3Q-6 -10 2 -10" fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
      </g>

      <g ref={puzzle} transform="scale(0)" fill="none" stroke="#ffb443" strokeWidth={15} strokeLinecap="round">
        <path d="M-20 -26C-20 -58 28 -56 26 -26C25 -8 2 -8 2 14" />
        <path d="M2 42V43" />
      </g>
    </svg>
  )
}

function Heart() {
  return (
    <>
      <path d={HEART} fill="#f0587c" stroke="#fff4df" strokeWidth={9} strokeLinejoin="round" />
      <path d="M56 -26C58 4 18 34 0 47C-10 40 -22 31 -32 22C8 30 48 4 56 -26Z" fill="#d13a60" />
      <path d="M-47 -20C-48 -36 -38 -44 -26 -44" fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" />
    </>
  )
}
