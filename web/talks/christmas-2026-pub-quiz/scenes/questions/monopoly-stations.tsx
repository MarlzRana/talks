import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    ;[0.05, 0.19, 0.34, 0.51, 0.7, 0.92].forEach((at) => air(v, at, 0.12, 0.05, 700, 400))
    ;[1.3, 1.72].forEach((at, i) => pad(v, [5, 8], at, 0.035, i ? 0.55 : 0.28))
  },
  answer: (v) => {
    ;[3, 5, 7, 8].forEach((d, i) => {
      const at = 0.3 + i * 0.5
      pad(v, [d + 2, d + 5], at, 0.028, 0.3)
      air(v, at, 0.2, 0.035, 900, 400)
      pluck(v, d, at + 0.2, 0.1)
      bell(v, d + 5, at + 0.4, 0.05)
    })
    ;[0, 3, 5, 10].forEach((d) => bell(v, d, revealAt, 0.08))
    pad(v, [-5, 0, 3], revealAt, 0.025, 2.2)
    jingle(v, revealAt, 6, 0.13, 0.03)
  },
}

const RAIL = 712
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

const STATIONS = [
  { x: 250, body: '#f0587c', shade: '#d13a60' },
  { x: 590, body: '#4cc9b0', shade: '#2f9c86' },
  { x: 930, body: '#ffb443', shade: '#e08f2a' },
  { x: 1270, body: '#8fa8ff', shade: '#6c82d6' },
]
const PUFFS = 5

function Wheel({ r }: { r: number }) {
  return (
    <>
      <circle r={r} fill="#1d1238" stroke="#fff4df" strokeWidth={6} />
      <path d={`M${-r + 8} 0H${r - 8}M0 ${-r + 8}V${r - 8}`} stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
      <circle r={7} fill="#fff4df" />
    </>
  )
}

function Cloud() {
  return (
    <g fill="#fff4df">
      <circle r={20} />
      <circle cx={-18} cy={7} r={13} />
      <circle cx={18} cy={6} r={15} />
    </g>
  )
}

function CrossKing() {
  return (
    <g>
      <ellipse cy={14} rx={44} ry={40} fill="#f4bd94" />
      <path d="M-42 -16L-48 -56L-22 -36L0 -60L22 -36L48 -56L42 -16Z" fill="#ffb443" stroke="#1d1238" strokeWidth={6} strokeLinejoin="round" />
      <circle cy={-29} r={6} fill="#f0587c" />
      <path d="M-30 -6L-7 6M30 -6L7 6" stroke="#1d1238" strokeWidth={8} strokeLinecap="round" />
      <circle cx={-17} cy={12} r={6} fill="#1d1238" />
      <circle cx={17} cy={12} r={6} fill="#1d1238" />
      <ellipse cx={-30} cy={28} rx={10} ry={7} fill="#f0587c" />
      <ellipse cx={30} cy={28} rx={10} ry={7} fill="#f0587c" />
      <path d="M-18 46Q0 28 18 46" fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" />
      <path d="M58 -30q12 8 24 0M58 -6q12 -8 24 0M64 -36q8 12 0 24M76 -36q-8 12 0 24" fill="none" stroke="#d13a60" strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

function Bone() {
  const shape = (
    <>
      <circle cx={-62} cy={-17} r={22} />
      <circle cx={-62} cy={17} r={22} />
      <circle cx={62} cy={-17} r={22} />
      <circle cx={62} cy={17} r={22} />
      <rect x={-62} y={-17} width={124} height={34} />
    </>
  )
  return (
    <g transform="rotate(-14)">
      <g fill="#1d1238" stroke="#1d1238" strokeWidth={14}>{shape}</g>
      <g fill="#fffdf7">{shape}</g>
      <path d="M-44 7H44" stroke="#e8d6b4" strokeWidth={9} strokeLinecap="round" />
      <path d="M0 0L-30 -22Q-38 0 -30 20ZM0 0L30 -22Q38 0 30 20Z" fill="#f0587c" stroke="#d13a60" strokeWidth={6} strokeLinejoin="round" />
      <circle r={10} fill="#d13a60" />
    </g>
  )
}

function FenceChurch() {
  return (
    <g>
      <path d="M-4 50V-6L30 -28L64 -6V50Z" fill="#8fa8ff" />
      <path d="M-10 -3L30 -30L70 -3" fill="none" stroke="#493379" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-48} y={-12} width={44} height={62} fill="#6c82d6" />
      <path d="M-54 -10L-26 -46L2 -10Z" fill="#493379" stroke="#493379" strokeWidth={5} strokeLinejoin="round" />
      <path d="M-26 -58V-42M-33 -52H-19" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
      <path d="M-35 16V5A9 9 0 0 1 -17 5V16Z" fill="#ffb443" />
      <circle cx={30} cy={2} r={10} fill="#ffb443" />
      <path d="M-98 28H98M-98 45H98" stroke="#a5683f" strokeWidth={8} strokeLinecap="round" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} transform={`translate(${-91 + i * 26} 0)`} d="M-7 54V16L0 7L7 16V54Z" fill="#d99a62" stroke="#8a5230" strokeWidth={4} strokeLinejoin="round" />
      ))}
    </g>
  )
}

function LiverPool() {
  return (
    <g>
      <rect x={-102} y={6} width={204} height={48} rx={12} fill="#6c82d6" />
      <path d="M-50 24C-60 -18 -28 -50 10 -46C47 -42 68 -20 60 -8C54 2 32 -4 18 10C6 26 -20 38 -50 24Z" fill="#a8453f" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
      <path d="M-36 -22Q-20 -38 2 -37" fill="none" stroke="#e58a7d" strokeWidth={7} strokeLinecap="round" />
      <path d="M-34 -15H20" stroke="#1d1238" strokeWidth={5} />
      <circle cx={-22} cy={-15} r={11} fill="#fff4df" stroke="#2f9c86" strokeWidth={5} />
      <circle cx={8} cy={-15} r={11} fill="#fff4df" stroke="#2f9c86" strokeWidth={5} />
      <circle cx={-21} cy={-14} r={4} fill="#1d1238" />
      <circle cx={9} cy={-14} r={4} fill="#1d1238" />
      <path d="M-18 1Q-7 13 5 1" fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
      <path d="M-102 16q17 -12 34 0t34 0t34 0t34 0t34 0t34 0V42Q102 54 90 54H-90Q-102 54 -102 42Z" fill="#8fa8ff" />
      <path d="M-102 16q17 -12 34 0t34 0t34 0t34 0t34 0t34 0M-76 34q10 -7 20 0t20 0M14 40q10 -7 20 0t20 0" fill="none" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
      <path d="M66 36V-24Q66 -40 76 -40T86 -28M88 36V-24Q88 -40 98 -40M66 -8H88M66 8H88" fill="none" stroke="#35245f" strokeWidth={6} strokeLinecap="round" />
      <path d="M-72 -10L-84 -26M-78 2L-96 -6" stroke="#6c82d6" strokeWidth={7} strokeLinecap="round" />
    </g>
  )
}

const PICTURES = [CrossKing, Bone, FenceChurch, LiverPool]

export default function MonopolyStationsScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const trains = useRef<(SVGGElement | null)[]>([])
  const wheels = useRef<(SVGGElement | null)[]>([])
  const rods = useRef<(SVGRectElement | null)[]>([])
  const puffs = useRef<(SVGGElement | null)[]>([])
  const bursts = useRef<(SVGGElement | null)[]>([])
  const signs = useRef<(SVGGElement | null)[]>([])
  const marks = useRef<(SVGGElement | null)[]>([])
  const pictures = useRef<(SVGGElement | null)[]>([])
  const stars = useRef<(SVGPathElement | null)[]>([])

  useFrame((t) => {
    STATIONS.forEach((s, i) => {
      // All four roll in together, so the leading engines puff past the earlier platforms
      const away = answering ? 0 : (1 - span(t, 0, 1.1 + i * 0.05)) ** 3
      const shunt = Math.sin(t * 1.3 + i * 1.6) * 9 * (answering ? 1 : span(t, 1.1, 2))
      const x = s.x - away * 1900 + shunt

      const toot = 0.3 + i * 0.5
      const since = answering ? t - toot : -1
      const cheer = answering ? t - revealAt - 0.25 : -1
      const idle = answering ? -1 : (t - 1.3 - i * 0.16) % 7
      const hop = (age: number, height: number) => (age > 0 && age < 0.4 ? Math.sin((age / 0.4) * Math.PI) * height : 0)
      const lift = hop(since, 24) + hop(cheer, 16) + (t > 1.2 ? hop(idle, 10) : 0)
      const squash = since > 0.4 ? Math.sin((since - 0.4) * 22) * 0.07 * Math.exp(-(since - 0.4) * 6) : 0
      const chug = Math.abs(Math.sin(t * 5 + i)) * 2
      trains.current[i]?.setAttribute('transform', `translate(${x} ${RAIL - lift - chug}) scale(${1 + squash} ${1 - squash})`)

      const roll = x - s.x
      ;[34, 34, 25].forEach((r, k) => wheels.current[i * 3 + k]?.setAttribute('transform', `rotate(${(roll / r) * 57.3})`))
      rods.current[i]?.setAttribute('transform', `translate(${Math.cos(roll / 34) * 15} ${Math.sin(roll / 34) * 15})`)

      for (let k = 0; k < PUFFS; k++) {
        const p = (t * 0.55 + k / PUFFS + i * 0.13) % 1
        const el = puffs.current[i * PUFFS + k]
        el?.setAttribute('transform', `translate(${x + 80 + p * 36 - away * p * 500} ${RAIL - 178 - lift - p * 92}) scale(${0.45 + p * 0.75})`)
        el?.setAttribute('opacity', String(0.9 * Math.min(1, p * 8) * (1 - p)))
      }

      const age = since > 0 && since < 0.9 ? since / 0.9 : cheer > 0 && cheer < 0.9 ? cheer / 0.9 : -1
      const burst = bursts.current[i]
      burst?.setAttribute('opacity', age < 0 ? '0' : String(1 - age))
      burst?.setAttribute('transform', `translate(${x + 98 + age * 28} ${RAIL - 190 - age * 70}) scale(${0.6 + back(clamp(age * 2)) * 1.1})`)

      const flip = answering ? span(t, toot, toot + 0.4) : 0
      const turned = flip > 0.5
      const width = flip < 0.5 ? Math.cos(flip * Math.PI) : back(clamp((flip - 0.5) * 2))
      const pop = 1 + Math.sin(flip * Math.PI) * 0.1
      const drop = answering ? 1 : back(span(t, 0.1 + i * 0.1, 0.8 + i * 0.1))
      signs.current[i]?.setAttribute(
        'transform',
        `translate(${s.x - 45} ${474 - (1 - drop) * 620}) rotate(${Math.sin(t * 1.1 + i * 2) * 1.2}) scale(${Math.max(0.02, width) * pop} ${pop})`,
      )
      marks.current[i]?.setAttribute('opacity', turned ? '0' : '1')
      marks.current[i]?.setAttribute('transform', `rotate(${Math.sin(t * 2.2 - i * 0.9) * 9}) scale(${1 + 0.07 * Math.sin(t * 3 - i)})`)
      const picture = pictures.current[i]
      picture?.setAttribute('opacity', turned ? '1' : '0')
      picture?.setAttribute('transform', `translate(0 ${Math.sin(t * 2.4 + i * 1.5) * 2.5}) rotate(${Math.sin(t * 1.7 + i) * 2.5})`)
    })

    stars.current.forEach((el, i) => {
      const shown = answering ? back(span(t, revealAt + i * 0.08, revealAt + 0.45 + i * 0.08)) : 0
      const x = i === 0 ? 58 : i === 4 ? 1415 : 35 + i * 340
      el?.setAttribute('transform', `translate(${x} ${i === 0 || i === 4 ? 462 : 392}) scale(${shown * (0.8 + 0.18 * Math.sin(t * 2.6 + i * 1.8))}) rotate(${Math.sin(t + i) * 14})`)
    })
  }, answering ? 4 : 2.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {STATIONS.map((s, i) => (
        <g key={i}>
          <path d={`M${s.x - 130} 500V660M${s.x + 40} 500V660`} stroke="#8fa8ff" strokeWidth={12} />
          <rect x={s.x - 160} y={650} width={310} height={60} fill="#493379" />
          <rect x={s.x - 166} y={642} width={322} height={18} rx={7} fill="#fff4df" />
          <path d={`M${s.x - 150} 669H${s.x + 140}`} stroke="#ffb443" strokeWidth={6} strokeDasharray="22 14" />
        </g>
      ))}

      <path d={`M-400 ${RAIL + 10}H2000`} stroke="#493379" strokeWidth={14} strokeDasharray="14 30" />
      <path d={`M-400 ${RAIL + 2}H2000`} stroke="#8fa8ff" strokeWidth={8} />

      {PICTURES.map((Picture, i) => (
        <g key={i} ref={(el) => { signs.current[i] = el }} transform="translate(0 -300)">
          <rect x={-115} y={-62} width={230} height={124} rx={22} fill="#fff4df" stroke="#ffb443" strokeWidth={10} />
          <g ref={(el) => { marks.current[i] = el }}>
            <text y={32} textAnchor="middle" fontSize={96} fontWeight={800} fill="#35245f">?</text>
          </g>
          {answering && (
            <g ref={(el) => { pictures.current[i] = el }} opacity={0}>
              <Picture />
            </g>
          )}
        </g>
      ))}

      {STATIONS.map((s, i) => (
        <g key={i} ref={(el) => { trains.current[i] = el }} transform={`translate(-600 ${RAIL})`}>
          <rect x={-136} y={-54} width={262} height={24} rx={8} fill="#1d1238" stroke="#fff4df" strokeWidth={5} />
          <path d="M122 -48L144 -12H108Z" fill="#fff4df" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />

          <rect x={-55} y={-122} width={154} height={74} rx={18} fill={s.body} />
          <path d="M-50 -66H96V-62Q96 -48 78 -48H-50Z" fill={s.shade} />
          <path d="M-36 -105H74" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          <path d="M22 -120V-50M62 -120V-50" stroke={s.shade} strokeWidth={9} />
          <rect x={88} y={-127} width={32} height={80} rx={12} fill="#35245f" stroke="#fff4df" strokeWidth={5} />
          <circle cx={120} cy={-95} r={9} fill="#ffb443" stroke="#fff4df" strokeWidth={4} />

          <path d="M66 -120L60 -156H100L94 -120Z" fill="#35245f" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <rect x={52} y={-171} width={56} height={18} rx={8} fill={s.body} stroke="#fff4df" strokeWidth={5} />
          <path d="M-8 -121Q-8 -150 18 -150Q44 -150 44 -121Z" fill="#ffb443" stroke="#fff4df" strokeWidth={4} />
          <rect x={-36} y={-142} width={14} height={22} rx={4} fill="#ffb443" />

          <rect x={-130} y={-150} width={86} height={102} rx={10} fill={s.body} />
          <rect x={-130} y={-72} width={86} height={24} fill={s.shade} />
          <rect x={-113} y={-134} width={52} height={46} rx={12} fill="#1d1238" stroke="#fff4df" strokeWidth={6} />
          <path d="M-103 -100L-83 -124" stroke="#8fa8ff" strokeWidth={7} strokeLinecap="round" />
          <rect x={-143} y={-165} width={112} height={22} rx={10} fill={s.shade} stroke="#fff4df" strokeWidth={5} />

          {[[-84, -34, 34], [-6, -34, 34], [78, -25, 25]].map(([x, y, r], k) => (
            <g key={k} transform={`translate(${x} ${y})`}>
              <g ref={(el) => { wheels.current[i * 3 + k] = el }}>
                <Wheel r={r!} />
              </g>
            </g>
          ))}
          <rect ref={(el) => { rods.current[i] = el }} x={-92} y={-40} width={94} height={12} rx={6} fill="#ffb443" />
        </g>
      ))}

      {Array.from({ length: STATIONS.length * PUFFS }, (_, i) => (
        <g key={i} ref={(el) => { puffs.current[i] = el }} opacity={0}>
          <Cloud />
        </g>
      ))}
      {STATIONS.map((_, i) => (
        <g key={i} ref={(el) => { bursts.current[i] = el }} opacity={0}>
          <Cloud />
        </g>
      ))}

      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)" d="M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z" fill="#ffb443" />
      ))}
    </svg>
  )
}
