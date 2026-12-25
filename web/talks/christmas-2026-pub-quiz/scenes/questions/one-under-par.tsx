import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 0.8, 0.04, 400, 2000)
    pluck(v, 0, 0.6, 0.13)
    pluck(v, 3, 0.85, 0.09)
    ;[5, 7, 8, 7, 5, 7, 8].forEach((d, i) => pluck(v, d, 1.05 + i * 0.17, 0.05))
  },
  answer: (v) => {
    ;[0, 0.11, 0.23, 0.37, 0.53, 0.72, 0.95].forEach((at, i) => pluck(v, 3 + i, at, 0.07))
    ;[1.3, 1.5].forEach((at) => pluck(v, 8, at, 0.06))
    pluck(v, -5, 1.84, 0.14)
    pluck(v, -3, 1.96, 0.08)
    air(v, 2.05, 0.5, 0.045, 300, 2600)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [0, 3, 5], revealAt, 0.025, 2)
    ;[0.25, 0.37, 1.35, 1.47, 1.59].forEach((at, i) => musicBox(v, i % 2 ? 13 : 11, revealAt + at, 0.07))
  },
}

const HX = 800
const HY = 640
const RX = 170
const RY = 48
const R = 52
const MOLE_X = 1232
const MOLE_Y = 690

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

const rim = (a: number) => ({ x: HX + RX * Math.cos(a), y: HY - 36 + RY * Math.sin(a), s: 1 + 0.1 * Math.sin(a) })

const DIMPLES = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: 9 }, (_, col) => [(col - 4) * 22 + (row % 2) * 11, (row - 4) * 19] as const),
)
  .flat()
  .filter(([x, y]) => Math.hypot(x, y) < R + 6)

const HOLE_CLIP = `M0 0H1600V${HY}H${HX + RX}A${RX} ${RY} 0 0 1 ${HX - RX} ${HY}H0Z`
const STAR = 'M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z'
const WING = 'M0 -22C44 -62 92 -54 104 -30Q84 -24 92 -10Q70 -6 74 10Q48 12 46 24C18 34 -4 20 0 -22Z'

export default function OneUnderParScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const green = useRef<SVGGElement>(null)
  const hole = useRef<SVGGElement>(null)
  const ballClip = useRef<SVGGElement>(null)
  const ball = useRef<SVGGElement>(null)
  const dimples = useRef<SVGGElement>(null)
  const trail = useRef<SVGGElement>(null)
  const bag = useRef<SVGGElement>(null)
  const mole = useRef<SVGGElement>(null)
  const flag = useRef<SVGGElement>(null)
  const cloth = useRef<SVGPathElement>(null)
  const pupils = useRef<(SVGGElement | null)[]>([])
  const eyes = useRef<(SVGGElement | null)[]>([])
  const grin = useRef<SVGPathElement>(null)
  const gasp = useRef<SVGEllipseElement>(null)
  const birdClip = useRef<SVGGElement>(null)
  const bird = useRef<SVGGElement>(null)
  const wings = useRef<(SVGGElement | null)[]>([])
  const birdEyes = useRef<(SVGGElement | null)[]>([])
  const jaw = useRef<SVGPathElement>(null)
  const hat = useRef<SVGGElement>(null)
  const shell = useRef<SVGGElement>(null)
  const dust = useRef<(SVGCircleElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])
  const notes = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = answering ? t - revealAt : -1

    const enter = answering ? 1 : back(span(t, 0, 0.7))
    green.current?.setAttribute('transform', `translate(${HX} ${HY}) scale(${enter}) translate(${-HX} ${-HY})`)
    bag.current?.setAttribute(
      'transform',
      `translate(330 690) rotate(${-7 + Math.sin(t * 1.3) * 0.6 - (since > 0 ? Math.sin(since * 14) * 5 * Math.exp(-since * 4) : 0)}) scale(${answering ? 1 : back(span(t, 0.15, 0.8))})`,
    )

    let x: number
    let y: number
    let s: number
    let roll: number
    let angle = 0
    let speed = 0
    if (answering) {
      const p = span(t, 0, 1.2)
      angle = Math.PI / 2 - Math.PI * 4 * (1 - p) ** 2
      speed = 1 - p
      ;({ x, y, s } = rim(angle))
      const teeter = span(t, 1.2, 1.72)
      x += Math.sin(teeter * Math.PI * 4) * 22 * (1 - teeter * 0.6)
      y -= Math.abs(Math.sin(teeter * Math.PI * 4)) * 5
      roll = (angle * RX) / R + Math.sin(teeter * Math.PI * 4) * 0.4
      const fall = span(t, 1.72, 1.98)
      x = lerp(x, HX, smooth(fall))
      y = lerp(y, HY + 100, fall * fall) - Math.sin(clamp(fall * 2) * Math.PI) * 14
    } else if (t < 0.9) {
      const p = span(t, 0, 0.9)
      const end = rim(Math.PI)
      x = lerp(-340, end.x, p)
      const hop = p < 0.68 ? (p - 0.68) / 0.68 : (p - 0.68) / 0.32
      y = p < 0.68 ? lerp(end.y, 250, hop * hop) : end.y - Math.sin(hop * Math.PI) * 70
      s = 1
      roll = (x - end.x) / R
    } else {
      const u = t - 0.9
      angle = Math.PI + Math.PI * u + 0.9 * (Math.sin((Math.PI * u) / 2 + 0.55) - Math.sin(0.55))
      speed = 0.45 + 0.35 * Math.cos((Math.PI * u) / 2 + 0.55)
      ;({ x, y, s } = rim(angle))
      roll = (angle * RX) / R
    }
    ball.current?.setAttribute('transform', `translate(${x} ${y}) scale(${s})`)
    ball.current?.setAttribute('opacity', answering && t > 2 ? '0' : '1')
    dimples.current?.setAttribute('transform', `rotate(${(roll * 180) / Math.PI})`)
    ballClip.current?.setAttribute('clip-path', answering && t > 1.72 ? 'url(#par-hole)' : 'none')

    Array.from(trail.current?.children ?? []).forEach((el, i) => {
      const a = angle - 0.5 - i * 0.27
      const q = rim(a)
      el.setAttribute('cx', String(q.x))
      el.setAttribute('cy', String(q.y + 30))
      el.setAttribute('opacity', String(clamp(speed * 1.4) * (0.6 - i * 0.11) * (answering && t > 1.2 ? 0 : 1)))
    })

    const rumble = answering ? span(t, 2.02, 2.2) * (1 - span(t, revealAt, revealAt + 0.1)) : 0
    hole.current?.setAttribute('transform', `translate(${Math.sin(t * 60) * 6 * rumble} 0)`)
    dust.current.forEach((el, i) => {
      const p = span(t, 1.96 + (i % 3) * 0.1, 2.36 + (i % 3) * 0.1)
      const side = i % 2 ? 1 : -1
      el?.setAttribute('cx', String(HX + side * (50 + i * 18 + p * 50)))
      el?.setAttribute('cy', String(HY - 8 - Math.sin(p * Math.PI * 0.7) * (50 + i * 6)))
      el?.setAttribute('opacity', String(answering && p > 0 ? (1 - p) * 0.9 : 0))
    })

    const out = answering ? span(t, revealAt - 0.14, revealAt + 0.4) : 0
    const rise = out > 0 ? back(out) : 0
    const hover = since > 0.4 ? Math.sin((since - 0.4) * 2.6) * 9 * span(since, 0.4, 1) : 0
    const by = lerp(HY + 130, 552, rise) + hover
    const stretch = Math.sin(out * Math.PI * 2) * 0.14 * (1 - out)
    bird.current?.setAttribute('transform', `translate(${HX} ${by}) rotate(${Math.sin(t * 1.7) * 3}) scale(${1.08 * (1 - stretch)} ${1.08 * (1 + stretch)})`)
    bird.current?.setAttribute('opacity', out > 0 ? '1' : '0')
    birdClip.current?.setAttribute('clip-path', since < 0.02 ? 'url(#par-hole)' : 'none')

    const open = span(since, 0, 0.25)
    const flap = Math.sin(t * (since < 1.2 ? 22 : 9)) * 24
    wings.current.forEach((el, i) => {
      el?.setAttribute('transform', `translate(${i ? 70 : -70} 8) scale(${i ? 1 : -1} 1) rotate(${lerp(70, flap - 8, back(open))})`)
    })
    const blink = since > 1 && since % 3.1 < 0.14 ? 0.12 : 1
    birdEyes.current.forEach((el, i) => el?.setAttribute('transform', `translate(${i ? 32 : -32} -18) scale(1 ${blink})`))
    const chirp = since > 0 && [0.25, 0.37, 1.35, 1.47, 1.59].some((c) => (since - c + 3.6) % 3.6 < 0.09)
    jaw.current?.setAttribute('transform', `rotate(0) translate(0 ${chirp ? 14 : 0})`)

    const tip = since > 0 ? Math.sin(since * 9) * 12 * Math.exp(-since * 1.5) : 0
    hat.current?.setAttribute('transform', `translate(4 ${-72 - (since > 0 ? Math.max(0, Math.sin(span(since, 0.05, 0.6) * Math.PI)) * 34 : 0)}) rotate(${-11 + tip})`)

    const fly = span(since, 0, 0.75)
    shell.current?.setAttribute(
      'transform',
      `translate(${lerp(HX, 548, fly)} ${lerp(HY - 40, 688, fly * fly) - Math.sin(fly * Math.PI) * 190}) rotate(${lerp(0, -382, smooth(fly))})`,
    )
    shell.current?.setAttribute('opacity', since > 0 ? '1' : '0')

    sparks.current.forEach((el, i) => {
      const a = Math.PI * (1.08 + (i / 7) * 0.84)
      const p = span(since, 0, 0.6)
      const d = 130 + 190 * (1 - (1 - p) ** 3)
      const twinkle = 0.75 + 0.25 * Math.sin(t * 3 + i * 2)
      el?.setAttribute('transform', `translate(${HX + Math.cos(a) * d * 1.5} ${600 + Math.sin(a) * d * 0.55}) scale(${back(p) * twinkle * (i % 2 ? 0.6 : 0.9)})`)
      el?.setAttribute('opacity', p > 0 ? '1' : '0')
    })

    notes.current.forEach((el, i) => {
      const age = since - 0.25 - i * 0.55
      const p = age < 0 ? -1 : (age % 2.2) / 1.7
      const side = i % 2 ? 1 : -1
      if (p < 0 || p > 1) return el?.setAttribute('opacity', '0')
      el?.setAttribute('transform', `translate(${HX + side * (190 + p * 90) + Math.sin(p * 7) * 14} ${560 - p * 110}) rotate(${Math.sin(p * 6) * 14})`)
      el?.setAttribute('opacity', String(Math.sin(p * Math.PI)))
    })

    const drop = answering ? span(t, 1.8, 2) * (1 - span(t, revealAt - 0.1, revealAt)) : 0
    const hop = since > 0 ? Math.abs(Math.sin(span(since, 0, 0.9) * Math.PI * 2)) * 38 * (1 - span(since, 0.3, 0.9)) : 0
    const arrive = answering ? 1 : back(span(t, 0.3, 1))
    mole.current?.setAttribute('transform', `translate(${-drop * 30} ${(1 - arrive) * 120 - hop}) rotate(${-drop * 9} ${MOLE_X} ${MOLE_Y})`)
    const lookX = since > 0 ? HX : x
    const lookY = since > 0 ? 540 : Math.min(y, HY + 20)
    const dx = lookX - MOLE_X
    const dy = lookY - (MOLE_Y - 108)
    const far = Math.hypot(dx, dy) || 1
    pupils.current.forEach((el) => el?.setAttribute('transform', `translate(${(dx / far) * 8} ${(dy / far) * 8})`))
    const wide = 1 + drop * 0.25
    const shut = t % 3.7 > 3.55 && drop === 0 ? 0.12 : 1
    eyes.current.forEach((el, i) => el?.setAttribute('transform', `translate(${i ? 25 : -25} -108) scale(${wide} ${wide * shut})`))
    const surprised = drop > 0.3 || (since > 0 && since < 1.1)
    gasp.current?.setAttribute('opacity', surprised ? '1' : '0')
    grin.current?.setAttribute('opacity', surprised ? '0' : '1')

    flag.current?.setAttribute('transform', `rotate(${since > 0 ? Math.sin(since * 4) * (3 + 6 * Math.exp(-since)) : Math.sin(t * 1.1)} 1320 700)`)
    const wave = Math.sin(t * 3) * 9
    cloth.current?.setAttribute('d', `M1320 444Q1352 ${436 + wave} 1374 ${452}T1424 ${462 + wave * 0.6}Q1392 ${478 - wave * 0.4} 1374 ${492}T1320 512Z`)
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <clipPath id="par-hole">
          <path d={HOLE_CLIP} />
        </clipPath>
        <clipPath id="par-ball">
          <circle r={R} />
        </clipPath>
        <clipPath id="par-green">
          <ellipse cx={HX} cy={645} rx={660} ry={84} />
        </clipPath>
      </defs>

      <g ref={green}>
        <ellipse cx={HX} cy={659} rx={660} ry={84} fill="#2f9c86" />
        <ellipse cx={HX} cy={645} rx={660} ry={84} fill="#4cc9b0" />
        <g clipPath="url(#par-green)" fill="#63d6be">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${200 + i * 240} 555h120l-60 180h-120Z`} />
          ))}
        </g>
        <g ref={hole}>
          <ellipse cx={HX} cy={HY} rx={RX + 10} ry={RY + 8} fill="#2f9c86" />
          <ellipse cx={HX} cy={HY} rx={RX} ry={RY} fill="#fff4df" />
          <ellipse cx={HX} cy={HY + 5} rx={RX - 10} ry={RY - 9} fill="#493379" />
          <ellipse cx={HX} cy={HY + 13} rx={RX - 22} ry={RY - 19} fill="#1d1238" />
        </g>
      </g>

      <g ref={bag}>
        <ellipse cx={8} cy={4} rx={96} ry={16} fill="#2f9c86" />
        <g stroke="#fff4df" strokeWidth={10} strokeLinecap="round">
          <path d="M-30 -170L-62 -236M2 -170V-246M32 -170L62 -232" />
        </g>
        <path d="M-60 -232Q-100 -228 -96 -248Q-84 -262 -56 -248Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M58 -228Q98 -218 96 -242Q86 -258 60 -246Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <rect x={-22} y={-264} width={48} height={50} rx={22} fill="#ffb443" />
        <path d="M-18 -226H22" stroke="#e08f2a" strokeWidth={9} />
        <circle cx={2} cy={-268} r={14} fill="#fff4df" />
        <path d="M58 -150C118 -150 116 -60 62 -50" fill="none" stroke="#ffb443" strokeWidth={14} strokeLinecap="round" />
        <path d="M-66 -176H66L56 -18Q54 2 34 2H-34Q-54 2 -56 -18Z" fill="#f0587c" />
        <path d="M30 -176H66L56 -18Q54 2 34 2H18Q34 -4 34 -22Z" fill="#d13a60" />
        <rect x={-74} y={-186} width={148} height={28} rx={14} fill="#fff4df" />
        <rect x={-42} y={-108} width={78} height={80} rx={20} fill="#d13a60" />
        <path d="M-30 -88H24" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" />
        <path d="M-46 -150L-42 -126" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
      </g>

      <g ref={trail} fill="#fff4df">
        {[13, 10, 7, 5].map((r) => (
          <circle key={r} r={r} opacity={0} />
        ))}
      </g>

      <g ref={ballClip}>
        <g ref={ball} transform="translate(-400 0)">
          <circle r={R} fill="#fff4df" />
          <g clipPath="url(#par-ball)">
            <g ref={dimples} fill="#dccba8">
              {DIMPLES.map(([x, y]) => (
                <circle key={`${x},${y}`} cx={x} cy={y} r={5.5} />
              ))}
            </g>
            <path d={`M${R} 0A${R} ${R} 0 0 1 ${-R} 0A${R} ${R * 0.55} 0 0 0 ${R} 0Z`} fill="#b79fd0" opacity={0.45} />
          </g>
          <circle r={R} fill="none" stroke="#1d1238" strokeWidth={5} />
          <ellipse cx={-20} cy={-25} rx={13} ry={8} fill="#ffffff" transform="rotate(-35 -20 -25)" />
        </g>
      </g>

      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} ref={(el) => { dust.current[i] = el }} r={i % 3 ? 10 : 15} fill="#fff4df" opacity={0} />
      ))}

      <g ref={birdClip}>
        <g ref={bird} opacity={0}>
          <g fill="#e08f2a">
            <path d="M-20 70L-58 112Q-44 122 -30 108Q-26 126 -10 118L4 80Z" />
          </g>
          <path d="M-30 80v30m0 0l-16 10m16-10v14m0-14l16 10M30 80v30m0 0l-16 10m16-10v14m0-14l16 10" fill="none" stroke="#e8742c" strokeWidth={9} strokeLinecap="round" />
          {[0, 1].map((i) => (
            <g key={i} ref={(el) => { wings.current[i] = el }}>
              <path d={WING} fill="#e08f2a" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
            </g>
          ))}
          <circle r={90} fill="#ffb443" />
          <path d="M90 0A90 90 0 0 1 -90 0C-60 70 60 70 90 0Z" fill="#f29c32" />
          <ellipse cy={44} rx={52} ry={40} fill="#fff4df" />
          <circle r={90} fill="none" stroke="#fff4df" strokeWidth={6} />
          {[0, 1].map((i) => (
            <g key={i} ref={(el) => { birdEyes.current[i] = el }}>
              <circle r={25} fill="#fff4df" />
              <circle cx={i ? -3 : 3} cy={2} r={16} fill="#1d1238" />
              <circle cx={i ? -9 : -3} cy={-6} r={6} fill="#fff4df" />
            </g>
          ))}
          <ellipse cx={-57} cy={18} rx={15} ry={10} fill="#f0587c" />
          <ellipse cx={57} cy={18} rx={15} ry={10} fill="#f0587c" />
          <path ref={jaw} d="M-18 20Q0 46 18 20Z" fill="#c95a1c" stroke="#c95a1c" strokeWidth={5} strokeLinejoin="round" />
          <path d="M-25 12Q0 -6 25 12Q10 26 0 32Q-10 26 -25 12Z" fill="#e8742c" stroke="#e8742c" strokeWidth={4} strokeLinejoin="round" />
          <g ref={hat}>
            <path d="M-68 8C-70 -74 70 -74 68 8L46 -10L23 12L0 -12L-23 12L-46 -10Z" fill="#fff4df" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
            <g fill="#dccba8">
              {[[-42, -22], [-22, -39], [2, -45], [27, -38], [45, -20], [-18, -18], [8, -24], [30, -10], [-48, -4]].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r={5.5} />
              ))}
            </g>
          </g>
        </g>
      </g>

      <g ref={shell} opacity={0}>
        <path d="M-56 -6L-37 8L-18 -12L0 8L18 -12L37 8L56 -6C56 66 -56 66 -56 -6Z" fill="#fff4df" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" />
        <g fill="#dccba8">
          {[[-32, 24], [-10, 16], [14, 26], [34, 20], [-16, 38], [6, 42]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={5.5} />
          ))}
        </g>
      </g>

      <g ref={mole}>
        <g ref={flag}>
          <path d="M1320 704V440" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
          <path ref={cloth} fill="#f0587c" stroke="#f0587c" strokeWidth={6} strokeLinejoin="round" />
          <circle cx={1320} cy={436} r={10} fill="#ffb443" />
        </g>
        <g transform={`translate(${MOLE_X} ${MOLE_Y})`}>
          <path d="M-74 0C-80 -112 -52 -164 0 -164S80 -112 74 0Z" fill="#a8745c" stroke="#fff4df" strokeWidth={6} />
          <ellipse cy={-25} rx={45} ry={40} fill="#c9977c" />
          {[0, 1].map((i) => (
            <g key={i} ref={(el) => { eyes.current[i] = el }}>
              <circle r={19} fill="#fff4df" />
              <g ref={(el) => { pupils.current[i] = el }}>
                <circle r={9.5} fill="#1d1238" />
                <circle cx={-3} cy={-3} r={3} fill="#fff4df" />
              </g>
            </g>
          ))}
          <ellipse cy={-64} rx={38} ry={27} fill="#e7b99f" />
          <ellipse cy={-78} rx={18} ry={13} fill="#f0587c" />
          <ellipse cx={-6} cy={-82} rx={6} ry={4} fill="#fff4df" opacity={0.7} />
          <path ref={grin} d="M-17 -54Q0 -41 17 -54" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
          <ellipse ref={gasp} cy={-49} rx={11} ry={12} fill="#1d1238" opacity={0} />
          <path d="M-52 -138C-52 -190 48 -192 52 -142Z" fill="#8fa8ff" />
          <path d="M-54 -140Q-10 -152 52 -142" fill="none" stroke="#6c82d6" strokeWidth={13} strokeLinecap="round" />
          <path d="M-48 -141Q-84 -144 -94 -130" fill="none" stroke="#8fa8ff" strokeWidth={13} strokeLinecap="round" />
          <circle cy={-177} r={9} fill="#fff4df" />
          <g fill="#e7b99f" stroke="#a8745c" strokeWidth={5}>
            <ellipse cx={86} cy={-48} rx={23} ry={18} />
            <ellipse cx={-55} cy={-24} rx={23} ry={18} />
          </g>
          <path d="M-112 14C-96 -22 -60 -4 -40 -18C-16 -34 12 -8 34 -20C62 -32 92 -16 112 14Q0 30 -112 14Z" fill="#8a5a4a" stroke="#8a5a4a" strokeWidth={8} strokeLinejoin="round" />
          <g fill="#c9977c">
            <circle cx={-62} cy={2} r={7} />
            <circle cx={8} cy={-6} r={5} />
            <circle cx={58} cy={4} r={8} />
          </g>
        </g>
      </g>

      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} opacity={0}>
          <path d={STAR} fill={i % 2 ? '#ffb443' : '#fff4df'} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} ref={(el) => { notes.current[i] = el }} opacity={0}>
          <ellipse cx={-8} cy={18} rx={15} ry={11} fill="#fff4df" />
          <path d="M5 16V-30Q10 -16 26 -10" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  )
}
