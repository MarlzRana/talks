import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.55, 0.3, 0.035, 3000, 5200)
    ;[-5, -2, -3, -2].forEach((d, i) => pluck(v, d, 0.8 + i * 0.36, 0.11))
    ;[7, 9, 8, 10].forEach((d, i) => musicBox(v, d, 0.98 + i * 0.36, 0.06))
  },
  answer: (v) => {
    air(v, 0.2, 1.9, 0.045, 300, 3200)
    ;[0.25, 0.55, 0.8, 1.02, 1.21, 1.38, 1.53].forEach((at, i) => pluck(v, i, at, 0.08))
    ;[8, 10, 13].forEach((d, i) => musicBox(v, d, 1.6 + i * 0.09, 0.07))
    ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, revealAt, 0.08))
    pad(v, [0, 3, 5], revealAt, 0.03, 2)
    jingle(v, revealAt, 8, 0.14, 0.035)
    ;[8, 10, 12, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.45 + i * 0.16, 0.06))
  },
}

const CX = 765
const CY = 598
const R = 130

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

function arc(r: number, from: number, to: number) {
  const at = (a: number) => `${(Math.cos((a * Math.PI) / 180) * r).toFixed(1)} ${(Math.sin((a * Math.PI) / 180) * r).toFixed(1)}`
  return `M${at(from)}A${r} ${r} 0 0 1 ${at(to)}`
}

const STAR = 'M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z'
const SPIRAL = 'M0 0a3 3 0 0 1 6 0a6 6 0 0 1 -12 0a9 9 0 0 1 18 0a12 12 0 0 1 -24 0'
const NOTE_COLOURS = ['#ffb443', '#4cc9b0', '#fff4df', '#8fa8ff']
const CONFETTI_COLOURS = ['#ffb443', '#f0587c', '#4cc9b0', '#8fa8ff', '#fff4df']
const SPEAKERS = [355, 1245]
const STARS = [
  [150, 480, 0.8], [205, 690, 0.6], [520, 480, 0.7], [540, 665, 0.5], [1085, 470, 0.6], [1100, 660, 0.75], [1420, 490, 0.9],
] as const

export default function ChristmasNumberOneScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const deck = useRef<SVGGElement>(null)
  const record = useRef<SVGGElement>(null)
  const grooves = useRef<SVGGElement>(null)
  const gold = useRef<SVGGElement>(null)
  const goldGrooves = useRef<SVGGElement>(null)
  const face = useRef<SVGGElement>(null)
  const calm = useRef<SVGGElement>(null)
  const wide = useRef<SVGGElement>(null)
  const dizzy = useRef<SVGGElement>(null)
  const spirals = useRef<(SVGPathElement | null)[]>([])
  const proud = useRef<SVGGElement>(null)
  const speed = useRef<SVGGElement>(null)
  const arm = useRef<SVGGElement>(null)
  const hat = useRef<SVGGElement>(null)
  const bobble = useRef<SVGGElement>(null)
  const rosette = useRef<SVGGElement>(null)
  const burst = useRef<SVGGElement>(null)
  const lamp = useRef<SVGCircleElement>(null)
  const speakers = useRef<(SVGGElement | null)[]>([])
  const cones = useRef<(SVGGElement | null)[]>([])
  const notes = useRef<(SVGGElement | null)[]>([])
  const confetti = useRef<(SVGRectElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const won = since >= 0
    const whirl = answering ? smooth(span(t, 0.2, revealAt)) : 0
    const frantic = answering ? span(t, 0.3, 1.4) * (1 - span(t, revealAt - 0.15, revealAt)) : 0

    const beatTime = answering && !won ? t * (1 + whirl) : t
    const kick = Math.exp(-((beatTime % 0.72) / 0.72) * 6) * (answering || t > 0.8 ? 1 : 0)

    const enter = answering ? 1 : back(span(t, 0, 0.7))
    const thump = won ? Math.sin(since * 20) * 0.07 * Math.exp(-since * 5) : 0
    deck.current?.setAttribute('transform', `translate(820 732) scale(${enter * (1 + thump)} ${enter * (1 - thump)}) translate(-820 -732)`)

    const drop = answering ? 1 : span(t, 0.3, 0.75)
    const landing = !answering && t > 0.75 ? Math.sin((t - 0.75) * 18) * 0.08 * Math.exp(-(t - 0.75) * 6) : 0
    const hop = won ? Math.sin(span(since, 0, 0.45) * Math.PI) * 14 : 0
    const shake = Math.sin(t * 47) * 5 * frantic
    const pop = won ? 1 + 0.09 * Math.sin(since * 14) * Math.exp(-since * 4) : 1
    record.current?.setAttribute(
      'transform',
      `translate(${CX + shake} ${CY - (1 - drop * drop) * 700 - hop}) scale(${pop * (1 + landing)} ${pop * (1 - landing)})`,
    )
    record.current?.setAttribute('opacity', drop > 0 ? '1' : '0')

    const spin = t * 120 + 2300 * whirl
    grooves.current?.setAttribute('transform', `rotate(${spin})`)
    goldGrooves.current?.setAttribute('transform', `rotate(${spin})`)
    gold.current?.setAttribute('transform', `scale(${won ? back(span(since, 0, 0.3)) : 0})`)
    speed.current?.setAttribute('opacity', String(frantic))
    speed.current?.setAttribute('transform', `translate(${CX} ${CY}) rotate(${spin * 0.6})`)

    const surprised = answering && t > 0.3 && t < 0.95
    const spinning = answering && t >= 0.95 && !won
    calm.current?.setAttribute('opacity', surprised || spinning || won ? '0' : '1')
    wide.current?.setAttribute('opacity', surprised ? '1' : '0')
    dizzy.current?.setAttribute('opacity', spinning ? '1' : '0')
    proud.current?.setAttribute('opacity', won ? '1' : '0')
    spirals.current.forEach((el, i) => el?.setAttribute('transform', `rotate(${t * (i ? -500 : 500)})`))
    const sway = won ? Math.sin(since * 4.4) * 7 : spinning ? Math.sin(t * 13) * 16 : Math.sin((t * Math.PI) / 0.72) * 6 * span(t, 0.8, 1.2)
    face.current?.setAttribute('transform', `rotate(${sway})`)

    const lowered = answering ? 1 - back(span(t, 0.05, 0.4)) : back(span(t, 0.85, 1.3))
    arm.current?.setAttribute('transform', `translate(975 505) rotate(${2 + 35 * lowered + kick * 0.6})`)

    const flight = answering ? span(t, 1.3, revealAt) : 0
    const flying = flight > 0 && flight < 1
    const up = 4 * flight * (1 - flight)
    const squash = won ? Math.sin(since * 16) * 0.22 * Math.exp(-since * 4.5) : 0
    const settle = drop < 1 ? (1 - drop * drop) * 700 : 0
    const hatX = flying ? 708 + 90 * Math.sin(flight * Math.PI) : 708 + shake
    const hatY = 494 - settle - hop - up * 115
    const lean = answering && !won ? -18 * span(t, 0.8, 1.3) : 0
    const tilt = -24 + (flying ? 360 * smooth(flight) - 18 * (1 - flight) : lean)
    hat.current?.setAttribute('transform', `translate(${hatX} ${hatY}) rotate(${tilt}) scale(${1 + squash} ${1 - squash})`)
    hat.current?.setAttribute('opacity', drop > 0 ? '1' : '0')
    const flop = won ? Math.sin(since * 9) * 30 * Math.exp(-since * 1.8) + Math.sin(since * 3) * 6 : Math.sin(t * 8.7) * (7 + 18 * frantic)
    bobble.current?.setAttribute('transform', `rotate(${flop} 62 -48)`)

    const pin = won ? span(since, 0.12, 0.5) : 0
    rosette.current?.setAttribute('transform', `translate(882 660) scale(${pin > 0 ? back(pin) : 0}) rotate(${Math.sin(since * 2.6) * 6})`)
    burst.current?.setAttribute('opacity', String(won ? 1 - span(since, 0.25, 0.8) : 0))
    burst.current?.setAttribute('transform', `translate(${CX} ${CY}) scale(${0.85 + 0.45 * smooth(span(since, 0, 0.6))})`)
    lamp.current?.setAttribute('opacity', String(0.35 + 0.65 * kick))

    SPEAKERS.forEach((x, i) => {
      const arrive = answering ? 1 : back(span(t, 0.1, 0.9))
      const from = (1 - arrive) * (i ? 900 : -900)
      const punch = won ? Math.exp(-since * 3) : 0
      const size = kick * 0.035 + punch * 0.06
      speakers.current[i]?.setAttribute('transform', `translate(${x + from} 730) rotate(${(i ? 1 : -1) * (kick * 1.2 + punch * 5)}) scale(${1 + size} ${1 - size})`)
      cones.current[i]?.setAttribute('transform', `translate(0 -92) scale(${1 + kick * 0.13 + punch * 0.2})`)
    })

    notes.current.forEach((el, i) => {
      if (!el) return
      const side = i % 2 ? 1 : -1
      const age = t - 0.9 - i * 0.45
      const p = age < 0 ? -1 : (age % 2.7) / 2.7
      const x = (side < 0 ? 245 : 1340) + side * (p * 70 + Math.sin(p * 7 + i) * 14)
      const y = 640 - p * 190 - (i % 3) * 14
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.sin(p * 9 + i) * 16}) scale(${0.7 + p * 0.5})`)
      el.setAttribute('opacity', String(p < 0 ? 0 : Math.min(1, p * 6, (1 - p) * 2.5)))
    })

    confetti.current.forEach((el, i) => {
      if (!el) return
      const side = i % 2
      const age = since - (i % 7) * 0.02
      if (age < 0 || age > 2.6) return el.setAttribute('opacity', '0')
      const reach = ((i * 37) % 100) / 100
      const glide = (1 - Math.exp(-age * 2.2)) / 2.2
      const x = SPEAKERS[side]! + ((i * 53) % 100 - 50) * 9 * glide + (side ? -1 : 1) * 90 * glide
      const y = 470 - (240 + reach * 260) * glide + 110 * (age - glide)
      el.setAttribute('transform', `translate(${x} ${y}) rotate(${age * (200 + reach * 300) + i * 40}) scale(1 ${Math.cos(age * 8 + i)})`)
      el.setAttribute('opacity', String(1 - span(age, 1.6, 2.6)))
    })

    stars.current.forEach((el, i) => {
      const [x, y, s] = STARS[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.5 + i * 1.7)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 4.5 : 1.6)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {SPEAKERS.map((x, i) => (
        <g key={x} ref={(el) => { speakers.current[i] = el }} transform={`translate(${x} 730)`}>
          <rect x={-95} y={-262} width={190} height={262} rx={28} fill="#f0587c" />
          <path d="M62 -262H67Q95 -262 95 -234V-28Q95 0 67 0H62Z" fill="#d13a60" />
          <path d="M-74 -205V-232Q-74 -242 -62 -242H-30" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
          <circle cy={-208} r={31} fill="#fff4df" />
          <circle cy={-208} r={20} fill="#1d1238" />
          <circle cx={-6} cy={-214} r={6} fill="#8fa8ff" />
          <circle cy={-92} r={76} fill="#fff4df" />
          <circle cy={-92} r={64} fill="#1d1238" />
          <g ref={(el) => { cones.current[i] = el }} transform="translate(0 -92)">
            <circle r={50} fill="#35245f" />
            <circle r={34} fill="#493379" />
            <circle r={19} fill="#ffb443" />
            <circle cx={-6} cy={-6} r={5} fill="#fff4df" />
          </g>
        </g>
      ))}

      <g ref={deck}>
        <rect x={590} y={478} width={460} height={254} rx={30} fill="#2f9c86" />
        <rect x={590} y={460} width={460} height={256} rx={30} fill="#4cc9b0" />
        <path d="M612 540V500Q612 482 632 482H668" fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.65} />
        <circle cx={CX} cy={CY} r={R + 9} fill="#2f9c86" />
        <circle cx={1008} cy={684} r={21} fill="#fff4df" />
        <rect x={1004} y={666} width={8} height={20} rx={4} fill="#1d1238" />
        <circle ref={lamp} cx={955} cy={690} r={10} fill="#ffb443" />
        <rect x={1008} y={555} width={14} height={76} rx={7} fill="#2f9c86" />
        <rect x={1000} y={580} width={30} height={16} rx={6} fill="#fff4df" />
      </g>

      <g ref={record}>
        <circle r={R} fill="#1d1238" />
        <g fill="none" stroke="#493379" strokeWidth={4}>
          {[82, 96, 110].map((r) => <circle key={r} r={r} />)}
        </g>
        <g ref={grooves} fill="none" stroke="#8fa8ff" strokeWidth={7} strokeLinecap="round">
          <path d={arc(118, 10, 62)} />
          <path d={arc(103, 190, 228)} />
          <path d={arc(89, 100, 135)} />
        </g>
        <g ref={gold} transform="scale(0)">
          <circle r={R} fill="#ffb443" stroke="#fff4df" strokeWidth={7} />
          <g fill="none" stroke="#e08f2a" strokeWidth={5}>
            {[82, 96, 110].map((r) => <circle key={r} r={r} />)}
          </g>
          <g ref={goldGrooves} fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round">
            <path d={arc(118, 10, 62)} />
            <path d={arc(103, 190, 228)} />
            <path d={arc(89, 100, 135)} />
          </g>
        </g>
        <path d={arc(118, 215, 250)} fill="none" stroke="#fff4df" strokeWidth={10} strokeLinecap="round" opacity={0.45} />

        <circle r={70} fill="#fff4df" stroke="#f0587c" strokeWidth={8} />
        <g ref={face}>
          <g fill="none" stroke="#1d1238" strokeWidth={8} strokeLinecap="round">
            <g ref={calm}>
              <path d="M-40 -9Q-26 -29 -12 -9M12 -9Q26 -29 40 -9" />
              <path d="M-21 17Q0 39 21 17" />
            </g>
            <g ref={wide} opacity={0}>
              <circle cx={-25} cy={-15} r={12} fill="#1d1238" stroke="none" />
              <circle cx={25} cy={-15} r={12} fill="#1d1238" stroke="none" />
              <circle cx={-21} cy={-19} r={4} fill="#fff4df" stroke="none" />
              <circle cx={29} cy={-19} r={4} fill="#fff4df" stroke="none" />
              <ellipse cy={28} rx={11} ry={14} fill="#1d1238" stroke="none" />
            </g>
            <g ref={dizzy} opacity={0}>
              {[-27, 27].map((x, i) => (
                <g key={x} transform={`translate(${x} -15)`}>
                  <path ref={(el) => { spirals.current[i] = el }} d={SPIRAL} strokeWidth={4.5} />
                </g>
              ))}
              <path d="M-27 29Q-18 17 -9 29T9 29T27 29" strokeWidth={6} />
            </g>
            <g ref={proud} opacity={0}>
              <circle cx={-25} cy={-16} r={12} fill="#1d1238" stroke="none" />
              <circle cx={-21} cy={-20} r={4.5} fill="#fff4df" stroke="none" />
              <path d="M12 -12Q26 -30 40 -12" />
              <path d="M-30 10Q0 14 30 10Q24 46 0 46Q-24 46 -30 10Z" fill="#1d1238" strokeWidth={6} strokeLinejoin="round" />
              <path d="M-14 37Q0 27 14 37Q0 47 -14 37Z" fill="#f0587c" stroke="none" />
            </g>
          </g>
          <ellipse cx={-45} cy={13} rx={11} ry={7} fill="#f0587c" opacity={0.75} />
          <ellipse cx={45} cy={13} rx={11} ry={7} fill="#f0587c" opacity={0.75} />
        </g>
      </g>

      <g ref={speed} opacity={0} fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round">
        <path d={arc(141, 0, 50)} />
        <path d={arc(144, 120, 160)} />
        <path d={arc(140, 220, 285)} />
      </g>

      <g ref={arm} transform="translate(975 505) rotate(2)">
        <path d="M0 -30V132L0 160" fill="none" stroke="#1d1238" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M0 -30V150" fill="none" stroke="#fff4df" strokeWidth={12} strokeLinecap="round" />
        <rect x={-16} y={142} width={32} height={48} rx={9} fill="#f0587c" stroke="#fff4df" strokeWidth={5} />
        <rect x={-19} y={-46} width={38} height={24} rx={8} fill="#8fa8ff" />
        <circle r={24} fill="#fff4df" />
        <circle r={10} fill="#2f9c86" />
      </g>

      <g ref={hat} opacity={0}>
        <path d="M-58 0C-48 -44 -22 -78 12 -78C54 -78 82 -54 100 -10L76 -2C66 -28 50 -42 32 -40C46 -26 52 -12 54 0Z" fill="#f0587c" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
        <path d="M32 -40C46 -26 52 -12 54 0H26C40 -12 40 -28 32 -40Z" fill="#d13a60" />
        <rect x={-72} y={-14} width={142} height={32} rx={16} fill="#fff4df" />
        <path d="M-52 10Q0 17 52 10" fill="none" stroke="#e8d6b4" strokeWidth={7} strokeLinecap="round" />
        <g ref={bobble}>
          <circle cx={91} cy={1} r={20} fill="#fff4df" />
          <path d="M81 8Q91 16 103 7" fill="none" stroke="#e8d6b4" strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>

      <g ref={burst} opacity={0} stroke="#fff4df" strokeWidth={12} strokeLinecap="round">
        {[150, 180, 210, 330, 0, 30].map((a) => (
          <path key={a} d="M152 0H194" transform={`rotate(${a})`} />
        ))}
      </g>

      <g ref={rosette} transform="scale(0)">
        <path d="M-30 20L-48 66L-27 58L-16 74L2 30ZM30 20L48 66L27 58L16 74L-2 30Z" fill="#d13a60" />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={Math.cos((i * Math.PI) / 6) * 42} cy={Math.sin((i * Math.PI) / 6) * 42} r={15} fill="#f0587c" />
        ))}
        <circle r={45} fill="#f0587c" />
        <circle r={34} fill="#fff4df" />
        <path d="M-12 -10L5 -22V21M-10 21H18" fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} ref={(el) => { notes.current[i] = el }} opacity={0}>
          <g fill={NOTE_COLOURS[i % 4]} stroke={NOTE_COLOURS[i % 4]} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
            {i % 3 ? (
              <>
                <ellipse cx={-8} cy={18} rx={13} ry={9} transform="rotate(-20 -8 18)" />
                <path d="M3 16V-24Q22 -18 22 0" fill="none" />
              </>
            ) : (
              <>
                <ellipse cx={-20} cy={18} rx={12} ry={9} transform="rotate(-20 -20 18)" />
                <ellipse cx={18} cy={12} rx={12} ry={9} transform="rotate(-20 18 12)" />
                <path d="M-10 16V-20L28 -28V10" fill="none" />
                <path d="M-10 -17L28 -25" strokeWidth={12} />
              </>
            )}
          </g>
        </g>
      ))}

      {Array.from({ length: 56 }, (_, i) => (
        <rect key={i} ref={(el) => { confetti.current[i] = el }} x={-9} y={-6} width={18} height={12} rx={3} fill={CONFETTI_COLOURS[i % 5]} opacity={0} />
      ))}

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d={STAR} fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
