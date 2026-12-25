import { useRef } from 'react'
import { interpolateRgb } from 'd3'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 0.8, 0.035, 500, 1800)
    ;[0, 2, 3, 2].forEach((d, i) => pluck(v, d, 0.7 + i * 0.28, 0.09))
    musicBox(v, 8, 1.9, 0.07)
  },
  answer: (v) => {
    ;[0, 2, 3, 5, 3, 7].forEach((d, i) => pluck(v, d, 0.15 + i * 0.18, 0.08))
    air(v, 1.35, 0.8, 0.045, 400, 2200)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.085))
    pad(v, [0, 3, 5], revealAt, 0.03, 2.2)
    ;[8, 10, 12, 10, 13].forEach((d, i) => musicBox(v, d, revealAt + 0.45 + i * 0.14, 0.07))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

const blush = interpolateRgb('#dd9a66', '#ea8270')

const FINGERS = [
  { x1: 815, y1: 535, x2: 975, y2: 455, w: 68 },
  { x1: 975, y1: 517, x2: 1250, y2: 484, w: 54 },
  { x1: 990, y1: 570, x2: 1320, y2: 562, w: 56 },
  { x1: 985, y1: 621, x2: 1275, y2: 638, w: 54 },
  { x1: 950, y1: 660, x2: 1165, y2: 702, w: 46 },
]

const ARM = 'M-420 510C0 505 460 522 735 515C800 500 835 480 905 482L975 490Q1012 500 1012 540V640Q1008 682 962 686C880 692 815 650 735 638C460 632 0 652 -420 645Z'

const SPARKLES = [
  [330, 478, 0.8], [395, 690, 0.6], [640, 482, 1], [720, 690, 0.85], [880, 437, 0.7],
  [1110, 438, 0.9], [1310, 462, 0.75], [1345, 640, 1], [1060, 718, 0.7],
] as const

const ARM_BONES = [
  [290, 548, 745, 556], [290, 610, 745, 597],
  [845, 545, 945, 521], [858, 573, 958, 570], [850, 601, 950, 618], [830, 628, 918, 655],
  [785, 560, 790, 566], [790, 600, 796, 605],
]

function Bones({ list }: { list: number[][] }) {
  return (
    <g stroke="#fff4df" strokeLinecap="round" fill="none">
      {list.map(([x1, y1, x2, y2], i) => (
        <g key={i}>
          <path d={`M${x1} ${y1}L${x2} ${y2}`} strokeWidth={13} />
          <path d={`M${x1} ${y1}h0.1M${x2} ${y2}h0.1`} strokeWidth={25} />
        </g>
      ))}
    </g>
  )
}

type FingerRef = (i: number) => (el: SVGGElement | null) => void

function Silhouette({ grow, fingerRef }: { grow: number; fingerRef: FingerRef }) {
  return (
    <g fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d={ARM} strokeWidth={grow} />
      {FINGERS.map((f, i) => (
        <g key={i} ref={fingerRef(i)}>
          <path d={`M${f.x1} ${f.y1}L${f.x2} ${f.y2}`} strokeWidth={f.w + grow} />
        </g>
      ))}
    </g>
  )
}

export default function LargestOrganScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const hand = useRef<SVGGElement>(null)
  const halo = useRef<SVGGElement>(null)
  const outline = useRef<SVGGElement>(null)
  const skin = useRef<SVGGElement>(null)
  const creases = useRef<SVGGElement>(null)
  const face = useRef<SVGGElement>(null)
  const rosette = useRef<SVGGElement>(null)
  const xray = useRef<SVGGElement>(null)
  const zoom = useRef<SVGGElement>(null)
  const clip = useRef<SVGCircleElement>(null)
  const glass = useRef<SVGGElement>(null)
  const handle = useRef<SVGGElement>(null)
  const eyes = useRef<(SVGGElement | null)[]>([])
  const pupils = useRef<(SVGGElement | null)[]>([])
  const brows = useRef<(SVGPathElement | null)[]>([])
  const fingers = useRef<(SVGGElement | null)[]>([])
  const sparkles = useRef<(SVGGElement | null)[]>([])

  const fingerRef = (layer: number) => (i: number) => (el: SVGGElement | null) => {
    fingers.current[layer * FINGERS.length + i] = el
  }

  useFrame((t) => {
    const since = answering ? t - revealAt : -1
    const enter = answering ? 1 : smooth(span(t, 0, 0.8))
    const handX = (1 - enter) * -1700
    const bounce = since > 0 ? Math.sin(since * 13) * Math.exp(-since * 4) * 12 : 0
    hand.current?.setAttribute('transform', `translate(${handX} ${-bounce})`)

    fingers.current.forEach((el, n) => {
      const i = n % FINGERS.length
      const f = FINGERS[i]!
      const idle = Math.sin(t * 1.6 - i * 0.7) * 1.6
      const wave = since > 0 ? Math.sin(since * 9 - i * 0.9) * 7 * Math.exp(-since * 0.7) : 0
      el?.setAttribute('transform', `rotate(${idle + wave} ${f.x1} ${f.y1})`)
    })

    const lit = smooth(span(since, -0.05, 0.3))
    halo.current?.setAttribute('opacity', String(lit * (0.45 + 0.12 * Math.sin(since * 2.4))))
    outline.current?.setAttribute('color', lit > 0.5 ? '#ffb443' : '#fff4df')
    skin.current?.setAttribute('color', blush(lit * (0.85 + 0.15 * Math.sin(since * 2))))
    creases.current?.setAttribute('opacity', String(1 - lit * 0.75))
    face.current?.setAttribute('opacity', String(lit))
    face.current?.setAttribute('transform', `translate(880 578) scale(${since > 0 ? back(span(since, 0, 0.45)) : 0})`)

    const drop = answering ? span(since, 0.15, 0.65) : 0
    const swing = Math.sin(since * 4) * 9 * Math.exp(-Math.max(0, since - 0.6) * 0.6)
    rosette.current?.setAttribute('opacity', drop > 0 ? '1' : '0')
    rosette.current?.setAttribute('transform', `translate(500 ${mix(330, 562, back(drop))}) rotate(${swing}) scale(${mix(1.5, 1, drop)})`)

    const retreat = answering ? smooth(span(t, 1.35, 1.95)) : 0
    const roamX = answering
      ? 900 + 270 * Math.sin(t * 5.2) * span(t, 0, 0.3)
      : 900 + 270 * Math.sin((t - 1) * 0.55) * span(t, 1, 3)
    const roamY = 570 + 26 * Math.sin(t * (answering ? 8 : 1.3))
    const hop = since > 0 ? Math.abs(Math.sin(since * 7)) * 45 * Math.exp(-since * 2.2) : 0
    const x = mix(roamX, 1455, retreat) + (1 - enter) * 1100
    const y = mix(roamY, 566, retreat) - hop + (retreat === 1 ? Math.sin(t * 2) * 5 : 0)
    const size = mix(1, 0.68, retreat)
    glass.current?.setAttribute('transform', `translate(${x} ${y}) scale(${size})`)
    handle.current?.setAttribute('transform', `rotate(${mix(24, 76, retreat)})`)
    clip.current?.setAttribute('cx', String(x))
    clip.current?.setAttribute('cy', String(y))
    clip.current?.setAttribute('r', String(118 * size))
    zoom.current?.setAttribute('transform', `translate(${x} ${y}) scale(1.18) translate(${-x} ${-y})`)
    xray.current?.setAttribute('opacity', String(1 - retreat))

    const surprise = since > 0 ? back(span(since, 0, 0.3)) : 0
    const blink = t % 3.7 > 3.55 && since < 0 ? 0.15 : 1
    eyes.current.forEach((el, i) => {
      el?.setAttribute('transform', `translate(${i ? 36 : -36} ${-142 - surprise * 10}) scale(${1 + surprise * 0.25} ${(1 + surprise * 0.25) * blink})`)
    })
    pupils.current.forEach((el) => {
      const lookX = mix(Math.sin(t * 1.1) * 5, -10, retreat)
      el?.setAttribute('transform', `translate(${lookX} ${mix(9, 4, retreat)}) scale(${1 - surprise * 0.12})`)
    })
    brows.current.forEach((el, i) => {
      const quizzical = i ? Math.sin(t * 1.4) * 6 : -Math.sin(t * 1.4) * 4
      el?.setAttribute('transform', `translate(${i ? 36 : -36} ${-186 + quizzical * (1 - lit) - surprise * 20})`)
    })

    sparkles.current.forEach((el, i) => {
      const [sx, sy, s] = SPARKLES[i]!
      const shown = answering ? back(span(since, sx / 3000 - 0.1, sx / 3000 + 0.3)) : 0
      const twinkle = 1 + 0.22 * Math.sin(t * 2.6 + i * 1.9)
      el?.setAttribute('transform', `translate(${sx} ${sy}) scale(${s * shown * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id="largest-organ-lens">
        <circle ref={clip} r={118} />
      </clipPath>

      <g ref={hand}>
        <g ref={halo} color="#ffb443" opacity={0}>
          <Silhouette grow={52} fingerRef={fingerRef(0)} />
        </g>
        <g ref={outline} color="#fff4df">
          <Silhouette grow={18} fingerRef={fingerRef(1)} />
        </g>
        <g ref={skin} color="#dd9a66">
          <Silhouette grow={0} fingerRef={fingerRef(2)} />
        </g>
        <g ref={creases} fill="none" stroke="#b56f49" strokeWidth={8} strokeLinecap="round">
          <path d="M975 535Q905 548 870 530M985 590Q900 575 830 605M868 530Q815 580 815 632" />
          <path d="M1095 484L1103 522M1125 540L1127 590M1118 605L1114 655M1065 658L1054 702M905 462L938 510" />
        </g>
        <g ref={face} opacity={0}>
          <path d="M-58 -16Q-38 -40 -18 -16M28 -16Q48 -40 68 -16M-14 16Q6 40 28 16" fill="none" stroke="#1d1238" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={-64} cy={18} rx={23} ry={14} fill="#f0587c" />
          <ellipse cx={76} cy={18} rx={23} ry={14} fill="#f0587c" />
        </g>
        <g>
          <rect x={-440} y={489} width={660} height={177} rx={20} fill="#4cc9b0" />
          {[-300, -190, -80, 30, 140].map((sx) => (
            <path key={sx} d={`M${sx} 500L${sx + 30} 577L${sx} 655`} fill="none" stroke="#2f9c86" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          <rect x={195} y={480} width={68} height={195} rx={28} fill="#fff4df" />
          <path d="M215 500V655M242 500V655" stroke="#e8d6b4" strokeWidth={9} strokeLinecap="round" />
        </g>
      </g>

      <g ref={xray} clipPath="url(#largest-organ-lens)">
        <rect x={-400} y={200} width={2400} height={800} fill="#1d1238" />
        <g ref={zoom}>
          <g color="#493379">
            <Silhouette grow={0} fingerRef={fingerRef(3)} />
          </g>
          <g>
            <Bones list={ARM_BONES} />
            {FINGERS.map((f, i) => (
              <g key={i} ref={fingerRef(4)(i)}>
                <Bones
                  list={(i ? [[0.04, 0.3], [0.52, 0.68], [0.88, 0.97]] : [[0.22, 0.48], [0.75, 0.95]]).map(([a, b]) => [
                    mix(f.x1, f.x2, a!), mix(f.y1, f.y2, a!), mix(f.x1, f.x2, b!), mix(f.y1, f.y2, b!),
                  ])}
                />
              </g>
            ))}
          </g>
        </g>
      </g>

      <g ref={glass}>
        <g ref={handle}>
          <rect x={112} y={-20} width={52} height={40} rx={8} fill="#8fa8ff" />
          <rect x={150} y={-28} width={118} height={56} rx={28} fill="#f0587c" stroke="#fff4df" strokeWidth={7} />
          <path d="M175 -12H235" stroke="#fff4df" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
        </g>
        <circle r={118} fill="#8fa8ff" opacity={0.14} />
        <circle r={128} fill="none" stroke="#ffb443" strokeWidth={26} />
        <circle r={141} fill="none" stroke="#fff4df" strokeWidth={6} />
        <path d="M-90 -35A96 96 0 0 1 -35 -90M-98 -5v2" fill="none" stroke="#fff4df" strokeWidth={12} strokeLinecap="round" opacity={0.75} />
        {[0, 1].map((i) => (
          <g key={i}>
            <g ref={(el) => { eyes.current[i] = el }}>
              <circle r={30} fill="#fff4df" stroke="#1d1238" strokeWidth={6} />
              <g ref={(el) => { pupils.current[i] = el }}>
                <circle r={13} fill="#1d1238" />
                <circle cx={4} cy={-5} r={4} fill="#fff4df" />
              </g>
            </g>
            <path ref={(el) => { brows.current[i] = el }} d="M-22 4Q0 -8 22 4" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
          </g>
        ))}
      </g>

      <g ref={rosette} opacity={0}>
        <path d="M-35 30L-62 122L-34 108L-16 132L6 40ZM35 30L62 122L34 108L16 132L-6 40Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={Math.cos((i * Math.PI) / 6) * 55} cy={Math.sin((i * Math.PI) / 6) * 55} r={19} fill="#f0587c" />
        ))}
        <circle r={58} fill="#f0587c" />
        <circle r={41} fill="#fff4df" />
        <path d="M0 -30L8 -10L30 -9L13 5L19 26L0 14L-19 26L-13 5L-30 -9L-8 -10Z" fill="#ffb443" stroke="#ffb443" strokeWidth={6} strokeLinejoin="round" />
      </g>

      {SPARKLES.map((_, i) => (
        <g key={i} ref={(el) => { sparkles.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
