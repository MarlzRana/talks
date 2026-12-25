import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.035, 500, 1800)
    ;[3, 5, 7, 8].forEach((d, i) => pluck(v, d, 0.35 + i * 0.14, 0.09))
    ;[5, 7, 5].forEach((d, i) => musicBox(v, d, 1.3 + i * 0.28, 0.06))
  },
  answer: (v) => {
    air(v, 0.5, 0.8, 0.045, 300, 1600)
    pluck(v, -3, 1.2, 0.12)
    for (let i = 0; i < 9; i++) pluck(v, i, 1.3 + i * 0.11, 0.05 + i * 0.006)
    air(v, revealAt, 0.5, 0.05, 2400, 500)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.1))
    pad(v, [-5, 0, 3], revealAt, 0.03, 2)
    ;[12, 10, 8].forEach((d, i) => musicBox(v, d, revealAt + 0.5 + i * 0.18, 0.06))
  },
}

const BULB = 190
const END = 1362
const TUBE = 668
const SKY = 522
const SMALL = 1.14

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const MERCURY = 0
const MARS = 1
const VENUS = 2
const JUPITER = 3

const PLANETS = [
  { x: 430, r: 54, to: 250, grow: 1, fill: '#b9aecb' },
  { x: 690, r: 62, to: 470, grow: 0.95, fill: '#e2714b' },
  { x: 950, r: 66, to: 800, grow: 1.6, fill: '#f2c76a' },
  { x: 1228, r: 82, to: 1190, grow: 0.9, fill: '#ecd0a8' },
] as const

const VISITS = [MERCURY, MARS, VENUS, JUPITER, VENUS, MARS]

const DROPS = Array.from({ length: 16 }, (_, i) => ({
  vx: -330 + ((i * 7) % 16) * 30,
  vy: -360 - ((i * 5) % 8) * 48,
  r: 9 + (i % 4) * 4,
  delay: (i % 5) * 0.02,
}))

function Details({ i }: { i: number }) {
  if (i === MERCURY)
    return (
      <g fill="#9a8db2">
        <circle cx={-24} cy={-28} r={13} />
        <circle cx={29} cy={21} r={16} />
        <circle cx={-27} cy={30} r={9} />
        <circle cx={22} cy={-35} r={7} />
      </g>
    )
  if (i === MARS)
    return (
      <g>
        <path d="M-70 16Q-34 -2 -18 24Q0 52 36 34Q56 26 70 34V70H-70Z" fill="#c4553a" />
        <path d="M-34 -55Q0 -34 38 -54L30 -70H-30Z" fill="#fff4df" />
        <circle cx={36} cy={-22} r={9} fill="#c4553a" />
      </g>
    )
  if (i === VENUS)
    return (
      <g fill="none" strokeLinecap="round">
        <path d="M-70 -36Q-24 -58 8 -40T72 -40" stroke="#fbe3a6" strokeWidth={15} />
        <path d="M-70 24Q-30 8 6 26T72 20" stroke="#dea84c" strokeWidth={13} />
        <path d="M-60 52Q-10 38 60 52" stroke="#fbe3a6" strokeWidth={11} />
      </g>
    )
  return (
    <g>
      <path d="M-90 -58Q0 -44 90 -58V-36Q0 -22 -90 -36Z" fill="#c98f66" />
      <path d="M-90 26Q0 40 90 26V44Q0 58 -90 44Z" fill="#c98f66" />
      <path d="M-90 58Q0 72 90 58V90H-90Z" fill="#dcb084" />
      <path d="M-90 -90H90V-72Q0 -60 -90 -72Z" fill="#dcb084" />
      <ellipse cx={36} cy={37} rx={21} ry={13} fill="#d9604c" />
    </g>
  )
}

export default function HottestPlanetScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const thermo = useRef<SVGGElement>(null)
  const column = useRef<SVGRectElement>(null)
  const cap = useRef<SVGGElement>(null)
  const broken = useRef<SVGGElement>(null)
  const boom = useRef<SVGGElement>(null)
  const bulbEyes = useRef<SVGGElement>(null)
  const bulbCalm = useRef<SVGPathElement>(null)
  const bulbShock = useRef<SVGEllipseElement>(null)
  const planets = useRef<(SVGGElement | null)[]>([])
  const eyes = useRef<(SVGGElement | null)[]>([])
  const smiles = useRef<(SVGPathElement | null)[]>([])
  const gasps = useRef<(SVGEllipseElement | null)[]>([])
  const flush = useRef<SVGGElement>(null)
  const quilt = useRef<SVGGElement>(null)
  const hat = useRef<SVGGElement>(null)
  const sweat = useRef<(SVGPathElement | null)[]>([])
  const steam = useRef<(SVGPathElement | null)[]>([])
  const drops = useRef<(SVGCircleElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const burst = since >= 0

    const step = Math.max(0, t - 0.8) / 1.7
    const leg = Math.floor(step)
    const glide = smooth(span(step - leg, 0, 0.45))
    const from = leg === 0 ? BULB + 80 : PLANETS[VISITS[(leg - 1) % VISITS.length]!]!.x
    const visiting = VISITS[leg % VISITS.length]!
    let tip = mix(from, PLANETS[visiting]!.x, glide) + Math.sin(t * 9) * 4
    if (answering) {
      const climb = span(t, 1.2, revealAt)
      tip = mix(520, END + 8, climb * climb) + Math.sin(t * 60) * 5 * climb * (burst ? 0 : 1)
      if (burst) tip = END - 4 + Math.sin(t * 7) * 6
    }
    column.current?.setAttribute('width', String((tip - BULB) * (answering ? 1 : smooth(span(t, 0.3, 0.9)))))

    const enter = answering ? 1 : back(span(t, 0, 0.7))
    const strain = answering && !burst ? span(t, 1.5, revealAt) : 0
    const kick = burst ? Math.exp(-since * 6) * Math.sin(since * 40) : 0
    thermo.current?.setAttribute(
      'transform',
      `translate(${(1 - enter) * -1700 - kick * 14} ${Math.sin(t * 70) * 3 * strain})`,
    )
    cap.current?.setAttribute(
      'transform',
      burst ? `translate(${Math.min(since, 2) * 520} ${-since * 620 + since * since * 800}) rotate(${since * 700} ${END + 14} ${TUBE})` : '',
    )
    cap.current?.setAttribute('opacity', burst && since > 1.4 ? '0' : '1')
    broken.current?.setAttribute('opacity', burst ? '1' : '0')
    const bang = burst ? back(span(since, 0, 0.3)) * (1 - smooth(span(since, 0.55, 1.1))) : 0
    boom.current?.setAttribute('transform', `translate(${END + 22} ${TUBE}) scale(${bang * (1 + 0.05 * Math.sin(t * 5))}) rotate(${since * 8})`)

    bulbEyes.current?.setAttribute('transform', `translate(${answering || t > 0.8 ? 6 : 0} ${burst ? -3 : 0})`)
    bulbCalm.current?.setAttribute('opacity', strain > 0 || burst ? '0' : '1')
    bulbShock.current?.setAttribute('opacity', strain > 0 || burst ? '1' : '0')

    const gather = answering ? smooth(span(t, 0.15, 0.95)) : 0
    const heat = answering ? smooth(span(t, 1.35, revealAt)) : 0
    PLANETS.forEach((p, i) => {
      const arrive = answering ? 1 : back(span(t, 0.15 + i * 0.13, 0.75 + i * 0.13))
      const chosen = !answering && visiting === i && leg * 1.7 + 0.8 < t ? Math.sin(span(step - leg, 0.3, 0.75) * Math.PI) : 0
      const x = mix(p.x, p.to, gather)
      const bob = Math.sin(t * 1.8 + i * 1.6) * 7
      const recoil = burst && i !== VENUS ? Math.sin(span(since, 0.02 * i, 0.5) * Math.PI) * 34 : 0
      const y = (i === VENUS ? mix(SKY, 540, gather) : SKY) + bob * (i === VENUS ? 1 - gather * 0.7 : 1) - chosen * 26 - recoil
      const size = mix(SMALL, p.grow, gather) * arrive * (1 + chosen * 0.08)
      const shiver = i === VENUS ? Math.sin(t * 48) * 4 * heat * (burst ? Math.exp(-since * 3) : 1) : 0
      const pant = i === VENUS && burst ? Math.sin(t * 5) * 0.018 : 0
      planets.current[i]?.setAttribute('transform', `translate(${x + shiver} ${y}) scale(${size * (1 + pant)} ${size * (1 - pant)})`)

      let lookX = clamp((tip - x + 200) / 400) * 12 - 6
      let lookY = 5
      if (answering && i !== VENUS) {
        lookX = Math.sign(800 - x) * 7 * gather
        lookY = 1
      }
      const blink = (t + i * 1.3) % 3.7 < 0.13 ? 0.15 : 1
      eyes.current[i]?.setAttribute('transform', `translate(${lookX} ${-12 + lookY}) scale(1 ${blink})`)
      const gasp = answering ? (i === VENUS ? heat > 0.4 : burst) : chosen > 0.3
      smiles.current[i]?.setAttribute('opacity', gasp ? '0' : '1')
      gasps.current[i]?.setAttribute('opacity', gasp ? '1' : '0')
    })

    flush.current?.setAttribute('opacity', String(heat * (0.85 + 0.15 * Math.sin(t * 4))))

    const wrap = answering ? span(t, 0.6, 1.3) : 0
    const flap = Math.sin(wrap * Math.PI)
    const tuck = answering ? Math.sin(t * 16) * 0.1 * Math.exp(-Math.max(0, t - 1.3) * 6) * (t > 1.3 ? 1 : 0) : 0
    quilt.current?.setAttribute(
      'transform',
      `translate(${(1 - smooth(wrap)) * 900} ${-flap * 70}) rotate(${flap * 22}) scale(${1 + tuck} ${1 - tuck})`,
    )
    quilt.current?.setAttribute('opacity', wrap > 0 ? '1' : '0')

    const drop = answering ? span(t, 1.0, 1.5) : 0
    const fling = burst ? Math.sin(span(since, 0, 0.7) * Math.PI) : 0
    hat.current?.setAttribute('transform', `translate(0 ${-(1 - back(drop)) * 260 - fling * 16}) rotate(${fling * -10 + Math.sin(t * 2) * 2})`)
    hat.current?.setAttribute('opacity', drop > 0 ? '1' : '0')

    sweat.current.forEach((el, i) => {
      if (!el) return
      const p = ((t * 0.9 + i * 0.27) % 1)
      const side = i % 2 ? 1 : -1
      const x = 800 + side * (96 + p * (70 + (i % 3) * 18))
      const y = 505 + (i % 3) * 18 - Math.sin(p * Math.PI * 0.75) * 60 + p * p * 40
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${side * (40 + p * 90)}) scale(${heat * (1 - p * 0.4)})`)
      el.setAttribute('opacity', String(heat > 0 ? Math.min(1, (1 - p) * 2.5) : 0))
    })

    steam.current.forEach((el, i) => {
      if (!el) return
      const p = (t * 0.45 + i * 0.25) % 1
      const x = [608, 992, 650, 950][i]! + Math.sin(t * 2 + i) * 8
      el.setAttribute('transform', `translate(${x} ${610 - p * 150}) scale(${0.7 + p * 0.5})`)
      el.setAttribute('opacity', String(heat * Math.sin(p * Math.PI) * 0.75))
    })

    DROPS.forEach((d, i) => {
      const el = drops.current[i]
      if (!el) return
      const first = since - d.delay
      const looping = first >= 1.3
      const age = looping ? (first + i * 0.0875) % 1.4 : first
      const small = looping ? 0.6 : 1
      if (!burst || first < 0 || age > 1.3) return el.setAttribute('opacity', '0')
      el.setAttribute('cx', String(END + 20 + d.vx * age * small * (looping ? 0.5 : 0.8)))
      el.setAttribute('cy', String(TUBE + (d.vy * age + 620 * age * age) * small * 0.75))
      el.setAttribute('r', String(d.r * small * (1 - age * 0.35)))
      el.setAttribute('opacity', String(1 - span(age, 0.8, 1.3)))
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={boom} transform="scale(0)">
        <path d="M0 -128L26 -58L92 -94L68 -26L140 -8L72 22L112 88L36 62L22 132L-18 66L-78 104L-60 36L-134 24L-70 -14L-108 -80L-34 -58Z" fill="#ffb443" stroke="#fff4df" strokeWidth={9} strokeLinejoin="round" />
        <circle r={46} fill="#fff4df" />
      </g>

      <g ref={thermo}>
        <rect x={BULB} y={TUBE - 28} width={END - BULB} height={56} fill="#1d1238" />
        <rect ref={column} x={BULB} y={TUBE - 13} width={0} height={26} rx={13} fill="#f0587c" />
        <path d={`M${BULB} ${TUBE - 28}H${END}M${BULB} ${TUBE + 28}H${END}`} stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
        <path d={`M${BULB + 80} ${TUBE - 18}H${END - 24}`} stroke="#fff4df" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
        {Array.from({ length: 21 }, (_, i) => (
          <rect key={i} x={300 + i * 52} y={TUBE + 36} width={7} height={i % 5 ? 13 : 24} rx={3.5} fill="#8fa8ff" />
        ))}
        <g ref={cap}>
          <path d={`M${END} ${TUBE - 28}H${END + 6}A28 28 0 0 1 ${END + 6} ${TUBE + 28}H${END}`} fill="#1d1238" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
        </g>
        <g ref={broken} opacity={0} fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${END} ${TUBE - 28}l30 -24l-6 24l30 -6`} />
          <path d={`M${END} ${TUBE + 28}l22 28l8 -24l26 14`} />
          <path d={`M${END - 6} ${TUBE - 13}q22 -12 26 2q20 4 8 13q14 14 -8 14q-6 14 -26 -3Z`} fill="#f0587c" stroke="none" />
        </g>

        <circle cx={BULB} cy={TUBE - 6} r={60} fill="#f0587c" stroke="#fff4df" strokeWidth={9} />
        <path d={`M${BULB + 52} ${TUBE - 6}A52 52 0 0 1 ${BULB - 40} ${TUBE + 27}Q${BULB + 24} ${TUBE + 40} ${BULB + 52} ${TUBE - 6}Z`} fill="#d13a60" />
        <path d={`M${BULB - 42} ${TUBE - 18}Q${BULB - 34} ${TUBE - 46} ${BULB - 8} ${TUBE - 52}`} fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        <g transform={`translate(${BULB} ${TUBE - 8})`}>
          <g ref={bulbEyes}>
            {[-20, 20].map((x) => (
              <g key={x}>
                <circle cx={x} cy={-4} r={13} fill="#fff4df" />
                <circle cx={x + 3} cy={-4} r={7} fill="#1d1238" />
              </g>
            ))}
          </g>
          <path ref={bulbCalm} d="M-14 26Q0 18 14 26" fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" />
          <ellipse ref={bulbShock} cy={27} rx={12} ry={14} fill="#1d1238" opacity={0} />
        </g>
      </g>

      {Array.from({ length: 4 }, (_, i) => (
        <path key={i} ref={(el) => { steam.current[i] = el }} opacity={0} d="M0 30Q-22 12 0 -4T0 -40" fill="none" stroke="#fff4df" strokeWidth={13} strokeLinecap="round" />
      ))}

      {[MERCURY, MARS, JUPITER, VENUS].map((i) => {
        const p = PLANETS[i]!
        return (
          <g key={i} ref={(el) => { planets.current[i] = el }} transform="scale(0)">
            <clipPath id={`hottest-planet-${i}`}>
              <circle r={p.r} />
            </clipPath>
            <circle r={p.r} fill={p.fill} />
            <g clipPath={`url(#hottest-planet-${i})`}>
              <Details i={i} />
              {i === VENUS && (
                <g ref={flush} opacity={0}>
                  <circle r={p.r} fill="#f0587c" opacity={0.55} />
                </g>
              )}
              <path d={`M${p.r * 0.55} ${-p.r}A${p.r * 1.15} ${p.r * 1.15} 0 0 1 ${-p.r} ${p.r * 0.55}V${p.r}H${p.r}V${-p.r}Z`} fill="#1d1238" opacity={0.16} />
            </g>
            <path d={`M${-p.r * 0.76} ${-p.r * 0.3}A${p.r * 0.82} ${p.r * 0.82} 0 0 1 ${-p.r * 0.3} ${-p.r * 0.76}`} fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
            <g ref={(el) => { eyes.current[i] = el }}>
              {[-19, 19].map((x) => (
                <g key={x}>
                  <circle cx={x} r={9} fill="#1d1238" />
                  <circle cx={x + 3} cy={-3} r={3} fill="#fff4df" />
                </g>
              ))}
            </g>
            <path ref={(el) => { smiles.current[i] = el }} d="M-13 12Q0 23 13 12" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
            <ellipse ref={(el) => { gasps.current[i] = el }} cy={15} rx={9} ry={11} fill="#1d1238" opacity={0} />
            <ellipse cx={-34} cy={9} rx={9} ry={6} fill="#f0587c" opacity={0.8} />
            <ellipse cx={34} cy={9} rx={9} ry={6} fill="#f0587c" opacity={0.8} />

            {i === VENUS && (
              <>
                <g ref={quilt} opacity={0}>
                  <path d="M-86 36Q-88 18 -68 24Q-54 12 -36 28Q-18 20 0 32Q18 20 36 28Q54 12 68 24Q88 18 86 36Q98 58 82 70Q64 80 44 70Q22 82 0 72Q-22 82 -44 70Q-64 80 -82 70Q-98 58 -86 36Z" fill="#fff4df" stroke="#8fa8ff" strokeWidth={5} strokeLinejoin="round" />
                  <path d="M-62 32L-26 70M-20 34L18 72M26 32L62 68M62 32L26 68M20 34L-18 72M-26 32L-62 68" fill="none" stroke="#8fa8ff" strokeWidth={3.5} strokeLinecap="round" strokeDasharray="4 8" />
                  {[-72, 72].map((x) => (
                    <ellipse key={x} cx={x} cy={33} rx={13} ry={10} fill="#f2c76a" stroke="#c99a45" strokeWidth={3} />
                  ))}
                </g>
                <g ref={hat} opacity={0}>
                  <path d="M-48 -45Q-42 -82 -2 -80Q40 -82 48 -45Q0 -62 -48 -45Z" fill="#4cc9b0" />
                  <path d="M-30 -70Q0 -79 30 -70" fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
                  <path d="M-52 -46Q0 -66 52 -46" fill="none" stroke="#2f9c86" strokeWidth={13} strokeLinecap="round" />
                  <circle cy={-80} r={13} fill="#fff4df" />
                </g>
              </>
            )}
          </g>
        )
      })}

      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} ref={(el) => { sweat.current[i] = el }} opacity={0} d="M0 -22Q14 -2 14 7A14 14 0 0 1 -14 7Q-14 -2 0 -22Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={4} />
      ))}

      {DROPS.map((_, i) => (
        <circle key={i} ref={(el) => { drops.current[i] = el }} opacity={0} fill="#f0587c" stroke="#fff4df" strokeWidth={3} />
      ))}
    </svg>
  )
}
