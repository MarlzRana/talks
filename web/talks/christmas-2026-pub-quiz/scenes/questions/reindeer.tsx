import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

const HOP = 0.47
const startOf = (i: number) => 0.4 + i * 0.19

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    jingle(v, 0.1, 5, 0.14, 0.03)
    air(v, 0.1, 0.8, 0.03, 400, 1500)
    ;[0, 3, 1, 4, 2].forEach((d, i) => pluck(v, d, 0.7 + i * 0.27 + (i % 2) * 0.07, 0.08))
  },
  answer: (v) => {
    ;[10, 13].forEach((d, i) => musicBox(v, d, 0.1 + i * 0.12, 0.05))
    Array.from({ length: 8 }, (_, i) => pluck(v, i, startOf(i) + HOP, 0.085))
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.065))
    pad(v, [-5, 0, 3], revealAt, 0.02, 2)
    jingle(v, revealAt, 8, 0.13, 0.03)
    ;[-2, -5].forEach((d, i) => pluck(v, d, 3.55 + i * 0.28, 0.1))
  },
}

const FUR = ['#b9784f', '#a9683f', '#c98d5e']
const SCARF = ['#f0587c', '#4cc9b0', '#ffb443', '#8fa8ff']
const DARK = '#3a2233'
const ANTLER = '#eac99a'
const GROUND = 724
const SUNK = 350
const DUCKING = [1, 4, 7, 2, 5, 0, 3, 6]
const DRAW_ORDER = [1, 3, 5, 7, 0, 2, 4, 6]

const lineX = (i: number) => 170 + i * 180
const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const REIN = `M 60 668 Q 110 700 ${lineX(0)} 690 ${Array.from({ length: 7 }, (_, i) => `Q ${lineX(i) + 90} 722 ${lineX(i + 1)} 690`).join(' ')} Q 1490 700 1540 668`

const snow = (y: number) => {
  let d = `M -640 ${y}`
  for (let x = -640; x < 2240; x += 240) d += ` q 60 -14 120 0 t 120 0`
  return `${d} L 2240 960 L -640 960 Z`
}

function Antler() {
  return (
    <path d="M -26 -58 C -40 -92 -68 -96 -72 -146 M -54 -92 L -88 -108 M -68 -116 L -44 -140" />
  )
}

export default function ReindeerScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clip = useId()
  const deer = useRef<(SVGGElement | null)[]>([])
  const eyes = useRef<(SVGGElement | null)[]>([])
  const joy = useRef<(SVGPathElement | null)[]>([])
  const lids = useRef<(SVGGElement | null)[]>([])
  const pupils = useRef<(SVGGElement | null)[]>([])
  const mouths = useRef<(SVGPathElement | null)[]>([])
  const bells = useRef<(SVGGElement | null)[]>([])
  const flakes = useRef<(SVGCircleElement | null)[]>([])
  const rein = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = t - revealAt
    const turn = answering && t > 3.3 ? (t - 3.3) % 7 : -1
    const glare = turn < 0 ? 0 : smooth(turn / 0.4) - smooth((turn - 2.6) / 0.5)

    for (let i = 0; i < 8; i++) {
      const rear = i % 2 === 1
      const clock = answering ? 0 : t
      const d = (clock / 1.7 - DUCKING.indexOf(i) + 10) % 8
      const sink = smooth(d / 0.3) - smooth((d - 3) / 0.3)
      const push = Math.sin(t * 2.7 + i * 1.9)
      const hop = answering ? clamp((t - startOf(i)) / HOP) : 0
      const go = smooth(hop)
      const entered = answering ? 1 : back((t - 0.05 - i * 0.06) / 0.6)

      const huddleX = 800 + (i - 3.5) * 112 + push * 22
      const huddleY = (rear ? 550 : 592) + Math.sin(t * 5.4 + i * 2.3) * 5
      const toss = since > 0 ? Math.sin(Math.PI * clamp((since - i * 0.06) / 0.4)) * 22 : 0
      const breathe = Math.sin(t * 2.2 + i * 0.7) * 3 * go

      const x = mix(huddleX, lineX(i), go)
      const y = mix(huddleY + sink * SUNK, 578, go) - Math.sin(Math.PI * hop) * 46 - toss + breathe + (1 - entered) * SUNK
      const tilt = mix(push * 7 + Math.cos(t * 1.7 + i) * 3, Math.sin(t * 1.5 + i * 0.5) * 2 - glare * 3, go)
      const size = mix(rear ? 0.94 : 1.07, 1, go)
      const landed = answering ? t - startOf(i) - HOP : -1
      const squash = landed > 0 ? Math.sin(landed * 20) * 0.1 * Math.exp(-landed * 7) : Math.abs(push) * 0.04 * (1 - go)
      deer.current[i]?.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${size * (1 + squash)} ${size * (1 - squash)})`)

      const blink = (t + i * 1.37) % 4.1 < 0.12
      const happy = answering && since > 0.05 && since < 1
      eyes.current[i]?.setAttribute('visibility', happy || blink ? 'hidden' : 'inherit')
      joy.current[i]?.setAttribute('visibility', happy || blink ? 'inherit' : 'hidden')
      lids.current[i]?.setAttribute('opacity', `${happy || blink ? 0 : Math.max(glare, i === 4 && glare < 0.1 && go < 0.5 ? 1 : 0)}`)
      const look = go < 0.5 ? (push > 0 ? 6 : -6) : glare * 8
      pupils.current[i]?.setAttribute('transform', `translate(${look} ${glare * 4})`)

      mouths.current[i]?.setAttribute('d', `M -18 ${68 + glare * 7} Q 0 ${82 - glare * 18} 18 ${68 + glare * 7}`)

      const ring = back(landed / 0.35)
      const swing = landed > 0 ? Math.sin(landed * 11) * 30 * Math.exp(-landed * 2) : 0
      bells.current[i]?.setAttribute('transform', `translate(${lineX(i)} 688) rotate(${swing}) scale(${landed > 0 ? ring : 0})`)
    }

    rein.current?.setAttribute('stroke-dashoffset', `${answering ? 1 - smooth((t - 0.8) / 1.4) : 1}`)
    rein.current?.setAttribute('opacity', answering && t > 0.8 ? '1' : '0')

    flakes.current.forEach((flake, i) => {
      const p = (t * (0.04 + (i % 3) * 0.012) + i * 0.137) % 1
      flake?.setAttribute('cx', `${((i * 263) % 1600) + Math.sin(t * 0.8 + i) * 24}`)
      flake?.setAttribute('cy', `${-20 + p * 760}`)
    })
  }, answering ? 5 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id={clip}>
        <rect x={-640} y={-200} width={2880} height={GROUND + 200} />
      </clipPath>

      {Array.from({ length: 22 }, (_, i) => (
        <circle key={i} ref={(el) => { flakes.current[i] = el }} cy={-20} r={3 + (i % 3)} fill="#fff4df" opacity={0.3} />
      ))}


      <g clipPath={`url(#${clip})`}>
        {DRAW_ORDER.map((i) => {
          const fur = FUR[i % 3]!
          const scarf = SCARF[i % 4]!
          return (
            <g key={i} ref={(el) => { deer.current[i] = el }} transform={`translate(0 ${GROUND + SUNK})`}>
              <g fill="none" stroke={ANTLER} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round">
                <Antler />
                <g transform="scale(-1 1)"><Antler /></g>
              </g>
              <path d="M -50 30 C -56 90 -76 120 -76 180 L 76 180 C 76 120 56 90 50 30 Z" fill={fur} stroke="#fff4df" strokeWidth={5} />
              {[-1, 1].map((side) => (
                <g key={side} transform={`scale(${side} 1)`}>
                  <path d="M 46 -30 C 62 -62 88 -62 92 -52 C 90 -30 72 -14 52 -10 Z" fill={fur} stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
                  <path d="M 58 -30 C 66 -46 78 -50 83 -48 C 80 -34 70 -24 60 -22 Z" fill="#f29aa0" />
                </g>
              ))}
              <path d="M 0 -72 C 48 -72 68 -40 62 0 C 59 26 52 36 52 52 C 52 82 30 94 0 94 C -30 94 -52 82 -52 52 C -52 36 -59 26 -62 0 C -68 -40 -48 -72 0 -72 Z" fill={fur} stroke="#fff4df" strokeWidth={5} />
              <path d="M -10 -70 Q -6 -92 8 -86 Q 0 -80 8 -70 Q 18 -82 24 -72 Q 14 -68 12 -64 Z" fill={fur} />
              <ellipse cy={54} rx={46} ry={34} fill="#f4dab5" />
              <ellipse cx={-45} cy={20} rx={11} ry={8} fill="#f0587c" opacity={0.6} />
              <ellipse cx={45} cy={20} rx={11} ry={8} fill="#f0587c" opacity={0.6} />

              <g ref={(el) => { eyes.current[i] = el }}>
                <circle cx={-24} cy={-14} r={17} fill="#fff4df" />
                <circle cx={24} cy={-14} r={17} fill="#fff4df" />
                <g ref={(el) => { pupils.current[i] = el }}>
                  {[-24, 24].map((cx) => (
                    <g key={cx}>
                      <circle cx={cx} cy={-13} r={9} fill={DARK} />
                      <circle cx={cx + 3} cy={-17} r={3} fill="#fff4df" />
                    </g>
                  ))}
                </g>
              </g>
              <g ref={(el) => { lids.current[i] = el }} opacity={0}>
                {[-24, 24].map((cx) => (
                  <g key={cx}>
                    <path d={`M ${cx - 19} -12 A 19 19 0 0 1 ${cx + 19} -12 Z`} fill={fur} />
                    <path d={`M ${cx - 18} -12 H ${cx + 18}`} stroke={DARK} strokeWidth={5} strokeLinecap="round" />
                  </g>
                ))}
              </g>
              <path ref={(el) => { joy.current[i] = el }} d="M -38 -10 Q -24 -28 -10 -10 M 10 -10 Q 24 -28 38 -10" fill="none" stroke={DARK} strokeWidth={7} strokeLinecap="round" visibility="hidden" />

              <ellipse cy={40} rx={22} ry={15} fill={DARK} />
              <ellipse cx={-7} cy={35} rx={7} ry={4} fill="#fff4df" opacity={0.7} />
              <path ref={(el) => { mouths.current[i] = el }} d="M -18 68 Q 0 82 18 68" fill="none" stroke={DARK} strokeWidth={6} strokeLinecap="round" />

              {i === 0 && <path d="M -4 75 Q -2 96 11 93 Q 22 88 16 72 Z" fill="#f0587c" stroke={DARK} strokeWidth={3} />}
              {i === 1 && (
                <g fill="none" stroke="#ffb443" strokeWidth={6}>
                  <circle cx={-24} cy={-14} r={21} />
                  <circle cx={24} cy={-14} r={21} />
                  <path d="M -4 -18 Q 0 -23 4 -18" />
                </g>
              )}
              {i === 2 && (
                <g>
                  <path d="M -44 -52 C -42 -112 42 -112 44 -52 Z" fill="#4cc9b0" />
                  <rect x={-50} y={-62} width={100} height={22} rx={11} fill="#fff4df" />
                  <circle cy={-104} r={16} fill="#fff4df" />
                </g>
              )}
              {i === 3 && [[-30, 50], [-35, 62], [-24, 62], [30, 50], [35, 62], [24, 62]].map(([cx, cy]) => <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={3} fill="#a9683f" />)}
              {i === 5 && (
                <g>
                  <path d="M -62 -24 C -56 -88 56 -88 62 -24" fill="none" stroke="#8fa8ff" strokeWidth={10} />
                  <circle cx={-64} cy={-20} r={20} fill="#f0587c" />
                  <circle cx={64} cy={-20} r={20} fill="#f0587c" />
                </g>
              )}
              {i === 6 && <path d="M -11 74 H 11 V 84 Q 11 90 5 90 Q 0 90 0 84 Q 0 90 -5 90 Q -11 90 -11 84 Z" fill="#fff" stroke={DARK} strokeWidth={3} />}
              {i === 7 && (
                <g>
                  <path d="M 72 -140 V -108" stroke="#fff4df" strokeWidth={3} />
                  <circle cx={72} cy={-92} r={18} fill="#f0587c" stroke="#fff4df" strokeWidth={4} />
                </g>
              )}

              <path d="M -58 88 Q 0 122 58 88 L 64 110 Q 0 148 -64 110 Z" fill={scarf} stroke={scarf} strokeWidth={6} strokeLinejoin="round" />
            </g>
          )
        })}
      </g>

      <g ref={rein} fill="none" strokeLinecap="round" opacity={0} strokeDasharray="1 1">
        <path d={REIN} pathLength={1} stroke="#fff4df" strokeWidth={17} />
        <path d={REIN} pathLength={1} stroke="#d13a60" strokeWidth={10} />
      </g>

      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} ref={(el) => { bells.current[i] = el }} transform="scale(0)">
          <circle cy={18} r={19} fill="#ffb443" stroke="#fff4df" strokeWidth={4} />
          <path d="M -13 20 H 13" stroke="#3a2233" strokeWidth={5} strokeLinecap="round" />
          <circle cy={27} r={4} fill="#3a2233" />
          <circle cx={-7} cy={10} r={5} fill="#fff4df" opacity={0.8} />
        </g>
      ))}

      <path d={snow(GROUND)} fill="#493379" />
      <path d={snow(GROUND).split(' L ')[0]} fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" />
      <path d={snow(GROUND + 34)} fill="#35245f" />
    </svg>
  )
}
