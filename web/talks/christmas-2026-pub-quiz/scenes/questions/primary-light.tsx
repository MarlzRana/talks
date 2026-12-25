import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.03, 400, 1600)
    pad(v, [-5, -2], 0.2, 0.02, 1.5)
    ;[3, 5, 7].forEach((d, i) => pluck(v, d, 1 + i * 0.35, 0.08))
  },
  answer: (v) => {
    ;[0, 3, 5].forEach((d, i) => {
      pluck(v, -5, 0.35 + i * 0.4, 0.12)
      bell(v, d, 0.37 + i * 0.4, 0.07)
    })
    air(v, 1.5, 0.75, 0.045, 300, 2400)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [0, 3, 5], revealAt, 0.025, 2)
    ;[8, 10, 12, 13, 15].forEach((d, i) => musicBox(v, d, revealAt + 0.15 + i * 0.1, 0.06))
    jingle(v, revealAt, 6, 0.13, 0.03)
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

const SNOW_X = 800
const FLOOR = 726
const RX = 188
const RY = 112

const LAMPS = [
  { x: 235, y: 545, size: 1, rgb: [255, 40, 60], from: [500, 632], to: [718, 622], on: 0.35, peek: 0.9 },
  { x: 1305, y: 545, size: 1, rgb: [45, 90, 255], from: [1100, 632], to: [882, 622], on: 0.75, peek: 2.9 },
  { x: 800, y: 448, size: 0.7, rgb: [40, 230, 90], from: [800, 564], to: [800, 564], on: 1.15, peek: 4.9 },
] as const

const STARS = [
  [505, 472, 0.9], [1095, 468, 0.7], [478, 705, 0.6], [1125, 700, 0.95], [625, 440, 0.55], [985, 442, 0.6],
] as const

const rgb = (c: readonly number[]) => `rgb(${c.map(Math.round).join(' ')})`

export default function PrimaryLightScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const lamps = useRef<(SVGGElement | null)[]>([])
  const barrels = useRef<(SVGGElement | null)[]>([])
  const tops = useRef<(SVGGElement | null)[]>([])
  const bottoms = useRef<(SVGGElement | null)[]>([])
  const lenses = useRef<(SVGEllipseElement | null)[]>([])
  const pupils = useRef<(SVGGElement | null)[]>([])
  const beams = useRef<(SVGPathElement | null)[]>([])
  const pools = useRef<(SVGEllipseElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])
  const snowman = useRef<SVGGElement>(null)
  const body = useRef<SVGGElement>(null)
  const hat = useRef<SVGGElement>(null)
  const leftArm = useRef<SVGGElement>(null)
  const rightArm = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const joyEyes = useRef<SVGPathElement>(null)
  const flat = useRef<SVGPathElement>(null)
  const hopeful = useRef<SVGPathElement>(null)
  const queasy = useRef<SVGPathElement>(null)
  const grin = useRef<SVGPathElement>(null)

  useFrame((t) => {
    const since = t - revealAt
    const merge = answering ? smooth(span(t, 1.55, revealAt)) : 0
    const cycle = t % 6
    const light = [0, 0, 0]
    let gazeX = 0
    let gazeY = 0
    let hope = 0

    LAMPS.forEach((l, i) => {
      const enter = answering ? 1 : back(span(t, 0.05 + i * 0.15, 0.7 + i * 0.15))
      const lit = answering ? span(t, l.on, l.on + 0.3) : 0
      const peek = answering ? 0 : smooth(span(cycle, l.peek, l.peek + 0.2)) * (1 - smooth(span(cycle, l.peek + 1, l.peek + 1.12)))
      const drift = since > 0 ? Math.sin(since * 1.3 + i * 2.1) * 9 * span(since, 0, 1) : 0
      const px = lerp(l.from[0], l.to[0], merge) + (i === 2 ? drift : 0)
      const py = lerp(l.from[1], l.to[1], merge) + (i === 2 ? 0 : drift * 0.5)
      const aimX = answering ? px : SNOW_X
      const aimY = answering ? py : 600
      const aim = Math.atan2(aimY - l.y, aimX - l.x)
      const recoil = answering && t > l.on ? Math.sin((t - l.on) * 22) * Math.exp(-(t - l.on) * 7) : 0
      const bob = Math.sin(t * 1.8 + i * 2) * 3

      lamps.current[i]?.setAttribute('transform', `translate(${l.x} ${l.y + (i === 2 ? bob * 0.4 : 0)}) scale(${l.size * enter})`)
      barrels.current[i]?.setAttribute(
        'transform',
        `rotate(${(aim * 180) / Math.PI}) translate(${-recoil * 16} 0) scale(${1 - recoil * 0.1} ${1 + recoil * 0.12})`,
      )
      const open = answering ? back(lit) : peek * 0.24
      tops.current[i]?.setAttribute('transform', `translate(78 -68) rotate(${-125 * open})`)
      bottoms.current[i]?.setAttribute('transform', `translate(78 68) rotate(${125 * open})`)
      lenses.current[i]?.setAttribute('fill', lit > 0 ? rgb(l.rgb) : peek > 0.1 ? '#fff4df' : '#1d1238')
      pupils.current[i]?.setAttribute('transform', `translate(${Math.cos(aim) * 5} ${Math.sin(aim) * 5})`)

      const dx = Math.cos(aim)
      const dy = Math.sin(aim)
      const lx = l.x + dx * 74 * l.size
      const ly = l.y + dy * 74 * l.size
      const half = 54 * l.size
      const tx = answering ? px : lx + dx * 190
      const ty = answering ? py : ly + dy * 190
      const wide = answering ? 1 / Math.hypot(dy / RX, dx / RY) : 46
      beams.current[i]?.setAttribute(
        'd',
        `M${lx - dy * half} ${ly + dx * half}L${tx - dy * wide} ${ty + dx * wide}L${tx + dy * wide} ${ty - dx * wide}L${lx + dy * half} ${ly - dx * half}Z`,
      )
      beams.current[i]?.setAttribute('fill', answering ? rgb(l.rgb) : '#fff4df')
      beams.current[i]?.setAttribute('opacity', String(answering ? lit * 0.3 : peek * 0.2))

      const grow = lit > 0 ? back(span(t, l.on, l.on + 0.4)) : 0
      pools.current[i]?.setAttribute('transform', `translate(${px} ${py}) scale(${grow})`)

      light[i] = lit * clamp((260 - Math.hypot(px - SNOW_X, py - 600)) / 150)
      if (peek > hope) {
        hope = peek
        gazeX = dx * -6
        gazeY = dy * -6
      }
    })

    const joy = answering && since > 0
    const base = [112, 92, 170]
    const colour = base.map((b, c) =>
      255 - (255 - b) * LAMPS.reduce((keep, l, i) => keep * (1 - (light[i]! * l.rgb[c]!) / 255), 1),
    )
    body.current?.setAttribute('fill', rgb(joy ? [255, 252, 244] : colour))

    const sick = answering && !joy && light[2]! > 0.5
    const squash = joy ? Math.sin(since * 14) * 0.14 * Math.exp(-since * 3.5) : 0
    const hop = joy ? Math.sin(span(since, 0, 0.35) * Math.PI) * 7 : 0
    const lean = sick ? Math.sin(t * 9) * 4 : joy ? Math.sin(since * 2.4) * 3 : Math.sin(t * 1.2) * 1.5
    const enter = answering ? 1 : back(span(t, 0.2, 0.9))
    snowman.current?.setAttribute(
      'transform',
      `translate(${SNOW_X} ${FLOOR - hop}) rotate(${lean}) scale(${enter * (1 + squash)} ${enter * (1 - squash - hope * -0.03)})`,
    )

    const raise = joy ? back(span(since, 0, 0.35)) : 0
    const wave = joy ? Math.sin(since * 6) * 9 : 0
    leftArm.current?.setAttribute('transform', `translate(-28 -116) scale(-1 1) rotate(${lerp(24, -46, raise) + wave})`)
    rightArm.current?.setAttribute('transform', `translate(28 -116) rotate(${lerp(24 - hope * 50, -46, raise) - wave})`)
    const tip = joy ? back(span(since, 0.1, 0.55)) : 0
    hat.current?.setAttribute('transform', `translate(${tip * 17} ${-190 + tip * 4 - Math.sin(span(since, 0, 0.45) * Math.PI) * 9}) rotate(${tip * 20})`)

    const blink = t % 3.7 > 3.55 ? 0.15 : 1
    eyes.current?.setAttribute('transform', `translate(${gazeX * hope} ${-171 + gazeY * hope}) scale(1 ${blink})`)
    eyes.current?.setAttribute('opacity', joy ? '0' : '1')
    joyEyes.current?.setAttribute('opacity', joy ? '1' : '0')
    const mood = joy ? grin : sick ? queasy : (answering ? t > 0.35 : hope > 0.5) ? hopeful : flat
    ;[flat, hopeful, queasy, grin].forEach((m) => m.current?.setAttribute('opacity', m === mood ? '1' : '0'))

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.6 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <rect x={140} y={FLOOR - 4} width={1270} height={18} rx={9} fill="#493379" />

      {[LAMPS[0], LAMPS[1]].map((l) => (
        <g key={l.x} stroke="#8d77c9" strokeWidth={16} strokeLinecap="round" fill="none">
          <path d={`M${l.x} ${l.y + 40}V${FLOOR - 16}M${l.x} ${FLOOR - 52}L${l.x - 54} ${FLOOR - 10}M${l.x} ${FLOOR - 52}L${l.x + 54} ${FLOOR - 10}`} />
          <circle cx={l.x} cy={FLOOR - 52} r={9} fill="#ffb443" stroke="none" />
        </g>
      ))}

      <g style={{ isolation: 'isolate' }}>
        {LAMPS.map((l, i) => (
          <ellipse key={i} ref={(el) => { pools.current[i] = el }} rx={RX} ry={RY} fill={rgb(l.rgb)} transform="scale(0)" style={{ mixBlendMode: 'screen' }} />
        ))}
      </g>

      {LAMPS.map((_, i) => (
        <path key={i} ref={(el) => { beams.current[i] = el }} opacity={0} style={{ mixBlendMode: 'screen' }} />
      ))}

      {LAMPS.map((_, i) => (
        <g key={i} ref={(el) => { lamps.current[i] = el }}>
          <g ref={(el) => { barrels.current[i] = el }}>
            <path d="M-46 -58H56V58H-46Q-84 54 -84 0Q-84 -54 -46 -58Z" fill="#6f58ae" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
            <path d="M-78 18Q-72 52 -44 54H52V26H-40Q-62 26 -78 18Z" fill="#533e8c" />
            <path d="M-58 -34Q-48 -44 -28 -44H34" fill="none" stroke="#a793dd" strokeWidth={11} strokeLinecap="round" />
            <rect x={48} y={-70} width={28} height={140} rx={11} fill="#ffb443" stroke="#fff4df" strokeWidth={6} />
            <ellipse ref={(el) => { lenses.current[i] = el }} cx={76} rx={14} ry={56} fill="#1d1238" />
            {[tops, bottoms].map((flaps, side) => (
              <g key={side} ref={(el) => { flaps.current[i] = el }} transform={`translate(78 ${side ? 68 : -68})`}>
                <rect x={-4} y={side ? -70 : 0} width={24} height={70} rx={8} fill="#8d77c9" stroke="#fff4df" strokeWidth={6} />
              </g>
            ))}
          </g>
          <circle cx={-18} cy={-8} r={17} fill="#fff4df" />
          <circle cx={22} cy={-8} r={17} fill="#fff4df" />
          <g ref={(el) => { pupils.current[i] = el }} fill="#1d1238">
            <circle cx={-18} cy={-8} r={8} />
            <circle cx={22} cy={-8} r={8} />
          </g>
          <path d="M-12 24Q2 34 16 24" fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}

      <g ref={snowman}>
        {[leftArm, rightArm].map((arm, i) => (
          <g key={i} ref={arm} transform={`translate(${i ? 28 : -28} -116)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 0H66M46 0L62 -17M54 0L70 13" stroke="#fff4df" strokeWidth={17} />
            <path d="M0 0H66M46 0L62 -17M54 0L70 13" stroke="#8a5636" strokeWidth={9} />
          </g>
        ))}
        <g ref={body} fill="#705caa" stroke="#1d1238" strokeWidth={7}>
          <circle cy={-50} r={50} />
          <circle cy={-112} r={37} />
          <circle cy={-167} r={31} />
        </g>
        <path d="M22 -86A50 50 0 0 1 8 -5A58 58 0 0 0 22 -86Z" fill="#1d1238" opacity={0.18} />
        <circle cy={-108} r={5} fill="#1d1238" />
        <circle cy={-60} r={6} fill="#1d1238" />
        <circle cy={-36} r={6} fill="#1d1238" />

        <rect x={8} y={-142} width={21} height={52} rx={8} fill="#e08f2a" stroke="#1d1238" strokeWidth={5} transform="rotate(-9 18 -138)" />
        <path d="M-32 -147Q0 -132 32 -147L35 -133Q0 -114 -35 -133Z" fill="#ffb443" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />

        <g ref={eyes} fill="#1d1238" transform="translate(0 -171)">
          <circle cx={-12} r={5.5} />
          <circle cx={12} r={5.5} />
        </g>
        <path ref={joyEyes} d="M-19 -169Q-12 -179 -5 -169M5 -169Q12 -179 19 -169" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" opacity={0} />
        <g fill="none" stroke="#1d1238" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
          <path ref={flat} d="M-9 -150H9" />
          <path ref={hopeful} d="M-12 -153Q0 -143 12 -153" opacity={0} />
          <path ref={queasy} d="M-15 -149Q-10 -155 -5 -149T5 -149T15 -149" opacity={0} />
          <path ref={grin} d="M-16 -155Q0 -153 16 -155Q12 -138 0 -138Q-12 -138 -16 -155Z" fill="#1d1238" opacity={0} />
        </g>
        <path d="M-3 -166L30 -159L-3 -156Z" fill="#ff8a3c" stroke="#1d1238" strokeWidth={3} strokeLinejoin="round" />

        <g ref={hat} transform="translate(0 -190)" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round">
          <rect x={-22} y={-30} width={44} height={32} rx={5} fill="#1d1238" />
          <rect x={-22} y={-10} width={44} height={9} fill="#ffb443" stroke="none" />
          <rect x={-36} y={-3} width={72} height={11} rx={5.5} fill="#1d1238" />
        </g>
      </g>

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
