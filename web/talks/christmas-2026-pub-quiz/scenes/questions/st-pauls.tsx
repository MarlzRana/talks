import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 0.6, 0.035, 500, 1600)
    ;[0.6, 0.85, 1.1, 1.4].forEach((at, i) => air(v, at, 0.18, 0.04, 3200 + i * 200, 4600, 2))
    ;[3, 5, 7, 8].forEach((d, i) => pluck(v, d, 0.7 + i * 0.28, 0.08))
    musicBox(v, 10, 1.85, 0.06)
  },
  answer: (v) => {
    ;[0.2, 0.38, 0.56, 0.76, 0.98, 1.18].forEach((at, i) => pluck(v, i + 2, at, 0.09))
    air(v, 1.35, 0.85, 0.045, 2200, 500)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, 0, 3], revealAt, 0.025, 2)
    ;[12, 14, 13, 15, 12, 15].forEach((d, i) => musicBox(v, d, revealAt + 0.75 + i * 0.09, 0.055))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

const STONE = '#fff4df'
const STONE_SHADE = '#e8d6b4'
const LEAD = '#b7c3ee'

const arches = (xs: number[], y: number, w: number, h: number) =>
  xs.map((x) => `M${x - w / 2} ${y}v${-h}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h}z`).join('')

const tower = (x: number) => ({
  outline: `M${x - 40} 718V592H${x - 34}V584H${x - 28}V558C${x - 28} 540 ${x - 12} 538 ${x - 5} 532L${x} 512L${x + 5} 532C${x + 12} 538 ${x + 28} 540 ${x + 28} 558V584H${x + 34}V592H${x + 40}V718Z`,
  detail: `M${x - 28} 558H${x + 28}M${x - 40} 640H${x + 40}`,
  windows: arches([x - 11, x + 11], 582, 11, 12) + arches([x], 628, 20, 22) + arches([x], 696, 22, 30),
})

// Listed in drawing order
const PARTS = [
  {
    fill: STONE, base: 718, rise: 0.15,
    outline: 'M520 718V650H514V640H926V650H920V718Z',
    detail: 'M520 660H920',
    windows: arches([552, 596, 640, 800, 844, 888], 704, 22, 24) + arches([720], 718, 44, 30),
  },
  { fill: STONE_SHADE, base: 718, rise: 0.35, ...tower(478) },
  { fill: STONE_SHADE, base: 718, rise: 0.5, ...tower(962) },
  {
    fill: STONE, base: 640, rise: 0.7,
    outline: 'M614 640V626H626V586H620V574H820V586H814V626H826V640Z',
    detail: 'M626 626H814M626 586H814' + [642, 664, 686, 708, 732, 754, 776, 798].map((x) => `M${x} 626V586`).join(''),
    windows: arches([653, 697, 743, 787], 618, 12, 16),
  },
  {
    fill: LEAD, base: 574, rise: 0.92,
    outline: 'M632 574V566H636C636 516 674 488 720 488C766 488 804 516 804 566H808V574Z',
    detail: 'M636 566H804M720 488V566M696 492C674 510 666 536 666 566M744 492C766 510 774 536 774 566M671 505C650 522 648 544 648 566M769 505C790 522 792 544 792 566',
    windows: '',
  },
  {
    fill: STONE, base: 489, rise: 1.14,
    outline: 'M696 490V482H702V463H708C708 454 714 450 720 449C726 450 732 454 732 463H738V482H744V490Z',
    detail: 'M702 482H738M702 463H738M714 482V463M726 482V463',
    windows: '',
  },
]

const CROSS = 'M716 450V441H706V434H716V424H724V434H734V441H724V450Z'
const STROKES = [...PARTS.map((p) => p.outline), CROSS]
const STROKE_FROM = [0.55, 1.15, 1.65, 2.15, 2.85, 3.55, 4.05]
const STROKE_TO = [1.15, 1.65, 2.15, 2.85, 3.55, 4.05, 4.45]

const SPARKLES = [
  [385, 470, 1], [575, 500, 0.7], [885, 478, 0.9], [1045, 560, 0.8], [395, 610, 0.6], [1055, 680, 0.55],
] as const

const CURLS = [
  [-72, -196, 21], [-46, -213, 24], [-14, -215, 25], [16, -202, 25], [32, -176, 25], [40, -146, 26],
  [44, -114, 25], [42, -82, 23], [34, -52, 20], [8, -70, 19], [12, -102, 21], [12, -134, 21], [4, -170, 24],
  [-24, -194, 23], [-52, -195, 18],
] as const

function Pencil() {
  return (
    <g transform="rotate(-28)" strokeLinejoin="round">
      <path d="M0 0L30 -13H122Q136 -13 136 0T122 13H30Z" fill="#ffb443" stroke="#1d1238" strokeWidth={5} />
      <path d="M0 0L30 -13V13Z" fill="#fff4df" />
      <path d="M0 0L11 -5V5Z" fill="#1d1238" />
      <path d="M31 4H104V11H31Z" fill="#e08f2a" />
      <path d="M104 -11H116V11H104Z" fill="#8fa8ff" />
      <path d="M116 -11H123Q133 -11 133 0T123 11H116Z" fill="#f0587c" />
    </g>
  )
}

export default function StPaulsScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const sheet = useRef<SVGGElement>(null)
  const rolls = useRef<(SVGGElement | null)[]>([])
  const lines = useRef<(SVGPathElement | null)[]>([])
  const glints = useRef<(SVGPathElement | null)[]>([])
  const details = useRef<(SVGGElement | null)[]>([])
  const solids = useRef<(SVGGElement | null)[]>([])
  const cross = useRef<SVGGElement>(null)
  const pencil = useRef<SVGGElement>(null)
  const compass = useRef<SVGGElement>(null)
  const quill = useRef<SVGGElement>(null)
  const bird = useRef<SVGGElement>(null)
  const flap = useRef<SVGGElement>(null)
  const folded = useRef<SVGGElement>(null)
  const wig = useRef<SVGGElement>(null)
  const tail = useRef<SVGGElement>(null)
  const eye = useRef<SVGGElement>(null)
  const jaw = useRef<SVGPathElement>(null)
  const notes = useRef<(SVGGElement | null)[]>([])
  const sparkles = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const unroll = answering ? 1 : smooth(span(t, 0, 0.65))
    sheet.current?.setAttribute('transform', `translate(720 0) scale(${unroll} 1) translate(-720 0)`)
    rolls.current.forEach((el, i) => el?.setAttribute('transform', `translate(${720 + (i ? 1 : -1) * 390 * unroll} 0)`))

    STROKES.forEach((_, i) => {
      const p = answering ? 1 : span(t, STROKE_FROM[i]!, STROKE_TO[i]!)
      const line = lines.current[i]
      line?.setAttribute('stroke-dashoffset', String(1 - p))
      line?.setAttribute('opacity', p > 0 ? '1' : '0')
      details.current[i]?.setAttribute('opacity', String(smooth(span(p, 0.6, 1))))

      const lap = ((t - 7) % 7) - i * 0.22
      const glint = !answering && t > 7 && lap > 0 && lap < 1.4
      glints.current[i]?.setAttribute('stroke-dashoffset', String(0.25 - 1.25 * (lap / 1.4)))
      glints.current[i]?.setAttribute('opacity', glint ? '1' : '0')
    })

    const active = STROKE_TO.findIndex((to) => t < to)
    const drawing = !answering && active >= 0
    const tap = Math.max(0, Math.sin(t * 9)) * (t % 3.2 < 0.7 ? 1 : 0)
    const rest = { x: 868 + Math.sin(t * 0.9) * 10, y: 530 + Math.sin(t * 1.7) * 6 - tap * 14 }
    let tip = rest
    if (drawing) {
      const path = lines.current[active]
      if (path) tip = path.getPointAtLength(path.getTotalLength() * span(t, STROKE_FROM[active]!, STROKE_TO[active]!))
      const join = smooth(span(t, 0.2, 0.55))
      tip = { x: lerp(1100, tip.x, join), y: lerp(640, tip.y, join) }
    } else if (!answering) {
      const leave = smooth(span(t, 4.45, 5.1))
      tip = { x: lerp(720, rest.x, leave), y: lerp(424, rest.y, leave) }
    }
    if (answering) {
      const fly = smooth(span(t, 0.9, revealAt))
      tip = { x: lerp(rest.x, 1223, fly), y: lerp(rest.y, 463, fly) - Math.sin(fly * Math.PI) * 90 }
    }
    pencil.current?.setAttribute('transform', `translate(${tip.x} ${tip.y}) rotate(${answering ? -360 * smooth(span(t, 0.9, revealAt)) : 0})`)
    pencil.current?.setAttribute('opacity', answering ? (since < 0 ? '1' : '0') : String(span(t, 0.2, 0.4)))

    PARTS.forEach((part, i) => {
      const p = answering ? span(t, part.rise, part.rise + 0.45) : 0
      const s = p > 0 ? back(p) : 0
      const el = solids.current[i]
      el?.setAttribute('transform', `translate(720 ${part.base}) scale(1 ${s}) translate(-720 ${-part.base})`)
      el?.setAttribute('opacity', p > 0 ? '1' : '0')
    })
    const topped = answering ? span(t, 1.4, 1.8) : 0
    cross.current?.setAttribute('transform', `translate(720 450) scale(${topped > 0 ? back(topped) : 0}) translate(-720 -450)`)

    compass.current?.setAttribute('transform', `rotate(${Math.sin(t * 1.3) * 7} 105 718)`)
    quill.current?.setAttribute('transform', `rotate(${Math.sin(t * 1.9) * 5} 268 678)`)

    const flight = span(t, 1.35, revealAt)
    const flying = flight < 1
    const eased = 1 - (1 - flight) ** 2
    const x = lerp(1990, 1265, eased)
    const y = lerp(470, 653, flight ** 2) - Math.sin(flight * Math.PI) * 60
    const squash = since > 0 ? Math.sin(since * 16) * 0.13 * Math.exp(-since * 4.5) : 0
    const breathe = since > 0 ? Math.sin(t * 2.4) * 0.012 : 0
    const bowAt = (since - 1.9) % 6
    const bow = since > 1.9 && bowAt < 1.4 ? smooth(span(bowAt, 0, 0.45)) * (1 - smooth(span(bowAt, 0.9, 1.4))) : 0
    const hop = since > 0 ? Math.abs(Math.sin(span(since, 0.45, 0.8) * Math.PI)) * 22 : 0
    bird.current?.setAttribute(
      'transform',
      `translate(${x} ${y - hop}) rotate(${flying ? (1 - flight) * 14 - 6 : -15 * bow}) scale(${1 + squash + breathe} ${1 - squash - breathe})`,
    )
    bird.current?.setAttribute('opacity', answering && flight > 0 ? '1' : '0')
    flap.current?.setAttribute('transform', `translate(5 -105) scale(1 ${Math.sin(t * 30)})`)
    flap.current?.setAttribute('opacity', flying ? '1' : '0')
    folded.current?.setAttribute('opacity', flying ? '0' : '1')
    const lag = since > 0 ? -Math.abs(Math.sin(since * 11)) * 20 * Math.exp(-since * 3.5) : -10 * flight
    wig.current?.setAttribute('transform', `translate(0 ${lag})`)
    const flick = since > 0 ? Math.sin(since * 14) * 9 * Math.exp(-(since % 2.2) * 3) : 0
    tail.current?.setAttribute('transform', `rotate(${flick} 55 -105)`)
    const blink = t % 3.4 > 3.25 ? 0.12 : 1
    eye.current?.setAttribute('transform', `translate(-58 -160) scale(1 ${blink})`)
    const singing = since > 0.75 && (since - 0.75) % 4 < 1
    jaw.current?.setAttribute('transform', `rotate(${singing ? -16 - 8 * Math.sin(t * 28) : 0} -94 -146)`)

    notes.current.forEach((el, i) => {
      const age = since - 0.75 - i * 0.3
      const p = age < 0 ? -1 : (age % 4) / 1.6
      if (!answering || p < 0 || p > 1) return el?.setAttribute('opacity', '0')
      const nx = 1105 - p * (40 + i * 30) + Math.sin(p * 7 + i) * 12
      const ny = 505 - p * (70 - i * 8)
      el?.setAttribute('transform', `translate(${nx} ${ny}) rotate(${Math.sin(p * 6 + i) * 18}) scale(${0.6 + 0.5 * Math.min(1, p * 4)})`)
      el?.setAttribute('opacity', String(1 - p ** 3))
    })

    sparkles.current.forEach((el, i) => {
      const [sx, sy, s] = SPARKLES[i]!
      const shown = answering ? back(span(t, revealAt + i * 0.07, revealAt + 0.4 + i * 0.07)) : 0
      const twinkle = 1 + 0.2 * Math.sin(t * 2.5 + i * 1.7)
      el?.setAttribute('transform', `translate(${sx} ${sy}) scale(${s * shown * twinkle})`)
    })
  }, answering ? 5 : 6)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <g ref={sheet}>
        <rect x={330} y={416} width={780} height={318} rx={6} fill="#2c4699" />
        <g stroke="#8fa8ff" strokeWidth={2} opacity={0.25}>
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${362 + i * 42} 424V726`} />)}
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M338 ${449 + i * 42}H1102`} />)}
        </g>
        <g stroke="#8fa8ff" strokeWidth={4} strokeLinecap="round" fill="none">
          <path d="M392 718H1048" />
          <path d="M385 512V718M372 512H398M372 718H398" />
          <path d="M620 452H675M765 452H820" strokeDasharray="10 9" />
          <circle cx={1052} cy={470} r={24} />
          <path d="M1052 436V504M1018 470H1086" />
        </g>
      </g>
      {[0, 1].map((i) => (
        <g key={i} ref={(el) => { rolls.current[i] = el }} transform={`translate(${i ? 1110 : 330} 0)`}>
          <rect x={-22} y={408} width={44} height={334} rx={22} fill="#8fa8ff" />
          <rect x={4} y={416} width={12} height={318} rx={6} fill="#6c82d6" />
          <rect x={-13} y={424} width={7} height={302} rx={3.5} fill="#fff4df" opacity={0.6} />
        </g>
      ))}

      <g fill="none" stroke="#fff4df" strokeLinecap="round" strokeLinejoin="round">
        {STROKES.map((d, i) => (
          <g key={i}>
            <path ref={(el) => { lines.current[i] = el }} d={d} pathLength={1} strokeDasharray="1 1" strokeWidth={5} opacity={0} />
            <g ref={(el) => { details.current[i] = el }} opacity={0} strokeWidth={3}>
              <path d={(PARTS[i]?.detail ?? '') + (PARTS[i]?.windows ?? '')} />
            </g>
            <path ref={(el) => { glints.current[i] = el }} d={d} pathLength={1} strokeDasharray="0.25 2" stroke="#ffb443" strokeWidth={8} opacity={0} />
          </g>
        ))}
      </g>

      {PARTS.map((part, i) => (
        <g key={i} ref={(el) => { solids.current[i] = el }} opacity={0}>
          <path d={part.outline} fill={part.fill} stroke="#1d1238" strokeWidth={4} strokeLinejoin="round" />
          <path d={part.detail} fill="none" stroke={part.fill === LEAD ? '#7d8ccc' : '#c5ab7e'} strokeWidth={5} strokeLinecap="round" />
          <path d={part.windows} fill="#493379" stroke="#c5ab7e" strokeWidth={3} />
        </g>
      ))}
      <g ref={cross} transform="scale(0)">
        <path d={CROSS} fill="#ffb443" stroke="#ffb443" strokeWidth={4} strokeLinejoin="round" />
        <circle cx={720} cy={450} r={8} fill="#ffb443" />
      </g>

      <g ref={compass}>
        <g transform="translate(-55 0)">
          <g fill="none" strokeLinecap="round">
            <path d="M205 500L160 716M205 500L252 700" stroke="#fff4df" strokeWidth={24} />
            <path d="M205 500L160 716M205 500L252 700" stroke="#8fa8ff" strokeWidth={14} />
            <path d="M205 500V458" stroke="#ffb443" strokeWidth={18} />
          </g>
          <circle cx={205} cy={500} r={26} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
          <circle cx={205} cy={500} r={9} fill="#1d1238" />
          <path d="M160 716L156 732" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
          <g transform="translate(254 704) rotate(-11)" strokeLinejoin="round">
            <path d="M-13 -30H13V12L0 30L-13 12Z" fill="#ffb443" stroke="#fff4df" strokeWidth={4} />
            <path d="M-7 20L0 30L7 20Z" fill="#1d1238" />
            <rect x={-17} y={-36} width={34} height={13} rx={5} fill="#f0587c" />
          </g>
        </g>
      </g>

      <g ref={quill}>
        <path d="M268 682C250 640 258 590 298 548C312 590 302 640 274 682Z" fill="#fff4df" />
        <path d="M270 690Q272 620 296 556" fill="none" stroke="#c5ab7e" strokeWidth={4} strokeLinecap="round" />
      </g>
      <path d="M244 680H292L296 694Q312 700 308 718Q306 732 292 732H244Q230 732 228 718Q224 700 240 694Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
      <path d="M242 710H278" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" opacity={0.7} />

      <g stroke="#fff4df" strokeWidth={4}>
        {[[1150, 700, 150], [1270, 702, 145], [1208, 668, 150]].map(([x, y, w], i) => (
          <g key={i}>
            <rect x={x} y={y! - 17} width={w} height={34} rx={17} fill={i === 2 ? '#8fa8ff' : '#6c82d6'} />
            <circle cx={x! + 17} cy={y} r={9} fill="#2c4699" />
            <rect x={x! + w! / 2} y={y! - 17} width={18} height={34} fill="#f0587c" stroke="none" />
          </g>
        ))}
      </g>

      <g ref={bird} opacity={0}>
        <g stroke="#ffb443" strokeWidth={9} strokeLinecap="round" fill="none">
          <path d="M-22 -30L-28 -4M-28 -4L-50 2M-28 -4L-14 3M28 -30L32 -4M32 -4L10 2M32 -4L48 3" />
        </g>
        <g ref={tail}>
          <path d="M45 -110C70 -150 88 -205 112 -232Q128 -246 142 -232Q158 -214 148 -190C136 -148 122 -104 92 -70Z" fill="#a8683c" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <path d="M98 -194L142 -185M84 -166L134 -153M72 -139L123 -123" stroke="#5a3420" strokeWidth={9} strokeLinecap="round" />
        </g>
        <path d="M-100 -150C-106 -196 -68 -214 -38 -210C2 -205 18 -168 38 -152C86 -146 120 -112 112 -80C100 -34 56 -18 4 -18C-62 -18 -100 -58 -100 -106Q-106 -130 -100 -150Z" fill="#a8683c" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-96 -134C-70 -118 -34 -124 -20 -100C0 -68 34 -54 66 -42C42 -24 8 -22 -18 -24C-70 -30 -97 -68 -96 -112Z" fill="#f3d9b1" />
        <path d="M-92 -178Q-60 -196 -20 -178" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />

        <g ref={eye}>
          <circle r={13} fill="#1d1238" />
          <circle cx={-4} cy={-5} r={4.5} fill="#fff4df" />
        </g>
        <ellipse cx={-64} cy={-132} rx={15} ry={9} fill="#f0587c" opacity={0.85} />
        <path ref={jaw} d="M-96 -148L-146 -141L-92 -137Z" fill="#e08f2a" stroke="#e08f2a" strokeWidth={4} strokeLinejoin="round" />
        <path d="M-94 -164Q-124 -162 -160 -141Q-124 -146 -94 -146Z" fill="#ffb443" stroke="#ffb443" strokeWidth={5} strokeLinejoin="round" />

        <g ref={folded}>
          <path d="M-6 -98C34 -124 94 -108 128 -68C94 -42 44 -38 14 -56C-6 -68 -18 -88 -6 -98Z" fill="#8a5130" stroke="#f3d9b1" strokeWidth={5} strokeLinejoin="round" />
          <path d="M62 -94L56 -55M84 -86L79 -52M103 -74L100 -56" stroke="#5a3420" strokeWidth={8} strokeLinecap="round" />
        </g>
        <g ref={flap} opacity={0}>
          <path d="M-18 0C-6 -70 46 -118 100 -116Q92 -96 104 -88Q82 -80 88 -62Q66 -58 66 -38Q50 -10 26 4Z" fill="#8a5130" stroke="#f3d9b1" strokeWidth={6} strokeLinejoin="round" />
        </g>

        <g ref={wig}>
          {CURLS.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r + 4} fill="#8d80b8" />)}
          {CURLS.map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill="#eee8fb" />
              <path d={`M${cx - r * 0.5} ${cy}a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.5} ${r * 0.5}`} fill="none" stroke="#b9aedb" strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
          <g transform="translate(-42 -190) scale(0.85)"><Pencil /></g>
        </g>
      </g>

      <g ref={pencil} opacity={0}>
        <Pencil />
      </g>

      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => { notes.current[i] = el }} opacity={0}>
          <ellipse rx={13} ry={10} fill="#ffb443" transform="rotate(-20)" />
          <path d="M11 -3V-46Q30 -38 28 -20" fill="none" stroke="#ffb443" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}

      {SPARKLES.map((_, i) => (
        <g key={i} ref={(el) => { sparkles.current[i] = el }} transform="scale(0)">
          <path d="M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z" fill="#ffb443" />
        </g>
      ))}
    </svg>
  )
}
