import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

const LANDINGS = [1.25, 1.55, 1.85, revealAt]

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 0.8, 0.03, 400, 1500)
    ;[-3, -1, -3, -1].forEach((d, i) => pluck(v, d, 0.95 + i * 0.2, 0.09))
    musicBox(v, 10, 1.7, 0.05)
    ;[0, 0.13].forEach((d) => air(v, 2.1 + d, 0.13, 0.05, 900, 300))
  },
  answer: (v) => {
    ;[5, 7, 10].forEach((d, i) => musicBox(v, d, 0.5 + i * 0.15, 0.08))
    LANDINGS.forEach((at, i) => {
      air(v, at - 0.4, 0.4, 0.045, 1400, 300)
      pluck(v, i - 4, at, 0.13)
    })
    ;[-5, 0, 3, 5].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, -2, 0], revealAt, 0.028, 2.2)
    ;[8, 10, 13].forEach((d, i) => musicBox(v, d, 2.8 + i * 0.09, 0.08))
  },
}

const WALL = 630
const CROWN_X = 915
const CROWN_Y = 565
const FOX_SCALE = 0.92
const CHIEF_SCALE = 1.05

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

const RAVENS = [
  { x: 255, face: 1, scale: 0.95, fromX: -420, fromY: 150 },
  { x: 440, face: 1, scale: 1, fromX: -520, fromY: 60 },
  { x: 1320, face: -1, scale: 0.9, fromX: 640, fromY: 130 },
  { x: 1062, face: -1, scale: CHIEF_SCALE, fromX: 560, fromY: 210 },
]

const BODY = 'M-64 -60C-66 -112 -16 -142 30 -130C70 -116 76 -64 46 -40C16 -16 -42 -22 -64 -60Z'
const TAIL = 'M-46 -72L-128 -26L-118 -18L-122 -6L-102 -8L-98 4L-26 -36Z'
const HEAD = 'M-2 -138C0 -168 24 -180 46 -174C70 -168 78 -146 72 -124L70 -96L56 -102L50 -78L38 -96L24 -80L18 -102L2 -96Z'
const BEAK = 'M60 -160C96 -168 128 -148 130 -114C118 -128 102 -128 66 -124Z'
const JAW = 'M66 -124L114 -124C102 -108 82 -106 66 -110Z'
const WING = 'M10 -8C-20 -62 -86 -84 -160 -74L-134 -56L-168 -42L-132 -30L-160 -8L-118 -8L-132 18L-92 10C-60 30 -20 30 12 14Z'

const STARS = [
  [250, 455, 0.45], [430, 500, 0.3], [620, 432, 0.35], [1010, 440, 0.3], [1215, 470, 0.45], [1420, 420, 0.3],
] as const

const SPARKLE = 'M0 -30Q6 -6 30 0Q6 6 0 30Q-6 6 -30 0Q-6 -6 0 -30Z'

export default function TowerBirdsScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const fox = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const tail = useRef<SVGGElement>(null)
  const arm = useRef<SVGGElement>(null)
  const farArm = useRef<SVGGElement>(null)
  const legs = useRef<(SVGGElement | null)[]>([])
  const pupils = useRef<SVGGElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const gasp = useRef<SVGEllipseElement>(null)
  const sweat = useRef<SVGPathElement>(null)
  const startle = useRef<SVGGElement>(null)
  const gust = useRef<SVGGElement>(null)
  const crown = useRef<SVGGElement>(null)
  const glints = useRef<(SVGGElement | null)[]>([])
  const birds = useRef<(SVGGElement | null)[]>([])
  const spreads = useRef<(SVGGElement | null)[][]>([[], [], [], []])
  const folds = useRef<(SVGGElement | null)[]>([])
  const heads = useRef<(SVGGElement | null)[]>([])
  const jaws = useRef<(SVGPathElement | null)[]>([])
  const lids = useRef<(SVGEllipseElement | null)[]>([])
  const stars = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    let x: number
    let lift = 0
    let reach = 0
    let step = 0
    let look = 1
    let scared = 0

    if (!answering) {
      const u = t < 0.9 ? -1 : (t - 0.9) % 5
      if (u < 0) {
        x = lerp(-380, 560, back(span(t, 0, 0.9)))
      } else {
        const creep = span(u, 0, 0.8)
        const retreat = span(u, 3.1, 4.3)
        x = 560 + 180 * smooth(creep) - 180 * smooth(retreat)
        const walking = (creep > 0 && creep < 1) || (retreat > 0 && retreat < 1)
        step = walking ? Math.sin((u * Math.PI) / 0.2) : 0
        lift = Math.abs(step) * 14
        reach = smooth(span(u, 0.8, 1.1)) * (1 - smooth(span(u, 1.3, 1.5)))
        const jump = span(u, 1.3, 1.7)
        lift += Math.sin(jump * Math.PI) * 34
        scared = u > 1.3 && u < 2.9 ? 1 : 0
        look = u > 1.65 && u < 2.2 ? -1 : 1
      }
    } else {
      const jump = span(t, revealAt, revealAt + 0.45)
      x = 740 - 40 * smooth(span(t, revealAt, revealAt + 0.35))
      lift = Math.sin(jump * Math.PI) * 26
      reach = smooth(span(t, 0.1, 0.45)) * (1 - smooth(span(t, 0.55, 0.95)))
      scared = since > 0 ? 1 : 0
      look = t > 1.3 && t < 1.65 ? -1 : 1
    }

    const surrender = answering ? back(span(t, revealAt, revealAt + 0.35)) : 0
    const shiver = surrender > 0 ? Math.sin(t * 34) * (1.2 + 3 * Math.exp(-since * 1.5)) : 0
    const squash = lift > 1 ? 0.05 : Math.sin(t * 3) * 0.012

    fox.current?.setAttribute(
      'transform',
      `translate(${x + shiver} ${WALL - lift}) scale(${FOX_SCALE * (1 - squash)} ${FOX_SCALE * (1 + squash)})`,
    )
    head.current?.setAttribute('transform', `translate(6 0) scale(${look} 1) translate(-6 0) rotate(${reach * 6} 4 -108)`)
    tail.current?.setAttribute('transform', `rotate(${Math.sin(t * 2.2) * 6 + surrender * 22} -24 -48)`)
    const rest = 55 + Math.sin(t * 2.5) * 4
    const armAngle = surrender > 0 ? lerp(rest, 4, surrender) : lerp(scared ? 100 : rest, -6, reach)
    arm.current?.setAttribute('transform', `translate(16 -86) rotate(${armAngle})`)
    farArm.current?.setAttribute('transform', `translate(-22 -90) rotate(${lerp(120, 222, surrender)})`)
    farArm.current?.setAttribute('opacity', surrender > 0 ? '1' : '0')
    legs.current.forEach((el, i) => el?.setAttribute('transform', `rotate(${step * (i ? -22 : 22)} ${i ? 16 : -16} -34)`))
    const glance = answering ? (since > 0 ? 4 : 0) : Math.sin(t * 2.4) * 3
    pupils.current?.setAttribute('transform', `translate(${glance} ${since > 0 && answering ? -1 : 0})`)
    grin.current?.setAttribute('opacity', scared ? '0' : '1')
    gasp.current?.setAttribute('opacity', scared ? '1' : '0')
    const drip = (since % 1.7) / 1.7
    sweat.current?.setAttribute('transform', `translate(${64 + drip * 10} ${-190 + drip * 40})`)
    sweat.current?.setAttribute('opacity', String(answering && since > 0.4 ? 1 - drip : 0))

    const cycle = t < 0.9 ? -1 : (t - 0.9) % 5
    const spook = !answering && cycle > 1.3 && cycle < 2 ? 1 - span(cycle, 1.6, 2) : 0
    startle.current?.setAttribute('transform', `translate(${x} ${WALL - lift})`)
    startle.current?.setAttribute('opacity', String(spook))
    const blow = !answering ? span(cycle, 1.2, 1.9) : 0
    gust.current?.setAttribute('transform', `translate(${lerp(420, -260, blow)} ${Math.sin(blow * Math.PI) * 22})`)
    gust.current?.setAttribute('opacity', String(Math.sin(blow * Math.PI) * 0.7))

    let crownX = CROWN_X
    let crownY = CROWN_Y + (answering ? 0 : (1 - back(span(t, 0.25, 0.85))) * 40)
    let crownTurn = 0
    let crownSize = 1
    if (answering) {
      const take = smooth(span(t, 0.5, 0.95))
      const onFoxX = x + 2 * FOX_SCALE + shiver
      const onFoxY = WALL - lift - 176 * FOX_SCALE
      crownX = lerp(CROWN_X, onFoxX, take)
      crownY = lerp(CROWN_Y, onFoxY, take) - Math.sin(take * Math.PI) * 40
      crownSize = 1 - take * 0.14
      crownTurn = take * -6
      const toss = span(t, revealAt, revealAt + 0.6)
      if (toss > 0) {
        const chief = RAVENS[3]!
        const bob = Math.sin(t * 2.6 + 3) * 3
        crownX = lerp(crownX, chief.x - 34 * chief.scale, smooth(toss))
        crownY = lerp(crownY, WALL - 170 * chief.scale + (toss === 1 ? bob : 0), smooth(toss)) - Math.sin(toss * Math.PI) * 60
        crownSize = 0.86 - 0.1 * toss
        crownTurn = lerp(-6, -370, smooth(toss))
      }
    }
    crown.current?.setAttribute('transform', `translate(${crownX} ${crownY}) rotate(${crownTurn}) scale(${crownSize})`)

    glints.current.forEach((el, i) => {
      const p = ((t + i * 0.7) % 2.1) / 0.6
      const s = p < 1 ? Math.sin(p * Math.PI) * 0.6 : 0
      const dx = [-44, 6, 46][i]!
      const dy = [-58, -74, -30][i]!
      el?.setAttribute('transform', `translate(${crownX + dx * crownSize} ${crownY + dy * crownSize}) scale(${s})`)
    })

    RAVENS.forEach((r, i) => {
      const el = birds.current[i]
      if (!el) return
      const landAt = LANDINGS[i]!
      const flight = span(t, landAt - 0.65, landAt)
      el.setAttribute('opacity', answering && flight > 0 ? '1' : '0')
      const away = (1 - flight) ** 2
      const after = t - landAt
      const thud = after > 0 ? Math.sin(after * 17) * 0.13 * Math.exp(-after * 6) : 0
      const bob = after > 0.5 ? Math.sin(t * 2.6 + i) * 3 : 0
      el.setAttribute(
        'transform',
        `translate(${r.x + r.fromX * away} ${WALL - r.fromY * (1 - flight) ** 1.4}) scale(${r.face * r.scale * (1 + thud)} ${r.scale * (1 - thud)})`,
      )

      const chief = i === 3
      const settle = smooth(span(t, landAt + (chief ? 0.7 : 0.25), landAt + (chief ? 1.3 : 0.65)))
      const open = lerp(1, chief ? 0.82 : 0, settle)
      const flap = flight < 1 ? Math.sin(t * 24 + i) * 32 : chief ? Math.sin(t * 2.6) * 5 + settle * 18 : 0
      spreads.current[i]!.forEach((wing, side) => {
        const size = side ? 1 - settle : open
        wing?.setAttribute('transform', `translate(${side ? 16 : -14} -94) scale(${(side ? -0.9 : 1) * size} ${size}) rotate(${flap + 8})`)
        wing?.setAttribute('opacity', size > 0.35 ? '1' : '0')
      })
      folds.current[i]?.setAttribute('opacity', open > 0.35 ? '0' : '1')

      const tilt = after > 1 ? Math.sin(t * 1.3 + i * 2) * 5 : 0
      heads.current[i]?.setAttribute('transform', `translate(0 ${bob}) rotate(${tilt} 30 -120)`)
      const caw = after > 0 && (chief ? (after - 0.1) % 2.6 < 0.35 : (after + i * 0.9) % 3.4 < 0.2)
      jaws.current[i]?.setAttribute('transform', `rotate(${caw ? 20 : 0} 66 -122)`)
      lids.current[i]?.setAttribute('ry', (t + i * 1.1) % 3.1 < 0.12 ? '1.5' : '12')
    })

    stars.current.forEach((el, i) => {
      const [sx, sy, s] = STARS[i]!
      const flare = answering && since > 0 ? Math.exp(-since * 1.5) * back(span(since, i * 0.05, 0.4 + i * 0.05)) : 0
      el?.setAttribute('transform', `translate(${sx} ${sy}) scale(${s * (0.75 + 0.25 * Math.sin(t * 2 + i * 1.9) + flare)})`)
    })
  }, answering ? 4 : 1.5)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {STARS.map((_, i) => (
        <g key={i} ref={(el) => { stars.current[i] = el }} transform="scale(0)">
          <path d={SPARKLE} fill="#fff4df" />
        </g>
      ))}

      {[132, 1490].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x={-64} y={506} width={128} height={230} fill="#35245f" />
          <rect x={26} y={506} width={38} height={230} fill="#2c1d51" />
          <path d="M-80 512L0 424L80 512Z" fill="#493379" stroke="#493379" strokeWidth={10} strokeLinejoin="round" />
          <path d="M0 424V394" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
          <path d="M3 395Q24 388 46 399Q24 402 3 414Z" fill="#4cc9b0" />
          <path d="M-18 590V558Q0 532 18 558V590Z" fill="#ffb443" />
          <path d="M0 544V590M-18 568H18" stroke="#35245f" strokeWidth={5} />
        </g>
      ))}

      <path
        d={`M-400 ${WALL}${Array.from({ length: 12 }, (_, i) => `H${i * 200 - 218}v26h36v-26`).join('')}H2000V736H-400Z`}
        fill="#5b4592"
      />
      <path
        d={Array.from({ length: 12 }, (_, i) => `M${i * 200 - 374} ${WALL + 3}h150`).join('')}
        stroke="#a995da"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <g fill="#493379">
        {Array.from({ length: 36 }, (_, i) => {
          const row = Math.floor(i / 18)
          const col = i % 18
          return <rect key={i} x={col * 128 - 330 + row * 62 + (col % 3) * 9} y={664 + row * 36} width={82 - (col % 2) * 18} height={24} rx={8} />
        })}
      </g>

      <g transform={`translate(${CROWN_X} 0)`}>
        <path d={`M-52 ${WALL}L-40 590H40L52 ${WALL}Z`} fill="#a995da" stroke="#a995da" strokeWidth={6} strokeLinejoin="round" />
        <path d={`M14 590H40L52 ${WALL}H24Z`} fill="#8a74c0" />
        <path d="M-62 578Q-68 560 -46 564Q0 572 46 564Q68 560 62 578Q68 598 46 592Q0 586 -46 592Q-68 598 -62 578Z" fill="#f0587c" />
        <path d="M-56 582Q0 574 56 582" fill="none" stroke="#d13a60" strokeWidth={7} strokeLinecap="round" />
        {[-64, 64].map((x) => (
          <g key={x} transform={`translate(${x} 588)`} fill="#ffb443">
            <circle r={7} />
            <path d="M-4 4L-9 24H9L4 4Z" />
          </g>
        ))}
      </g>

      <g ref={gust} opacity={0} fill="none" stroke="#fff4df" strokeWidth={9} strokeLinecap="round">
        <path d="M760 452Q850 432 950 456M820 488Q900 476 990 490M730 424Q790 414 850 424" />
      </g>

      <g ref={fox}>
        <g ref={tail}>
          <path d="M-18 -34C-82 -2 -168 -28 -160 -112C-132 -74 -92 -92 -22 -70Z" fill="#f08a3c" stroke="#f08a3c" strokeWidth={8} strokeLinejoin="round" />
          <path d="M-160 -112C-168 -76 -154 -44 -124 -30L-128 -52L-110 -50L-122 -70L-108 -76C-132 -80 -148 -92 -160 -112Z" fill="#fff4df" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g ref={farArm} opacity={0}>
          <path d="M0 0H82" stroke="#d9cdb8" strokeWidth={22} strokeLinecap="round" />
          <path d="M34 -11V11M60 -11V11" stroke="#35245f" strokeWidth={10} />
          <circle cx={98} r={15} fill="#f08a3c" stroke="#c96a28" strokeWidth={4} />
        </g>
        <path d="M-30 -102C-78 -126 -122 -86 -108 -46C-98 -16 -52 -16 -34 -40C-20 -60 -20 -88 -30 -102Z" fill="#d2a066" stroke="#fff4df" strokeWidth={5} />
        <path d="M-34 -100L-52 -122Q-30 -118 -18 -126L-22 -100Z" fill="#d2a066" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-48 -96L-16 -106" stroke="#8a5a34" strokeWidth={9} strokeLinecap="round" />
        <path d="M-92 -52Q-84 -30 -62 -30" fill="none" stroke="#a9774a" strokeWidth={8} strokeLinecap="round" />

        {[-16, 16].map((x, i) => (
          <g key={x} ref={(el) => { legs.current[i] = el }}>
            <path d={`M${x} -34V-10`} stroke="#c96a28" strokeWidth={20} strokeLinecap="round" />
            <path d={`M${x - 10} 0Q${x - 12} -18 ${x + 6} -16Q${x + 28} -14 ${x + 28} 0Z`} fill="#1d1238" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
          </g>
        ))}

        <path d="M-36 -30C-46 -84 -30 -116 4 -116C36 -116 48 -80 40 -30Q2 -18 -36 -30Z" fill="#fff4df" />
        <path d="M-40 -48Q2 -36 41 -48M-39 -70Q2 -58 41 -70M-33 -93Q2 -82 36 -93" fill="none" stroke="#35245f" strokeWidth={11} />

        <g ref={head}>
          <path d="M-44 -156L-40 -212L-4 -178Z" fill="#f08a3c" stroke="#f08a3c" strokeWidth={8} strokeLinejoin="round" />
          <path d="M8 -180L38 -214L46 -162Z" fill="#f08a3c" stroke="#f08a3c" strokeWidth={8} strokeLinejoin="round" />
          <path d="M-34 -172L-34 -196L-16 -178ZM18 -178L34 -196L38 -172Z" fill="#35245f" />
          <path d="M-48 -140C-48 -184 30 -192 48 -154L90 -130C74 -110 34 -98 6 -100C-18 -100 -36 -106 -44 -116L-64 -112L-52 -128Z" fill="#f08a3c" />
          <path d="M-44 -130C-22 -126 8 -142 34 -128L86 -126C70 -108 34 -98 6 -100C-18 -100 -36 -106 -44 -116L-64 -112L-52 -128Z" fill="#fff4df" />
          <path d="M-46 -160C-12 -176 28 -172 54 -150L48 -136C30 -142 18 -134 6 -142C-12 -132 -36 -136 -48 -146Z" fill="#1d1238" />
          <ellipse cx={-12} cy={-153} rx={11} ry={10} fill="#fff4df" />
          <ellipse cx={24} cy={-153} rx={11} ry={10} fill="#fff4df" />
          <g ref={pupils} fill="#1d1238">
            <circle cx={-10} cy={-152} r={5.5} />
            <circle cx={26} cy={-152} r={5.5} />
          </g>
          <circle cx={90} cy={-129} r={10} fill="#1d1238" />
          <path ref={grin} d="M38 -114Q56 -106 72 -119" fill="none" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
          <ellipse ref={gasp} cx={52} cy={-112} rx={9} ry={11} fill="#1d1238" opacity={0} />
        </g>

        <g ref={arm}>
          <path d="M0 0H64" stroke="#fff4df" strokeWidth={24} strokeLinecap="round" />
          <path d="M18 -12V12M42 -12V12" stroke="#35245f" strokeWidth={10} />
          <circle cx={78} r={14} fill="#f08a3c" stroke="#c96a28" strokeWidth={4} />
          <path d="M84 -6H92M85 4H92" stroke="#c96a28" strokeWidth={4} strokeLinecap="round" />
        </g>
        <path ref={sweat} d="M0 -16Q12 0 9 6A10 10 0 0 1 -9 6Q-12 0 0 -16Z" fill="#8fa8ff" opacity={0} />
      </g>

      <g ref={startle} opacity={0} stroke="#ffb443" strokeWidth={11} strokeLinecap="round">
        <path d="M-62 -196L-84 -222M2 -214V-236M66 -196L88 -222" />
      </g>

      {RAVENS.map((_, i) => (
        <g key={i} ref={(el) => { birds.current[i] = el }} opacity={0}>
          <g ref={(el) => { spreads.current[i]![1] = el }} opacity={0}>
            <path d={WING} fill="#2c2358" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          </g>

          <path d="M-14 -34L-18 -2M20 -34L24 -2M-34 0H-4M8 0H40" stroke="#a9a3c4" strokeWidth={9} strokeLinecap="round" />
          <g fill="#1d1238" stroke="#fff4df" strokeWidth={12} strokeLinejoin="round">
            <path d={TAIL} />
            <path d={BODY} />
          </g>
          <g fill="#1d1238">
            <path d={TAIL} />
            <path d={BODY} />
          </g>
          <path d="M-34 -36Q4 -18 42 -44" fill="none" stroke="#35245f" strokeWidth={8} strokeLinecap="round" />

          <g ref={(el) => { folds.current[i] = el }}>
            <path d="M-42 -106C4 -120 40 -92 28 -68C8 -44 -40 -40 -108 -22C-74 -58 -70 -92 -42 -106Z" fill="#2c2358" stroke="#8fa8ff" strokeWidth={5} strokeLinejoin="round" />
            <path d="M-40 -82Q-14 -86 6 -74M-54 -62Q-34 -64 -18 -56" fill="none" stroke="#8fa8ff" strokeWidth={5} strokeLinecap="round" />
          </g>

          <g ref={(el) => { heads.current[i] = el }}>
            <path d={HEAD} fill="#1d1238" stroke="#fff4df" strokeWidth={12} strokeLinejoin="round" />
            <path d={HEAD} fill="#1d1238" />
            <path ref={(el) => { jaws.current[i] = el }} d={JAW} fill="#57527e" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
            <path d={BEAK} fill="#7a75a6" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
            <path d="M76 -156Q104 -154 118 -136" fill="none" stroke="#c4c0e0" strokeWidth={5} strokeLinecap="round" />
            <path d="M56 -156L82 -150M56 -148L76 -140" stroke="#1d1238" strokeWidth={6} strokeLinecap="round" />
            <path d="M8 -150Q16 -168 36 -170" fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
            <ellipse ref={(el) => { lids.current[i] = el }} cx={42} cy={-144} rx={12} ry={12} fill="#fff4df" />
            <circle cx={45} cy={-143} r={6} fill="#1d1238" />
            <path d="M24 -163L58 -153" stroke="#8fa8ff" strokeWidth={7} strokeLinecap="round" />
          </g>

          <g ref={(el) => { spreads.current[i]![0] = el }} opacity={0}>
            <path d={WING} fill="#1d1238" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
            <path d="M-20 -26Q-64 -54 -122 -60M-26 -6Q-66 -22 -116 -24" fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinecap="round" />
          </g>
        </g>
      ))}

      <g ref={crown} transform={`translate(${CROWN_X} ${CROWN_Y})`}>
        <path d="M-48 0L-56 -58L-27 -34L0 -70L27 -34L56 -58L48 0Z" fill="#ffb443" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <rect x={-50} y={-16} width={100} height={18} rx={8} fill="#e08f2a" />
        <circle cy={-30} r={11} fill="#f0587c" />
        <circle cx={-28} cy={-7} r={6} fill="#4cc9b0" />
        <circle cy={-7} r={6} fill="#8fa8ff" />
        <circle cx={28} cy={-7} r={6} fill="#4cc9b0" />
        {[[-56, -60], [0, -72], [56, -60]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={8} fill="#fff4df" />
        ))}
      </g>

      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => { glints.current[i] = el }} transform="scale(0)">
          <path d={SPARKLE} fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
