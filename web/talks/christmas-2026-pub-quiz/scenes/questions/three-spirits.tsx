import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, jingle, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.2

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 1.5, 0.04, 300, 1300)
    pad(v, [-5, -2, 1], 0.2, 0.025, 1.5)
    ;[5, 7, 6].forEach((d, i) => musicBox(v, d, 0.4 + i * 0.25, 0.08))
  },
  answer: (v) => {
    ;[0, 3].forEach((d, i) => pluck(v, d, 0.65 + i * 0.08, 0.12))
    ;[3, 7].forEach((d, i) => pluck(v, d, 1.4 + i * 0.08, 0.12))
    air(v, 1.7, 0.8, 0.045, 300, 2600)
    ;[0, 3, 5, 7, 10].forEach((d) => bell(v, d, revealAt, 0.08))
    pad(v, [-5, -2, 0], revealAt, 0.025, 2)
    jingle(v, revealAt, 6, 0.12, 0.035)
    ;[8, 10, 12].forEach((d, i) => musicBox(v, d, revealAt + 0.5 + i * 0.14, 0.06))
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

const DOOR_X = 1325
const GHOSTS = [
  { x: 640, y: 592 },
  { x: 880, y: 584 },
  { x: 1120, y: 592 },
]
const PROP_AT = [0.75, 1.5, revealAt]

const SPARKS = [
  [545, 470, 0], [742, 492, 0], [778, 690, 1], [985, 465, 1], [1225, 470, 2], [1250, 660, 2], [1010, 696, 2], [1455, 520, 2],
] as const

function hem(wave: number) {
  let d = 'M-90 100C-94 -20 -92 -122 0 -122C92 -122 94 -20 90 100'
  for (let i = 0; i < 6; i++) {
    const x = 90 - i * 30
    const dip = (i % 2 ? -18 : 20) + Math.sin(wave + i * 1.3) * 7
    d += `Q${x - 15} ${108 + dip} ${x - 30} ${108 + Math.sin(wave + (i + 1) * 1.1) * 4}`
  }
  return d + 'Z'
}

export default function ThreeSpiritsScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const ghosts = useRef<(SVGGElement | null)[]>([])
  const bodies = useRef<(SVGPathElement | null)[]>([])
  const arms = useRef<(SVGGElement | null)[]>([])
  const smiles = useRef<(SVGPathElement | null)[]>([])
  const mouths = useRef<(SVGEllipseElement | null)[]>([])
  const props = useRef<(SVGGElement | null)[]>([])
  const jet = useRef<SVGGElement>(null)
  const flames = useRef<(SVGGElement | null)[]>([])
  const antenna = useRef<SVGCircleElement>(null)
  const ripples = useRef<(SVGEllipseElement | null)[]>([])
  const glow = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const cap = useRef<SVGGElement>(null)
  const pupils = useRef<(SVGGElement | null)[]>([])
  const eyes = useRef<SVGGElement>(null)
  const quilt = useRef<SVGGElement>(null)
  const sparks = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    const since = t - revealAt
    const booTime = !answering && t > 3 ? (t - 3) % 5 : -1
    const booer = Math.floor((t - 3) / 5) % 3
    const boo = booTime >= 0 && booTime < 1.4 ? Math.sin(smooth(span(booTime, 0, 1.4)) * Math.PI) : 0

    GHOSTS.forEach((g, i) => {
      const arrive = answering ? 1 : smooth(span(t, 0.05 + i * 0.22, 1 + i * 0.22))
      const mine = booer === i ? boo : 0
      const got = answering ? span(t, PROP_AT[i]! - 0.25, PROP_AT[i]!) : 0
      const after = answering ? t - PROP_AT[i]! : -1
      const hop = after > 0 && after < 0.45 ? Math.sin((after / 0.45) * Math.PI) : 0
      const squash = after > 0 ? Math.sin(after * 16) * 0.08 * Math.exp(-after * 4) : 0
      const x = DOOR_X + (g.x - DOOR_X) * arrive
      const bob = Math.sin(t * 1.8 + i * 2.1) * 9 * arrive
      const size = 0.65 + 0.35 * arrive + mine * 0.08
      const tilt = Math.sin(t * 1.1 + i * 1.7) * 3 - (1 - arrive) * arrive * 40
      ghosts.current[i]?.setAttribute(
        'transform',
        `translate(${x} ${g.y + bob - hop * 14}) rotate(${tilt}) scale(${size * (1 + squash)} ${size * (1 - squash)})`,
      )
      ghosts.current[i]?.setAttribute('opacity', String(smooth(span(arrive, 0, 0.35)) * 0.97))
      bodies.current[i]?.setAttribute('d', hem(t * 3.5 + i * 2))

      const raise = Math.max(mine, hop)
      const [left, right] = [arms.current[i * 2], arms.current[i * 2 + 1]]
      const wave = Math.sin(t * 2.4 + i) * 6
      left?.setAttribute('transform', `translate(-82 0) rotate(${raise * 100 + wave})`)
      right?.setAttribute('transform', `translate(82 0) rotate(${-raise * 100 - wave})`)

      const gasp = mine > 0.3 || got >= 1
      mouths.current[i]?.setAttribute('opacity', mine > 0.3 ? '1' : '0')
      smiles.current[i]?.setAttribute('opacity', mine > 0.3 ? '0' : '1')
      smiles.current[i]?.setAttribute('d', gasp ? 'M-22 -34Q0 -2 22 -34Z' : 'M-17 -30Q0 -16 17 -30')

      props.current[i]?.setAttribute('transform', `scale(${got > 0 ? back(got) : 0})`)
      props.current[i]?.setAttribute('opacity', got > 0 ? '1' : '0')

      const through = answering ? 0 : span(t, 0.05 + i * 0.22, 0.75 + i * 0.22)
      const ripple = ripples.current[i]
      ripple?.setAttribute('rx', String(20 + through * 70))
      ripple?.setAttribute('ry', String(30 + through * 105))
      ripple?.setAttribute('opacity', String(Math.sin(through * Math.PI)))
    })

    const fire = answering ? smooth(span(t, revealAt - 0.35, revealAt)) : 0
    jet.current?.setAttribute('transform', `scale(${fire > 0 ? back(fire) : 0})`)
    jet.current?.setAttribute('opacity', fire > 0 ? '1' : '0')
    flames.current.forEach((el, i) => {
      el?.setAttribute('transform', `translate(${i ? 104 : -104} 82) scale(1 ${0.85 + 0.18 * Math.sin(t * 17 + i * 2)})`)
    })
    antenna.current?.setAttribute('r', String(13 + Math.sin(t * 4) * 2))

    glow.current?.setAttribute('opacity', String(answering ? 0.45 : 0.45 + 0.55 * (1 - span(t, 1.2, 2.2))))

    const duck = answering ? 0 : smooth(boo > 0.4 ? clamp((boo - 0.4) * 2.5) : 0)
    const shiver = !answering && t > 1.2 && t % 4 < 0.6 ? Math.sin(t * 45) * 3 : answering && since > 0 ? Math.sin(t * 45) * 4 * Math.exp(-since * 1.5) : 0
    head.current?.setAttribute('transform', `translate(${262 + shiver} ${566 + duck * 46})`)
    quilt.current?.setAttribute('transform', `translate(${shiver * 0.6} 0)`)

    const fling = since > 0 && since < 0.8 ? Math.sin((since / 0.8) * Math.PI) : 0
    cap.current?.setAttribute('transform', `translate(${fling * 14} ${-fling * 68}) rotate(${fling * 22 + Math.sin(t * 2) * 2})`)
    eyes.current?.setAttribute('transform', `scale(${1 + (since > 0 ? 0.22 * back(span(since, 0, 0.3)) : 0)})`)

    const watched = answering ? (t < PROP_AT[0]! + 0.4 ? 0 : t < PROP_AT[1]! + 0.4 ? 1 : 2) : boo > 0 ? booer : Math.floor(t / 2.2) % 3
    pupils.current.forEach((el) => el?.setAttribute('transform', `translate(${5 + watched * 4} ${Math.sin(t * 1.8 + watched * 2.1) * 3})`))

    sparks.current.forEach((el, i) => {
      const [x, y, owner] = SPARKS[i]!
      const shown = answering ? back(span(t, PROP_AT[owner]! + (i % 3) * 0.07, PROP_AT[owner]! + 0.4 + (i % 3) * 0.07)) : 0
      const twinkle = 0.85 + 0.2 * Math.sin(t * 2.6 + i * 1.9)
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${Math.max(0, shown) * twinkle}) rotate(${Math.sin(t + i) * 12})`)
    })
  }, answering ? 4 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <ellipse cx={800} cy={724} rx={720} ry={16} fill="#35245f" />

      <g>
        <path d="M1228 725V520C1228 392 1422 392 1422 520V725Z" fill="#493379" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <g ref={glow}>
          <path d="M1243 725V522C1243 414 1407 414 1407 522V725Z" fill="#ffb443" />
        </g>
        <path d="M1250 719V523C1250 424 1400 424 1400 523V719Z" fill="#8a5340" />
        <g fill="#6e3f33">
          <path d="M1268 560V526C1270 488 1292 464 1316 458V560Z" />
          <path d="M1382 560V526C1380 488 1358 464 1334 458V560Z" />
          <rect x={1268} y={590} width={48} height={104} rx={10} />
          <rect x={1334} y={590} width={48} height={104} rx={10} />
        </g>
        <circle cx={1376} cy={576} r={13} fill="#ffb443" stroke="#e08f2a" strokeWidth={5} />
        <g fill="none" stroke="#fff4df" strokeWidth={7}>
          {GHOSTS.map((_, i) => (
            <ellipse key={i} ref={(el) => { ripples.current[i] = el }} cx={DOOR_X} cy={588} rx={20} ry={30} opacity={0} />
          ))}
        </g>
      </g>

      <g>
        <rect x={92} y={482} width={48} height={242} rx={20} fill="#a8674b" stroke="#fff4df" strokeWidth={6} />
        <circle cx={116} cy={476} r={25} fill="#ffb443" stroke="#fff4df" strokeWidth={6} />
        <rect x={130} y={648} width={362} height={48} rx={14} fill="#8a5340" />
        <rect x={148} y={690} width={26} height={34} rx={8} fill="#8a5340" />
        <rect x={132} y={574} width={180} height={76} rx={36} fill="#fff4df" />
        <path d="M150 628Q222 656 298 630" fill="none" stroke="#cfd6ff" strokeWidth={10} strokeLinecap="round" />

        <g ref={head}>
          <circle cx={-64} cy={6} r={17} fill="#e8ab88" />
          <circle cx={64} cy={6} r={17} fill="#e8ab88" />
          <circle r={66} fill="#f6c6a4" />
          <g ref={eyes}>
            {[-25, 25].map((x, i) => (
              <g key={x} transform={`translate(${x} -5)`}>
                <circle r={20} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
                <g ref={(el) => { pupils.current[i] = el }}>
                  <circle r={8} fill="#1d1238" />
                </g>
              </g>
            ))}
          </g>
          <path d="M-48 -31Q-30 -48 -8 -36M48 -31Q30 -48 8 -36" fill="none" stroke="#cfd6ff" strokeWidth={11} strokeLinecap="round" />
          <g ref={cap}>
            <path d="M-68 -34C-62 -96 -16 -118 30 -100C70 -86 96 -52 102 -12L80 -6C68 -34 58 -42 68 -34Z" fill="#4cc9b0" />
            <path d="M-68 -34Q0 -72 68 -34" fill="none" stroke="#2f9c86" strokeWidth={17} strokeLinecap="round" />
            <circle cx={94} cy={-4} r={18} fill="#fff4df" />
          </g>
        </g>

        <g ref={quilt}>
          <path d="M168 598Q184 578 212 590Q262 612 318 590Q350 578 390 600Q450 590 488 632Q506 660 500 704Q420 718 336 704Q250 720 166 702Z" fill="#f0587c" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
          <g fill="#d13a60">
            <path d="M188 626L242 634L238 674L184 668Z" />
            <path d="M300 632L356 624L362 666L306 674Z" />
            <path d="M416 632L462 644L466 686L420 678Z" />
          </g>
          <g fill="#ffb443">
            <path d="M246 660L298 664L294 700L244 696Z" />
            <path d="M364 650L410 656L408 696L362 692Z" />
          </g>
          <g fill="#f6c6a4" stroke="#c98766" strokeWidth={4}>
            {[196, 214, 232, 292, 310, 328].map((x) => (
              <rect key={x} x={x} y={580} width={17} height={34} rx={8.5} />
            ))}
          </g>
        </g>
        <rect x={478} y={612} width={34} height={112} rx={15} fill="#a8674b" stroke="#fff4df" strokeWidth={6} />
      </g>

      {GHOSTS.map((_, i) => (
        <g key={i} ref={(el) => { ghosts.current[i] = el }} opacity={0}>
          {i === 2 && (
            <g ref={jet} opacity={0}>
              {[0, 1].map((side) => (
                <g key={side} ref={(el) => { flames.current[side] = el }}>
                  <path d="M-20 0Q-26 30 0 62Q26 30 20 0Z" fill="#ffb443" />
                  <path d="M-10 0Q-13 18 0 36Q13 18 10 0Z" fill="#fff4df" />
                </g>
              ))}
              {[-104, 104].map((x) => (
                <g key={x} transform={`translate(${x} 26)`}>
                  <rect x={-24} y={-52} width={48} height={100} rx={23} fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} />
                  <rect x={-23} y={-10} width={46} height={17} fill="#f0587c" />
                  <rect x={-15} y={46} width={30} height={16} rx={5} fill="#6c82d6" />
                </g>
              ))}
            </g>
          )}

          <path ref={(el) => { bodies.current[i] = el }} d={hem(i * 2)} fill="#fff4df" />
          <path d="M42 -108C90 -74 92 10 88 96Q74 108 62 98C70 20 74 -54 42 -108Z" fill="#cfd6ff" />
          <g fill="#1d1238">
            <ellipse cx={-27} cy={-62} rx={11} ry={16} />
            <ellipse cx={27} cy={-62} rx={11} ry={16} />
            <path ref={(el) => { smiles.current[i] = el }} d="M-17 -30Q0 -16 17 -30" stroke="#1d1238" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <ellipse ref={(el) => { mouths.current[i] = el }} cy={-22} rx={17} ry={22} opacity={0} />
          </g>
          <circle cx={-23} cy={-67} r={4} fill="#fff4df" />
          <circle cx={31} cy={-67} r={4} fill="#fff4df" />
          <ellipse cx={-52} cy={-36} rx={14} ry={9} fill="#f0587c" opacity={0.75} />
          <ellipse cx={52} cy={-36} rx={14} ry={9} fill="#f0587c" opacity={0.75} />

          <g ref={(el) => { if (i > 0) props.current[i] = el }} opacity={0}>
            {i === 1 && (
              <g transform="translate(0 56) rotate(-4)">
                <rect x={-62} y={-34} width={124} height={92} rx={10} fill="#f0587c" stroke="#a92a4e" strokeWidth={6} />
                <rect x={-72} y={-48} width={144} height={30} rx={8} fill="#f0587c" stroke="#a92a4e" strokeWidth={6} />
                <rect x={-14} y={-45} width={28} height={100} fill="#ffb443" />
                <g fill="#ffb443" stroke="#c9761b" strokeWidth={5} strokeLinejoin="round">
                  <path d="M0 -50C-18 -92 -62 -92 -58 -64C-55 -46 -22 -48 0 -50Z" />
                  <path d="M0 -50C18 -92 62 -92 58 -64C55 -46 22 -48 0 -50Z" />
                  <circle cy={-53} r={14} />
                </g>
              </g>
            )}
            {i === 2 && (
              <g>
                <rect x={-5} y={-172} width={10} height={32} rx={5} fill="#fff4df" />
                <circle ref={antenna} cy={-174} r={13} fill="#f0587c" />
                <circle cy={-54} r={91} fill="#8fa8ff" fillOpacity={0.24} stroke="#8fa8ff" strokeWidth={11} />
                <path d="M-70 -78C-60 -108 -38 -126 -10 -132" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
                <path d="M-74 -56V-50" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
                <rect x={-78} y={22} width={156} height={30} rx={15} fill="#8fa8ff" stroke="#6c82d6" strokeWidth={6} />
                <circle cx={-34} cy={37} r={7} fill="#ffb443" />
                <circle cy={37} r={7} fill="#4cc9b0" />
                <circle cx={34} cy={37} r={7} fill="#f0587c" />
              </g>
            )}
          </g>

          {[0, 1].map((side) => (
            <g key={side} ref={(el) => { arms.current[i * 2 + side] = el }} transform={`translate(${side ? 82 : -82} 0)`}>
              <path
                d="M0 -14C16 -6 34 16 38 36C40 50 24 54 14 44C4 34 -6 26 -12 18Z"
                transform={side ? undefined : 'scale(-1 1)'}
                fill="#fff4df"
                stroke="#cfd6ff"
                strokeWidth={5}
                strokeLinejoin="round"
              />
            </g>
          ))}

          {i === 0 && (
            <g ref={(el) => { props.current[0] = el }} opacity={0}>
              <g transform="translate(8 48)">
                <path d="M30 6C66 8 90 -8 112 -42C118 8 84 48 36 40Z" fill="#4cc9b0" stroke="#1f7563" strokeWidth={6} strokeLinejoin="round" />
                <path d="M-22 16C-66 14 -78 -10 -80 -46" fill="none" stroke="#1f7563" strokeWidth={40} strokeLinecap="round" />
                <path d="M-18 -8L-4 -36L10 -14L26 -40L34 -10L52 -24L48 6Z" fill="#ffb443" stroke="#e08f2a" strokeWidth={4} strokeLinejoin="round" />
                <g fill="#2f9c86" stroke="#1f7563" strokeWidth={5}>
                  <rect x={-28} y={28} width={24} height={40} rx={11} />
                  <rect x={28} y={28} width={24} height={40} rx={11} />
                </g>
                <ellipse cx={8} cy={20} rx={54} ry={34} fill="#4cc9b0" stroke="#1f7563" strokeWidth={6} />
                <path d="M-22 16C-66 14 -78 -10 -80 -46" fill="none" stroke="#4cc9b0" strokeWidth={28} strokeLinecap="round" />
                <ellipse cx={10} cy={33} rx={32} ry={14} fill="#a8ead9" />
                <ellipse cx={-92} cy={-55} rx={34} ry={25} fill="#4cc9b0" stroke="#1f7563" strokeWidth={6} />
                <circle cx={-93} cy={-62} r={8} fill="#1d1238" />
                <circle cx={-90} cy={-65} r={3} fill="#fff4df" />
                <path d="M-118 -49Q-104 -39 -88 -45" fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round" />
              </g>
            </g>
          )}
        </g>
      ))}

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d="M0 -26Q5 -5 26 0Q5 5 0 26Q-5 5 -26 0Q-5 -5 0 -26Z" fill="#ffb443" />
        </g>
      ))}
    </svg>
  )
}
