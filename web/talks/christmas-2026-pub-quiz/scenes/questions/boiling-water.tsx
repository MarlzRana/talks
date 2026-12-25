import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, note, pad, pluck, tone } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

type Voice = Parameters<QuestionScene['cues']['question']>[0]

const whistle = (v: Voice, at: number, seconds: number, volume: number) =>
  [12, 13].forEach((d) => tone(v, note(d), at, volume, seconds, 0.18))

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.7, 0.035, 500, 1800)
    ;[0.7, 0.85, 1, 1.12, 1.24, 1.36, 1.46].forEach((at, i) => pluck(v, i % 2 ? -3 : -5, at, 0.06 + i * 0.008))
    whistle(v, 1.6, 0.7, 0.045)
  },
  answer: (v) => {
    for (let i = 0; i < 14; i++) pluck(v, i % 2 ? -3 : -5, 0.3 + i * 0.135, 0.04 + i * 0.006)
    air(v, 0.6, 1.7, 0.04, 400, 3000)
    whistle(v, revealAt, 0.8, 0.05)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, -2, 0], revealAt, 0.025, 2)
    air(v, 3.15, 0.75, 0.04, 1800, 700)
    ;[5, 7, 8, 10].forEach((d, i) => musicBox(v, d, 3.2 + i * 0.13, 0.06))
    air(v, 4.33, 0.35, 0.05, 2400, 600)
    pluck(v, -2, 4.35, 0.14)
    ;[8, 12].forEach((d, i) => pluck(v, d, 4.35 + i * 0.1, 0.07))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

const HOME = { x: 560, y: 555 }
const POUR = { x: 785, y: 494, angle: 32 }
const SPOUT = { x: 250, y: -95 }
const TOWER = { x: 1360, y: 544 }
const BATH = { x: 1128, y: 628 }
const RIM = 605

const FLAMES = [-112, -56, 0, 56, 112]
const PUFFS = Array.from({ length: 12 }, (_, i) => i)
const DROPS = [-1, -0.72, -0.4, 0.35, 0.68, 1]
const STARS = [
  [230, 500, 0.8], [330, 445, 0.55], [965, 470, 0.9], [1250, 455, 0.65], [140, 640, 0.6],
] as const

export default function BoilingWaterScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const kettle = useRef<SVGGElement>(null)
  const lid = useRef<SVGGElement>(null)
  const openEyes = useRef<SVGGElement>(null)
  const shutEyes = useRef<SVGPathElement>(null)
  const smile = useRef<SVGPathElement>(null)
  const oh = useRef<SVGEllipseElement>(null)
  const cheeks = useRef<(SVGEllipseElement | null)[]>([])
  const rattle = useRef<SVGPathElement>(null)
  const flames = useRef<(SVGGElement | null)[]>([])
  const puffs = useRef<(SVGCircleElement | null)[]>([])
  const mugSteam = useRef<(SVGPathElement | null)[]>([])
  const stream = useRef<SVGPathElement>(null)
  const water = useRef<SVGEllipseElement>(null)
  const waterFront = useRef<SVGPathElement>(null)
  const bag = useRef<SVGGElement>(null)
  const goggles = useRef<SVGGElement>(null)
  const bagEyes = useRef<SVGGElement>(null)
  const bagBliss = useRef<SVGPathElement>(null)
  const arm = useRef<SVGPathElement>(null)
  const looseTag = useRef<SVGGElement>(null)
  const hungTag = useRef<SVGGElement>(null)
  const drops = useRef<(SVGCircleElement | null)[]>([])
  const tower = useRef<SVGGElement>(null)
  const mug = useRef<SVGGElement>(null)
  const mugFront = useRef<SVGGElement>(null)
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const beat = (t + 3.6) % 5
    const whistling = answering ? since > 0 && since < 0.6 : t > 1.5 && beat < 0.9
    const build = answering
      ? span(t, 0.1, revealAt) * (1 - span(t, revealAt, revealAt + 0.15))
      : t > 0.7 ? span(beat, 3.9, 5) + (beat < 0.9 ? 1 - beat / 0.9 : 0) : 0

    const away = answering ? smooth(span(t, 2.75, 3.15)) - smooth(span(t, 3.9, 4.4)) : 0
    const enter = answering ? 1 : back(span(t, 0, 0.8))
    const shake = Math.sin(t * 48) * build
    const px = lerp(HOME.x, POUR.x, away) + shake * 7
    const py = lerp(HOME.y, POUR.y, away) - Math.sin(away * Math.PI) * 35 - (1 - enter) * 40
    const tilt = POUR.angle * away + Math.sin(t * 31) * build * 3
    const kick = since > 0 && answering ? Math.sin(since * 20) * 0.09 * Math.exp(-since * 5) : 0
    const swell = answering ? 0.05 * build : 0
    const breathe = Math.sin(t * 2.2) * 0.008
    kettle.current?.setAttribute(
      'transform',
      `translate(${px} ${py}) rotate(${tilt}) translate(0 100) scale(${enter * (1 + swell - kick + breathe)} ${enter * (1 + swell * 0.5 + kick - breathe)})`,
    )

    const pop = answering ? span(t, revealAt, revealAt + 0.55) : 0
    const hop = Math.sin(pop * Math.PI)
    const chatter = Math.abs(Math.sin(t * 23)) * build * 16
    lid.current?.setAttribute('transform', `translate(0 ${-hop * 85 - chatter}) rotate(${pop < 1 ? pop * 360 + Math.sin(t * 29) * build * 6 : 0} 0 -205)`)
    rattle.current?.setAttribute('opacity', String(away > 0 ? 0 : clamp(build) * (Math.sin(t * 24) > -0.3 ? 1 : 0.5)))

    const straining = build > 0.35 && !whistling
    openEyes.current?.setAttribute('opacity', whistling || straining ? '0' : '1')
    shutEyes.current?.setAttribute('opacity', whistling || straining ? '1' : '0')
    oh.current?.setAttribute('opacity', whistling ? '1' : '0')
    smile.current?.setAttribute('opacity', whistling ? '0' : '1')
    cheeks.current.forEach((el) => {
      const puff = 1 + 0.55 * clamp(build) + (whistling ? 0.3 : 0)
      el?.setAttribute('rx', String(24 * puff))
      el?.setAttribute('ry', String(15 * puff))
    })

    const heat = (answering ? 1 + 0.8 * build : 1 + 0.25 * build) * (1 - 0.6 * clamp(away * 2)) * span(t, 0, 0.6)
    flames.current.forEach((el, i) => {
      const lick = 1 + 0.18 * Math.sin(t * 13 + i * 2.1) + 0.1 * Math.sin(t * 7 + i)
      el?.setAttribute('transform', `translate(${HOME.x + FLAMES[i]!} 697) scale(${answering ? 1 + 0.25 * build : 1} ${(answering ? heat : span(t, 0, 0.6) * (1 + 0.25 * build)) * lick})`)
    })

    const rad = (tilt * Math.PI) / 180
    const tipX = px + SPOUT.x * Math.cos(rad) - SPOUT.y * Math.sin(rad)
    const tipY = py + SPOUT.x * Math.sin(rad) + SPOUT.y * Math.cos(rad)
    puffs.current.forEach((el, i) => {
      if (!el) return
      let age: number
      let life = 1.1
      if (answering) {
        age = since - i * 0.07
        if (since > 5) {
          life = 2.4
          age = i < 3 ? (since - i * 0.8) % 2.4 : -1
        }
      } else {
        age = t > 1.5 && i < 8 ? beat - i * 0.09 : -1
      }
      const p = age / life
      if (p < 0 || p > 1) return el.setAttribute('opacity', '0')
      const big = answering && since <= 5
      el.setAttribute('cx', String(tipX + p * (big ? 190 : 95) + Math.sin(p * 6 + i) * 14))
      el.setAttribute('cy', String(tipY - 12 - p * (big ? 150 : 90)))
      el.setAttribute('r', String(12 + p * (big ? 50 : 30)))
      el.setAttribute('opacity', String((1 - p) * (big ? 0.7 : 0.55)))
    })

    const pourHead = answering ? span(t, 3.1, 3.3) : 0
    const pourTail = answering ? span(t, 3.75, 3.95) : 0
    const flowing = pourHead > 0 && pourTail < 1
    stream.current?.setAttribute('d', `M${tipX} ${tipY}Q${tipX + 45} ${tipY - 4} ${tipX + 52} ${RIM + 8}`)
    stream.current?.setAttribute('stroke-dasharray', `0 ${pourTail * 100} ${Math.max(0, pourHead - pourTail) * 100} 200`)
    stream.current?.setAttribute('opacity', flowing ? '1' : '0')

    const land = 4.35
    const soaked = t - land
    const filled = answering ? smooth(span(t, 3.2, 3.9)) : 0
    const brew = answering ? smooth(span(t, land, land + 0.9)) : 0
    const tea = `rgb(${lerp(143, 214, brew)} ${lerp(168, 134, brew)} ${lerp(255, 58, brew)})`
    for (const el of [water.current, waterFront.current]) {
      el?.setAttribute('opacity', String(clamp(filled * 1.5)))
      el?.setAttribute('fill', tea)
    }

    const jump = answering ? span(t, 3.85, land) : 0
    const crouch = answering ? Math.sin(span(t, 3.55, 3.9) * Math.PI) : 0
    const fidget = !answering && t > 1 ? Math.max(0, Math.sin((t - 1) * 2.6)) ** 6 * (beat < 2.5 ? 1 : 0.4) : 0
    const bob = soaked > 0 ? Math.sin(soaked * 2.4) * 5 + Math.sin(soaked * 9) * 22 * Math.exp(-soaked * 3) : 0
    const bx = lerp(TOWER.x, BATH.x, jump)
    const by = lerp(TOWER.y, BATH.y, jump) - Math.sin(jump * Math.PI) * 95 - fidget * 18 + bob
    const lean = soaked > 0 ? Math.sin(soaked * 1.6) * 6 : answering ? -360 * smooth(jump) : Math.sin(t * 1.4) * 3 - build * 5
    const in_ = answering ? 1 : back(span(t, 0.25, 1))
    bag.current?.setAttribute(
      'transform',
      `translate(${bx + (1 - in_) * 600} ${by}) rotate(${lean} 0 -55) scale(${1 + crouch * 0.14} ${1 - crouch * 0.2})`,
    )
    tower.current?.setAttribute('transform', `translate(${(1 - in_) * 600} 0)`)
    const mugIn = answering ? 1 : back(span(t, 0.15, 0.9))
    for (const el of [mug.current, mugFront.current]) el?.setAttribute('transform', `translate(0 ${(1 - mugIn) * 320})`)

    const down = answering ? back(span(t, 3.45, 3.75)) * (1 - smooth(span(t, land + 0.25, land + 0.55))) : 0
    goggles.current?.setAttribute('transform', `translate(0 ${down * 26})`)
    const bliss = soaked > 0.25
    const blink = t % 3.7 < 0.12
    bagEyes.current?.setAttribute('opacity', bliss || blink ? '0' : '1')
    bagBliss.current?.setAttribute('opacity', bliss || blink ? '1' : '0')
    // glances at the kettle while waiting
    bagEyes.current?.setAttribute('transform', `translate(${!answering && beat > 3.4 ? -5 : !answering && beat < 1.5 ? -5 : answering && t < 3.8 ? -5 : 0} 0)`)
    const wave = bliss ? -18 + Math.sin(t * 3) * 10 : jump > 0 ? -55 : fidget * -30
    arm.current?.setAttribute('transform', `rotate(${-wave} 42 -44)`)
    looseTag.current?.setAttribute('opacity', jump > 0 ? '0' : '1')
    hungTag.current?.setAttribute('opacity', soaked > 0 ? '1' : '0')
    hungTag.current?.setAttribute('transform', `rotate(${soaked > 0 ? Math.sin(soaked * 7) * 14 * Math.exp(-soaked * 1.5) : 0} 1215 628)`)

    drops.current.forEach((el, i) => {
      if (!el) return
      const p = answering ? soaked / 0.65 : -1
      if (p < 0 || p > 1) return el.setAttribute('opacity', '0')
      const d = DROPS[i]!
      el.setAttribute('cx', String(BATH.x + d * (60 + 130 * p)))
      el.setAttribute('cy', String(RIM - Math.sin(p * Math.PI * 0.85) * (150 - Math.abs(d) * 60)))
      el.setAttribute('opacity', String(1 - p * p))
    })

    mugSteam.current.forEach((el, i) => {
      if (!el) return
      const p = (t * 0.35 + i / 3) % 1
      const x = 1045 + i * 82
      el.setAttribute('transform', `translate(${x + Math.sin(t * 1.3 + i) * 8} ${RIM - 30 - p * 80})`)
      el.setAttribute('opacity', String(Math.sin(p * Math.PI) * 0.6 * (answering ? span(t, 3.5, 4) : 0)))
    })

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.45 + i * 0.07)) : 0
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * (1 + 0.2 * Math.sin(t * 2.5 + i * 1.7))})`)
    })
  }, answering ? 6 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <rect x={170} y={728} width={1270} height={14} rx={7} fill="#493379" />

      <g stroke="#fff4df" strokeWidth={6} strokeLinejoin="round">
        <rect x={370} y={694} width={380} height={36} rx={14} fill="#8fa8ff" />
      </g>
      {[420, 470, 650, 700].map((x) => (
        <circle key={x} cx={x} cy={713} r={9} fill="#1d1238" />
      ))}
      <path d="M426 696L440 656H470M694 696L680 656H650" fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      {FLAMES.map((_, i) => (
        <g key={i} ref={(el) => { flames.current[i] = el }} transform="scale(0)">
          <path d="M0 -50C10 -32 24 -24 22 -10C20 4 -20 4 -22 -10C-24 -24 -10 -32 0 -50Z" fill="#ffb443" />
          <path d="M0 -28C6 -18 12 -14 11 -6C9 3 -9 3 -11 -6C-12 -14 -6 -18 0 -28Z" fill="#fff4df" />
        </g>
      ))}

      <g ref={kettle}>
        <path d="M-128 -158C-226 -178 -232 -40 -144 -38" fill="none" stroke="#fff4df" strokeWidth={46} strokeLinecap="round" />
        <path d="M-128 -158C-226 -178 -232 -40 -144 -38" fill="none" stroke="#4cc9b0" strokeWidth={30} strokeLinecap="round" />
        <path d="M120 -112C178 -116 184 -188 234 -212L268 -176C226 -156 224 -62 134 -44Z" fill="#f0587c" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M228 -217L272 -171" stroke="#ffb443" strokeWidth={20} strokeLinecap="round" />

        <g ref={lid}>
          <path d="M-80 -186C-70 -232 70 -232 80 -186Z" fill="#d13a60" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
          <circle cy={-232} r={20} fill="#ffb443" stroke="#fff4df" strokeWidth={6} />
        </g>

        <path d="M-92 -190H92C136 -164 164 -96 162 -30Q160 0 128 0H-128Q-160 0 -162 -30C-164 -96 -136 -164 -92 -190Z" fill="#f0587c" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M92 -184C132 -158 157 -96 156 -30Q154 -6 126 -6H74C112 -52 124 -126 92 -184Z" fill="#d13a60" />
        <path d="M-132 -74C-126 -118 -108 -150 -84 -168" fill="none" stroke="#fff4df" strokeWidth={14} strokeLinecap="round" opacity={0.75} />
        <path d="M-146 -24H146" stroke="#ffb443" strokeWidth={12} strokeLinecap="round" />

        <ellipse ref={(el) => { cheeks.current[0] = el }} cx={-76} cy={-72} rx={24} ry={15} fill="#ffb443" opacity={0.85} />
        <ellipse ref={(el) => { cheeks.current[1] = el }} cx={76} cy={-72} rx={24} ry={15} fill="#ffb443" opacity={0.85} />
        <g ref={openEyes}>
          {[-46, 46].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-112} r={19} fill="#fff4df" />
              <circle cx={x + 4} cy={-110} r={11} fill="#1d1238" />
              <circle cx={x + 8} cy={-115} r={4} fill="#fff4df" />
            </g>
          ))}
        </g>
        <path ref={shutEyes} d="M-66 -124L-36 -110L-66 -96M66 -124L36 -110L66 -96" fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0} />
        <path ref={smile} d="M-24 -74Q0 -50 24 -74" fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round" />
        <ellipse ref={oh} cy={-64} rx={17} ry={21} fill="#1d1238" opacity={0} />
      </g>

      <path ref={rattle} d="M372 480L336 456M360 540H318M492 436L478 402M656 440L678 408" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" opacity={0} />

      {PUFFS.map((i) => (
        <circle key={i} ref={(el) => { puffs.current[i] = el }} fill="#fff4df" opacity={0} />
      ))}

      <g ref={mug}>
        <path d="M1244 632C1318 622 1320 712 1232 704" fill="none" stroke="#fff4df" strokeWidth={38} strokeLinecap="round" />
        <path d="M1244 632C1318 622 1320 712 1232 704" fill="none" stroke="#4cc9b0" strokeWidth={24} strokeLinecap="round" />
        <ellipse cx={1128} cy={RIM} rx={128} ry={28} fill="#1d1238" stroke="#fff4df" strokeWidth={8} />
        <ellipse ref={water} cx={1128} cy={RIM + 3} rx={112} ry={19} fill="#8fa8ff" opacity={0} />
      </g>

      <path ref={stream} pathLength={100} fill="none" stroke="#8fa8ff" strokeWidth={20} strokeLinecap="round" opacity={0} />

      <g ref={tower}>
        {[
          [1316, 668, -3],
          [1326, 606, 4],
          [1318, 544, -1],
        ].map(([x, y, r]) => (
          <g key={y} transform={`rotate(${r} ${x! + 40} ${y! + 31})`}>
            <rect x={x} y={y} width={80} height={60} rx={12} fill="#fff4df" />
            <path d={`M${x! + 62} ${y! + 4}Q${x! + 76} ${y! + 4} ${x! + 76} ${y! + 18}V${y! + 46}Q${x! + 76} ${y! + 56} ${x! + 62} ${y! + 56}Z`} fill="#d9cbb0" />
            <path d={`M${x! + 16} ${y! + 20}h6M${x! + 36} ${y! + 40}h6M${x! + 44} ${y! + 16}h6`} stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
      </g>

      <g ref={bag} transform={`translate(${TOWER.x} ${TOWER.y})`}>
        <g fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round">
          <path d="M-20 -18V-3H-32M20 -18V-3H32" />
          <path d="M-42 -44Q-62 -40 -64 -22" />
          <path ref={arm} d="M42 -44Q62 -40 64 -22" />
        </g>
        <g ref={looseTag}>
          <path d="M0 -118C44 -140 60 -110 56 -84" fill="none" stroke="#fff4df" strokeWidth={4} />
          <rect x={42} y={-86} width={28} height={30} rx={6} fill="#ffb443" />
        </g>
        <path d="M-24 -116H24L46 -90V-24Q46 -14 36 -14H-36Q-46 -14 -46 -24V-90Z" fill="#f3dfb8" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
        <path d="M-22 -112H22L30 -102H-30Z" fill="#d9bd8a" />
        <rect x={-9} y={-116} width={18} height={8} rx={3} fill="#8fa8ff" />
        <path d="M-34 -28h5M-12 -24h5M12 -28h5M30 -24h5M-24 -36h5M22 -37h5" stroke="#a9713d" strokeWidth={6} strokeLinecap="round" />
        <g ref={bagEyes}>
          <circle cx={-16} cy={-64} r={7} fill="#1d1238" />
          <circle cx={16} cy={-64} r={7} fill="#1d1238" />
        </g>
        <path ref={bagBliss} d="M-25 -62Q-16 -74 -7 -62M7 -62Q16 -74 25 -62" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" opacity={0} />
        <path d="M-11 -48Q0 -37 11 -48" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
        <circle cx={-30} cy={-50} r={8} fill="#f0587c" opacity={0.8} />
        <circle cx={30} cy={-50} r={8} fill="#f0587c" opacity={0.8} />
        <g ref={goggles}>
          <path d="M-46 -90H46" stroke="#f0587c" strokeWidth={8} />
          {[-17, 17].map((x) => (
            <circle key={x} cx={x} cy={-90} r={14} fill="#8fa8ff" fillOpacity={0.55} stroke="#f0587c" strokeWidth={7} />
          ))}
        </g>
      </g>

      <g ref={mugFront}>
        <path ref={waterFront} d={`M1016 ${RIM + 3}A112 19 0 0 0 1240 ${RIM + 3}Z`} fill="#8fa8ff" opacity={0} />
        <path d={`M1000 ${RIM}A128 28 0 0 0 1256 ${RIM}L1240 702Q1236 730 1204 730H1052Q1020 730 1016 702Z`} fill="#4cc9b0" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M1215 632Q1236 626 1250 618L1235 700Q1232 722 1204 724H1184Q1212 690 1215 632Z" fill="#2f9c86" />
        <path d="M1022 632L1032 696" stroke="#fff4df" strokeWidth={12} strokeLinecap="round" opacity={0.7} />
        <path d="M1128 650V712M1101 666L1155 696M1101 696L1155 666" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
      </g>

      <g ref={hungTag} opacity={0}>
        <path d="M1150 610Q1190 602 1215 628L1218 662" fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
        <rect x={1199} y={660} width={38} height={40} rx={8} fill="#ffb443" stroke="#fff4df" strokeWidth={4} />
      </g>

      {DROPS.map((_, i) => (
        <circle key={i} ref={(el) => { drops.current[i] = el }} r={i % 2 ? 13 : 10} fill="#8fa8ff" opacity={0} />
      ))}

      {[0, 1, 2].map((i) => (
        <path key={i} ref={(el) => { mugSteam.current[i] = el }} d="M0 0C-18 -16 18 -30 0 -48" fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0} />
      ))}

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
