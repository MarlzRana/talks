import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.6, 0.03, 500, 1600)
    ;[0, 3, 7].forEach((d, i) => pluck(v, d, 0.2 + i * 0.12, 0.1))
    ;[5, 3, 5].forEach((d, i) => musicBox(v, d, 1.2 + i * 0.28, 0.06))
  },
  answer: (v) => {
    ;[0.35, 0.8, 1.15, 1.4, 1.6].forEach((at) => pluck(v, 10, at, 0.07))
    air(v, 1.65, 0.55, 0.045, 300, 2400)
    air(v, revealAt, 0.09, 0.05, 5000, 2500)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, 0, 3], revealAt, 0.028, 2.2)
    air(v, revealAt + 0.2, 0.7, 0.025, 900, 1800)
    ;[8, 7, 5, 3, 5].forEach((d, i) => musicBox(v, d, revealAt + 0.9 + i * 0.17, 0.07))
  },
}

const WALL = 680
const HIDDEN = 782
const SPOTS = [900, 1275, 640]
const PERIOD = 4.2

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const STONES = ['#b4a3ab', '#9d8c9a', '#c6b5b4']
const BLOCKS = [0, 1].flatMap((row) => {
  const widths = [128, 96, 150, 110, 136, 88]
  const blocks: { x: number; y: number; w: number; fill: string }[] = []
  for (let x = 70 - row * 55, i = row * 3; x < 1530; i++) {
    const w = widths[i % widths.length]!
    const from = Math.max(70, x)
    const to = Math.min(1530, x + w)
    if (to - from > 20) blocks.push({ x: from, y: WALL + 10 + row * 25, w: to - from, fill: STONES[(i + row) % 3]! })
    x += w
  }
  return blocks
})

const TUFTS = [110, 215, 465, 560, 735, 815, 1010, 1120, 1390, 1490]

type Face = {
  eyes?: (el: SVGGElement | null) => void
  jaw?: (el: SVGGElement | null) => void
  grin?: (el: SVGGElement | null) => void
}

function LlamaHead({ eyes, jaw, grin }: Face) {
  return (
    <g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M22 -52C24 -92 40 -122 60 -127C73 -102 66 -66 52 -38Z" fill="#fff4df" stroke="#d9c3a0" strokeWidth={4} strokeLinejoin="round" />
          <path d="M37 -60C39 -84 48 -102 57 -109C61 -90 56 -70 48 -54Z" fill="#f0587c" />
          <path d="M58 -48Q74 -40 74 -20" fill="none" stroke="#ffb443" strokeWidth={5} />
          <path d="M74 -24l-13 30q13 8 26 0Z" fill={side < 0 ? '#4cc9b0' : '#f0587c'} />
          <circle cx={74} cy={-22} r={9} fill="#ffb443" />
        </g>
      ))}
      <path d="M-58 -10C-62 -62 -32 -72 0 -72C32 -72 62 -62 58 -10L48 50Q42 84 0 84Q-42 84 -48 50Z" fill="#fff4df" />
      <g fill="#fff4df" stroke="#e8d6b4" strokeWidth={3}>
        <circle cx={-22} cy={-66} r={17} />
        <circle cx={22} cy={-66} r={17} />
        <circle cx={0} cy={-76} r={21} />
      </g>
      <g ref={eyes}>
        {[-32, 32].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={-22} rx={12} ry={15} fill="#1d1238" />
            <circle cx={x - 4} cy={-28} r={5} fill="#fff4df" />
            <path d={x < 0 ? 'M-42 -33l-12 -7M-34 -38l-6 -11' : 'M42 -33l12 -7M34 -38l6 -11'} stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
          </g>
        ))}
      </g>
      <g ref={jaw}>
        <ellipse cy={42} rx={46} ry={38} fill="#e9c79c" />
        <ellipse cy={28} rx={32} ry={15} fill="#f4dbb8" />
        <ellipse cx={-17} cy={28} rx={7} ry={10} fill="#6b4a4a" transform="rotate(28 -17 28)" />
        <ellipse cx={17} cy={28} rx={7} ry={10} fill="#6b4a4a" transform="rotate(-28 17 28)" />
        <path d="M0 38V54M-20 60Q-8 64 0 54Q8 64 20 60" fill="none" stroke="#6b4a4a" strokeWidth={5} strokeLinecap="round" />
        <g ref={grin} opacity={0}>
          <path d="M-32 53Q0 62 32 53Q28 88 0 88Q-28 88 -32 53Z" fill="#6b2a45" />
          <path d="M-16 75Q0 66 16 75Q12 100 0 100Q-12 100 -16 75Z" fill="#f0587c" />
          <path d="M-17 57h16v18q-8 4 -16 0ZM1 57h16v18q-8 4 -16 0Z" fill="#fffdf6" stroke="#d9c3a0" strokeWidth={2} />
        </g>
      </g>
    </g>
  )
}

function Neck() {
  return (
    <g>
      <path d="M-40 30Q-46 180 -64 460H64Q46 180 40 30Z" fill="#fff4df" />
      {[105, 165, 225, 285, 345].map((y, i) => (
        <g key={y} fill="#fff4df">
          <circle cx={-40 - i * 4} cy={y} r={20} />
          <circle cx={40 + i * 4} cy={y + 28} r={20} />
        </g>
      ))}
      <path d="M18 76Q30 200 34 460H62Q46 200 40 76Z" fill="#e8d6b4" />
      <path d="M-22 128q12 12 24 0M2 176q12 12 24 0M-28 214q12 12 24 0" fill="none" stroke="#d9c3a0" strokeWidth={6} strokeLinecap="round" />
      <path d="M-44 112Q0 134 44 112" fill="none" stroke="#f0587c" strokeWidth={17} strokeLinecap="round" />
      <circle cy={137} r={13} fill="#ffb443" />
    </g>
  )
}

export default function MachuPicchuScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const llama = useRef<SVGGElement>(null)
  const cut = useRef<SVGRectElement>(null)
  const eyes = useRef<SVGGElement>(null)
  const jaw = useRef<SVGGElement>(null)
  const grin = useRef<SVGGElement>(null)
  const camera = useRef<SVGGElement>(null)
  const rig = useRef<SVGGElement>(null)
  const lamp = useRef<SVGCircleElement>(null)
  const halo = useRef<SVGCircleElement>(null)
  const snap = useRef<SVGGElement>(null)
  const photo = useRef<SVGGElement>(null)
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    let x: number
    let y: number
    let scale = 1.07
    let tilt = 0
    let blinkRate = t % 2 < 0.25 ? 1 : 0

    if (!answering) {
      const cycle = Math.floor(t / PERIOD)
      const u = t % PERIOD
      const up = back(span(u, 0.1, 0.7)) * (1 - smooth(span(u, 3.05, 3.45)))
      const here = SPOTS[cycle % SPOTS.length]!
      x = mix(here, SPOTS[(cycle + 1) % SPOTS.length]!, smooth(span(u, 3.5, PERIOD)))
      y = mix(HIDDEN, 551, up)
      tilt = Math.sin((u - 0.7) * 2.2) * 9 * span(u, 0.8, 1.3) * (1 - span(u, 2.7, 3.05))
    } else {
      const creep = smooth(span(t, 0.2, 1.5))
      const leap = span(t, 1.68, revealAt)
      const risen = leap > 0 ? back(leap) : 0
      x = mix(900, 610, creep)
      y = mix(HIDDEN + Math.abs(Math.sin(creep * Math.PI * 4)) * -14, 594, risen)
      scale = mix(1.07, 1.45, smooth(leap))
      tilt = -10 * smooth(leap) + Math.sin((t - revealAt) * 2.4) * 4 * span(t, revealAt, revealAt + 0.5)
      if (t > revealAt) blinkRate = (t - revealAt) % 2.6 > 2.3 ? 1 : 0
    }

    const since = answering ? t - revealAt : -1
    const lunge = answering ? smooth(span(t, revealAt - 0.25, revealAt)) : 0
    cut.current?.setAttribute('height', String(mix(WALL - 6, 738, lunge)))
    const squash = since > 0 ? Math.sin(since * 17) * 0.07 * Math.exp(-since * 5) : 0
    llama.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${scale * (1 + squash)} ${scale * (1 - squash)})`)
    eyes.current?.setAttribute('transform', `translate(0 -22) scale(1 ${blinkRate ? 0.12 : 1}) translate(0 22)`)

    const chew = since > 0 ? 0 : Math.sin(t * 6)
    jaw.current?.setAttribute('transform', `translate(${chew * 5} ${Math.abs(chew) * 2}) rotate(${chew * 4} 0 40)`)
    grin.current?.setAttribute('opacity', since > -0.25 && answering ? '1' : '0')

    const enter = answering ? 1 : back(span(t, 0, 0.8))
    rig.current?.setAttribute('transform', `translate(${(1 - enter) * -800} 0)`)
    const recoil = since > 0 ? Math.sin(since * 14) * 9 * Math.exp(-since * 4) : 0
    const aim = answering ? 0 : Math.sin(t * 0.9) * 3
    camera.current?.setAttribute('transform', `translate(${260 - Math.abs(recoil)} 545) rotate(${aim - recoil})`)

    const countdown = [0.35, 0.8, 1.15, 1.4, 1.6].some((at) => t >= at && t < at + 0.13)
    const lit = answering ? countdown : t % 1.6 < 0.3
    lamp.current?.setAttribute('fill', lit ? '#ffb443' : '#7a2a48')
    halo.current?.setAttribute('opacity', lit ? '0.35' : '0')

    const flash = since > 0 ? span(since, 0, 0.6) : 0
    snap.current?.setAttribute('transform', `translate(375 540) scale(${0.5 + smooth(flash)}) rotate(${flash * 30})`)
    snap.current?.setAttribute('opacity', String(since > 0 ? 1 - flash : 0))

    const fly = answering ? span(t, revealAt + 0.2, revealAt + 1.1) : 0
    const p = smooth(fly)
    const sway = since > 1.1 ? Math.sin((since - 1.1) * 1.8) * 2.5 : 0
    const size = fly > 0 ? mix(0.15, 1, back(fly)) : 0
    photo.current?.setAttribute(
      'transform',
      `translate(${mix(270, 1190, p)} ${mix(500, 576, p) - Math.sin(p * Math.PI) * 50}) rotate(${mix(-200, 5, p) + sway}) scale(${size})`,
    )
    photo.current?.setAttribute('opacity', fly > 0 ? '1' : '0')

    stars.current.forEach((el, i) => {
      const shown = answering ? back(span(t, revealAt + 0.8 + i * 0.1, revealAt + 1.2 + i * 0.1)) : 0
      const [sx, sy] = [[985, 470], [1420, 455], [1440, 640], [440, 450]][i]!
      el?.setAttribute('transform', `translate(${sx} ${sy}) scale(${shown * (1 + 0.2 * Math.sin(t * 3 + i * 2))})`)
    })
  }, answering ? 4.5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <clipPath id="mp-llama">
          <rect ref={cut} x={-400} y={0} width={2400} height={WALL - 6} />
        </clipPath>
        <clipPath id="mp-photo">
          <rect x={-150} y={-134} width={300} height={212} rx={6} />
        </clipPath>
      </defs>

      <g opacity={0.95}>
        <path d="M330 700L500 535Q530 505 556 538L720 700Z" fill="#35245f" />
        <path d="M780 700L1045 448Q1085 412 1112 462Q1140 520 1180 532Q1215 520 1240 545L1420 700Z" fill="#493379" />
        <path d="M1240 700L1400 560Q1425 540 1450 562L1600 700Z" fill="#35245f" />
        <path d="M950 552H1125M908 592H1225M866 632H1310M440 595H605M400 640H655" stroke="#6a4f9e" strokeWidth={9} strokeLinecap="round" />
      </g>

      <rect x={70} y={WALL} width={1460} height={62} rx={14} fill="#5d4d6d" />
      {BLOCKS.map((b, i) => (
        <g key={i}>
          <rect x={b.x + 2} y={b.y} width={b.w - 5} height={23} rx={9} fill={b.fill} />
          <path d={`M${b.x + 12} ${b.y + 6}h${b.w * 0.4}`} stroke="#e4d8d2" strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
      <rect x={62} y={WALL - 7} width={1476} height={20} rx={10} fill="#4cc9b0" />
      <g fill="#4cc9b0">
        {TUFTS.map((x, i) => (
          <path key={x} d={`M${x - 20} ${WALL - 2}q4 -10 6 -${18 + (i % 3) * 5}q8 8 10 12q4 -12 12 -18q0 12 2 18q6 -6 12 -8q-4 8 -4 16Z`} />
        ))}
      </g>

      <g clipPath="url(#mp-llama)">
        <g ref={llama} transform={`translate(900 ${HIDDEN})`}>
          <Neck />
          <LlamaHead eyes={(el) => { eyes.current = el }} jaw={(el) => { jaw.current = el }} grin={(el) => { grin.current = el }} />
        </g>
      </g>

      <g ref={rig}>
        <g strokeLinecap="round" fill="none">
          <path d="M260 578L188 730M260 578L332 730M260 578V722" stroke="#fff4df" strokeWidth={24} />
          <path d="M260 578L188 730M260 578L332 730M260 578V722" stroke="#e08f2a" strokeWidth={13} />
        </g>
        <rect x={236} y={568} width={48} height={26} rx={9} fill="#ffb443" />
        <g ref={camera} transform="translate(260 545)">
          <rect x={-70} y={-68} width={50} height={26} rx={8} fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} />
          <rect x={-92} y={-48} width={158} height={98} rx={20} fill="#f0587c" stroke="#fff4df" strokeWidth={7} />
          <path d="M-86 16H60V32Q60 46 44 46H-70Q-86 46 -86 32Z" fill="#d13a60" />
          <path d="M-74 -28h46" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          <path d="M46 -38H88Q96 -38 100 -46L118 -50V52L100 48Q96 40 88 40H46Z" fill="#35245f" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={116} cy={1} rx={12} ry={40} fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} />
          <circle ref={halo} cx={14} cy={-16} r={30} fill="#ffb443" opacity={0} />
          <circle ref={lamp} cx={14} cy={-16} r={15} fill="#7a2a48" stroke="#fff4df" strokeWidth={5} />
        </g>
      </g>

      <g ref={snap} opacity={0}>
        <path d="M0 -92Q12 -16 80 0Q12 16 0 92Q-12 16 -80 0Q-12 -16 0 -92Z" fill="#fff4df" />
      </g>

      <g ref={photo} opacity={0}>
        <rect x={-170} y={-154} width={340} height={306} rx={14} fill="#fff4df" stroke="#d9c3a0" strokeWidth={5} />
        <g clipPath="url(#mp-photo)">
          <rect x={-150} y={-134} width={300} height={212} fill="#8fa8ff" />
          <path d="M-150 50L-92 -50Q-78 -70 -64 -48L-10 50ZM40 50L104 -84Q116 -104 130 -82L170 0V50Z" fill="#493379" />
          <rect x={-150} y={34} width={300} height={44} fill="#4cc9b0" />
          <g transform="translate(4 -51) rotate(9) scale(1.74)">
            <Neck />
            <LlamaHead grin={(el) => el?.setAttribute('opacity', '1')} />
          </g>
        </g>
        <path d="M-70 116q18 -20 36 0t36 0t36 0t36 0" fill="none" stroke="#f0587c" strokeWidth={9} strokeLinecap="round" />
        <rect x={-42} y={-168} width={84} height={30} rx={5} fill="#ffb443" opacity={0.9} transform="rotate(-4 0 -153)" />
      </g>

      {[0, 1, 2, 3].map((i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z" fill="#ffb443" />
        </g>
      ))}
    </svg>
  )
}
