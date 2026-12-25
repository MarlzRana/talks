import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck, tone } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

const SOLO_AT = [0.25, 0.7, 1.15, 1.6]
const THROW_AT = revealAt + 0.6
const CRASH_AT = revealAt + 1.5

type Voice = Parameters<typeof air>[0]

const thump = (v: Voice, at: number, volume = 0.12) => tone(v, 82, at, volume, 0.22)
const click = (v: Voice, at: number) => air(v, at, 0.07, 0.07, 2600, 2200, 5)

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    ;[0.6, 0.9, 1.2, 1.5].forEach((at) => click(v, at))
    thump(v, 1.8)
    ;[0, 3, 5].forEach((d, i) => pluck(v, d, 1.8 + i * 0.05, 0.1))
    pluck(v, -5, 1.8, 0.11)
  },
  answer: (v) => {
    ;[3, 5, 7].forEach((d, i) => pluck(v, d, SOLO_AT[0]! + i * 0.09, 0.11))
    ;[-5, -3, -2].forEach((d, i) => pluck(v, d, SOLO_AT[1]! + i * 0.11, 0.14))
    ;[8, 10, 12].forEach((d, i) => pluck(v, d, SOLO_AT[2]! + i * 0.09, 0.09))
    ;[0, 0.13, 0.26].forEach((d) => thump(v, SOLO_AT[3]! + d))
    air(v, SOLO_AT[3]! + 0.3, 0.5, 0.035, 500, 3000)
    thump(v, revealAt, 0.14)
    pad(v, [0, 2, 3, 5], revealAt, 0.03, 1.7)
    ;[5, 7, 8, 10].forEach((d, i) => bell(v, d, revealAt + i * 0.03, 0.09))
    jingle(v, revealAt, 5, 0.13, 0.035)
    air(v, THROW_AT, CRASH_AT - THROW_AT, 0.03, 600, 2600)
    air(v, CRASH_AT, 0.9, 0.05, 7600, 5200, 1.5)
    musicBox(v, 12, CRASH_AT, 0.07)
    thump(v, CRASH_AT)
  },
}

const GROUND = 714
const BEAT = 0.6
const PLAYERS = [220, 520, 820, 1250]
const DRUMS = PLAYERS[3]!

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const bump = (t: number, from: number, length: number) => Math.sin(Math.PI * clamp((t - from) / length))

const INK = '#1d1238'
const CREAM = '#fff4df'

type Refs = React.MutableRefObject<(SVGElement | null)[]>[]

function Face({ i, y, gap, refs: [open, happy, pupils, mouth, grin] }: { i: number; y: number; gap: number; refs: Refs }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g ref={(el) => { open!.current[i] = el }}>
        <circle cx={-gap} r={19} fill={CREAM} stroke={INK} strokeWidth={4} />
        <circle cx={gap} r={19} fill={CREAM} stroke={INK} strokeWidth={4} />
        <g ref={(el) => { pupils!.current[i] = el }}>
          {[-gap, gap].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <circle r={9} fill={INK} />
              <circle cx={3} cy={-3} r={3} fill={CREAM} />
            </g>
          ))}
        </g>
      </g>
      <g ref={(el) => { happy!.current[i] = el }} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" visibility="hidden">
        <path d={`M ${-gap - 15} 5 q 15 -20 30 0 M ${gap - 15} 5 q 15 -20 30 0`} />
      </g>
      <ellipse cx={-gap - 16} cy={28} rx={12} ry={7} fill="#f0587c" opacity={0.75} />
      <ellipse cx={gap + 16} cy={28} rx={12} ry={7} fill="#f0587c" opacity={0.75} />
      <ellipse ref={(el) => { mouth!.current[i] = el }} cy={42} rx={13} ry={7} fill={INK} stroke={CREAM} strokeWidth={3} />
      <path ref={(el) => { grin!.current[i] = el }} d="M -24 30 Q 0 36 24 30 Q 18 62 0 62 Q -18 62 -24 30 Z" fill={INK} stroke={CREAM} strokeWidth={4} strokeLinejoin="round" visibility="hidden" />
    </g>
  )
}

function Neck({ top, pegs, head }: { top: number; pegs: number; head: string }) {
  return (
    <g>
      <rect x={-17} y={top} width={34} height={-150 - top} fill="#8a5240" stroke={CREAM} strokeWidth={4} />
      {Array.from({ length: 5 }, (_, n) => (
        <path key={n} d={`M -15 ${top + 18 + n * 20} h 30`} stroke="#d9b48c" strokeWidth={3} />
      ))}
      {Array.from({ length: pegs }, (_, n) => (
        <g key={n} fill={CREAM}>
          <circle cx={-31} cy={top - 38 + n * (30 / (pegs - 1))} r={pegs > 2 ? 6 : 9} />
          <circle cx={31} cy={top - 38 + n * (30 / (pegs - 1))} r={pegs > 2 ? 6 : 9} />
        </g>
      ))}
      <path d={`M -19 ${top + 4} L -27 ${top - 42} Q 0 ${top - 58} 27 ${top - 42} L 19 ${top + 4} Z`} fill={head} stroke={CREAM} strokeWidth={4} strokeLinejoin="round" />
    </g>
  )
}

const Strings = ({ top, xs }: { top: number; xs: number[] }) => (
  <path d={xs.map((x) => `M ${x} ${top - 8} L ${x} -30`).join(' ')} stroke={CREAM} strokeWidth={2.5} opacity={0.8} />
)

const Bridge = () => <rect x={-30} y={-35} width={60} height={14} rx={7} fill={INK} stroke={CREAM} strokeWidth={3} />

export default function FourBeatlesScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const players = useRef<(SVGGElement | null)[]>([])
  const open = useRef<(SVGElement | null)[]>([])
  const happy = useRef<(SVGElement | null)[]>([])
  const pupils = useRef<(SVGElement | null)[]>([])
  const mouths = useRef<(SVGElement | null)[]>([])
  const grins = useRef<(SVGElement | null)[]>([])
  const faceRefs: Refs = [open, happy, pupils, mouths, grins]
  const spot = useRef<SVGGElement>(null)
  const sticks = useRef<(SVGGElement | null)[]>([])
  const cymbals = useRef<(SVGGElement | null)[]>([])
  const notes = useRef<(SVGGElement | null)[]>([])
  const confetti = useRef<(SVGRectElement | null)[]>([])
  const bulbs = useRef<(SVGCircleElement | null)[]>([])
  const crash = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = t - revealAt
    const after = t - CRASH_AT
    const soloing = answering && since < 0
    const soloist = soloing ? SOLO_AT.reduce((found, at, i) => (t >= at ? i : found), -1) : -1
    const flying = answering && t >= THROW_AT && after < 0
    const flight = clamp((t - THROW_AT) / (CRASH_AT - THROW_AT))
    const stickX = 130 + 30 * flight - Math.sin(flight * Math.PI) * 190
    const stickY = -285 + 30 * flight - Math.sin(flight * Math.PI) * 140

    PLAYERS.forEach((x, i) => {
      const enter = answering ? 1 : back((t - 0.1 - i * 0.16) / 0.55)
      const phaseOffset = i % 2 ? 0.5 : 0
      const beat = (t / BEAT + (i === 3 ? 0 : phaseOffset)) % 1
      const groove = soloing ? 0.25 : 1
      const air = Math.sin(beat * Math.PI)
      const land = Math.max(1 - Math.min(beat, 1 - beat) * 7, 0)
      const solo = answering ? bump(t, SOLO_AT[i]!, 0.5) : 0
      const leap = answering ? bump(t, revealAt - 0.02, 0.7) : 0
      const crouch = answering ? bump(t, revealAt - 0.25, 0.25) : 0
      const startled = answering && i < 3 ? bump(t, CRASH_AT, 0.4) : 0
      const lift = i === 3
        ? solo * 14 + leap * 22
        : air * 14 * groove + solo * 30 + leap * 44 + startled * 26
      const squash = land * 0.05 * groove + crouch * 0.12 - leap * 0.05 + (i === 3 && answering ? bump(t, CRASH_AT, 0.3) * 0.08 : 0)
      const tilt = i === 3
        ? 0
        : Math.sin((t / BEAT) * Math.PI + i * Math.PI) * 4.5 * groove + solo * (i === 1 ? 9 : -9) + leap * (i - 1) * 9
      const size = 0.95 * (1 + solo * 0.05) * enter
      players.current[i]?.setAttribute(
        'transform',
        `translate(${x} ${GROUND - lift}) rotate(${tilt}) scale(${size * (1 + squash * 0.7)} ${size * (1 - squash)})`,
      )

      const proud = answering && ((since > 0 && t < THROW_AT) || (i === 3 && after > 0.15) || solo > 0.3)
      const blink = (t + i * 1.1) % 3.9 < 0.12
      open.current[i]?.setAttribute('visibility', proud || blink ? 'hidden' : 'inherit')
      happy.current[i]?.setAttribute('visibility', proud || blink ? 'inherit' : 'hidden')

      let lookX = Math.sin(t * 0.8 + i * 1.9) > 0 ? 5 : -5
      let lookY = 1
      if (soloist >= 0) lookX = Math.sign(soloist - i) * 6
      if (flying) {
        const dx = DRUMS + stickX - x
        const dy = stickY + 115
        const far = Math.hypot(dx, dy) || 1
        lookX = (dx / far) * 7
        lookY = (dy / far) * 7
      } else if (answering && after >= 0 && after < 1.6 && i < 3) {
        lookX = 7
        lookY = -1
      }
      pupils.current[i]?.setAttribute('transform', `translate(${lookX} ${lookY})`)

      const gawp = flying || (answering && i < 3 && after >= 0 && after < 0.7)
      const singing = solo > 0.1 || (answering && since >= 0 && !gawp)
      grins.current[i]?.setAttribute('visibility', singing ? 'inherit' : 'hidden')
      mouths.current[i]?.setAttribute('visibility', singing ? 'hidden' : 'inherit')
      mouths.current[i]?.setAttribute('rx', `${gawp ? 12 : 13}`)
      mouths.current[i]?.setAttribute('ry', `${gawp ? 15 : 5 + Math.max(Math.sin((t / BEAT) * Math.PI * 2 + i * 1.6), 0) * 7}`)
    })

    const glow = soloist >= 0 ? smooth((t - SOLO_AT[0]!) / 0.2) : 0
    spot.current?.setAttribute('opacity', `${glow}`)
    spot.current?.setAttribute('transform', `translate(${PLAYERS[Math.max(soloist, 0)]} 0) scale(${soloist === 3 ? 1.6 : 1} 1)`)

    sticks.current.forEach((stick, i) => {
      const side = i ? 1 : -1
      const hit = (t / (BEAT / 2) + i) % 2
      const fill = answering && t > SOLO_AT[3]! && t < revealAt
      const raise = fill
        ? Math.abs(Math.sin((t - SOLO_AT[3]!) * 24 + i * 1.57)) * 40
        : soloing ? 30 : hit < 1 ? Math.sin(hit * Math.PI) * 38 : 0
      const cheer = answering ? bump(t, revealAt - 0.02, 0.7) * 60 : 0
      let pose = `translate(${side * 128} -280) scale(${-side} 1) rotate(${32 - raise - cheer})`
      if (i === 1 && flying) pose = `translate(${stickX} ${stickY}) rotate(${flight * -1080 + 148}) translate(-36 0)`
      stick?.setAttribute('transform', pose)
    })

    cymbals.current.forEach((cymbal, i) => {
      const struck = answering && i === 1 && after >= 0 ? Math.exp(-after * 2.2) * Math.sin(after * 22) * 24 : 0
      const together = answering && since >= 0 ? Math.exp(-since * 3) * Math.sin(since * 20) * 12 : 0
      const ride = Math.sin((t / BEAT) * Math.PI * 2 + i * 2) * 2.5
      cymbal?.setAttribute('transform', `translate(${i ? 150 : -150} ${i ? -252 : -215}) rotate(${(i ? 8 : -8) + struck + together + ride})`)
    })

    const burst = answering ? clamp(after / 0.6) : 0
    crash.current?.setAttribute('transform', `translate(${DRUMS + 150} ${GROUND - 244}) scale(${0.5 + back(burst) * 0.6})`)
    crash.current?.setAttribute('opacity', `${burst > 0 ? 1 - smooth((after - 0.45) / 0.4) : 0}`)

    notes.current.forEach((noteShape, i) => {
      const lane = i % 4
      const p = (t * (answering && since > 0 ? 0.42 : 0.3) + i * 0.37) % 1
      const x = [75, 370, 670, 990][lane]! + Math.sin(p * 7 + i) * 18
      noteShape?.setAttribute('transform', `translate(${x} ${620 - p * 180}) rotate(${Math.sin(p * 6 + i) * 14}) scale(${back(p * 4) * 0.9})`)
      const shown = smooth((t - 1) / 0.6) * (soloing ? 0 : 1)
      noteShape?.setAttribute('opacity', `${Math.sin(p * Math.PI) * (answering ? smooth(since / 0.4) : shown)}`)
    })

    confetti.current.forEach((piece, i) => {
      const x = 120 + ((i * 397) % 1360) + (((i * 29) % 11) - 5) * 30 * since
      const y = 705 - (480 + ((i * 83) % 170)) * since + 300 * since * since
      piece?.setAttribute('transform', `translate(${x} ${y}) rotate(${since * 260 + i * 47}) scale(1 ${Math.cos(since * 8 + i)})`)
      piece?.setAttribute('visibility', answering && since >= 0 && y < 712 ? 'visible' : 'hidden')
    })

    bulbs.current.forEach((bulb, i) => {
      const chase = answering && since >= 0 ? 3 : 1
      bulb?.setAttribute('opacity', `${0.55 + 0.45 * Math.sin(t * chase * 2 - i * 0.8)}`)
    })
  }, answering ? 5 : 2.1)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={spot} opacity={0}>
        <path d="M -55 408 L 55 408 L 160 714 L -160 714 Z" fill={CREAM} opacity={0.13} />
        <ellipse cy={712} rx={165} ry={16} fill={CREAM} opacity={0.5} />
      </g>

      <rect x={70} y={712} width={1400} height={24} rx={12} fill="#493379" stroke={CREAM} strokeWidth={4} />
      {Array.from({ length: 29 }, (_, i) => (
        <circle key={i} ref={(el) => { bulbs.current[i] = el }} cx={98 + i * 48} cy={724} r={5} fill="#ffb443" />
      ))}

      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i} ref={(el) => { notes.current[i] = el }} opacity={0} fill={['#ffb443', '#4cc9b0', '#8fa8ff', '#f0587c'][(i + (i > 3 ? 1 : 0)) % 4]}>
          <ellipse cx={-9} cy={16} rx={13} ry={10} transform="rotate(-20 -9 16)" />
          <path d="M -1 16 L -1 -26 Q 22 -20 22 2 Q 14 -10 6 -10 L 6 16 Z" />
        </g>
      ))}

      <g ref={(el) => { players.current[0] = el }} transform="scale(0)">
        <Neck top={-270} pegs={3} head="#b96a32" />
        <path d="M 0 0 C 72 0 108 -30 108 -72 C 108 -108 78 -112 78 -134 C 78 -154 90 -160 86 -184 C 80 -212 40 -218 0 -218 C -40 -218 -80 -212 -86 -184 C -90 -160 -78 -154 -78 -134 C -78 -112 -108 -108 -108 -72 C -108 -30 -72 0 0 0 Z" fill="#ffb443" stroke={CREAM} strokeWidth={7} />
        <path d="M 60 -205 C 92 -180 68 -150 72 -130 C 76 -108 104 -104 102 -70 C 100 -30 66 -8 20 -6 C 62 -24 78 -48 76 -72 C 74 -100 52 -110 54 -134 C 56 -158 76 -180 60 -205 Z" fill="#e08a2e" />
        <path d="M -68 -190 Q -50 -205 -26 -205 M -92 -86 Q -94 -62 -84 -44" fill="none" stroke={CREAM} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
        <circle cy={-175} r={20} fill={INK} stroke="#b96a32" strokeWidth={7} />
        <Strings top={-270} xs={[-9, 0, 9]} />
        <Bridge />
        <Face i={0} y={-118} gap={32} refs={faceRefs} />
      </g>

      <g ref={(el) => { players.current[1] = el }} transform="scale(0)">
        <Neck top={-280} pegs={2} head="#d13a60" />
        <path d="M 0 0 C 58 4 100 -18 100 -64 C 100 -98 72 -106 74 -132 C 76 -160 102 -176 90 -198 C 70 -214 52 -176 30 -172 L -30 -172 C -48 -178 -52 -230 -82 -232 C -108 -220 -82 -166 -76 -134 C -72 -108 -100 -100 -100 -64 C -100 -18 -58 4 0 0 Z" fill="#f0587c" stroke={CREAM} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 96 -66 C 96 -24 56 -4 4 -5 C 46 -16 72 -38 70 -66 C 68 -90 56 -104 58 -128 C 62 -110 96 -100 96 -66 Z" fill="#d13a60" />
        <path d="M -80 -216 Q -88 -196 -72 -166 M -88 -72 Q -90 -46 -74 -30" fill="none" stroke={CREAM} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
        <rect x={-27} y={-166} width={54} height={20} rx={6} fill={INK} stroke={CREAM} strokeWidth={3} />
        <Strings top={-280} xs={[-8, 8]} />
        <Bridge />
        <circle cx={58} cy={-30} r={9} fill={CREAM} />
        <Face i={1} y={-112} gap={31} refs={faceRefs} />
      </g>

      <g ref={(el) => { players.current[2] = el }} transform="scale(0)">
        <Neck top={-264} pegs={3} head="#2f9c86" />
        <path d="M 0 -30 L 112 6 Q 126 8 118 -12 L 84 -92 Q 76 -108 88 -130 L 116 -196 Q 122 -218 100 -208 L 34 -170 L -34 -170 L -100 -208 Q -122 -218 -116 -196 L -88 -130 Q -76 -108 -84 -92 L -118 -12 Q -126 8 -112 6 Z" fill="#4cc9b0" stroke={CREAM} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 6 -36 L 108 -3 L 78 -74 Q 70 -44 6 -36 Z" fill="#2f9c86" />
        <path d="M -104 -194 L -76 -132 M -88 -68 L -104 -30" fill="none" stroke={CREAM} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
        <rect x={-30} y={-164} width={60} height={18} rx={9} fill={CREAM} stroke={INK} strokeWidth={3} />
        <Strings top={-264} xs={[-9, 0, 9]} />
        <Bridge />
        <circle cx={52} cy={-44} r={8} fill="#ffb443" stroke={INK} strokeWidth={3} />
        <circle cx={72} cy={-26} r={8} fill="#ffb443" stroke={INK} strokeWidth={3} />
        <Face i={2} y={-116} gap={31} refs={faceRefs} />
      </g>

      <g ref={(el) => { players.current[3] = el }} transform="scale(0)">
        <path d="M -150 -212 L -150 -40 L -182 0 M -150 -40 L -122 0 M 150 -250 L 150 -40 L 122 0 M 150 -40 L 182 0" fill="none" stroke="#8fa8ff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        {[0, 1].map((i) => (
          <g key={i} ref={(el) => { cymbals.current[i] = el }} transform={`translate(${i ? 150 : -150} ${i ? -252 : -215})`}>
            <ellipse rx={66} ry={14} fill="#ffb443" stroke={CREAM} strokeWidth={5} />
            <ellipse cy={-6} rx={18} ry={7} fill="#e08a2e" />
            <path d="M -48 0 Q -30 -7 -22 -7" fill="none" stroke={CREAM} strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 56} -222) rotate(${side * 9})`}>
            <path d="M -46 -16 L -46 24 Q 0 42 46 24 L 46 -16 Z" fill="#f0587c" stroke={CREAM} strokeWidth={5} strokeLinejoin="round" />
            <ellipse cy={-16} rx={46} ry={12} fill={CREAM} stroke="#8fa8ff" strokeWidth={5} />
          </g>
        ))}
        <path d="M -76 -40 L -112 0 M 76 -40 L 112 0" stroke={CREAM} strokeWidth={11} strokeLinecap="round" />
        <circle cy={-104} r={104} fill="#f0587c" stroke={CREAM} strokeWidth={7} />
        <circle cy={-104} r={80} fill="#ffe6bd" stroke="#d13a60" strokeWidth={8} />
        {Array.from({ length: 8 }, (_, n) => (
          <circle key={n} cx={Math.cos((n * Math.PI) / 4 + 0.39) * 92} cy={-104 + Math.sin((n * Math.PI) / 4 + 0.39) * 92} r={7} fill={CREAM} />
        ))}
        <Face i={3} y={-128} gap={30} refs={faceRefs} />
        {[0, 1].map((i) => (
          <g key={i} ref={(el) => { sticks.current[i] = el }} transform={`translate(${i ? 128 : -128} -280) scale(${i ? -1 : 1} 1) rotate(32)`}>
            <path d="M 0 0 L 70 0" stroke={INK} strokeWidth={15} strokeLinecap="round" />
            <path d="M 0 0 L 70 0" stroke="#f3c98b" strokeWidth={9} strokeLinecap="round" />
            <circle cx={74} r={9} fill={CREAM} stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>

      <g ref={crash} opacity={0} stroke="#ffb443" strokeWidth={9} strokeLinecap="round">
        <path d="M -82 -16 L -120 -30 M -52 -36 L -72 -72 M 0 -40 L 0 -84 M 52 -36 L 72 -72 M 82 -16 L 120 -30" />
      </g>

      {Array.from({ length: 44 }, (_, i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={-7} y={-11} width={14} height={22} rx={3} fill={['#ffb443', '#f0587c', '#4cc9b0', '#8fa8ff', CREAM][i % 5]} visibility="hidden" />
      ))}
    </svg>
  )
}
