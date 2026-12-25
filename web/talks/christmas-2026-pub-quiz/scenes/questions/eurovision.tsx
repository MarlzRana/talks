import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1.4, 0.035, 400, 2200)
    ;[0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => pluck(v, i % 2 ? -4 : -5, 0.3 + i * 0.1, 0.04 + i * 0.006))
    ;[10, 12, 13].forEach((d, i) => musicBox(v, d, 1.2 + i * 0.16, 0.07))
  },
  answer: (v) => {
    air(v, 0.3, revealAt - 0.2, 0.045, 180, 1400)
    ;[0, 2, 3, 5, 7, 8].forEach((d, i) => pluck(v, d, 0.6 + i * 0.24, 0.07 + i * 0.008))
    air(v, revealAt, 2, 0.04, 2400, 600)
    ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [0, 3, 5], revealAt, 0.025, 2)
    jingle(v, revealAt, 8, 0.13, 0.035)
    ;[8, 10, 13, 12].forEach((d, i) => musicBox(v, d, revealAt + 0.45 + i * 0.22, 0.09))
  },
}

const FLOOR = 712
const MIC_X = 800
const HEAD_Y = -204
const HEAD_R = 88

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const hash = (i: number) => {
  const x = Math.sin(i * 91.7 + 13.3) * 43758.5453
  return x - Math.floor(x)
}

const LAMPS = [
  { x: 90, y: 40, colour: '#ffb443', centre: 480, reach: 290, speed: 0.9, offset: 0 },
  { x: 330, y: 20, colour: '#f0587c', centre: 700, reach: 360, speed: 0.7, offset: 2.1 },
  { x: 1270, y: 20, colour: '#8fa8ff', centre: 900, reach: 360, speed: 0.8, offset: 4 },
  { x: 1510, y: 40, colour: '#ffb443', centre: 1120, reach: 290, speed: 1.05, offset: 1.2 },
]

const CANNONS = [
  { x: 120, lean: 32 },
  { x: 1430, lean: -32 },
]

const LOCKS = [
  { x: -68, side: -1, drop: 64 },
  { x: 68, side: 1, drop: 64 },
  { x: -54, side: -1, drop: 28 },
  { x: 54, side: 1, drop: 28 },
]

const FLAG = ['#ffffff', '#00966e', '#d62612']
const CONFETTI = Array.from({ length: 96 }, (_, i) => i)
const SPARKLES = Array.from({ length: 34 }, (_, i) => {
  const a = i * 2.4
  const d = Math.sqrt((i + 0.5) / 34) * (HEAD_R - 14)
  return { x: Math.cos(a) * d, y: HEAD_Y + Math.sin(a) * d }
}).filter((s) => !(Math.abs(s.x) < 68 && s.y > HEAD_Y - 38 && s.y < HEAD_Y + 64))

const STAR = 'M0 -16Q3 -3 16 0Q3 3 0 16Q-3 3 -16 0Q-3 -3 0 -16Z'

export default function EurovisionScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const beams = useRef<(SVGPathElement | null)[]>([])
  const pools = useRef<(SVGEllipseElement | null)[]>([])
  const heads = useRef<(SVGGElement | null)[]>([])
  const mic = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const shut = useRef<SVGGElement>(null)
  const lips = useRef<SVGPathElement>(null)
  const song = useRef<SVGGElement>(null)
  const sweat = useRef<SVGPathElement>(null)
  const locks = useRef<(SVGPathElement | null)[]>([])
  const armUp = useRef<SVGPathElement>(null)
  const armRest = useRef<SVGGElement>(null)
  const pole = useRef<SVGGElement>(null)
  const bands = useRef<(SVGPathElement | null)[]>([])
  const outline = useRef<SVGPathElement>(null)
  const fan = useRef<SVGGElement>(null)
  const blades = useRef<SVGGElement>(null)
  const gusts = useRef<(SVGPathElement | null)[]>([])
  const cannons = useRef<(SVGGElement | null)[]>([])
  const confetti = useRef<(SVGRectElement | null)[]>([])
  const sparkles = useRef<(SVGPathElement | null)[]>([])
  const notes = useRef<(SVGGElement | null)[]>([])
  const bulbs = useRef<(SVGCircleElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const sung = since > 0
    const converge = answering ? smooth(span(t, 0.6, revealAt - 0.1)) : 0
    const wind = answering ? smooth(span(t, revealAt - 0.2, revealAt + 0.15)) : 0

    let watched = MIC_X
    LAMPS.forEach((l, i) => {
      const sweep = l.centre + l.reach * Math.sin(t * l.speed + l.offset)
      const x = mix(sweep, MIC_X + (i - 1.5) * 90, converge)
      if (i === 1) watched = x
      beams.current[i]?.setAttribute('d', `M${l.x} ${l.y}L${x - 105} ${FLOOR}Q${x} ${FLOOR + 30} ${x + 105} ${FLOOR}Z`)
      pools.current[i]?.setAttribute('cx', String(x))
      const angle = (Math.atan2(l.x - x, FLOOR - l.y) * 180) / Math.PI
      heads.current[i]?.setAttribute('transform', `translate(${l.x} ${l.y}) rotate(${angle})`)
    })

    const enter = answering ? 1 : back(span(t, 0, 0.9))
    const breath = answering ? smooth(span(t, 1.2, revealAt - 0.12)) * (1 - span(t, revealAt - 0.12, revealAt)) : 0
    const burst = sung ? Math.sin(since * 13) * Math.exp(-since * 4) : 0
    const bounce = sung ? 0 : Math.abs(Math.sin(t * 2.2)) * 0.02
    const lean = sung ? 7 * back(span(since, 0, 0.45)) + Math.sin(since * 2.6) * 2.5 : Math.sin(t * 1.3) * 2
    const sx = 1 + breath * 0.12 - burst * 0.12 - bounce
    const sy = 1 - breath * 0.08 + burst * 0.16 + bounce
    mic.current?.setAttribute('transform', `translate(${MIC_X} ${FLOOR + (1 - enter) * 420}) rotate(${lean}) scale(${sx} ${sy})`)

    const glance = answering ? (t < 1.5 ? -9 * smooth(span(t, 0.2, 0.45)) : 0) : Math.max(-9, Math.min(9, (watched - MIC_X) / 30))
    pupils.current?.setAttribute('transform', `translate(${glance} ${answering ? 0 : -2})`)
    const blink = !sung && t % 3.4 > 3.24
    eyes.current?.setAttribute('opacity', sung || blink ? '0' : '1')
    shut.current?.setAttribute('opacity', sung || blink ? '1' : '0')
    song.current?.setAttribute('opacity', sung ? '1' : '0')
    song.current?.setAttribute('transform', `translate(0 ${HEAD_Y + 40}) scale(${sung ? back(span(since, 0, 0.3)) * (1 + Math.sin(since * 11) * 0.05) : 0})`)
    lips.current?.setAttribute('opacity', sung ? '0' : '1')
    lips.current?.setAttribute(
      'd',
      breath > 0.05 ? 'M-12 0Q0 -12 12 0Q0 16 -12 0Z' : 'M-28 2Q-14 -6 0 2Q14 10 28 0Q14 9 0 9Q-14 9 -28 2Z',
    )

    const drip = (t % 3) / 1.3
    sweat.current?.setAttribute('opacity', !answering && t > 1 && drip < 1 ? String(1 - drip ** 3) : '0')
    sweat.current?.setAttribute('transform', `translate(-104 ${HEAD_Y - 34 + drip * drip * 70})`)

    locks.current.forEach((el, i) => {
      if (!el) return
      const { x, side, drop } = LOCKS[i]!
      const flutter = Math.sin(t * 13 - i * 1.7) * 13 * wind
      const rootY = HEAD_Y - 52 + i * 5
      const tipX = mix(x + side * 38 + Math.sin(t * 1.6 + i) * 4, 188 + i * 18, wind)
      const tipY = mix(HEAD_Y + drop, HEAD_Y - 92 + i * 27, wind) + flutter
      const bendX = mix(x + side * 66, 78 + i * 12, wind)
      const bendY = mix(HEAD_Y - 6, HEAD_Y - 112 + i * 24, wind) - flutter
      el.setAttribute('d', `M${x} ${rootY - 28}Q${bendX + 20} ${bendY - 20} ${tipX} ${tipY}Q${bendX - 20} ${bendY + 20} ${x} ${rootY + 28}Z`)
    })

    const raise = answering ? back(span(t, revealAt - 0.55, revealAt - 0.15)) : 0
    armRest.current?.setAttribute('opacity', raise > 0 ? '0' : '1')
    armUp.current?.setAttribute('opacity', raise > 0 ? '1' : '0')
    pole.current?.setAttribute('opacity', raise > 0 ? '1' : '0')
    pole.current?.setAttribute('transform', `translate(128 -70) scale(${raise})`)

    const unfurl = answering ? back(span(t, revealAt - 0.05, revealAt + 0.4)) : 0
    const width = 24 + 316 * unfurl
    const edge = (k: number) =>
      Array.from({ length: 13 }, (_, n) => {
        const u = n / 12
        const wave = Math.sin(u * 8 - t * 9) * 20 * u * wind
        return `${(u * width).toFixed(1)} ${(-168 + k * 50 + wave + u * 8).toFixed(1)}`
      })
    const shape = (from: number, to: number) => `M${edge(from).join('L')}L${edge(to).reverse().join('L')}Z`
    outline.current?.setAttribute('d', shape(0, 3))
    bands.current.forEach((el, k) => el?.setAttribute('d', shape(k, k + 1)))

    const roll = answering ? 0 : (1 - smooth(span(t, 0.1, 1))) * -700
    const rumble = answering && t > 0.3 ? Math.sin(t * 60) * 3 * span(t, 0.3, revealAt) * (sung ? 0.4 : 1) : 0
    fan.current?.setAttribute('transform', `translate(${345 + roll + rumble} 578)`)
    const spun = answering ? Math.max(0, Math.min(t, revealAt) - 0.3) : 0
    const turn = answering ? t * 25 + spun * spun * 260 + Math.max(0, since) * 990 : t * 25
    blades.current?.setAttribute('transform', `rotate(${turn})`)

    const blowing = answering ? span(t, 0.9, revealAt) : 0
    gusts.current.forEach((el, i) => {
      if (!el) return
      const p = (t * (0.9 + hash(i) * 0.5) + hash(i + 7)) % 1
      const x = 460 + p * 1100
      const y = 455 + i * 33 + Math.sin(p * 9 + i) * 10
      el.setAttribute('transform', `translate(${x} ${y})`)
      el.setAttribute('opacity', String(blowing * Math.sin(p * Math.PI) * 0.55))
    })

    cannons.current.forEach((el, i) => {
      const c = CANNONS[i]!
      const kick = sung ? Math.exp(-since * 7) * Math.sin(Math.min(since * 14, Math.PI)) : 0
      el?.setAttribute('transform', `translate(${c.x} ${FLOOR - 22}) rotate(${c.lean}) translate(0 ${kick * 34}) scale(${1 + kick * 0.2} ${1 - kick * 0.2})`)
    })

    confetti.current.forEach((el, i) => {
      if (!el) return
      if (!sung) return el.setAttribute('opacity', '0')
      const c = CANNONS[i % 2]!
      const launch = since - hash(i) * 0.15
      let x: number
      let y: number
      let alpha = 1
      if (launch < 1.5) {
        const p = 1 - (1 - clamp(launch / 1.5)) ** 3
        const toX = c.x + Math.sign(c.lean) * (60 + hash(i + 1) * 800)
        const toY = 130 + hash(i + 2) * 420
        x = mix(c.x + c.lean * 2, toX, p)
        y = mix(FLOOR - 130, toY, p) + Math.max(0, launch) ** 2 * 60
        if (launch < 0) alpha = 0
      } else {
        const p = ((launch - 1.5) / (3.5 + hash(i + 3) * 2) + hash(i + 4)) % 1
        x = 80 + hash(i + 5) * 1440 + Math.sin(since * 2 + i) * 24 + p * 60
        y = 400 + p * 330
        alpha = Math.sin(p * Math.PI) * span(launch, 1.5, 2.2)
        if (i % 3 === 0) alpha *= 0.5
      }
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${since * 200 * (hash(i + 6) - 0.5) + i * 40}) scale(1 ${Math.cos(since * 7 + i)})`)
      el.setAttribute('opacity', String(alpha))
    })

    sparkles.current.forEach((el, i) => {
      const s = SPARKLES[i]!
      const glint = Math.max(0, Math.sin(t * 2.6 + hash(i) * 20)) ** 6
      el?.setAttribute('transform', `translate(${s.x} ${s.y}) scale(${0.25 + glint * (sung ? 1.1 : 0.85)})`)
    })

    notes.current.forEach((el, i) => {
      if (!el) return
      if (!sung) return el.setAttribute('opacity', '0')
      const p = (since / 2.2 + i / 5) % 1
      const side = i % 2 ? 1 : -1
      const x = MIC_X + side * (130 + p * 250) + Math.sin(p * 8 + i) * 20
      const y = 560 - p * 130 - (side > 0 ? 70 : 0)
      el.setAttribute('transform', `translate(${x} ${y}) scale(${back(span(p, 0, 0.25))}) rotate(${Math.sin(p * 9) * 15})`)
      el.setAttribute('opacity', String(since < (i / 5) * 2.2 ? 0 : 1 - p ** 3))
    })

    bulbs.current.forEach((el, i) => {
      el?.setAttribute('opacity', String(0.45 + 0.55 * Math.max(0, Math.sin(t * (sung ? 7 : 2.5) - i * 0.8))))
    })
  }, answering ? 4 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {LAMPS.map((l, i) => (
        <g key={i}>
          <path ref={(el) => { beams.current[i] = el }} fill={l.colour} opacity={0.11} />
        </g>
      ))}

      <rect x={60} y={FLOOR - 4} width={1480} height={34} rx={17} fill="#493379" />
      <rect x={76} y={FLOOR - 4} width={1448} height={10} rx={5} fill="#6a4ca6" />
      {LAMPS.map((l, i) => (
        <ellipse key={i} ref={(el) => { pools.current[i] = el }} cy={FLOOR + 2} rx={105} ry={9} fill={l.colour} opacity={0.5} />
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} ref={(el) => { bulbs.current[i] = el }} cx={110 + i * 60} cy={FLOOR + 18} r={7} fill="#ffb443" />
      ))}

      {LAMPS.map((l, i) => (
        <g key={i}>
          <path d={`M${l.x} -20V${l.y}`} stroke="#8fa8ff" strokeWidth={10} />
          <g ref={(el) => { heads.current[i] = el }}>
            <path d="M-26 -18Q0 -36 26 -18L40 46H-40Z" fill="#493379" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
            <ellipse cy={46} rx={40} ry={11} fill={l.colour} stroke="#fff4df" strokeWidth={5} />
          </g>
        </g>
      ))}

      <g stroke="#fff4df" strokeWidth={8} strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} ref={(el) => { gusts.current[i] = el }} d="M0 0q45 -14 90 0t80 -2" fill="none" opacity={0} />
        ))}
      </g>

      {CANNONS.map((_, i) => (
        <g key={i} ref={(el) => { cannons.current[i] = el }}>
          <path d="M-30 0L-46 -108H46L30 0Q0 18 -30 0Z" fill="#ffb443" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <path d="M-40 -70H40L36 -44H-36Z" fill="#f0587c" />
          <ellipse cy={-108} rx={46} ry={14} fill="#1d1238" stroke="#fff4df" strokeWidth={6} />
        </g>
      ))}
      {CANNONS.map((c) => (
        <g key={c.x} transform={`translate(${c.x} ${FLOOR - 16})`}>
          <circle r={24} fill="#35245f" stroke="#fff4df" strokeWidth={6} />
          <circle r={7} fill="#fff4df" />
        </g>
      ))}

      <g ref={fan}>
        <path d="M-22 60L-54 122H54L22 60Z" fill="#6c82d6" />
        <rect x={-92} y={112} width={184} height={20} rx={10} fill="#8fa8ff" />
        <circle cx={-68} cy={136} r={13} fill="#1d1238" stroke="#fff4df" strokeWidth={5} />
        <circle cx={68} cy={136} r={13} fill="#1d1238" stroke="#fff4df" strokeWidth={5} />
        <circle r={112} fill="#1d1238" stroke="#8fa8ff" strokeWidth={20} />
        <g ref={blades}>
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M0 0C-8 -50 10 -96 52 -82C76 -62 46 -24 0 0Z" fill="#ffb443" transform={`rotate(${a})`} />
          ))}
        </g>
        <g fill="none" stroke="#fff4df" strokeWidth={4} opacity={0.55}>
          <circle r={76} />
          <circle r={42} />
          <path d="M-102 0H102M0 -102V102M-72 -72L72 72M-72 72L72 -72" />
        </g>
        <circle r={22} fill="#f0587c" stroke="#fff4df" strokeWidth={6} />
      </g>

      <path d={`M${MIC_X + 14} ${FLOOR - 6}C870 732 920 696 970 714S1050 726 1092 716`} fill="none" stroke="#8fa8ff" strokeWidth={9} strokeLinecap="round" />

      <g ref={mic}>
        <ellipse cy={-6} rx={92} ry={17} fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} />
        <path d="M-46 -112H46L24 -16Q0 -4 -24 -16Z" fill="#35245f" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
        <path d="M14 -108H40L20 -20L7 -16Z" fill="#1d1238" />
        <rect x={-10} y={-82} width={20} height={42} rx={10} fill="#1d1238" stroke="#fff4df" strokeWidth={4} />
        <circle cy={-70} r={6} fill="#f0587c" />

        <g fill="none" stroke="#fff4df" strokeWidth={15} strokeLinecap="round">
          <path d="M-38 -86Q-94 -78 -76 -50Q-62 -38 -34 -48" />
          <g ref={armRest}>
            <path d="M38 -86Q94 -78 76 -50Q62 -38 34 -48" />
          </g>
          <path ref={armUp} d="M38 -86Q80 -42 128 -68" opacity={0} />
        </g>

        <g ref={pole} opacity={0}>
          <path d="M0 26V-176" stroke="#ffb443" strokeWidth={14} strokeLinecap="round" />
          <path ref={outline} fill="#fff4df" stroke="#fff4df" strokeWidth={14} strokeLinejoin="round" />
          {FLAG.map((colour, k) => (
            <path key={k} ref={(el) => { bands.current[k] = el }} fill={colour} />
          ))}
          <circle cy={-180} r={13} fill="#ffb443" />
          <circle r={15} fill="#fff4df" />
        </g>

        <g fill="#d13a60">
          {LOCKS.map((_, i) => (
            <path key={i} ref={(el) => { locks.current[i] = el }} />
          ))}
        </g>

        <circle cy={HEAD_Y} r={HEAD_R} fill="#c9c4e8" stroke="#fff4df" strokeWidth={8} />
        <path d={`M${HEAD_R * 0.6} ${HEAD_Y - HEAD_R * 0.78}A${HEAD_R - 3} ${HEAD_R - 3} 0 0 1 ${-HEAD_R * 0.55} ${HEAD_Y + HEAD_R * 0.8}Q${HEAD_R * 0.95} ${HEAD_Y + HEAD_R * 0.6} ${HEAD_R * 0.6} ${HEAD_Y - HEAD_R * 0.78}Z`} fill="#a39bd0" />
        <g stroke="#7a70ad" strokeWidth={4} opacity={0.6} fill="none">
          {[-60, -30, 0, 30, 60].map((o) => {
            const h = Math.sqrt(HEAD_R ** 2 - o * o) - 6
            return <path key={o} d={`M${o} ${HEAD_Y - h}Q${o * 1.35} ${HEAD_Y} ${o} ${HEAD_Y + h}M${-h} ${HEAD_Y + o}Q0 ${HEAD_Y + o * 1.35} ${h} ${HEAD_Y + o}`} />
          })}
        </g>
        <path d={`M-72 ${HEAD_Y - 30}Q-64 ${HEAD_Y - 68} -30 ${HEAD_Y - 78}`} fill="none" stroke="#ffffff" strokeWidth={13} strokeLinecap="round" />
        <rect x={-58} y={-128} width={116} height={26} rx={13} fill="#ffb443" stroke="#fff4df" strokeWidth={6} />

        {SPARKLES.map((_, i) => (
          <path key={i} ref={(el) => { sparkles.current[i] = el }} d={STAR} fill="#ffffff" />
        ))}

        <ellipse cx={-62} cy={HEAD_Y + 30} rx={19} ry={12} fill="#f0587c" opacity={0.8} />
        <ellipse cx={62} cy={HEAD_Y + 30} rx={19} ry={12} fill="#f0587c" opacity={0.8} />
        <g ref={eyes}>
          <ellipse cx={-33} cy={HEAD_Y - 6} rx={23} ry={27} fill="#ffffff" />
          <ellipse cx={33} cy={HEAD_Y - 6} rx={23} ry={27} fill="#ffffff" />
          <g ref={pupils}>
            <circle cx={-33} cy={HEAD_Y - 4} r={13} fill="#1d1238" />
            <circle cx={33} cy={HEAD_Y - 4} r={13} fill="#1d1238" />
            <circle cx={-28} cy={HEAD_Y - 10} r={5} fill="#ffffff" />
            <circle cx={38} cy={HEAD_Y - 10} r={5} fill="#ffffff" />
          </g>
        </g>
        <g ref={shut} opacity={0} fill="none" stroke="#1d1238" strokeWidth={9} strokeLinecap="round">
          <path d={`M-52 ${HEAD_Y - 2}Q-33 ${HEAD_Y - 24} -14 ${HEAD_Y - 2}M14 ${HEAD_Y - 2}Q33 ${HEAD_Y - 24} 52 ${HEAD_Y - 2}`} />
        </g>
        <g fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round">
          <path d={`M-54 ${HEAD_Y - 20}l-14 -10M-46 ${HEAD_Y - 29}l-9 -13M54 ${HEAD_Y - 20}l14 -10M46 ${HEAD_Y - 29}l9 -13`} />
        </g>
        <g transform={`translate(0 ${HEAD_Y + 44})`}>
          <path ref={lips} fill="#d13a60" stroke="#d13a60" strokeWidth={7} strokeLinejoin="round" />
        </g>
        <g ref={song} opacity={0}>
          <ellipse cy={4} rx={33} ry={39} fill="#1d1238" stroke="#d13a60" strokeWidth={11} />
          <path d="M-22 28Q0 6 22 28Q0 48 -22 28Z" fill="#f0587c" />
          <path d="M-18 -26Q0 -18 18 -26Q0 -38 -18 -26Z" fill="#ffffff" />
        </g>

        <path d={`M-90 ${HEAD_Y - 18}C-104 ${HEAD_Y - 84} -48 ${HEAD_Y - 122} 8 ${HEAD_Y - 106}C54 ${HEAD_Y - 112} 100 ${HEAD_Y - 72} 90 ${HEAD_Y - 26}C66 ${HEAD_Y - 50} 38 ${HEAD_Y - 54} 20 ${HEAD_Y - 72}C2 ${HEAD_Y - 46} -56 ${HEAD_Y - 52} -90 ${HEAD_Y - 18}Z`} fill="#f0587c" />
        <path d={`M-58 ${HEAD_Y - 74}Q-32 ${HEAD_Y - 100} 6 ${HEAD_Y - 92}`} fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
        <path ref={sweat} d="M0 -18Q15 4 11 12A12 12 0 0 1 -11 12Q-15 4 0 -18Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={4} opacity={0} />
      </g>

      {Array.from({ length: 5 }, (_, i) => (
        <g key={i} ref={(el) => { notes.current[i] = el }} opacity={0}>
          <path d="M9 14V-34Q30 -28 30 -8" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={-4} cy={15} rx={17} ry={13} fill="#fff4df" transform="rotate(-20 -4 15)" />
        </g>
      ))}

      {CONFETTI.map((i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={-9} y={-6} width={18} height={12} rx={3} fill={FLAG[i % 3]} opacity={0} />
      ))}
    </svg>
  )
}
