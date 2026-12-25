import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.7, 0.03, 400, 1600)
    ;[0, 3, 0, 3, 0, 3].forEach((d, i) => pluck(v, d, 0.45 + i * 0.3, 0.08 + i * 0.008))
    musicBox(v, 8, 1.95, 0.05)
  },
  answer: (v) => {
    ;[0, 3, 1, 4, 2, 5, 3, 6].forEach((d, i) => pluck(v, d, 0.15 + i * 0.19, 0.06 + i * 0.008))
    air(v, revealAt - 0.6, 0.65, 0.045, 300, 2400)
    pluck(v, -5, revealAt, 0.1)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.07))
    pad(v, [-5, -2, 0], revealAt, 0.022, 2.2)
    ;[10, 12, 13, 15].forEach((d, i) => musicBox(v, d, revealAt + 0.3 + i * 0.17, 0.055))
    ;[2, 4, 2, 4].forEach((d, i) => pluck(v, d, revealAt + 1.3 + i * 0.12, 0.08 - i * 0.012))
  },
}

const DECK = 628
const OMEGA = 4.4

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

const WALKERS = [
  { x: 215, size: 1.05, skin: '#f2c29b', coat: '#f0587c', shade: '#d13a60' },
  { x: 480, size: 1.05, skin: '#35245f', coat: '#1d1238', shade: '#1d1238' },
  { x: 752, size: 1.12, skin: '#a8704f', coat: '#fff4df', shade: '#e8d6b4' },
  { x: 1032, size: 1, skin: '#d99a73', coat: '#4cc9b0', shade: '#2f9c86' },
  { x: 1300, size: 0.92, skin: '#f2c29b', coat: '#8fa8ff', shade: '#6c82d6' },
]
const PENGUIN = 1
const CHEF = 2
const GRAN = 3
const KID = 4

const DAMPERS = [200, 600, 1000, 1400]
const PIERS = [400, 800, 1200]
const DECK_X = Array.from({ length: 61 }, (_, i) => -400 + i * 40)
const POSTS = Array.from({ length: 27 }, (_, i) => -360 + i * 90)

const BURSTS = [
  { x: 95, y: 480, colour: '#ffb443', delay: 0 },
  { x: 1500, y: 470, colour: '#4cc9b0', delay: 0.25 },
  { x: 350, y: 455, colour: '#f0587c', delay: 0.55 },
  { x: 1170, y: 450, colour: '#fff4df', delay: 0.8 },
  { x: 615, y: 440, colour: '#8fa8ff', delay: 1.15 },
  { x: 895, y: 445, colour: '#ffb443', delay: 1.4 },
]

export default function WobblyBridgeScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const deck = useRef<(SVGPathElement | null)[]>([])
  const rail = useRef<SVGPathElement>(null)
  const posts = useRef<SVGPathElement>(null)
  const walkers = useRef<(SVGGElement | null)[]>([])
  const feet = useRef<(SVGGElement | null)[]>([])
  const arms = useRef<(SVGGElement | null)[]>([])
  const worried = useRef<(SVGGElement | null)[]>([])
  const happy = useRef<(SVGGElement | null)[]>([])
  const jelly = useRef<SVGGElement>(null)
  const parcel = useRef<SVGGElement>(null)
  const dampers = useRef<(SVGGElement | null)[]>([])
  const wobbles = useRef<SVGGElement>(null)
  const bursts = useRef<(SVGGElement | null)[]>([])
  const water = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const fixed = since >= 0
    const amp = fixed
      ? 0.5 * Math.exp(-since * 7) * Math.cos(since * 34)
      : answering
        ? 1 + 0.65 * smooth(span(t, 0.2, 1.7))
        : smooth(span(t, 0.4, 1.6))
    const swing = Math.sin(t * OMEGA)
    const lean = fixed ? 0 : swing * amp
    const shift = (fixed ? amp : lean) * 18
    const deckY = (x: number) => DECK + Math.sin(((x - 400) * Math.PI) / 400) * (fixed ? amp : lean) * 17

    const line = (lift: number) => DECK_X.map((x, i) => `${i ? 'L' : 'M'}${x + shift} ${(deckY(x) + lift).toFixed(1)}`).join('')
    const deckLine = line(14)
    deck.current.forEach((el) => el?.setAttribute('d', deckLine))
    rail.current?.setAttribute('d', line(-62))
    posts.current?.setAttribute('d', POSTS.map((x) => `M${x + shift} ${deckY(x)}v-62`).join(''))

    WALKERS.forEach((w, i) => {
      const pop = answering ? 1 : back(span(t, 0.05 + i * 0.1, 0.6 + i * 0.1))
      const hopAge = since - 0.08 - i * 0.07
      const hop = hopAge > 0 ? Math.abs(Math.sin(hopAge * 6)) * (30 * Math.exp(-hopAge * 1.1) + 5) : 0
      const tilt = lean * (i === PENGUIN ? 13 : 10)
      walkers.current[i]?.setAttribute(
        'transform',
        `translate(${w.x + shift} ${deckY(w.x) - hop}) rotate(${tilt}) scale(${w.size * pop})`,
      )
      ;[-1, 1].forEach((side, s) => {
        const lift = Math.max(0, -side * lean) * 18
        feet.current[i * 2 + s]?.setAttribute('transform', `translate(${side * (18 + lift * 0.4)} ${-lift})`)
        const cheer = fixed ? back(span(hopAge, 0, 0.4)) : 0
        const flail = -lean * 24 * side - (amp > 1 && !fixed ? (amp - 1) * 22 * Math.abs(Math.sin(t * 13 + i)) : 0)
        const raise = fixed ? -52 * cheer + Math.sin(since * 7 + i + s) * 7 * cheer : flail
        arms.current[i * 2 + s]?.setAttribute('transform', `translate(${side * 30} -92) scale(${side} 1) rotate(${raise})`)
      })
      const relieved = since > 0.05 + i * 0.07
      worried.current[i]?.setAttribute('opacity', relieved ? '0' : '1')
      happy.current[i]?.setAttribute('opacity', relieved ? '1' : '0')
    })

    // The jelly never gets the message
    const jiggle = fixed
      ? Math.sin(since * 12) * (9 + 17 * Math.exp(-since * 0.9))
      : Math.sin(t * OMEGA - 1.3) * amp * 17
    const squish = fixed ? Math.sin(since * 24) * (0.03 + 0.08 * Math.exp(-since * 1.5)) : Math.sin(t * OMEGA * 2) * amp * 0.05
    jelly.current?.setAttribute('transform', `translate(0 -42) skewX(${jiggle}) scale(${1 - squish} ${1 + squish})`)

    const slide = fixed ? 0 : Math.sin(t * OMEGA - 0.8) * amp
    parcel.current?.setAttribute('transform', `translate(${slide * 20} -173) rotate(${slide * 12})`)

    DAMPERS.forEach((x, i) => {
      const p = answering ? span(t, revealAt - 0.55 + i * 0.05, revealAt - 0.1 + i * 0.05) : 0
      const drop = (1 - (p > 0 ? back(p) : 0)) * 320
      const el = dampers.current[i]
      el?.setAttribute('transform', `translate(${x + shift * p} ${deckY(x) + 28 + drop})`)
      el?.setAttribute('opacity', p > 0 ? '1' : '0')
    })

    wobbles.current?.setAttribute('opacity', String(fixed ? 0 : clamp(Math.abs(lean) * 1.1)))
    wobbles.current?.setAttribute('transform', `translate(${lean * 22} 0)`)
    water.current?.setAttribute('transform', `translate(${Math.sin(t * 0.8) * 24} 0)`)

    BURSTS.forEach((b, i) => {
      const age = since - b.delay * 0.6
      const p = age < 0 ? -1 : (age % 2.2) / 1.6
      const el = bursts.current[i]
      if (p < 0 || p > 1) return el?.setAttribute('opacity', '0')
      el?.setAttribute('transform', `translate(${b.x} ${b.y + p * p * 24}) scale(${0.2 + 0.8 * (1 - (1 - p) ** 3)})`)
      el?.setAttribute('opacity', String((1 - p * p) * (age < 2.2 ? 1 : 0.7)))
    })
  }, answering ? 4 : 2.1)

  const arm = (i: number, s: number, colour: string, hand: string) => (
    <g ref={(el) => { arms.current[i * 2 + s] = el }}>
      <path d="M0 0L46 6" stroke={colour} strokeWidth={22} strokeLinecap="round" />
      <circle cx={54} cy={7} r={12} fill={hand} />
    </g>
  )

  const face = (i: number, y: number) => (
    <>
      <g ref={(el) => { worried.current[i] = el }}>
        <circle cx={-13} cy={y} r={9} fill="#fff4df" />
        <circle cx={13} cy={y} r={9} fill="#fff4df" />
        <circle cx={-13} cy={y + 1} r={4.5} fill="#1d1238" />
        <circle cx={13} cy={y + 1} r={4.5} fill="#1d1238" />
        {i !== PENGUIN && <ellipse cy={y + 21} rx={8} ry={9} fill="#1d1238" />}
      </g>
      <g ref={(el) => { happy.current[i] = el }} opacity={0} fill="none" stroke={i === PENGUIN ? '#fff4df' : '#1d1238'} strokeWidth={5.5} strokeLinecap="round">
        <path d={`M-21 ${y + 2}q8 -11 16 0M5 ${y + 2}q8 -11 16 0`} />
        {i !== PENGUIN && <path d={`M-13 ${y + 17}q13 15 26 0`} />}
      </g>
      <circle cx={-24} cy={y + 14} r={6} fill="#f0587c" opacity={0.65} />
      <circle cx={24} cy={y + 14} r={6} fill="#f0587c" opacity={0.65} />
    </>
  )

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {BURSTS.map((b, i) => (
        <g key={i} ref={(el) => { bursts.current[i] = el }} opacity={0} stroke={b.colour} strokeLinecap="round">
          {Array.from({ length: 10 }, (_, k) => (
            <g key={k} transform={`rotate(${k * 36})`}>
              <path d="M0 -38V-68" strokeWidth={11} />
              <path d="M0 -88v-1" strokeWidth={10} />
            </g>
          ))}
        </g>
      ))}

      <rect x={-500} y={716} width={2600} height={260} fill="#35245f" />
      <g ref={water} stroke="#8fa8ff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.55}>
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M${-360 + i * 190} ${i % 2 ? 733 : 722}q22 -12 44 0t44 0`} />
        ))}
      </g>

      {PIERS.map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d={`M-26 ${DECK + 24}H26L40 730H-40Z`} fill="#493379" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <path d={`M6 ${DECK + 28}H24L36 726H14Z`} fill="#35245f" />
          <rect x={-52} y={720} width={104} height={16} rx={8} fill="#8fa8ff" />
        </g>
      ))}

      {DAMPERS.map((x, i) => (
        <g key={x} ref={(el) => { dampers.current[i] = el }} opacity={0}>
          <rect x={-12} y={0} width={24} height={60} fill="#fff4df" />
          <path d="M-30 12L30 22L-30 32L30 42L-30 52L30 62" fill="none" stroke="#ffb443" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={-34} y={56} width={68} height={52} rx={16} fill="#4cc9b0" />
          <rect x={10} y={61} width={18} height={42} rx={9} fill="#2f9c86" />
          <rect x={-22} y={65} width={9} height={28} rx={4} fill="#fff4df" opacity={0.7} />
          <rect x={-44} y={-6} width={88} height={18} rx={9} fill="#4cc9b0" stroke="#fff4df" strokeWidth={4} />
        </g>
      ))}

      <path ref={posts} stroke="#8fa8ff" strokeWidth={9} strokeLinecap="round" fill="none" />
      <path ref={rail} stroke="#8fa8ff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path ref={(el) => { deck.current[0] = el }} stroke="#fff4df" strokeWidth={34} />
        <path ref={(el) => { deck.current[1] = el }} stroke="#8fa8ff" strokeWidth={20} />
        <path ref={(el) => { deck.current[2] = el }} stroke="#271a4a" strokeWidth={6} strokeDasharray="1 44" />
      </g>

      {WALKERS.map((w, i) => (
        <g key={i} ref={(el) => { walkers.current[i] = el }} transform="scale(0)">
          {[-1, 1].map((side, s) => (
            <g key={side} ref={(el) => { feet.current[i * 2 + s] = el }}>
              {i === PENGUIN ? (
                <ellipse cx={side * 6} cy={-6} rx={25} ry={10} fill="#ffb443" />
              ) : (
                <>
                  <rect x={-10} y={-52} width={20} height={48} rx={8} fill="#8fa8ff" />
                  <path d="M-16 0v-8q0 -12 16 -12t16 12v8Z" fill="#1d1238" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
                </>
              )}
            </g>
          ))}

          {i === PENGUIN ? (
            <>
              {[0, 1].map((s) => (
                <g key={s} ref={(el) => { arms.current[i * 2 + s] = el }}>
                  <path d="M-6 -14Q40 -8 58 22Q24 30 -6 12Z" fill="#1d1238" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
                </g>
              ))}
              <path d="M0 -158C44 -158 50 -112 50 -82C58 -30 38 -10 0 -10S-58 -30 -50 -82C-50 -112 -44 -158 0 -158Z" fill="#1d1238" stroke="#fff4df" strokeWidth={6} />
              <path d="M0 -120C14 -136 36 -122 30 -96C44 -40 28 -18 0 -18S-44 -40 -30 -96C-36 -122 -14 -136 0 -120Z" fill="#fff4df" />
              {face(i, -122)}
              <path d="M-13 -108Q0 -115 13 -108L0 -93Z" fill="#ffb443" stroke="#ffb443" strokeWidth={5} strokeLinejoin="round" />
              <path d="M-38 -86Q0 -68 38 -86" fill="none" stroke="#f0587c" strokeWidth={16} strokeLinecap="round" />
              <rect x={14} y={-82} width={16} height={38} rx={7} fill="#d13a60" />
            </>
          ) : (
            <>
              {arm(i, 0, w.shade, w.skin)}
              {arm(i, 1, w.shade, w.skin)}
              <path d="M-26 -108Q0 -118 26 -108Q40 -76 42 -42Q0 -30 -42 -42Q-40 -76 -26 -108Z" fill={w.coat} stroke={w.coat} strokeWidth={8} strokeLinejoin="round" />
              <path d="M14 -108Q40 -96 42 -42Q28 -38 14 -37Z" fill={w.shade} />
              {i !== CHEF && [-80, -60].map((y) => <circle key={y} cy={y} r={5} fill="#fff4df" />)}

              {i === 0 && <circle cy={-138} r={36} fill="#8a4b32" />}
              {i === GRAN && (
                <>
                  <circle cy={-180} r={18} fill="#cfc6e8" />
                  <circle cy={-140} r={39} fill="#cfc6e8" />
                </>
              )}
              <circle cy={-136} r={33} fill={w.skin} />
              {face(i, -141)}

              {i === 0 && (
                <>
                  <path d="M-36 -156Q-34 -194 0 -194T36 -156Z" fill="#4cc9b0" />
                  <rect x={-40} y={-166} width={80} height={17} rx={8} fill="#2f9c86" />
                  <circle cy={-197} r={13} fill="#fff4df" />
                  <path d="M-30 -104Q0 -90 30 -104" fill="none" stroke="#ffb443" strokeWidth={15} strokeLinecap="round" />
                </>
              )}
              {i === GRAN && (
                <>
                  <path d="M-32 -153Q-12 -178 4 -168Q22 -176 32 -153Q10 -162 0 -159Q-14 -164 -32 -153Z" fill="#cfc6e8" />
                  <g fill="none" stroke="#35245f" strokeWidth={3.5}>
                    <circle cx={-13} cy={-141} r={12} />
                    <circle cx={13} cy={-141} r={12} />
                  </g>
                </>
              )}
              {i === KID && (
                <>
                  <path d="M-34 -142Q-32 -174 0 -174T34 -142Q14 -160 -4 -155Q-20 -160 -34 -142Z" fill="#8a4b32" />
                  <path d="M-30 -104Q0 -90 30 -104" fill="none" stroke="#f0587c" strokeWidth={15} strokeLinecap="round" />
                  <g ref={parcel}>
                    <rect x={-34} y={-46} width={68} height={46} rx={7} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
                    <rect x={-7} y={-46} width={14} height={46} fill="#f0587c" />
                    <path d="M0 -47C-30 -76 -42 -40 0 -47C42 -40 30 -76 0 -47Z" fill="#f0587c" stroke="#f0587c" strokeWidth={6} strokeLinejoin="round" />
                  </g>
                </>
              )}
              {i === CHEF && (
                <>
                  <path d="M-28 -160Q-52 -172 -38 -192Q-26 -204 -16 -194Q-10 -214 8 -208Q22 -204 20 -194Q44 -202 44 -182Q44 -166 28 -160Z" fill="#fff4df" />
                  <rect x={-30} y={-170} width={60} height={18} rx={6} fill="#e8d6b4" />
                  <path d="M-18 -105L0 -93L18 -105L10 -84H-10Z" fill="#f0587c" />
                  <g ref={jelly}>
                    <path d="M-50 0Q-48 -46 -24 -51Q0 -58 24 -51Q48 -46 50 0Z" fill="#f0587c" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
                    <path d="M18 -49Q44 -40 46 -4H24Q30 -30 18 -49Z" fill="#d13a60" />
                    <path d="M-34 -8Q-34 -32 -20 -40" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.75} />
                    <path d="M-2 -56Q-24 -72 -30 -56Q-18 -48 -2 -56ZM2 -56Q24 -72 30 -56Q18 -48 2 -56Z" fill="#4cc9b0" />
                    <circle cy={-59} r={7} fill="#d13a60" stroke="#fff4df" strokeWidth={3} />
                  </g>
                  <ellipse cy={-38} rx={68} ry={10} fill="#8fa8ff" stroke="#fff4df" strokeWidth={4} />
                  <circle cx={-58} cy={-35} r={12} fill={w.skin} />
                  <circle cx={58} cy={-35} r={12} fill={w.skin} />
                </>
              )}
            </>
          )}
        </g>
      ))}

      <g ref={wobbles} opacity={0} fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round">
        {[96, 348, 615, 892, 1166, 1412].map((x) => (
          <path key={x} d={`M${x - 8} 492q-18 24 0 48M${x + 14} 480q-18 36 0 72`} />
        ))}
      </g>
    </svg>
  )
}
