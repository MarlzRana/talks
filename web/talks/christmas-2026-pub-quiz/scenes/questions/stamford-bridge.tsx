import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    ;[0.3, 0.7].forEach((at, i) => {
      pluck(v, -5 + i, at, 0.14)
      air(v, at, 0.3, 0.035, 2400, 900)
    })
    pad(v, [0, 3], 0.75, 0.025, 1.3)
    ;[10, 8].forEach((d, i) => musicBox(v, d, 1.25 + i * 0.14, 0.08))
  },
  answer: (v) => {
    ;[0.25, 0.5, 0.75].forEach((at, i) => pluck(v, 2 - i, at, 0.09))
    ;[0.98, 1.1, 1.2, 1.29].forEach((at, i) => pluck(v, 3 + i * 2, at, 0.06))
    pluck(v, -5, 1.4, 0.14)
    air(v, 1.4, 0.8, 0.05, 400, 2600)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [0, 3, 5], revealAt, 0.03, 2.4)
    jingle(v, revealAt + 0.05, 8, 0.13, 0.035)
    pluck(v, -4, 2.75, 0.12)
    ;[8, 10, 12].forEach((d, i) => musicBox(v, d, 3.15 + i * 0.13, 0.08))
  },
}

const GROUND = 690
const R = 54
const START = { x: 560, y: GROUND - R }
const SNOW_X = 1000
const HEAD_Y = 488
const HIT = { x: 1180, y: 522 }
const BLUE = '#2f6bff'

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

function net(bulge: number) {
  const point = (x: number, y: number) => {
    const pull = bulge * Math.exp(-((x - HIT.x) ** 2 + (y - HIT.y) ** 2) / 8000)
    return `${(x + pull).toFixed(1)} ${(y - pull * 0.45).toFixed(1)}`
  }
  const line = (n: number, at: (i: number) => string) => 'M' + Array.from({ length: n + 1 }, (_, i) => at(i / n)).join('L')
  const down = Array.from({ length: 11 }, (_, c) => line(10, (p) => point(808 + c * 43.4, 450 + p * 208)))
  const across = Array.from({ length: 5 }, (_, r) => line(20, (p) => point(808 + p * 434, 492 + r * 41.5)))
  return [...down, ...across].join('')
}

const TOWERS = [
  { x: 180, aim: 520, at: 0.3 },
  { x: 1350, aim: 960, at: 0.7 },
]

const FANS = [322, 409, 496, 583, 670, 757]
const SKIN = ['#f2c29b', '#b97a55', '#f7d3b0', '#8d5a3c']

const CONFETTI = Array.from({ length: 44 }, (_, i) => ({
  x: 110 + ((i * 337) % 1390),
  delay: (i % 11) * 0.06,
  drift: ((i * 53) % 90) - 45,
  speed: 55 + ((i * 29) % 45),
  fill: i % 3 === 2 ? '#fff4df' : i % 3 ? '#8fa8ff' : BLUE,
}))

const MITTEN = (
  <>
    <path d="M-14 20C-26 -8 -14 -32 6 -32C24 -32 28 -14 24 -2C40 -14 48 2 34 12L18 22Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
    <rect x={-20} y={14} width={42} height={16} rx={6} fill="#2f9c86" />
  </>
)

export default function StamfordBridgeScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clip = useId()
  const beams = useRef<(SVGPathElement | null)[]>([])
  const lamps = useRef<(SVGGElement | null)[]>([])
  const fans = useRef<(SVGGElement | null)[]>([])
  const confetti = useRef<(SVGRectElement | null)[]>([])
  const stage = useRef<SVGGElement>(null)
  const mesh = useRef<SVGPathElement>(null)
  const body = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const arm = useRef<SVGGElement>(null)
  const hat = useRef<SVGGElement>(null)
  const blueHat = useRef<SVGGElement>(null)
  const asleep = useRef<SVGGElement>(null)
  const awake = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const shock = useRef<SVGEllipseElement>(null)
  const zed = useRef<SVGGElement>(null)
  const ball = useRef<SVGGElement>(null)
  const skin = useRef<SVGGElement>(null)
  const face = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const smirk = useRef<SVGPathElement>(null)
  const shadow = useRef<SVGEllipseElement>(null)
  const trail = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = t - revealAt
    const scored = answering && since >= 0
    const blue = answering ? smooth(span(since, 0, 0.35)) : 0

    const lit = TOWERS.map(({ at }) => (answering ? 1 : t < at ? 0 : t < at + 0.09 ? 0.7 : t < at + 0.18 ? 0.3 : 1))
    TOWERS.forEach((_, i) => {
      beams.current[i]?.setAttribute('opacity', String(lit[i]! * (0.11 + blue * 0.17)))
      beams.current[i]?.setAttribute('fill', blue > 0.5 ? '#5c8dff' : '#fff4df')
      lamps.current[i]?.setAttribute('fill', lit[i]! < 0.5 ? '#493379' : blue > 0.5 ? '#a9c4ff' : '#fff4df')
      lamps.current[i]?.setAttribute('opacity', String(lit[i]! < 0.5 ? 1 : lit[i]))
    })
    const light = 0.4 + 0.3 * (lit[0]! + lit[1]!)
    if (stage.current) stage.current.style.filter = light < 1 ? `brightness(${light})` : 'none'

    // Snowman
    const woken = answering || t > 1.25
    const sway = answering ? 0 : Math.sin(Math.max(0, t - 1.6) * 1.7) * 34
    const startle = answering ? 0 : Math.sin(span(t, 1.25, 1.6) * Math.PI) * 26
    const dive = answering ? smooth(span(t, 1.65, 2.15)) : 0
    const hop = Math.sin(dive * Math.PI) * 60
    body.current?.setAttribute(
      'transform',
      `translate(${SNOW_X + sway - dive * 30} ${GROUND - startle - hop - dive * 40}) rotate(${sway * 0.12 - dive * 80})`,
    )

    arm.current?.setAttribute('transform', `rotate(${dive * 80} -38 -138)`)

    // The head hangs in mid-air for a beat before gravity notices
    const fall = answering ? span(t, 2.4, 2.8) : 0
    const bounce = answering ? Math.abs(Math.sin(span(t, 2.8, 3.2) * Math.PI)) * 22 : 0
    const headX = SNOW_X + sway + fall * 30
    const headY = lerp(HEAD_Y, GROUND - 40, fall * fall) - startle * 1.3 - bounce
    const nod = woken ? sway * 0.15 : -12
    head.current?.setAttribute('transform', `translate(${headX} ${headY}) rotate(${nod + Math.sin(fall * Math.PI) * 14})`)

    const hatFall = answering ? span(t, 2.5, 3.2) : 0
    const hatY = lerp(HEAD_Y, GROUND - 40, hatFall ** 2) - startle * 1.6 - Math.sin(hatFall * Math.PI) * 40 - (hatFall === 1 ? bounce : 0)
    const hatX = answering ? SNOW_X + 30 * span(t, 2.4, 2.8) : headX
    const hatTransform = `translate(${hatX} ${hatY}) rotate(${(woken ? nod : -18) + Math.sin(hatFall * Math.PI) * -35})`
    hat.current?.setAttribute('transform', hatTransform)
    blueHat.current?.setAttribute('transform', hatTransform)
    blueHat.current?.setAttribute('opacity', String(answering ? smooth(span(t, 2.45, 2.75)) : 0))

    asleep.current?.setAttribute('opacity', woken ? '0' : '1')
    awake.current?.setAttribute('opacity', woken ? '1' : '0')
    const stunned = answering && t > 1.55
    shock.current?.setAttribute('opacity', stunned || (!answering && t < 1.8 && woken) ? '1' : '0')
    zed.current?.setAttribute('opacity', woken ? '0' : '1')
    zed.current?.setAttribute('transform', `translate(${SNOW_X + 62} ${440 - t * 14})`)

    // Ball
    let x = START.x
    let y = START.y
    let spin = 0
    let squash = 0
    if (!answering) {
      const enter = smooth(span(t, 0.05, 1.05))
      x = lerp(-400, START.x, enter)
      spin = (x - START.x) * 1.06
      y -= Math.abs(Math.sin(enter * Math.PI * 3)) * 60 * (1 - enter)
      const beat = (t - 3) % 3.6
      if (t > 3 && beat < 0.9) {
        y -= Math.abs(Math.sin((beat / 0.45) * Math.PI)) * (beat < 0.45 ? 46 : 22)
      }
    } else if (t < 1.4) {
      const retreat = smooth(span(t, 0.2, 0.95))
      x = lerp(START.x, 380, retreat)
      spin = (x - START.x) * 1.06 * (1 - smooth(span(t, 0.9, 1.2)))
      y -= Math.abs(Math.sin(retreat * Math.PI * 3)) * 30
      squash = smooth(span(t, 0.95, 1.35)) * 0.22
    } else if (t < revealAt) {
      const p = span(t, 1.4, revealAt)
      x = (1 - p) ** 2 * 380 + 2 * (1 - p) * p * 760 + p * p * HIT.x
      y = (1 - p) ** 2 * START.y + 2 * (1 - p) * p * 370 + p * p * HIT.y
      spin = p * 720
      squash = -0.14 * (1 - p)
    } else {
      const drop = span(since, 0.3, 0.75)
      const settle = span(since, 0.75, 1.15)
      x = HIT.x + Math.sin(span(since, 0, 0.3) * Math.PI) * 24 - 20 * smooth(span(since, 0.3, 1.2))
      y = lerp(HIT.y, START.y, drop * drop) - Math.sin(settle * Math.PI) * 30
      const beat = (since - 2) % 2.2
      if (since > 2 && beat < 0.5) y -= Math.sin((beat / 0.5) * Math.PI) * 26
      squash = Math.sin(since * 20) * 0.14 * Math.exp(-since * 4)
    }
    const stretch = 1 - squash
    ball.current?.setAttribute('transform', `translate(${x} ${y + R * squash}) scale(${1 + squash} ${stretch})`)
    skin.current?.setAttribute('transform', `rotate(${spin})`)
    face.current?.setAttribute('transform', `rotate(${answering && t > 0.95 && t < revealAt ? 8 : 0})`)
    const blink = t % 3.1 > 2.95 ? 0.15 : 1
    const glance = !answering && t % 6 > 4.6 ? -7 : scored ? -3 : 7
    eyes.current?.setAttribute('transform', `translate(${glance} -10) scale(1 ${blink})`)
    grin.current?.setAttribute('opacity', scored ? '1' : '0')
    smirk.current?.setAttribute('opacity', scored ? '0' : '1')
    const height = clamp((START.y - y) / 200)
    shadow.current?.setAttribute('cx', String(x))
    shadow.current?.setAttribute('rx', String(R * (1 - height * 0.5)))
    trail.current?.setAttribute('opacity', String(answering && t > 1.45 && t < revealAt ? 0.8 : 0))
    trail.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${lerp(-32, 18, span(t, 1.4, revealAt))})`)

    pupils.current?.setAttribute('transform', `translate(${clamp((x - headX + 200) / 400) * 10 - 5} ${y < 560 ? -2 : 1})`)

    const bulge = scored ? 62 * Math.exp(-since * 2.6) * Math.cos(since * 9) + 6 : 0
    mesh.current?.setAttribute('d', net(bulge))

    fans.current.forEach((el, i) => {
      const up = answering ? back(span(since, 0.05 + i * 0.07, 0.55 + i * 0.07)) : 0
      const cheer = up > 0 ? Math.abs(Math.sin(since * 3.4 + i * 1.3)) * 12 : 0
      el?.setAttribute('transform', `translate(${FANS[i]} ${700 - up * 112 - cheer})`)
      el?.setAttribute('opacity', up > 0 ? '1' : '0')
    })

    CONFETTI.forEach((c, i) => {
      const el = confetti.current[i]
      if (!el) return
      const age = since - c.delay
      if (!answering || age < 0) return el.setAttribute('opacity', '0')
      const cycle = (age * c.speed) % 270
      const cx = c.x + Math.sin(age * 2 + i) * 14 + c.drift * span(age, 0, 1)
      const cy = 440 + cycle
      el.setAttribute('transform', `translate(${cx} ${cy}) rotate(${age * 160 + i * 40}) scale(1 ${Math.cos(age * 5 + i)})`)
      el.setAttribute('opacity', String(Math.min(1, cycle / 40, (270 - cycle) / 50, age * 4)))
    })
  }, answering ? 4.5 : 2.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id={clip}>
        <rect x={0} y={300} width={1600} height={308} />
      </clipPath>

      {TOWERS.map(({ x, aim }, i) => (
        <path key={x} ref={(el) => { beams.current[i] = el }} d={`M${x - 62} 478L${x + 62} 478L${aim + 330} 722L${aim - 330} 722Z`} opacity={0} />
      ))}

      <g clipPath={`url(#${clip})`}>
        {FANS.map((x, i) => (
          <g key={x} ref={(el) => { fans.current[i] = el }} opacity={0}>
            <rect x={-32} y={16} width={64} height={70} rx={26} fill={i % 2 ? '#1f4fd1' : BLUE} />
            <circle r={27} fill={SKIN[i % SKIN.length]} />
            <path d="M-29 -5Q-28 -40 0 -40Q28 -40 29 -5Z" fill={i % 2 ? BLUE : '#1f4fd1'} />
            <rect x={-31} y={-11} width={62} height={12} rx={6} fill="#fff4df" />
            <circle cy={-43} r={10} fill="#fff4df" />
            <circle cx={-9} cy={9} r={3.5} fill="#1d1238" />
            <circle cx={9} cy={9} r={3.5} fill="#1d1238" />
            <path d="M-10 17Q0 30 10 17Z" fill="#1d1238" />
            <g transform="translate(0 -62)">
              <rect x={-42} y={-11} width={84} height={22} rx={5} fill={BLUE} stroke="#fff4df" strokeWidth={4} />
              <path d="M-18 -10V10M0 -10V10M18 -10V10" stroke="#fff4df" strokeWidth={8} />
              <circle cx={-40} r={9} fill={SKIN[i % SKIN.length]} />
              <circle cx={40} r={9} fill={SKIN[i % SKIN.length]} />
            </g>
          </g>
        ))}
      </g>

      {TOWERS.map(({ x }, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M-30 700L-12 500M30 700L12 500M-27 668L21 603M27 668L-21 603M-21 600L15 535M21 600L-15 535" stroke="#8fa8ff" strokeWidth={9} strokeLinecap="round" fill="none" />
          <rect x={-78} y={422} width={156} height={92} rx={18} fill="#35245f" stroke="#fff4df" strokeWidth={7} />
          <g ref={(el) => { lamps.current[i] = el }} fill="#493379">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <circle key={n} cx={((n % 3) - 1) * 44} cy={448 + Math.floor(n / 3) * 40} r={16} />
            ))}
          </g>
        </g>
      ))}

      <g ref={stage}>
        <rect x={245} y={606} width={1040} height={34} rx={10} fill="#493379" />
        <rect x={245} y={606} width={1040} height={8} rx={4} fill="#fff4df" opacity={0.6} />
        <path d="M140 634H1460Q1490 634 1500 655L1530 718Q1538 736 1516 736H84Q62 736 70 718L100 655Q110 634 140 634Z" fill="#2f9c86" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${230 + i * 260} 634h130l${(i - 2) * 16 + 8} 102h-146Z`} fill="#4cc9b0" opacity={0.45} />
        ))}
        <g fill="none" stroke="#fff4df" strokeWidth={5} opacity={0.75} strokeLinecap="round">
          <path d="M760 658H1290L1340 724H710Z" />
        </g>
        <ellipse cx={START.x} cy={GROUND} rx={20} ry={6} fill="#fff4df" />

        <path ref={mesh} d={net(0)} fill="none" stroke="#fff4df" strokeWidth={3} opacity={0.4} />
        <path d="M805 668V447H1245V668" fill="none" stroke="#fff4df" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M812 664V455H1238" fill="none" stroke="#e8d6b4" strokeWidth={4} strokeLinecap="round" />

        <g ref={body}>
          <ellipse cy={-58} rx={72} ry={62} fill="#fff4df" />
          <path d="M44 -107C82 -70 74 -18 30 -2C58 -30 66 -68 44 -107Z" fill="#cdd8ff" />
          <g stroke="#a9704a" strokeWidth={11} strokeLinecap="round" fill="none">
            <path d="M38 -138L98 -160" />
          </g>
          <g transform="translate(108 -166) rotate(-18)">{MITTEN}</g>
          <g ref={arm}>
            <path d="M-38 -138L-98 -160" stroke="#a9704a" strokeWidth={11} strokeLinecap="round" />
            <g transform="translate(-108 -166) scale(-1 1) rotate(-18)">{MITTEN}</g>
          </g>
          <circle cy={-132} r={50} fill="#fff4df" />
          <circle cy={-126} r={7} fill="#1d1238" />
          <circle cy={-100} r={7} fill="#1d1238" />
          <path d="M-40 -172Q0 -150 40 -172L44 -154Q0 -130 -44 -154Z" fill="#ffb443" />
          <path d="M16 -150L44 -156L52 -98Q40 -90 28 -96Z" fill="#e08f2a" />
        </g>

        <g ref={head}>
          <circle r={42} fill="#fff4df" stroke="#cdd8ff" strokeWidth={4} />
          <g ref={asleep} fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round">
            <path d="M-24 -8Q-15 0 -6 -8M8 -8Q17 0 26 -8" />
          </g>
          <g ref={awake}>
            <circle cx={-15} cy={-9} r={12} fill="#fff" stroke="#1d1238" strokeWidth={4} />
            <circle cx={17} cy={-9} r={12} fill="#fff" stroke="#1d1238" strokeWidth={4} />
            <g ref={pupils} fill="#1d1238">
              <circle cx={-15} cy={-9} r={5.5} />
              <circle cx={17} cy={-9} r={5.5} />
            </g>
          </g>
          <ellipse ref={shock} cx={-2} cy={26} rx={8} ry={10} fill="#1d1238" />
          <path d="M-4 2L-48 12L-4 18Z" fill="#e08f2a" stroke="#e08f2a" strokeWidth={5} strokeLinejoin="round" />
        </g>

        {[
          { ref: hat, main: '#ffb443', shade: '#e08f2a' },
          { ref: blueHat, main: BLUE, shade: '#1f4fd1' },
        ].map(({ ref, main, shade }) => (
          <g key={main} ref={ref}>
            <path d="M-40 -24Q-38 -74 0 -74Q38 -74 40 -24Z" fill={main} />
            <rect x={-46} y={-36} width={92} height={20} rx={10} fill={shade} />
            <circle cy={-78} r={15} fill="#fff4df" />
          </g>
        ))}

        <g ref={zed} fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 0h22L0 24h22M36 -34h16L36 -16h16" />
        </g>

        <ellipse ref={shadow} cy={GROUND + 2} rx={R} ry={10} fill="#1d1238" opacity={0.3} />
        <g ref={trail} opacity={0} stroke="#fff4df" strokeWidth={10} strokeLinecap="round">
          <path d="M-78 -30H-170M-86 4H-214M-78 36H-150" />
        </g>
        <g ref={ball}>
          <circle r={R} fill="#fff4df" />
          <g ref={skin} fill="#35245f" stroke="#35245f" strokeWidth={6} strokeLinejoin="round">
            {[0, 72, 144, 216, 288].map((a) => (
              <path key={a} d="M-13 -51L13 -51L17 -42L0 -32L-17 -42Z" transform={`rotate(${a + 36})`} />
            ))}
          </g>
          <path d={`M${R - 8} -20A${R - 2} ${R - 2} 0 0 1 -20 ${R - 8}A${R + 14} ${R + 14} 0 0 0 ${R - 8} -20Z`} fill="#1d1238" opacity={0.16} />
          <g ref={face}>
            <g ref={eyes} fill="#1d1238">
              <ellipse cx={-14} rx={7} ry={11} />
              <ellipse cx={14} rx={7} ry={11} />
            </g>
            <path ref={smirk} d="M-14 14Q4 28 22 10" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
            <path ref={grin} d="M-22 10Q0 48 22 10Z" fill="#1d1238" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" opacity={0} />
            <ellipse cx={-30} cy={11} rx={9} ry={6} fill="#f0587c" />
            <ellipse cx={30} cy={11} rx={9} ry={6} fill="#f0587c" />
          </g>
        </g>
      </g>

      {CONFETTI.map((c, i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={-7} y={-11} width={14} height={22} rx={4} fill={c.fill} opacity={0} />
      ))}
    </svg>
  )
}
