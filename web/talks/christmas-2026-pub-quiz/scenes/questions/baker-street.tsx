import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    pad(v, [-5, -2], 0.1, 0.022, 2)
    ;[0, -2, 1, -1, 2].forEach((d, i) => pluck(v, d, 0.4 + i * 0.4, 0.09))
    musicBox(v, 8, 2.1, 0.05)
  },
  answer: (v) => {
    ;[0, 2, 3, 5, 7].forEach((d, i) => pluck(v, d, 0.25 + i * 0.2, 0.09))
    ;[1.35, 1.55].forEach((at) => pluck(v, -5, at, 0.13))
    air(v, 1.75, 0.8, 0.045, 300, 2000)
    ;[0, 3, 5, 8].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, 0, 3], revealAt, 0.025, 2)
    ;[12, 15, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.65 + i * 0.13, 0.07))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const PRINTS = Array.from({ length: 9 }, (_, i) => ({ x: 170 + i * 115, y: i % 2 ? 660 : 700, turn: i % 2 ? -7 : 7 }))
const LENS_Y = 625
const LOOP = 11

function trail(k: number) {
  const i = Math.min(PRINTS.length - 2, Math.floor(k))
  const p = smooth(clamp(k - i))
  const a = PRINTS[i]!
  const b = PRINTS[i + 1]!
  return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) }
}

const STARS = [
  [745, 470, 1], [690, 575, 0.65], [1125, 440, 0.8], [545, 505, 0.7], [1470, 520, 0.9], [350, 465, 0.6],
] as const

const FLAKES = Array.from({ length: 26 }, (_, i) => ({ x: (i * 263) % 1600, y: (i * 149) % 620, r: 3 + (i % 3) * 1.6, speed: 18 + (i % 5) * 7 }))

export default function BakerStreetScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const id = useId().replace(/\W/g, '')
  const prints = useRef<(SVGGElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])
  const flakes = useRef<(SVGCircleElement | null)[]>([])
  const glow = useRef<SVGGElement>(null)
  const leaf = useRef<SVGGElement>(null)
  const spill = useRef<SVGPathElement>(null)
  const mouse = useRef<SVGGElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const ears = useRef<(SVGGElement | null)[]>([])
  const paw = useRef<SVGGElement>(null)
  const lens = useRef<SVGGElement>(null)
  const clip = useRef<SVGCircleElement>(null)
  const zoom = useRef<SVGGElement>(null)

  useFrame((t) => {
    const u = t % LOOP

    PRINTS.forEach((p, i) => {
      const at = 0.4 + i * 0.4
      const shown = answering ? 1 : span(u, at, at + 0.3) * (1 - span(u, 9.4 + i * 0.06, 9.9 + i * 0.06))
      const hop = answering ? Math.sin(span(t, 0.2 + i * 0.11, 0.6 + i * 0.11) * Math.PI) * 0.25 : 0
      const scale = (shown > 0 ? 0.5 + 0.5 * back(shown) : 0) + hop
      prints.current[i]?.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.turn}) scale(${scale})`)
      prints.current[i]?.setAttribute('opacity', String(clamp(shown * 2)))
    })

    let x: number
    let y = LENS_Y + Math.sin(t * 2.2) * 6
    let focusX: number
    let focusY: number
    let size = 1
    let power = 1.4
    let tilt = Math.sin(t * 1.4) * 4

    const since = t - revealAt
    const hopOut = answering ? span(t, 1.85, revealAt) : 0
    const mouseX = mix(1270, 900, smooth(hopOut))
    const mouseY = mix(690, 716, hopOut) - Math.sin(hopOut * Math.PI) * 80

    if (answering) {
      const dash = smooth(span(t, 0.15, 1.3))
      const point = trail(mix(4, 8, dash))
      const atDoor = smooth(span(t, 1.15, 1.6))
      const toFace = smooth(span(t, revealAt + 0.15, revealAt + 0.75))
      x = mix(mix(point.x, 1270, atDoor), 900, toFace)
      y = mix(mix(y, 560, atDoor), 505, toFace) + (since > 0.75 ? Math.sin(since * 1.8) * 5 : 0)
      focusX = mix(mix(point.x, 1270, atDoor), 900, toFace)
      focusY = mix(mix(point.y, 560, atDoor), 510, toFace)
      size = 1 + 0.12 * Math.sin(toFace * Math.PI) + 0.14 * toFace
      power = mix(1.4, 1.1, toFace)
    } else {
      const forward = Math.min(8, Math.max(0, (u - 0.4) / 0.4))
      const home = smooth(span(u, 8.6, LOOP))
      const point = trail(forward * (1 - home))
      const resting = span(u, 3.6, 4.2) * (1 - span(u, 8, 8.6))
      const enter = back(span(t, 0, 0.7))
      x = point.x + Math.sin((u - 3.6) * 1.5) * 34 * resting - (1 - enter) * 700
      focusX = x
      focusY = point.y
      tilt += Math.sin((u - 3.6) * 1.5) * 6 * resting
    }

    lens.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${size})`)
    clip.current?.setAttribute('cx', String(x))
    clip.current?.setAttribute('cy', String(y))
    clip.current?.setAttribute('r', String(92 * size))
    zoom.current?.setAttribute('transform', `translate(${x} ${y}) scale(${power}) translate(${-focusX} ${-focusY})`)

    const knock = answering ? Math.sin(t * 60) * 5 * (span(t, 1.3, 1.4) * (1 - span(t, 1.65, 1.75))) : 0
    const open = answering ? back(span(t, 1.7, 2.15)) : 0
    leaf.current?.setAttribute('transform', `translate(${1345 + knock} 0) scale(${1 - open * 0.8} 1) translate(-1345 0)`)
    spill.current?.setAttribute('opacity', String(clamp(open) * 0.45))
    const walked = span(u, 3.6, 4.2) * (1 - span(u, 9, 10))
    const warmth = answering ? 1 + 0.5 * clamp(open) : 0.75 + 0.35 * walked
    glow.current?.setAttribute('opacity', String(Math.min(1, warmth * (0.85 + 0.15 * Math.sin(t * 2.4)))))

    const land = since > 0 ? Math.sin(since * 16) * 0.12 * Math.exp(-since * 5) : 0
    const grow = 0.45 + 0.55 * back(hopOut)
    mouse.current?.setAttribute('transform', `translate(${mouseX} ${mouseY}) scale(${grow * (1 + land)} ${grow * (1 - land)})`)
    mouse.current?.setAttribute('opacity', hopOut > 0 ? '1' : '0')
    const blink = since > 1 && since % 2.6 < 0.14
    eyes.current?.setAttribute('transform', `translate(0 -203) scale(1 ${blink ? 0.12 : 1}) translate(0 203)`)
    ears.current.forEach((el, i) => {
      const side = i ? 1 : -1
      const flick = since > 0 ? Math.sin(since * 9) * 12 * Math.exp(-((since % 3) * 2.5)) : 0
      el?.setAttribute('transform', `translate(${side * 46} -244) rotate(${flick * side})`)
    })
    const wave = since > 0.8 ? Math.sin(since * 7) * 18 * (since % 3.5 < 2 ? 1 : 0.15) : 0
    paw.current?.setAttribute('transform', `rotate(${wave} 34 -150)`)

    STARS.forEach(([sx, sy, s], i) => {
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.2 * Math.sin(t * 2.5 + i * 1.7)
      stars.current[i]?.setAttribute('transform', `translate(${sx} ${sy}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })

    FLAKES.forEach((f, i) => {
      flakes.current[i]?.setAttribute('cx', String(f.x + Math.sin(t * 0.8 + i) * 18))
      flakes.current[i]?.setAttribute('cy', String(100 + ((f.y + t * f.speed) % 620)))
    })
  }, answering ? 4 : 2.6)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <clipPath id={`${id}c`}>
          <circle ref={clip} r={92} />
        </clipPath>
      </defs>

      <g fill="#fff4df" opacity={0.3}>
        {FLAKES.map((f, i) => (
          <circle key={i} ref={(el) => { flakes.current[i] = el }} cx={f.x} cy={100 + f.y} r={f.r} />
        ))}
      </g>

      <g id={`${id}w`}>
        <g stroke="#493379" strokeWidth={10} strokeLinecap="round">
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M${60 + i * 46} 626V548`} />
          ))}
          <path d="M40 566H1138" />
        </g>
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={60 + i * 46} cy={545} r={9} fill="#8fa8ff" opacity={0.6} />
        ))}

        <g ref={glow} fill="#ffb443">
          <ellipse cx={1270} cy={575} rx={215} ry={180} opacity={0.08} />
          <ellipse cx={1270} cy={580} rx={172} ry={158} opacity={0.12} />
          <ellipse cx={1270} cy={590} rx={142} ry={140} opacity={0.16} />
        </g>

        <path d="M1150 690V520C1150 455 1204 422 1270 422S1390 455 1390 520V690Z" fill="#d13a60" />
        <g stroke="#f0587c" strokeWidth={6} strokeLinecap="round">
          <path d="M1163 552H1181M1163 592H1181M1163 632H1181M1163 672H1181M1359 552H1377M1359 592H1377M1359 632H1377M1359 672H1377" />
        </g>
        <path d="M1188 690V520C1188 473 1225 440 1270 440S1352 473 1352 520V690Z" fill="#fff4df" />

        <rect x={1200} y={520} width={140} height={170} fill="#ffb443" />
        <path d="M1200 690L1215 652H1240V626H1265V600H1290V574H1315V548H1340V690Z" fill="#e08f2a" />

        <g ref={leaf}>
          <rect x={1195} y={520} width={150} height={170} rx={4} fill="#2f9c86" />
          <g fill="#4cc9b0">
            <rect x={1209} y={534} width={54} height={60} rx={8} />
            <rect x={1277} y={534} width={54} height={60} rx={8} />
            <rect x={1209} y={624} width={54} height={52} rx={8} />
            <rect x={1277} y={624} width={54} height={52} rx={8} />
          </g>
          <rect x={1242} y={601} width={56} height={15} rx={6} fill="#ffb443" />
          <circle cx={1217} cy={609} r={11} fill="#ffb443" />
          <circle cx={1214} cy={605} r={4} fill="#fff4df" />
        </g>

        <path d="M1200 516C1200 478 1231 451 1270 451S1340 478 1340 516Z" fill="#ffb443" />
        <text x={1270} y={505} textAnchor="middle" fontSize={46} fontWeight={800} fill="#1d1238">221B</text>

        <g transform="translate(1425 535)">
          <path d="M-35 34H0V10" fill="none" stroke="#8fa8ff" strokeWidth={7} strokeLinecap="round" />
          <circle cy={-14} r={46} fill="#ffb443" opacity={0.18} />
          <path d="M-20 -34H20L15 12H-15Z" fill="#ffb443" stroke="#8fa8ff" strokeWidth={6} strokeLinejoin="round" />
          <path d="M-28 -34L0 -54L28 -34Z" fill="#8fa8ff" stroke="#8fa8ff" strokeWidth={6} strokeLinejoin="round" />
        </g>

        <path d="M-320 626Q-100 608 130 622T600 620T1060 622Q1100 628 1150 690H1390Q1460 612 1600 622T1920 622V736Q800 752 -320 736Z" fill="#dfe6ff" />
        <path d="M-320 722Q800 738 1920 722V736Q800 752 -320 736Z" fill="#8fa8ff" />
        <rect x={1165} y={684} width={210} height={22} rx={9} fill="#fff4df" />
        <rect x={1145} y={704} width={250} height={24} rx={10} fill="#8fa8ff" />

        <path ref={spill} opacity={0} d="M1200 690H1340L1300 734H960Z" fill="#ffb443" />

        {PRINTS.map((_, i) => (
          <g key={i} ref={(el) => { prints.current[i] = el }} opacity={0}>
            <path d="M-8 -17C10 -24 42 -20 44 0C42 20 10 24 -8 17Q-2 0 -8 -17Z" fill="#493379" />
            <rect x={-44} y={-15} width={27} height={30} rx={11} fill="#493379" />
            <path d="M8 -9V9M22 -9V9" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}

        <g ref={mouse} opacity={0}>
          <path d="M-30 -92C-130 -60 -176 -120 -142 -158C-122 -178 -100 -160 -112 -146" fill="none" stroke="#f0a0b4" strokeWidth={13} strokeLinecap="round" />
          <path d="M-28 -96L-46 -60M28 -96L46 -60" stroke="#b9b3d6" strokeWidth={24} strokeLinecap="round" />
          <path d="M0 -185C38 -185 54 -135 52 -108C50 -76 -50 -76 -52 -108C-54 -135 -38 -185 0 -185Z" fill="#b9b3d6" />
          <ellipse cy={-116} rx={29} ry={34} fill="#fff4df" />

          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path d="M12 -66Q12 -80 28 -80H66Q82 -80 82 -64V-48C110 -48 150 -42 150 -16Q150 -2 134 -2H24Q12 -2 12 -16Z" fill="#ffb443" stroke="#fff4df" strokeWidth={7} strokeLinejoin="round" />
              <path d="M12 -20H149Q152 0 132 0H26Q10 0 12 -20Z" fill="#d13a60" />
              <rect x={6} y={-86} width={82} height={22} rx={11} fill="#fff4df" />
              <path d="M58 -52L78 -34M76 -51L60 -34" stroke="#d13a60" strokeWidth={6} strokeLinecap="round" />
              <ellipse cx={122} cy={-30} rx={13} ry={7} fill="#fff4df" opacity={0.7} />
            </g>
          ))}

          <path d="M-38 -154Q-70 -134 -54 -112" fill="none" stroke="#b9b3d6" strokeWidth={17} strokeLinecap="round" />
          <g ref={paw}>
            <path d="M34 -150Q70 -156 78 -186" fill="none" stroke="#b9b3d6" strokeWidth={17} strokeLinecap="round" />
            <circle cx={79} cy={-189} r={13} fill="#f0a0b4" />
          </g>

          {[0, 1].map((i) => (
            <g key={i} ref={(el) => { ears.current[i] = el }}>
              <circle r={34} fill="#b9b3d6" />
              <circle r={20} fill="#f0a0b4" />
            </g>
          ))}
          <ellipse cy={-208} rx={55} ry={48} fill="#b9b3d6" />
          <rect x={-42} y={-171} width={84} height={20} rx={10} fill="#f0587c" />
          <rect x={14} y={-164} width={22} height={48} rx={9} fill="#d13a60" />
          <g ref={eyes} fill="#1d1238">
            <ellipse cx={-20} cy={-214} rx={9} ry={11} />
            <ellipse cx={20} cy={-214} rx={9} ry={11} />
            <circle cx={-17} cy={-218} r={3.5} fill="#fff4df" />
            <circle cx={23} cy={-218} r={3.5} fill="#fff4df" />
          </g>
          <ellipse cy={-194} rx={10} ry={8} fill="#f0587c" />
          <path d="M-13 -182Q-6 -174 0 -184Q6 -174 13 -182" fill="none" stroke="#1d1238" strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={-35} cy={-192} rx={10} ry={7} fill="#f0587c" opacity={0.55} />
          <ellipse cx={35} cy={-192} rx={10} ry={7} fill="#f0587c" opacity={0.55} />
          <path d="M-26 -192L-74 -200M-26 -184L-72 -176M26 -192L74 -200M26 -184L72 -176" stroke="#fff4df" strokeWidth={3} strokeLinecap="round" />
        </g>
      </g>

      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}

      <g clipPath={`url(#${id}c)`}>
        <rect x={-400} y={0} width={2400} height={900} fill="#35245f" />
        <g ref={zoom}>
          <use href={`#${id}w`} />
        </g>
      </g>

      <g ref={lens} transform="translate(-600 625)">
        <g transform="rotate(20)">
          <rect x={92} y={-13} width={40} height={26} rx={6} fill="#e08f2a" />
          <rect x={120} y={-21} width={112} height={42} rx={21} fill="#f0587c" stroke="#fff4df" strokeWidth={6} />
          <path d="M140 9H212" stroke="#d13a60" strokeWidth={10} strokeLinecap="round" />
        </g>
        <circle r={92} fill="#8fa8ff" opacity={0.12} />
        <circle r={98} fill="none" stroke="#ffb443" strokeWidth={18} />
        <circle r={107} fill="none" stroke="#fff4df" strokeWidth={4} />
        <path d="M-72 -24A76 76 0 0 1 -24 -72" fill="none" stroke="#fff4df" strokeWidth={12} strokeLinecap="round" opacity={0.85} />
        <circle cx={-77} cy={3} r={6} fill="#fff4df" opacity={0.85} />
      </g>
    </svg>
  )
}
