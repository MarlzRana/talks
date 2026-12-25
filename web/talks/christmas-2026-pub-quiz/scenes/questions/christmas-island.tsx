import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    jingle(v, 0.1, 8, 0.25, 0.03)
    ;[0, 0, 3, 0, 5, 3, 0].forEach((d, i) => pluck(v, d, 0.25 + i * 0.25, i % 2 ? 0.07 : 0.11))
  },
  answer: (v) => {
    air(v, 0.25, 1.3, 0.04, 250, 1100)
    ;[0, 2, 3, 5, 7].forEach((d, i) => pluck(v, d, revealAt - 0.65 + i * 0.09, 0.11))
    air(v, revealAt, 0.9, 0.05, 3600, 400)
    pad(v, [0, 2, 3, 5], revealAt, 0.032, 2.2)
    ;[5, 7, 8, 10].forEach((d, i) => bell(v, d, revealAt + i * 0.03, 0.09))
    ;[8, 10, 12, 13, 15].forEach((d, i) => musicBox(v, d, revealAt + 1 + i * 0.13, 0.06))
    jingle(v, revealAt + 1.65, 3, 0.14, 0.035)
  },
}

const GROUND = 710
const SEA = 668
const LITTLE = 0
const HATLESS = 1

const CRABS = [
  { x: 185, s: 0.72, ring: '#ffb443' },
  { x: 415, s: 1, ring: '#4cc9b0' },
  { x: 685, s: 1.06, ring: '#8fa8ff' },
  { x: 965, s: 0.98, ring: '#ffb443' },
  { x: 1255, s: 1.12, ring: '#4cc9b0' },
]

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const bump = (t: number, from: number, length: number) => Math.sin(Math.PI * clamp((t - from) / length))
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const wrap = (n: number, size: number) => ((n % size) + size) % size

const wave = (y: number, amp: number) => {
  let d = `M -640 ${y}`
  for (let x = -640; x < 2240; x += 160) d += ` q 40 ${-amp} 80 0 t 80 0`
  return d
}

const LEGS = ['M 56 -62 Q 98 -84 108 -34', 'M 58 -48 Q 96 -54 96 -8', 'M 44 -32 Q 68 -34 64 -2']
const CLAW = 'M -24 14 C -40 -16 -20 -46 8 -44 L 0 -14 L 26 -36 C 46 -14 36 24 6 30 C -8 32 -19 26 -24 14 Z'

export default function ChristmasIslandScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clip = useId()
  const crabs = useRef<(SVGGElement | null)[]>([])
  const hats = useRef<(SVGGElement | null)[]>([])
  const legs = useRef<(SVGGElement | null)[]>([])
  const claws = useRef<(SVGGElement | null)[]>([])
  const open = useRef<(SVGGElement | null)[]>([])
  const shut = useRef<(SVGPathElement | null)[]>([])
  const pupils = useRef<(SVGGElement | null)[]>([])
  const smiles = useRef<(SVGPathElement | null)[]>([])
  const gapes = useRef<(SVGPathElement | null)[]>([])
  const rings = useRef<(SVGGElement | null)[]>([])
  const splashes = useRef<(SVGGElement | null)[]>([])
  const palms = useRef<(SVGGElement | null)[]>([])
  const pebbles = useRef<SVGGElement>(null)
  const sea = useRef<SVGGElement>(null)
  const backSea = useRef<SVGGElement>(null)
  const starfish = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = t - revealAt
    const march = answering ? 1 - smooth((t - 0.3) / 0.4) : 1
    const walked = answering ? Math.min(t, 0.5) : t

    pebbles.current?.setAttribute('transform', `translate(${-wrap(walked * 70, 240)} 0)`)
    palms.current.forEach((palm, i) => {
      palm?.setAttribute('transform', `translate(${wrap(250 + i * 800 - walked * 28, 2400) - 400} 706) scale(${i === 1 ? 0.82 : 1})`)
    })

    const tide = answering ? smooth((t - 0.35) / 1.1) : 0
    sea.current?.setAttribute('transform', `translate(${wrap(t * 26, 160) - 160} ${(1 - tide) * 110 + Math.sin(t * 1.7) * 3})`)
    backSea.current?.setAttribute('transform', `translate(${-wrap(t * 18, 160)} ${(1 - tide) * 130 + Math.sin(t * 1.4 + 2) * 4})`)
    sea.current?.setAttribute('visibility', tide > 0 ? 'visible' : 'hidden')
    backSea.current?.setAttribute('visibility', tide > 0 ? 'visible' : 'hidden')

    const places = CRABS.map((crab, i) => {
      const enter = answering ? 1 : back((t - 0.05 - (4 - i) * 0.1) / 0.55)
      const step = t * Math.PI * 4 + i * 0.9
      const takeoff = revealAt - 0.68 + i * 0.04
      const air = answering ? clamp((t - takeoff) / (revealAt - takeoff)) : 0
      const crouch = answering ? bump(t, takeoff - 0.3, 0.34) : 0
      const landed = answering && since >= 0
      const surface = landed ? back((since - 0.3 - i * 0.05) / 0.55) : 0

      let y = GROUND + (1 - enter) * 280 - Math.abs(Math.sin(step)) * 9 * march
      if (air > 0) y = mix(GROUND, GROUND + 26, air) - Math.sin(air * Math.PI) * 165
      if (landed) y = mix(GROUND + 26, GROUND + 160, smooth(since / 0.18)) - surface * 174 + Math.sin(t * 2.4 + i * 1.4) * 6 * clamp(surface)
      const x = crab.x + Math.sin(step * 0.5) * 7 * march

      const stretch = bump(t, takeoff, 0.3) * 0.12 - crouch * 0.18 + (answering ? 0 : bump(t, 0.55 + (4 - i) * 0.1, 0.3) * -0.1)
      const tilt = Math.sin(step * 0.5) * 4 * march + (landed ? Math.sin(t * 2 + i * 2) * 4 : air * (1 - air) * 24)
      crabs.current[i]?.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${crab.s * (1 - stretch * 0.6)} ${crab.s * (1 + stretch)})`)

      ;[-1, 1].forEach((side, s) => {
        const k = i * 2 + s
        const lift = Math.max(0, Math.sin(step + s * Math.PI)) * march
        const kick = air > 0 && !landed ? Math.sin(t * 30 + s * 3) * 7 : 0
        legs.current[k]?.setAttribute('transform', `translate(0 ${-lift * 11}) rotate(${side * -lift * 5 + kick} ${side * 50} -50)`)

        const pump = Math.sin(step + s * Math.PI) * 11 * march
        const cheer = landed ? clamp(surface) * (22 + Math.sin(t * 6 + i + s * 2.5) * 16) : smooth(air * 3) * 30
        claws.current[k]?.setAttribute('transform', `rotate(${side * (pump - cheer)} ${side * 62} -74)`)
      })

      const blink = (t + i * 1.37) % 4.1 < 0.13
      const happy = answering && since > 0.55 && i !== HATLESS
      open.current[i]?.setAttribute('visibility', happy || blink ? 'hidden' : 'inherit')
      shut.current[i]?.setAttribute('visibility', happy || blink ? 'inherit' : 'hidden')
      const puzzled = answering && i === HATLESS && since > 1
      const lookX = puzzled ? -7 : answering ? 0 : 5 + Math.sin(t * 0.7 + i) * 2
      const lookY = puzzled ? -7 : answering && t > 0.5 && !landed ? (air > 0.5 ? 7 : 5) : 0
      pupils.current[i]?.setAttribute('transform', `translate(${lookX} ${lookY})`)
      const gaping = air > 0 && since < 0.55
      smiles.current[i]?.setAttribute('visibility', gaping || puzzled ? 'hidden' : 'inherit')
      gapes.current[i]?.setAttribute('visibility', gaping || puzzled ? 'inherit' : 'hidden')
      gapes.current[i]?.setAttribute('transform', puzzled ? 'translate(0 -18) scale(0.55)' : '')

      rings.current[i]?.setAttribute('visibility', landed && since > 0.2 ? 'visible' : 'hidden')

      const splash = splashes.current[i]
      const p = answering ? clamp(since / 0.75) : 0
      splash?.setAttribute('transform', `translate(${crab.x} ${SEA + 8}) scale(${(0.7 + p * 0.7) * crab.s} ${Math.sin(p * Math.PI) * 1.35 * crab.s})`)
      splash?.setAttribute('visibility', p > 0 && p < 1 ? 'visible' : 'hidden')

      return { x, y, tilt, stretch }
    })

    const head = (i: number, height: number) => {
      const { x, y, tilt, stretch } = places[i]!
      const h = height * CRABS[i]!.s * (1 + stretch)
      const a = (tilt * Math.PI) / 180
      return { x: x + Math.sin(a) * h, y: y - Math.cos(a) * h, tilt }
    }

    const slipCycle = (t + 2) % 5.5
    const slip = answering ? 0 : back(slipCycle / 0.35) * (1 - smooth((slipCycle - 1.5) / 0.25))

    CRABS.forEach((crab, i) => {
      const home = head(i, 118)
      let { x, y, tilt } = home
      let size = crab.s
      if (i === LITTLE) {
        size = 0.96
        x += slip * 20
        y += slip * 16
        tilt += slip * 34
      }
      const landsAt = i === HATLESS ? 1.65 : 0.95 + i * 0.1
      if (answering && since >= 0) {
        const fall = clamp(since / landsAt)
        const target = i === HATLESS ? head(LITTLE, 180) : home
        const from = { x: crab.x, y: GROUND + 26 - 118 * crab.s }
        x = mix(from.x, target.x, smooth(fall))
        y = mix(from.y, target.y, fall * fall) - Math.sin(fall * Math.PI) * (i === HATLESS ? 150 : 110)
        tilt = target.tilt + Math.sin(fall * Math.PI * 2) * 24 * (1 - fall * 0.5)
        if (i === HATLESS) {
          size = mix(crab.s, 0.82, fall)
          tilt += fall >= 1 ? 8 + Math.sin(t * 3) * 7 : 0
        }
      }
      const squash = answering ? bump(since, landsAt, 0.3) * 0.25 : 0
      hats.current[i]?.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${size * (1 + squash)} ${size * (1 - squash)})`)
    })

    const perch = head(HATLESS, 146)
    const pop = answering ? back((since - 0.75) / 0.4) : 0
    starfish.current?.setAttribute('transform', `translate(${perch.x} ${perch.y}) rotate(${perch.tilt - 10}) scale(${pop * 0.8})`)
    starfish.current?.setAttribute('visibility', pop > 0 ? 'visible' : 'hidden')
  }, answering ? 6 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id={clip}>
        <rect x={-640} y={-200} width={2880} height={936} />
      </clipPath>

      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => { palms.current[i] = el }} fill="#493379">
          <path d="M -12 0 Q -6 -90 26 -170 L 44 -164 Q 14 -86 16 0 Z" />
          <path d="M 35 -172 Q -20 -232 -88 -158 Q -26 -186 35 -172 Z" />
          <path d="M 35 -172 Q 92 -236 156 -162 Q 94 -188 35 -172 Z" />
          <path d="M 35 -172 Q -46 -172 -52 -96 Q -6 -156 35 -172 Z" />
          <path d="M 35 -172 Q 112 -174 116 -100 Q 76 -158 35 -172 Z" />
          <path d="M 35 -172 Q 2 -246 58 -258 Q 74 -214 35 -172 Z" />
          <path d="M -120 4 Q -20 -52 130 4 Z" />
        </g>
      ))}

      <path d="M -640 692 Q 800 672 2240 692 L 2240 736 L -640 736 Z" fill="#c98a5c" />
      <path d="M -640 692 Q 800 672 2240 692" fill="none" stroke="#f0c48a" strokeWidth={7} />
      <g ref={pebbles}>
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i} transform={`translate(${-500 + i * 240} 0)`}>
            <ellipse cx={20} cy={716} rx={12} ry={6} fill="#f0c48a" />
            <ellipse cx={92} cy={724} rx={7} ry={4} fill="#a86c4a" />
            <path d="M 150 722 q 14 -24 28 0 Z" fill="#fff4df" />
            <ellipse cx={204} cy={710} rx={8} ry={4} fill="#a86c4a" />
          </g>
        ))}
      </g>

      <g clipPath={`url(#${clip})`}>
        <g ref={backSea} visibility="hidden">
          <path d={`${wave(SEA - 16, 24)} L 2400 760 L -640 760 Z`} fill="#7b8fdc" />
        </g>

        {CRABS.map((crab, i) => (
          <g key={crab.x} ref={(el) => { crabs.current[i] = el }} transform={`translate(${crab.x} 1100)`} strokeLinecap="round" strokeLinejoin="round">
            {[-1, 1].map((side, s) => (
              <g key={side} ref={(el) => { legs.current[i * 2 + s] = el }}>
                <g transform={`scale(${side} 1)`} fill="none">
                  <path d={LEGS.join(' ')} stroke="#fff4df" strokeWidth={21} />
                  <path d={LEGS.join(' ')} stroke="#d63743" strokeWidth={13} />
                </g>
              </g>
            ))}
            {[-1, 1].map((side, s) => (
              <g key={side} ref={(el) => { claws.current[i * 2 + s] = el }}>
                <g transform={`scale(${side} 1)`}>
                  <path d="M 62 -74 Q 98 -74 104 -112" fill="none" stroke="#fff4df" strokeWidth={28} />
                  <path d="M 62 -74 Q 98 -74 104 -112" fill="none" stroke="#d63743" strokeWidth={19} />
                  <g transform="translate(108 -134)">
                    <path d={CLAW} fill="#ec4a45" stroke="#fff4df" strokeWidth={5} />
                    <path d="M -15 6 Q -20 -16 -4 -28" fill="none" stroke="#ff8a72" strokeWidth={7} />
                  </g>
                </g>
              </g>
            ))}

            {[-1, 1].map((side) => (
              <g key={side}>
                <path d={`M ${side * 36} -106 L ${side * 58} -146`} stroke="#fff4df" strokeWidth={21} />
                <path d={`M ${side * 36} -106 L ${side * 58} -146`} stroke="#d63743" strokeWidth={13} />
              </g>
            ))}
            <path d="M -80 -66 C -80 -108 -44 -122 0 -122 C 44 -122 80 -108 80 -66 C 80 -32 46 -18 0 -18 C -46 -18 -80 -32 -80 -66 Z" fill="#ec4a45" stroke="#fff4df" strokeWidth={5} />
            <path d="M -70 -46 Q 0 -18 70 -46 Q 56 -22 0 -22 Q -56 -22 -70 -46 Z" fill="#c22f3f" />
            <path d="M -62 -84 Q -54 -102 -32 -108" fill="none" stroke="#ff8a72" strokeWidth={10} />
            <ellipse cx={-48} cy={-58} rx={12} ry={7} fill="#ff8a72" />
            <ellipse cx={48} cy={-58} rx={12} ry={7} fill="#ff8a72" />
            <path ref={(el) => { smiles.current[i] = el }} d="M -24 -62 Q 0 -38 24 -62" fill="none" stroke="#1d1238" strokeWidth={7} />
            <path ref={(el) => { gapes.current[i] = el }} d="M -22 -64 Q 0 -70 22 -64 Q 16 -34 0 -34 Q -16 -34 -22 -64 Z" fill="#1d1238" visibility="hidden" />

            {[-1, 1].map((side) => (
              <circle key={side} cx={side * 60} cy={-154} r={23} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
            ))}
            <g ref={(el) => { open.current[i] = el }}>
              <g ref={(el) => { pupils.current[i] = el }}>
                {[-1, 1].map((side) => (
                  <g key={side} transform={`translate(${side * 60} -154)`}>
                    <circle r={11} fill="#1d1238" />
                    <circle cx={4} cy={-4} r={4} fill="#fff4df" />
                  </g>
                ))}
              </g>
            </g>
            <path ref={(el) => { shut.current[i] = el }} d="M -72 -150 Q -60 -167 -48 -150 M 48 -150 Q 60 -167 72 -150" fill="none" stroke="#1d1238" strokeWidth={6} visibility="hidden" />

            <g ref={(el) => { rings.current[i] = el }} fill="none" visibility="hidden">
              <path d="M -90 -58 C -96 -14 96 -14 90 -58" stroke="#1d1238" strokeWidth={36} />
              <path d="M -90 -58 C -96 -14 96 -14 90 -58" stroke={crab.ring} strokeWidth={28} />
              <path d="M -90 -58 C -96 -14 96 -14 90 -58" stroke="#fff4df" strokeWidth={28} strokeDasharray="28 34" strokeDashoffset={-18} strokeLinecap="butt" />
            </g>
          </g>
        ))}

        <g ref={sea} visibility="hidden">
          <path d={`${wave(SEA + 6, 20)} L 2400 760 L -640 760 Z`} fill="#5670d2" />
          <path d={wave(SEA + 6, 20)} fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d={`M ${-560 + i * 172} ${SEA + 34 + (i % 3) * 9} q 24 -10 48 0`} fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
      </g>

      {CRABS.map((crab, i) => (
        <g key={crab.x} ref={(el) => { splashes.current[i] = el }} fill="#fff4df" visibility="hidden">
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M 40 0 Q 70 -20 108 -82 Q 112 -30 92 0 Z" />
              <ellipse cx={62} cy={-92} rx={10} ry={19} transform="rotate(30 62 -92)" />
              <ellipse cx={126} cy={-54} rx={9} ry={16} transform="rotate(58 126 -54)" />
              <circle cx={30} cy={-132} r={9} />
              <circle cx={110} cy={-120} r={7} fill="#8fa8ff" />
            </g>
          ))}
        </g>
      ))}

      <g ref={starfish} visibility="hidden">
        <path d="M 0 -48 L 13 -19 L 45 -15 L 21 7 L 28 38 L 0 22 L -28 38 L -21 7 L -45 -15 L -13 -19 Z" fill="#ffb443" stroke="#ffb443" strokeWidth={13} strokeLinejoin="round" />
        <path d="M 0 -34 L 0 -20 M 30 -10 L 17 -5 M -30 -10 L -17 -5" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
      </g>

      {CRABS.map((crab, i) => (
        <g key={crab.x} ref={(el) => { hats.current[i] = el }} transform={`translate(${crab.x} 1100)`} stroke="#fff4df" strokeLinejoin="round">
          <path d="M -28 0 C -28 -44 -18 -86 6 -92 C 26 -96 40 -88 44 -72 C 32 -76 24 -70 20 -58 C 27 -38 29 -18 29 0 Z" fill="#d13a60" strokeWidth={4} />
          <path d="M -12 -20 Q -11 -54 5 -70" fill="none" stroke="#f0587c" strokeWidth={8} strokeLinecap="round" />
          <rect x={-34} y={-9} width={68} height={20} rx={10} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
          <circle cx={43} cy={-73} r={13} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
        </g>
      ))}
    </svg>
  )
}
