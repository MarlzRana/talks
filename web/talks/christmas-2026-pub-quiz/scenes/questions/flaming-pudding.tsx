import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.035, 500, 1800)
    ;[3, 5, 7].forEach((d, i) => pluck(v, d, 0.3 + i * 0.22, 0.09))
    ;[10, 9, 10].forEach((d, i) => musicBox(v, d, 1.3 + i * 0.18, 0.06))
  },
  answer: (v) => {
    air(v, 0.15, 0.5, 0.035, 500, 1600)
    ;[10, 8, 9, 7, 8, 5, 7].forEach((d, i) => musicBox(v, d, 0.65 + i * 0.1, 0.05))
    air(v, 1.45, 0.18, 0.05, 2500, 6000)
    pluck(v, 10, 1.55, 0.09)
    ;[0, 2, 3, 5].forEach((d, i) => pluck(v, d, 1.85 + i * 0.13, 0.08))
    air(v, revealAt - 0.15, 1.3, 0.05, 250, 2000)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, 0, 3], revealAt, 0.028, 2.2)
    pluck(v, -5, revealAt + 0.65, 0.13)
    ;[8, 10, 12, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.95 + i * 0.16, 0.055))
  },
}

const PX = 800
const PY = 694
const GROUND = 712

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const FLAME = 'M0 6C-34 6 -44 -24 -30 -48C-20 -64 -4 -72 -6 -104C18 -86 22 -68 16 -52C24 -56 30 -64 30 -76C48 -50 42 6 0 6Z'

const BACK_FLAMES = [
  [-168, -20, 1.15, -34], [-148, -100, 1.1, -26], [-86, -152, 1.05, -12], [0, -166, 1.25, 0],
  [86, -152, 1.05, 12], [148, -100, 1.1, 26], [168, -20, 1.15, 34],
] as const

const FRONT_FLAMES = [
  [-212, 14, 0.62, -12], [-150, 24, 0.42, -4], [152, 24, 0.45, 4], [214, 14, 0.64, 12],
] as const

const SPARKS = [
  [520, 480, 1], [1075, 455, 0.85], [590, 440, 0.6], [1010, 640, 0.6], [1400, 500, 0.9], [130, 520, 0.8],
] as const

export default function FlamingPuddingScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const pudding = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const pupils = useRef<SVGGElement>(null)
  const worried = useRef<SVGGElement>(null)
  const bliss = useRef<SVGGElement>(null)
  const glaze = useRef<SVGGElement>(null)
  const holly = useRef<SVGGElement>(null)
  const glow = useRef<SVGGElement>(null)
  const ring = useRef<SVGEllipseElement>(null)
  const jug = useRef<SVGGElement>(null)
  const stream = useRef<SVGGElement>(null)
  const matchbox = useRef<SVGGElement>(null)
  const match = useRef<SVGGElement>(null)
  const matchFlame = useRef<SVGGElement>(null)
  const fresh = useRef<SVGGElement>(null)
  const sooty = useRef<SVGGElement>(null)
  const smoke = useRef<(SVGCircleElement | null)[]>([])
  const backFlames = useRef<(SVGGElement | null)[]>([])
  const frontFlames = useRef<(SVGGElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const lit = since >= 0

    const drop = answering ? 1 : span(t, 0, 0.55)
    const landed = answering ? 0 : t - 0.55
    const squash = lit
      ? Math.sin(since * 16) * 0.13 * Math.exp(-since * 4)
      : landed > 0 ? Math.sin(landed * 15) * 0.1 * Math.exp(-landed * 5) : 0
    const breathe = Math.sin(t * 2.2) * 0.012
    pudding.current?.setAttribute(
      'transform',
      `translate(${PX} ${PY - (1 - drop * drop) * 800}) scale(${1 + squash + breathe} ${1 - squash - breathe})`,
    )

    const glance = t % 4.4
    let look = glance < 2.2 ? mix(12, -12, smooth(span(glance, 0, 0.25))) : mix(-12, 12, smooth(span(glance, 2.2, 2.45)))
    if (answering) look = t < 1.45 ? 12 : -12
    pupils.current?.setAttribute('transform', `translate(${look} ${answering && t < 1.4 ? -6 : 0})`)
    const blink = t % 3.1 > 2.95 ? 0.12 : 1
    eyes.current?.setAttribute('transform', `translate(0 -68) scale(1 ${blink}) translate(0 68)`)
    worried.current?.setAttribute('opacity', lit ? '0' : '1')
    bliss.current?.setAttribute('opacity', lit ? '1' : '0')

    const coat = answering ? smooth(span(t, 0.75, 1.5)) : 0
    glaze.current?.setAttribute('transform', `translate(0 -172) scale(${0.6 + 0.4 * coat} ${coat}) translate(0 172)`)

    const hop = lit ? Math.sin(Math.PI * span(since, 0, 0.6)) : 0
    holly.current?.setAttribute('transform', `translate(0 ${-166 - hop * 62}) rotate(${hop * 24})`)

    const tip = answering ? smooth(span(t, 0.15, 0.65)) * (1 - smooth(span(t, 1.4, 1.9))) : 0
    const slide = answering ? 1 : back(span(t, 0.2, 1))
    const rock = answering ? 0 : Math.sin(t * 3) * 4 * span(t, 1, 1.5)
    jug.current?.setAttribute(
      'transform',
      `translate(${mix(1220, 1028, tip) + (1 - slide) * 800} ${mix(618, 494, tip)}) rotate(${mix(rock, -50, tip)}) scale(0.9)`,
    )
    const pouring = answering && t > 0.65 && t < 1.42
    stream.current?.setAttribute('opacity', pouring ? String(span(t, 0.65, 0.75) * (1 - span(t, 1.3, 1.42))) : '0')
    stream.current?.setAttribute('stroke-dashoffset', String(-t * 260))

    const arrive = answering ? 1 : smooth(span(t, 0.05, 0.8))
    matchbox.current?.setAttribute('transform', `translate(${230 - (1 - arrive) * 700} ${GROUND})`)

    let x = 430
    let y = GROUND
    let lean = 0
    let stretch = 1
    if (!answering) {
      const enter = smooth(span(t, 0.1, 1.1))
      const beat = (t * 1.25) % 1
      const jump = Math.abs(Math.sin(beat * Math.PI))
      x = mix(-380, 430, enter)
      y -= jump * (t < 1.1 ? 80 : 34)
      lean = Math.sin(t * 1.25 * Math.PI) * 7
      stretch = 0.93 + jump * 0.09
    } else if (!lit) {
      const strike = Math.sin(Math.PI * span(t, 1.25, 1.75))
      const leap = span(t, 1.85, revealAt)
      x = mix(430, 590, smooth(leap)) - strike * 60
      y += strike * 40 - Math.sin(Math.PI * leap) * 70
      lean = -strike * 75 + smooth(leap) * 55
      stretch = 1 - strike * 0.12 + Math.sin(Math.PI * leap) * 0.08
    } else {
      const fly = span(since, 0, 0.65)
      const thud = since - 0.65
      x = mix(590, 420, 1 - (1 - fly) ** 2)
      y -= Math.sin(Math.PI * fly) * 70
      lean = mix(55, -360, smooth(fly)) + (thud > 0 ? Math.sin(thud * 3.4) * 6 : 0)
      stretch = thud > 0 ? 1 - Math.cos(thud * 17) * 0.14 * Math.exp(-thud * 5) : 1
    }
    match.current?.setAttribute('transform', `translate(${x} ${y - 112}) rotate(${lean}) translate(0 ${112}) scale(${2 - stretch} ${stretch})`)
    const flare = answering && !lit ? back(span(t, 1.52, 1.75)) : 0
    matchFlame.current?.setAttribute('transform', `translate(0 -236) rotate(${-lean * 0.7}) scale(${flare * 0.72} ${flare * (0.72 + 0.08 * Math.sin(t * 23))})`)
    const charred = lit && since > 0.08
    fresh.current?.setAttribute('opacity', charred ? '0' : '1')
    sooty.current?.setAttribute('opacity', charred ? '1' : '0')
    smoke.current.forEach((el, i) => {
      const age = since - 0.7 - i * 0.55
      const p = age < 0 ? -1 : (age % 1.65) / 1.65
      if (!el) return
      el.setAttribute('opacity', p < 0 ? '0' : String(Math.sin(p * Math.PI) * 0.6))
      el.setAttribute('cx', String(x + Math.sin(p * 6 + i) * 22 + p * 20))
      el.setAttribute('cy', String(GROUND - 248 - p * 105))
      el.setAttribute('r', String(10 + Math.max(0, p) * 22))
    })

    const flameAt = (el: SVGGElement | null, [fx, fy, size, tilt]: readonly number[], i: number) => {
      const grow = lit ? back(span(since, i * 0.035, 0.35 + i * 0.035)) : 0
      const surge = 1 + 0.25 * Math.exp(-Math.max(0, since - 0.3) * 2.5)
      const flicker = 1 + 0.14 * Math.sin(t * 9 + i * 2.1) + 0.07 * Math.sin(t * 15.7 + i)
      const sway = Math.sin(t * 5 + i * 1.3) * 6
      el?.setAttribute(
        'transform',
        `translate(${PX + fx!} ${PY + fy!}) rotate(${tilt! + sway}) scale(${size! * grow} ${size! * grow * flicker * surge})`,
      )
    }
    backFlames.current.forEach((el, i) => flameAt(el, BACK_FLAMES[i]!, i))
    frontFlames.current.forEach((el, i) => flameAt(el, FRONT_FLAMES[i]!, i + 3))
    glow.current?.setAttribute('opacity', String(lit ? smooth(span(since, 0, 0.3)) * (0.9 + 0.1 * Math.sin(t * 6)) : 0))

    const burst = lit ? span(since, 0, 0.7) : 0
    ring.current?.setAttribute('rx', String(180 + burst * 420))
    ring.current?.setAttribute('ry', String(110 + burst * 110))
    ring.current?.setAttribute('opacity', String(burst > 0 ? (1 - burst) * 0.8 : 0))

    sparks.current.forEach((el, i) => {
      const [sx, sy, s] = SPARKS[i]!
      const shown = lit ? back(span(since, 0.15 + i * 0.07, 0.55 + i * 0.07)) : 0
      el?.setAttribute('transform', `translate(${sx} ${sy}) scale(${s * shown * (1 + 0.2 * Math.sin(t * 2.6 + i * 1.7))})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={glow} opacity={0} fill="#8fa8ff">
        <ellipse cx={PX} cy={615} rx={310} ry={170} opacity={0.1} />
        <ellipse cx={PX} cy={625} rx={250} ry={135} opacity={0.16} />
      </g>
      <ellipse ref={ring} cx={PX} cy={610} rx={180} ry={110} fill="none" stroke="#8fa8ff" strokeWidth={16} opacity={0} />

      {BACK_FLAMES.map((_, i) => (
        <g key={i} ref={(el) => { backFlames.current[i] = el }} transform="scale(0)">
          <path d={FLAME} fill="#5d7cf0" stroke="#8fa8ff" strokeWidth={7} strokeLinejoin="round" />
          <path d={FLAME} fill="#8fa8ff" transform="scale(0.68)" />
          <path d={FLAME} fill="#dce6ff" transform="scale(0.34)" />
        </g>
      ))}

      <ellipse cx={PX} cy={704} rx={262} ry={28} fill="#c9bfe0" />
      <ellipse cx={PX} cy={697} rx={262} ry={26} fill="#fff4df" />
      <ellipse cx={PX} cy={697} rx={214} ry={17} fill="#e8d6b4" />

      <g ref={pudding} transform={`translate(${PX} -200)`}>
        <path d="M-172 -8C-180 -112 -102 -170 0 -170C102 -170 180 -112 172 -8Q166 14 0 18Q-166 14 -172 -8Z" fill="#8a4432" stroke="#fff4df" strokeWidth={7} />
        <path d="M108 -138C158 -106 172 -62 170 -8Q164 12 30 16C112 -14 140 -70 108 -138Z" fill="#6b2f28" />
        <g fill="#45191f">
          {[[-132, -62], [-104, -20], [-140, -18], [-60, -8], [62, -12], [118, -40], [134, -74], [96, -8], [8, 0]].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={11} ry={8} transform={`rotate(${i * 37} ${cx} ${cy})`} />
          ))}
        </g>
        <path
          d="M-138 -112C-108 -156 -56 -170 0 -170C56 -170 108 -156 138 -112C150 -90 128 -76 116 -92C106 -106 94 -112 88 -90C84 -66 58 -68 60 -94C62 -120 36 -114 24 -106C12 -98 -4 -100 -14 -108C-30 -122 -52 -114 -54 -96C-56 -76 -82 -74 -84 -96C-86 -116 -104 -108 -114 -90C-126 -70 -152 -88 -138 -112Z"
          fill="#fff4df"
        />
        <g ref={glaze} transform="scale(0)">
          <path
            d="M-108 -142C-70 -174 70 -174 116 -140C134 -122 128 -100 116 -108C104 -118 92 -126 86 -104C80 -82 66 -88 68 -112C70 -138 40 -132 20 -126C0 -120 -22 -134 -40 -130C-60 -126 -56 -100 -70 -102C-84 -104 -74 -132 -92 -128C-108 -124 -122 -128 -108 -142Z"
            fill="#ffb443"
          />
          <path d="M-70 -154Q-40 -164 -8 -163" fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" />
        </g>
        <path d="M-142 -62C-134 -92 -122 -108 -108 -120" fill="none" stroke="#b0654c" strokeWidth={10} strokeLinecap="round" />

        <g ref={worried}>
          <g ref={eyes}>
            <circle cx={-42} cy={-68} r={27} fill="#fff" />
            <circle cx={42} cy={-68} r={27} fill="#fff" />
            <g ref={pupils} fill="#1d1238">
              <circle cx={-42} cy={-68} r={12} />
              <circle cx={42} cy={-68} r={12} />
            </g>
          </g>
          <path d="M-24 -20Q-12 -32 0 -22Q12 -12 24 -24" fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" />
        </g>
        <g ref={bliss} opacity={0}>
          <path d="M-68 -64Q-42 -92 -16 -64M16 -64Q42 -92 68 -64" fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round" />
          <path d="M-34 -38Q0 -34 34 -38Q28 0 0 0Q-28 0 -34 -38Z" fill="#1d1238" />
          <path d="M-18 -8Q0 -22 18 -8Q0 4 -18 -8Z" fill="#f0587c" />
        </g>
        <ellipse cx={-84} cy={-38} rx={19} ry={11} fill="#f0587c" />
        <ellipse cx={84} cy={-38} rx={19} ry={11} fill="#f0587c" />

        <g ref={holly} transform="translate(0 -166)">
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1) rotate(-14)`}>
              <path d="M6 -4Q22 -34 40 -26Q52 -48 66 -34Q84 -46 100 -34Q86 -20 88 -4Q70 -6 62 8Q46 -4 32 8Q24 -6 6 -4Z" fill="#4cc9b0" stroke="#2f9c86" strokeWidth={6} strokeLinejoin="round" />
              <path d="M14 -6Q48 -20 84 -28" fill="none" stroke="#2f9c86" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
          {[[-17, -8], [17, -8], [0, -30]].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={19} fill="#f0587c" stroke="#d13a60" strokeWidth={5} />
              <circle cx={cx! - 6} cy={cy! - 6} r={5} fill="#fff4df" />
            </g>
          ))}
        </g>
      </g>

      {FRONT_FLAMES.map((_, i) => (
        <g key={i} ref={(el) => { frontFlames.current[i] = el }} transform="scale(0)">
          <path d={FLAME} fill="#8fa8ff" stroke="#c4d3ff" strokeWidth={8} strokeLinejoin="round" />
          <path d={FLAME} fill="#dce6ff" transform="scale(0.5)" />
        </g>
      ))}

      <g ref={stream} opacity={0} fill="none" strokeLinecap="round">
        <path d="M918 516C884 500 850 514 844 552" stroke="#ffb443" strokeWidth={20} />
        <path d="M918 516C884 500 850 514 844 552" stroke="#fff4df" strokeWidth={6} strokeDasharray="14 26" />
      </g>

      <g ref={jug} transform="translate(2000 618)">
        <path d="M66 -54C138 -66 142 40 72 48" fill="none" stroke="#fff4df" strokeWidth={34} strokeLinecap="round" />
        <path d="M66 -54C138 -66 142 40 72 48" fill="none" stroke="#2f9c86" strokeWidth={20} strokeLinecap="round" />
        <path d="M-60 -82L-104 -90Q-80 -66 -70 -40C-112 0 -108 66 -70 92Q-62 104 0 104Q62 104 70 92C108 66 112 0 70 -40Q56 -62 66 -86Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M46 -34C84 0 90 56 58 90Q40 98 18 98C68 62 76 10 46 -34Z" fill="#2f9c86" />
        <path d="M-78 16C-80 36 -74 54 -62 66" fill="none" stroke="#fff4df" strokeWidth={12} strokeLinecap="round" />
        <path d="M-66 -62Q0 -50 62 -62" fill="none" stroke="#2f9c86" strokeWidth={10} strokeLinecap="round" />
        <circle cy={28} r={46} fill="#fff4df" />
        <text y={52} textAnchor="middle" fontSize={70} fontWeight={800} fill="#1d1238">?</text>
      </g>

      <g ref={matchbox} transform={`translate(-500 ${GROUND})`}>
        <rect x={-100} y={-82} width={200} height={82} rx={12} fill="#ffb443" stroke="#fff4df" strokeWidth={7} />
        <rect x={-88} y={-24} width={176} height={16} rx={6} fill="#6b2f28" />
        <path d="M0 -76Q5 -55 26 -50Q5 -45 0 -30Q-5 -45 -26 -50Q-5 -55 0 -76Z" fill="#fff4df" />
        <path d="M-84 -66H-50M50 -66H84" stroke="#e08f2a" strokeWidth={10} strokeLinecap="round" />
      </g>

      <g ref={match} transform={`translate(-500 ${GROUND})`}>
        <path d="M-6 -48L-26 -4H-44M6 -48L26 -4H44M-12 -108Q-48 -102 -58 -134M12 -108Q48 -102 58 -134" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={-15} y={-164} width={30} height={124} rx={9} fill="#f2cd8f" stroke="#fff4df" strokeWidth={5} />
        <rect x={3} y={-158} width={8} height={112} rx={4} fill="#d9a866" />
        <g ref={matchFlame} transform="scale(0)">
          <path d={FLAME} fill="#ffb443" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
          <path d={FLAME} fill="#fff4df" transform="scale(0.48)" />
        </g>
        <g ref={fresh}>
          <path d="M0 -246C30 -246 48 -214 48 -188C48 -156 26 -140 0 -140C-26 -140 -48 -156 -48 -188C-48 -214 -30 -246 0 -246Z" fill="#f0587c" stroke="#fff4df" strokeWidth={6} />
          <path d="M-32 -204Q-24 -228 -6 -232" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
          <circle cx={-15} cy={-194} r={9} fill="#1d1238" />
          <circle cx={19} cy={-194} r={9} fill="#1d1238" />
          <path d="M-14 -172Q4 -150 24 -172Z" fill="#1d1238" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
        </g>
        <g ref={sooty} opacity={0}>
          <path d="M0 -252L14 -236L38 -240L36 -216L56 -200L42 -184L50 -160L26 -158L12 -138L-6 -150L-30 -140L-34 -162L-56 -172L-42 -192L-52 -216L-30 -220L-28 -244L-10 -234Z" fill="#1d1238" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <circle cx={-17} cy={-196} r={15} fill="#fff4df" />
          <circle cx={19} cy={-196} r={12} fill="#fff4df" />
          <circle cx={-15} cy={-196} r={6} fill="#1d1238" />
          <circle cx={17} cy={-194} r={5} fill="#1d1238" />
          <path d="M-18 -170Q2 -156 24 -172" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
        </g>
      </g>

      <g fill="#c9bfe0">
        {[0, 1, 2].map((i) => (
          <circle key={i} ref={(el) => { smoke.current[i] = el }} opacity={0} />
        ))}
      </g>

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
