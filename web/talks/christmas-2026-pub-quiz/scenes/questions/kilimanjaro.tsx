import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 2.2, 0.035, 300, 1100)
    pad(v, [-5, -2, 0], 0.2, 0.022, 1.6)
    ;[0, 2, 3, 5, 7].forEach((d, i) => pluck(v, d, 0.7 + i * 0.28, 0.08))
  },
  answer: (v) => {
    ;[0, 2, 3, 5, 7, 8].forEach((d, i) => pluck(v, d, 0.1 + i * 0.17, 0.08))
    ;[8, 10].forEach((d, i) => bell(v, d, 1.2 + i * 0.14, 0.07))
    air(v, 1.6, 0.7, 0.045, 300, 2000)
    ;[-5, 0, 3, 5].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, -2, 0], revealAt, 0.025, 1.8)
    pluck(v, -3, 3.4, 0.13)
    ;[10, 12].forEach((d, i) => musicBox(v, d, 3.9 + i * 0.12, 0.07))
  },
}

const SUMMIT_Y = 560
const PATH = [[450, 722], [1120, 694], [545, 658], [1035, 622], [650, 590], [752, SUMMIT_Y + 2]] as const
const PEAK = { x: 895, y: 492 }
const CLIMBER = 1.1
const GIRAFFE = 1.15

const CLOUDS = [
  { x: 330, y: 668, s: 1.05, sway: 60, speed: 0.22 },
  { x: 1215, y: 632, s: 0.95, sway: 70, speed: 0.18 },
  { x: 800, y: 705, s: 0.7, sway: 190, speed: 0.13 },
]

const STARS = [
  [150, 470, 0.8], [330, 540, 0.55], [480, 440, 0.65], [1130, 450, 0.9], [1290, 540, 0.55], [1450, 455, 0.7],
] as const

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

function onPath(u: number) {
  const i = Math.min(PATH.length - 2, Math.floor(u))
  const [ax, ay] = PATH[i]!
  const [bx, by] = PATH[i + 1]!
  return { x: mix(ax, bx, u - i), y: mix(ay, by, u - i), dir: bx > ax ? 1 : -1 }
}

// Climb, stop for breath, climb, lose footing, toboggan back to the start
function climb(t: number) {
  const c = t % 17
  if (c < 5.5) return { ...onPath(mix(0, 1.9, c / 5.5)), walking: true, sliding: false }
  if (c < 7.5) return { ...onPath(1.9), walking: false, sliding: false }
  if (c < 12.5) return { ...onPath(mix(1.9, 3.7, (c - 7.5) / 5)), walking: true, sliding: false }
  if (c < 13.5) return { ...onPath(3.7), walking: false, sliding: false }
  if (c < 15.6) {
    const at = onPath(mix(3.7, 0, smooth(span(c, 13.5, 15.6))))
    return { ...at, dir: -at.dir, walking: false, sliding: true }
  }
  return { ...onPath(0), walking: false, sliding: false }
}

export default function KilimanjaroScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const mountain = useRef<SVGGElement>(null)
  const climber = useRef<SVGGElement>(null)
  const legA = useRef<SVGGElement>(null)
  const legB = useRef<SVGGElement>(null)
  const armA = useRef<SVGGElement>(null)
  const armB = useRef<SVGGElement>(null)
  const oh = useRef<SVGEllipseElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const puff = useRef<SVGGElement>(null)
  const hat = useRef<SVGGElement>(null)
  const giraffe = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const jaw = useRef<SVGGElement>(null)
  const lids = useRef<SVGGElement>(null)
  const neck = useRef<(SVGPathElement | null)[]>([])
  const spots = useRef<(SVGEllipseElement | null)[]>([])
  const shock = useRef<SVGGElement>(null)
  const clouds = useRef<(SVGGElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt

    const rise = answering ? 1 : back(span(t, 0, 0.9))
    mountain.current?.setAttribute('transform', `translate(0 ${(1 - rise) * 260})`)
    mountain.current?.setAttribute('opacity', String(answering ? 1 : span(t, 0, 0.25)))

    let pose = climb(Math.max(0, t - 0.7))
    if (answering) {
      const u = mix(3.3, 5, span(t, 0, 1.15))
      pose = { ...onPath(u), walking: t < 1.15, sliding: false }
      if (t >= 1.15) pose.dir = since > 0.05 ? 1 : -1
    }

    const step = pose.walking ? Math.sin(t * (answering ? 22 : 10)) : 0
    const cheer = answering ? back(span(t, 1.15, 1.45)) * (1 - smooth(span(since, -0.1, 0.1))) : 0
    const hop = answering ? Math.sin(span(t, 1.15, 1.6) * Math.PI) * 22 + Math.sin(span(since, 0, 0.45) * Math.PI) * 34 : 0
    const startled = answering && since > 0 && since < 1.9
    const tilt = pose.sliding ? -38 : pose.walking ? 7 : startled ? -8 : 0
    const bob = Math.abs(step) * 5 + hop
    const appear = answering ? 1 : back(span(t, 0.55, 0.95))
    const s = CLIMBER * appear
    const cy = pose.y - bob + (pose.sliding ? 6 : 0)
    climber.current?.setAttribute('transform', `translate(${pose.x} ${cy}) scale(${pose.dir * s} ${s}) rotate(${tilt})`)

    const kick = pose.sliding ? -70 : step * 28
    legA.current?.setAttribute('transform', `rotate(${kick} 0 -36)`)
    legB.current?.setAttribute('transform', `rotate(${pose.sliding ? -50 : -step * 28} 0 -36)`)

    const resting = !answering && !pose.walking && !pose.sliding && t > 2
    const shrug = answering && since > 2.2 ? Math.max(0, Math.sin((since - 2.2) * 1.6)) : 0
    const flail = pose.sliding ? -150 + Math.sin(t * 24) * 45 : null
    const front = flail ?? (cheer > 0 ? -112 * cheer : resting ? -125 + Math.sin(t * 9) * 10 : startled ? -100 : -35 - step * 25 - shrug * 35)
    const rear = flail !== null ? -flail : cheer > 0 ? 128 * cheer : startled ? 100 : 25 + step * 25 + shrug * 35
    armA.current?.setAttribute('transform', `translate(0 ${cheer * 8}) rotate(${front} 4 -66)`)
    armB.current?.setAttribute('transform', `rotate(${rear} -6 -66)`)

    const gape = startled || pose.sliding
    oh.current?.setAttribute('opacity', gape ? '1' : '0')
    grin.current?.setAttribute('opacity', gape ? '0' : '1')

    const breath = resting ? (t * 1.3) % 1 : -1
    puff.current?.setAttribute('transform', `translate(${pose.x + pose.dir * (34 + breath * 34)} ${cy - 90 - breath * 16}) scale(${0.4 + breath})`)
    puff.current?.setAttribute('opacity', String(breath < 0 ? 0 : (1 - breath) * 0.8))

    const up = answering ? back(span(t, revealAt - 0.5, revealAt + 0.05)) : 0
    const lean = answering ? smooth(span(t, 2.85, 3.4)) * (1 - smooth(span(t, 3.45, 3.95))) : 0
    const sway = since > 1.8 ? Math.sin((since - 1.8) * 1.4) : 0
    const hx = mix(PEAK.x, 850, lean) + sway * 7
    const hy = mix(PEAK.y + 230, PEAK.y, up) - lean * 100 + sway * 3
    const headTilt = -lean * 12 + sway * 3 + (since > 0 ? Math.sin(since * 9) * 9 * Math.exp(-since * 3) : 0)
    giraffe.current?.setAttribute('opacity', answering && t > revealAt - 0.5 ? '1' : '0')
    head.current?.setAttribute('transform', `translate(${hx} ${hy}) rotate(${headTilt}) scale(${GIRAFFE})`)

    const nx = hx + 22
    const ny = hy + 14
    const curve = `M${nx} ${ny}Q960 ${ny + 40} 942 760`
    neck.current.forEach((el) => el?.setAttribute('d', curve))
    spots.current.forEach((el, i) => {
      const p = 0.12 + i * 0.09
      const x = (1 - p) ** 2 * nx + 2 * (1 - p) * p * 960 + p ** 2 * 942
      const y = (1 - p) ** 2 * ny + 2 * (1 - p) * p * (ny + 40) + p ** 2 * 760
      el?.setAttribute('cx', String(x + (i % 2 ? 11 : -11)))
      el?.setAttribute('cy', String(y))
    })

    const chew = since > 1.8 ? Math.sin(t * 6) : 0
    jaw.current?.setAttribute('transform', `translate(${chew * 6} ${Math.abs(chew) * 3})`)
    const blink = t % 3.1 < 0.14 ? 1 : since > 1.75 ? 0.45 : 0
    lids.current?.setAttribute('transform', `translate(0 -30) scale(1 ${blink}) translate(0 30)`)

    // The hat rides the climber, gets nibbled off, then lands between the giraffe's horns
    const worn = { x: pose.x + pose.dir * 2 * s, y: cy - 108 * s, r: tilt * pose.dir, s }
    const rad = (headTilt * Math.PI) / 180
    const local = (x: number, y: number) => ({
      x: hx + (x * Math.cos(rad) - y * Math.sin(rad)) * GIRAFFE,
      y: hy + (x * Math.sin(rad) + y * Math.cos(rad)) * GIRAFFE,
    })
    let h = worn
    if (answering && t > 3.4) {
      const mouth = local(-78, 34)
      const crown = local(2, -48)
      const flip = smooth(span(t, 3.45, 3.95))
      h = {
        x: mix(mouth.x, crown.x, flip),
        y: mix(mouth.y, crown.y, flip) - Math.sin(flip * Math.PI) * 60,
        r: mix(-35, headTilt + 6, flip) + flip * 360,
        s: CLIMBER,
      }
    }
    hat.current?.setAttribute('transform', `translate(${h.x} ${h.y}) rotate(${h.r}) scale(${h.s})`)

    const jolt = answering ? span(since, 0, 0.2) * (1 - span(since, 0.9, 1.2)) : 0
    shock.current?.setAttribute('transform', `translate(${pose.x - 22} ${cy - 128}) scale(${jolt > 0 ? back(jolt) : 0})`)

    CLOUDS.forEach((c, i) => {
      const arrive = answering ? 1 : smooth(span(t, 0.1 + i * 0.1, 1.2 + i * 0.1))
      const from = i % 2 ? 1500 : -1500
      const x = c.x + Math.sin(t * c.speed + i * 2) * c.sway + (1 - arrive) * from
      clouds.current[i]?.setAttribute('transform', `translate(${x} ${c.y + Math.sin(t * 0.8 + i) * 4}) scale(${c.s})`)
    })

    stars.current.forEach((el, i) => {
      const [x, y, size] = STARS[i]!
      const shown = answering ? 1 : back(span(t, 0.4 + i * 0.08, 0.9 + i * 0.08))
      const flare = answering ? Math.sin(span(since, i * 0.07, 0.6 + i * 0.07) * Math.PI) * 0.9 : 0
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${size * shown * (1 + 0.2 * Math.sin(t * 2.3 + i * 1.7) + flare)})`)
    })
  }, answering ? 5 : 4)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d="M0 -22Q4 -4 22 0Q4 4 0 22Q-4 4 -22 0Q-4 -4 0 -22Z" fill="#fff4df" />
        </g>
      ))}

      <g ref={giraffe} opacity={0}>
        <path ref={(el) => { neck.current[0] = el }} fill="none" stroke="#fff4df" strokeWidth={74} strokeLinecap="round" />
        <path ref={(el) => { neck.current[1] = el }} fill="none" stroke="#ffc257" strokeWidth={60} strokeLinecap="round" />
        {Array.from({ length: 5 }, (_, i) => (
          <ellipse key={i} ref={(el) => { spots.current[i] = el }} rx={13} ry={11} fill="#b8662c" />
        ))}
        <g ref={head}>
          {[-14, 24].map((x) => (
            <g key={x}>
              <path d={`M${x} -34L${x + 4} -72`} stroke="#fff4df" strokeWidth={19} strokeLinecap="round" />
              <path d={`M${x} -34L${x + 4} -72`} stroke="#ffc257" strokeWidth={10} strokeLinecap="round" />
              <circle cx={x + 4} cy={-76} r={12} fill="#8a4a22" stroke="#fff4df" strokeWidth={4} />
            </g>
          ))}
          <path d="M34 -26Q84 -60 96 -34Q76 -6 40 -6Z" fill="#ffc257" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <path d="M46 -24Q72 -40 82 -34Q70 -18 48 -16Z" fill="#f0587c" />
          <ellipse rx={56} ry={50} fill="#ffc257" stroke="#fff4df" strokeWidth={7} />
          <ellipse cx={30} cy={16} rx={13} ry={10} fill="#b8662c" />
          <ellipse cx={34} cy={-20} rx={9} ry={11} fill="#b8662c" />
          <g ref={jaw}>
            <ellipse cx={-48} cy={33} rx={34} ry={18} fill="#f3c67c" stroke="#fff4df" strokeWidth={5} />
          </g>
          <ellipse cx={-50} cy={15} rx={46} ry={29} fill="#ffe0a3" />
          <path d="M-86 30Q-58 42 -20 30" fill="none" stroke="#8a4a22" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={-76} cy={7} rx={5} ry={7} fill="#8a4a22" />
          <ellipse cx={-52} cy={5} rx={5} ry={7} fill="#8a4a22" />
          {[-24, 14].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-18} r={15} fill="#fff4df" stroke="#8a4a22" strokeWidth={3} />
              <circle cx={x - 5} cy={-16} r={8} fill="#1d1238" />
              <circle cx={x - 7} cy={-19} r={2.5} fill="#fff4df" />
            </g>
          ))}
          <g ref={lids} transform="scale(1 0)">
            {[-24, 14].map((x) => (
              <rect key={x} x={x - 17} y={-35} width={34} height={33} rx={14} fill="#e8a541" />
            ))}
          </g>
        </g>
      </g>

      <g ref={mountain}>
        <path d={`M110 738C300 722 430 672 560 612Q640 578 672 ${SUMMIT_Y}Q720 ${SUMMIT_Y - 9} 760 ${SUMMIT_Y}Q810 ${SUMMIT_Y + 10} 860 ${SUMMIT_Y}Q900 ${SUMMIT_Y - 8} 940 ${SUMMIT_Y + 2}Q990 586 1080 624C1200 682 1330 724 1500 738Z`} fill="#6b4f9e" stroke="#8d72c2" strokeWidth={7} strokeLinejoin="round" />
        <path d={`M860 ${SUMMIT_Y}Q900 ${SUMMIT_Y - 8} 940 ${SUMMIT_Y + 2}Q990 586 1080 624C1200 682 1330 724 1500 738H1040C1010 680 940 610 860 ${SUMMIT_Y}Z`} fill="#543c85" />
        <path d={`M560 612Q640 578 672 ${SUMMIT_Y}Q720 ${SUMMIT_Y - 9} 760 ${SUMMIT_Y}Q810 ${SUMMIT_Y + 10} 860 ${SUMMIT_Y}Q900 ${SUMMIT_Y - 8} 940 ${SUMMIT_Y + 2}Q990 586 1052 613Q1030 632 1008 610Q988 596 972 628Q958 652 938 622Q920 596 890 608Q868 646 842 610Q822 590 792 604Q772 638 744 608Q720 592 696 612Q676 644 654 610Q630 592 606 618Q580 634 560 612Z`} fill="#fff4df" />
        <path d={`M860 ${SUMMIT_Y}Q900 ${SUMMIT_Y - 8} 940 ${SUMMIT_Y + 2}Q990 586 1052 613Q1030 632 1008 610Q988 596 972 628Q958 652 938 622Q930 590 860 ${SUMMIT_Y}Z`} fill="#c9d5ff" />
        <polyline points={PATH.map((p) => p.join(',')).join(' ')} fill="none" stroke="#ffb443" strokeWidth={6} strokeDasharray="3 17" strokeLinecap="round" strokeLinejoin="round" />

        <path d="M60 748Q200 712 420 728Q800 744 1180 726Q1400 710 1545 748Z" fill="#35245f" stroke="#493379" strokeWidth={6} strokeLinejoin="round" />
        {[[215, 1], [1400, 0.85]].map(([x, k]) => (
          <g key={x} transform={`translate(${x} 730) scale(${k})`}>
            <path d="M-6 0Q4 -50 -2 -82L-44 -114M0 -70L40 -112M-2 -82L2 -120" fill="none" stroke="#c98a5e" strokeWidth={13} strokeLinecap="round" />
            <path d="M-108 -112Q-100 -142 -52 -138Q-28 -168 20 -152Q76 -160 88 -132Q116 -122 100 -108Q0 -98 -108 -112Z" fill="#4cc9b0" />
            <path d="M-108 -112Q0 -98 100 -108Q96 -118 76 -118Q0 -108 -108 -112Z" fill="#2f9c86" />
          </g>
        ))}
      </g>

      <g ref={climber} transform="scale(0)">
        {[legB, legA].map((ref, i) => (
          <g key={i} ref={ref}>
            <path d="M0 -36V-10" stroke="#fff4df" strokeWidth={19} strokeLinecap="round" />
            <path d="M0 -36V-10" stroke="#1d1238" strokeWidth={13} strokeLinecap="round" />
            <path d="M-9 -12H6Q19 -11 19 0H-9Z" fill="#ffb443" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
          </g>
        ))}
        <rect x={-42} y={-80} width={28} height={46} rx={12} fill="#4cc9b0" stroke="#fff4df" strokeWidth={4} />
        <rect x={-40} y={-90} width={30} height={15} rx={7} fill="#8fa8ff" stroke="#fff4df" strokeWidth={3} />
        <g ref={armB}>
          <path d="M-6 -66L-10 -40" stroke="#d13a60" strokeWidth={14} strokeLinecap="round" />
          <circle cx={-11} cy={-34} r={8} fill="#2f9c86" stroke="#fff4df" strokeWidth={3} />
        </g>
        <rect x={-21} y={-76} width={42} height={46} rx={17} fill="#f0587c" stroke="#fff4df" strokeWidth={4} />
        <path d="M-17 -40H17" stroke="#d13a60" strokeWidth={8} strokeLinecap="round" />
        <circle cx={2} cy={-92} r={23} fill="#f2c29b" stroke="#fff4df" strokeWidth={4} />
        <path d="M-21 -96Q-18 -122 4 -115Q14 -124 22 -108Q6 -104 -8 -106Q-12 -94 -21 -96Z" fill="#8a4a22" />
        <circle cx={6} cy={-95} r={3.5} fill="#1d1238" />
        <circle cx={18} cy={-95} r={3.5} fill="#1d1238" />
        <circle cx={19} cy={-85} r={5} fill="#f0587c" opacity={0.75} />
        <path ref={grin} d="M3 -84Q9 -77 16 -83" fill="none" stroke="#1d1238" strokeWidth={3.5} strokeLinecap="round" />
        <ellipse ref={oh} cx={10} cy={-80} rx={5} ry={7} fill="#1d1238" opacity={0} />
        <path d="M-12 -72Q4 -62 18 -72" fill="none" stroke="#4cc9b0" strokeWidth={10} strokeLinecap="round" />
        <g ref={armA}>
          <path d="M4 -66V-40" stroke="#fff4df" strokeWidth={19} strokeLinecap="round" />
          <path d="M4 -66V-40" stroke="#f0587c" strokeWidth={13} strokeLinecap="round" />
          <circle cx={4} cy={-33} r={9} fill="#4cc9b0" stroke="#fff4df" strokeWidth={3} />
        </g>
      </g>

      <g ref={puff} opacity={0} fill="#fff4df">
        <circle r={10} />
        <circle cx={12} cy={-4} r={8} />
        <circle cx={-10} cy={3} r={6} />
      </g>

      <g ref={hat} transform="scale(0)">
        <path d="M-25 2Q-24 -30 0 -30Q24 -30 25 2Z" fill="#ffb443" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
        <rect x={-28} y={-6} width={56} height={14} rx={7} fill="#e08f2a" stroke="#fff4df" strokeWidth={3} />
        <circle cy={-34} r={11} fill="#fff4df" />
      </g>

      <g ref={shock} transform="scale(0)" stroke="#ffb443" strokeWidth={10} strokeLinecap="round">
        <path d="M-22 0L-48 -10M-12 -18L-28 -44M8 -24L10 -54" />
      </g>

      {CLOUDS.map((_, i) => (
        <g key={i} ref={(el) => { clouds.current[i] = el }} transform="translate(-600 0)">
          <path d="M-105 28Q-140 26 -134 4Q-128 -18 -92 -12Q-86 -46 -44 -42Q-12 -72 28 -46Q72 -56 82 -18Q128 -22 132 6Q136 28 102 28Z" fill="#fff4df" opacity={0.94} />
          <path d="M-134 8Q-70 24 0 14Q70 4 132 8Q134 28 102 28H-105Q-134 27 -134 8Z" fill="#c9d5ff" />
        </g>
      ))}
    </svg>
  )
}
