import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.1, 1.8, 0.035, 250, 800)
    pad(v, [-5, -2], 0.2, 0.045, 0.7)
    pad(v, [-5, -2], 1.2, 0.035, 0.8)
    ;[10, 12, 9].forEach((d, i) => musicBox(v, d, 0.7 + i * 0.24, 0.05))
  },
  answer: (v) => {
    air(v, 0.2, 1.5, 0.045, 300, 1800)
    ;[8, 8, 8, 8].forEach((d, i) => bell(v, d, 0.9 + i * 0.3, 0.05))
    ;[-5, -3, -2, 0].forEach((d, i) => pluck(v, d, revealAt - 0.5 + i * 0.12, 0.09))
    pad(v, [0, 2, 3, 5], revealAt, 0.03, 2.2)
    ;[5, 7, 8, 10].forEach((d, i) => bell(v, d, revealAt + i * 0.04, 0.09))
    ;[10, 12, 13, 15].forEach((d, i) => musicBox(v, d, revealAt + 0.5 + i * 0.17, 0.06))
    pad(v, [-5, -2], revealAt + 1.3, 0.045, 0.9)
  },
}

const CX = 800
const DECK = 650
const HINGE = 175
const LAND = revealAt + 1.5

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const smooth = (n: number) => { const p = clamp(n); return p * p * (3 - 2 * p) }
const back = (n: number) => { const p = clamp(n) - 1; return 1 + 2.4 * p * p * p + 1.4 * p * p }

const wave = (y: number, amp: number, depth: number) => {
  let d = `M -640 ${y}`
  for (let x = -640; x < 2240; x += 160) d += ` q 40 ${-amp} 80 0 t 80 0`
  return `${d} L 2240 ${y + depth} L -640 ${y + depth} Z`
}

const FOG = [
  { x: 250, y: 665, s: 1.25, side: -1, o: 0.3, fill: '#8fa8ff' },
  { x: 1240, y: 640, s: 1.35, side: 1, o: 0.3, fill: '#8fa8ff' },
  { x: 610, y: 705, s: 1.05, side: -1, o: 0.26, fill: '#fff4df' },
  { x: 1050, y: 712, s: 0.95, side: 1, o: 0.26, fill: '#fff4df' },
  { x: 500, y: 525, s: 0.75, side: -1, o: 0.2, fill: '#8fa8ff' },
  { x: 1120, y: 500, s: 0.7, side: 1, o: 0.2, fill: '#8fa8ff' },
]

function Sail({ top, bottom, half }: { top: number; bottom: number; half: number }) {
  const h = bottom - top
  return (
    <g strokeLinejoin="round">
      <path d={`M ${-half + 8} ${top} L ${half - 8} ${top} Q ${half + 10} ${top + h * 0.6} ${half} ${bottom} Q 0 ${bottom + 26} ${-half} ${bottom} Q ${-half - 10} ${top + h * 0.6} ${-half + 8} ${top} Z`} fill="#fff4df" stroke="#1d1238" strokeWidth={4} />
      <path d={`M ${-half + 1} ${bottom - h * 0.22} Q 0 ${bottom + 8} ${half - 1} ${bottom - h * 0.22} L ${half} ${bottom} Q 0 ${bottom + 26} ${-half} ${bottom} Z`} fill="#dccfe8" />
      <path d={`M ${-half * 0.4} ${top + 6} q -8 ${h * 0.5} 0 ${h} M ${half * 0.4} ${top + 6} q 8 ${h * 0.5} 0 ${h}`} fill="none" stroke="#dccfe8" strokeWidth={4} strokeLinecap="round" />
      <path d={`M ${-half - 8} ${top} L ${half + 8} ${top}`} stroke="#d89a62" strokeWidth={11} strokeLinecap="round" />
    </g>
  )
}

function Tower({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`} strokeLinejoin="round">
      <rect x={-64} y={410} width={128} height={282} fill="#e8cfa8" stroke="#fff4df" strokeWidth={5} />
      <rect x={24} y={413} width={37} height={276} fill="#c9a883" />
      <path d="M -40 410 L 0 346 L 40 410 Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} />
      <path d="M 0 346 L 40 410 L 8 410 Z" fill="#6c83d6" />
      {[-62, 62].map((dx) => (
        <g key={dx} transform={`translate(${dx} 0)`}>
          <rect x={-14} y={396} width={28} height={296} rx={5} fill="#f4e0bd" stroke="#1d1238" strokeWidth={3} />
          <path d="M -18 400 L 0 358 L 18 400 Z" fill="#8fa8ff" stroke="#fff4df" strokeWidth={4} />
          <circle cy={354} r={5} fill="#ffb443" />
        </g>
      ))}
      {[436, 496, 556].map((y) => (
        <g key={y} fill="#ffb443" stroke="#1d1238" strokeWidth={3}>
          {[-26, 6].map((dx) => (
            <path key={dx} d={`M ${dx} ${y + 34} v -22 q 10 -18 20 0 v 22 Z`} />
          ))}
        </g>
      ))}
      <path d="M -30 650 v -24 q 30 -40 60 0 v 24 Z" fill="#493379" stroke="#1d1238" strokeWidth={3} />
      <path d="M -68 416 H 68 M -68 604 H 68" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
      <path d="M -86 728 L -80 686 Q -78 674 -64 674 L 64 674 Q 78 674 80 686 L 86 728 Z" fill="#a98a9e" stroke="#fff4df" strokeWidth={5} />
    </g>
  )
}

function Leaf() {
  return (
    <g strokeLinejoin="round">
      <path d={`M 0 -4 H ${HINGE - 2} V 16 Q ${HINGE * 0.5} 22 0 44 Z`} fill="#8fa8ff" stroke="#fff4df" strokeWidth={5} />
      <path d={`M 14 26 L 42 4 L 72 22 L 104 4 L 136 17 L 162 4`} fill="none" stroke="#fff4df" strokeWidth={4} />
      <path d={`M 4 -22 H ${HINGE - 4} M 22 -22 V -4 M 62 -22 V -4 M 102 -22 V -4 M 142 -22 V -4`} stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

export default function LiftingBridgeScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const ship = useRef<SVGGElement>(null)
  const flag = useRef<SVGPathElement>(null)
  const spyglass = useRef<SVGGElement>(null)
  const bridge = useRef<SVGGElement>(null)
  const leftLeaf = useRef<SVGGElement>(null)
  const rightLeaf = useRef<SVGGElement>(null)
  const bus = useRef<SVGGElement>(null)
  const car = useRef<SVGGElement>(null)
  const lamps = useRef<(SVGCircleElement | null)[]>([])
  const fog = useRef<(SVGGElement | null)[]>([])
  const rower = useRef<SVGGElement>(null)
  const oar = useRef<SVGGElement>(null)
  const arm = useRef<SVGGElement>(null)
  const buoy = useRef<SVGGElement>(null)
  const gull = useRef<SVGGElement>(null)
  const wings = useRef<SVGPathElement>(null)
  const surprise = useRef<SVGGElement>(null)
  const sea = useRef<SVGPathElement>(null)
  const front = useRef<SVGGElement>(null)
  const toot = useRef<SVGGElement>(null)

  useFrame((t) => {
    const since = answering ? t - revealAt : -99
    sea.current?.setAttribute('transform', `translate(${Math.sin(t * 0.5) * 36} ${Math.sin(t * 1.2) * 3})`)
    front.current?.setAttribute('transform', `translate(${(t * 20) % 160} ${Math.sin(t * 1.3 + 2) * 3})`)

    const enter = answering ? 1 : smooth(t / 1.1)
    const forward = smooth((since - 0.35) / 1.8)
    const recede = answering ? smooth((t - 0.3) / 1.2) * 0.09 : 0
    const scale = 0.66 + 0.29 * enter - recede + forward * 0.03 + (answering ? 0 : Math.sin(t * 0.4) * 0.02 * enter)
    const shipY = 702 + enter * 8 + forward * 14 + Math.sin(t * 1.5) * 4
    const roll = Math.sin(t * 1.1) * 1.4
    ship.current?.setAttribute('transform', `translate(${CX} ${shipY}) rotate(${roll}) scale(${scale})`)
    ship.current?.setAttribute('opacity', `${answering ? 1 : smooth(t / 0.9)}`)
    const flutter = Math.sin(t * 6) * 6
    flag.current?.setAttribute('d', `M 0 -334 Q 22 ${-340 + flutter} 52 ${-326 - flutter * 0.5} Q 24 ${-320 + flutter} 0 -314 Z`)
    spyglass.current?.setAttribute('transform', `translate(0 -296) scale(${Math.tanh(Math.sin(t * 0.9) * 5) || 0.1} 1)`)

    bridge.current?.setAttribute('opacity', `${answering ? smooth((t - 0.45) / 1.1) : 0}`)
    bridge.current?.setAttribute('visibility', answering ? 'visible' : 'hidden')
    const open = answering ? (since < 0 ? smooth((since + 0.5) / 0.5) * 8 : 8 + back(since / 0.75) * 62) : 0
    leftLeaf.current?.setAttribute('transform', `translate(625 ${DECK}) rotate(${-open})`)
    rightLeaf.current?.setAttribute('transform', `translate(975 ${DECK}) scale(-1 1) rotate(${-open})`)
    lamps.current.forEach((lamp, i) => {
      const warning = answering && t > 0.9 && since < 1.4
      lamp?.setAttribute('opacity', `${warning ? 0.75 + 0.25 * Math.sin(t * 7 + i * Math.PI) : 0.6}`)
    })

    const brake = since > 0 ? Math.exp(-since * 3) * Math.sin(since * 12) : 0
    const busX = 388 - (1 - smooth((t - 0.5) / 1.6)) * 130
    bus.current?.setAttribute('transform', `translate(${busX} ${DECK - 4 - Math.abs(brake) * 16}) rotate(${-brake * 5})`)
    car.current?.setAttribute('transform', `translate(${1212 + (1 - smooth((t - 0.6) / 1.5)) * 110} ${DECK - 4 - Math.abs(brake) * 12})`)

    FOG.forEach((bank, i) => {
      const part = answering ? smooth((t - 0.25 - i * 0.07) / 1.5) : 0
      const x = bank.x + Math.sin(t * 0.23 + i * 1.9) * 55 + part * bank.side * 260 + (1 - enter) * bank.side * 120
      fog.current[i]?.setAttribute('transform', `translate(${x} ${bank.y}) scale(${bank.s})`)
      fog.current[i]?.setAttribute('opacity', `${bank.o * (1 - part * 0.8)}`)
    })

    const cheer = answering ? smooth(since / 0.3) : 0
    const hop = since > 0 && since < 1.6 ? Math.abs(Math.sin(since * 6)) * 14 * (1 - since / 1.6) : 0
    rower.current?.setAttribute('transform', `translate(${190 + (answering ? 0 : Math.sin(t * 0.3) * 24)} ${716 + Math.sin(t * 1.7 + 1) * 5 - hop}) rotate(${Math.sin(t * 1.4) * 2.5})`)
    oar.current?.setAttribute('transform', `translate(-10 -28) rotate(${Math.sin(t * 1.9) * 16 * (1 - cheer)})`)
    arm.current?.setAttribute('transform', `translate(16 -52) rotate(${-cheer * 62 + Math.sin(t * (cheer ? 7 : 1.6)) * (4 + cheer * 6)})`)

    buoy.current?.setAttribute('transform', `translate(1335 ${714 + Math.sin(t * 2) * 5}) rotate(${Math.sin(t * 1.3) * 9})`)

    // The gull hops from the buoy to the leaf, gets tipped off, then settles on the walkway
    const rad = (open * Math.PI) / 180
    const rest = { x: 1335, y: 628 + Math.sin(t * 2) * 5 }
    const perch = { x: 975 - Math.cos(rad) * 140 - Math.sin(rad) * 22, y: DECK - Math.sin(rad) * 140 - Math.cos(rad) * 22 }
    const hopOn = answering ? smooth((t - 0.7) / 0.9) : 0
    const fly = answering ? smooth(since / (LAND - revealAt)) : 0
    const gx = since < 0 ? rest.x + (perch.x - rest.x) * hopOn : perch.x + (905 - perch.x) * fly + Math.sin(fly * Math.PI) * 190
    const gy = since < 0 ? rest.y + (perch.y - rest.y) * hopOn - Math.sin(hopOn * Math.PI) * 120 : perch.y + (388 - perch.y) * fly
    const flying = (hopOn > 0 && hopOn < 1) || (fly > 0 && fly < 1)
    gull.current?.setAttribute('transform', `translate(${gx} ${gy}) scale(${hopOn > 0.5 && since < 0 ? -1 : 1} 1) rotate(${answering ? 0 : Math.sin(t * 1.3) * 9})`)
    gull.current?.setAttribute('opacity', `${answering ? 1 : smooth((t - 0.5) / 0.6)}`)
    const flap = flying ? Math.sin(t * 22) * 24 : 0
    wings.current?.setAttribute('d', flying ? `M -6 -6 Q -30 ${-20 - flap} -52 ${-6 - flap} M 8 -6 Q 32 ${-20 - flap} 54 ${-6 - flap}` : 'M -14 -2 Q 2 10 20 -4')

    const shock = since > 0 ? back(since / 0.3) * (1 - smooth((since - 0.7) / 0.3)) : 0
    surprise.current?.setAttribute('transform', `translate(835 605) scale(${shock})`)
    const horn = answering ? clamp((since - 1.3) / 1.1) : 0
    toot.current?.setAttribute('transform', `translate(${CX} 690) scale(${1 + horn * 0.35})`)
    toot.current?.setAttribute('opacity', `${Math.sin(horn * Math.PI)}`)
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <path ref={sea} d={wave(690, 18, 80)} fill="#493379" />

      <g ref={ship} opacity={0}>
        <path d="M 0 -60 V -340" stroke="#d89a62" strokeWidth={13} strokeLinecap="round" />
        <path d="M 0 -300 L -122 -80 M 0 -300 L 122 -80" stroke="#8fa8ff" strokeWidth={3} />
        <Sail top={-274} bottom={-226} half={70} />
        <Sail top={-214} bottom={-156} half={100} />
        <Sail top={-144} bottom={-82} half={126} />
        <path ref={flag} fill="#f0587c" stroke="#fff4df" strokeWidth={3} strokeLinejoin="round" />
        <circle cy={-302} r={13} fill="#ffd2b0" stroke="#1d1238" strokeWidth={3} />
        <path d="M -14 -307 Q 0 -332 14 -307 Z" fill="#f0587c" stroke="#1d1238" strokeWidth={3} />
        <g ref={spyglass}>
          <rect x={2} y={-12} width={34} height={12} rx={4} fill="#ffb443" stroke="#1d1238" strokeWidth={3} />
          <rect x={30} y={-15} width={13} height={18} rx={4} fill="#d88a2a" stroke="#1d1238" strokeWidth={3} />
        </g>
        <path d="M -26 -294 H 26 L 20 -272 H -20 Z" fill="#c4765a" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />

        <path d="M -124 -76 Q 0 -54 124 -76 Q 116 4 48 26 L -48 26 Q -116 4 -124 -76 Z" fill="#c4765a" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <path d="M 0 -64 Q 70 -66 121 -74 Q 114 2 48 24 L 0 24 Z" fill="#9c5445" />
        <path d="M -118 -46 Q 0 -22 118 -46" fill="none" stroke="#ffb443" strokeWidth={11} />
        <path d="M -103 -10 Q 0 10 103 -10" fill="none" stroke="#f0587c" strokeWidth={9} />
        {[-78, -42, 42, 78].map((x) => (
          <circle key={x} cx={x} cy={-25 + (Math.abs(x) < 60 ? 4 : 0)} r={9} fill="#ffb443" stroke="#1d1238" strokeWidth={4} />
        ))}
        <path d="M 0 -62 V 24" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" />
        <path d="M 0 -58 L 0 -100" stroke="#d89a62" strokeWidth={15} strokeLinecap="round" />
        <circle cy={-60} r={17} fill="#ffb443" stroke="#1d1238" strokeWidth={4} />
        <circle cx={-5} cy={-65} r={5} fill="#fff4df" />
      </g>

      <g ref={toot} opacity={0} fill="none" stroke="#ffb443" strokeWidth={9} strokeLinecap="round">
        <path d="M -126 -34 q -16 20 0 42 M -150 -48 q -28 34 0 70 M 126 -34 q 16 20 0 42 M 150 -48 q 28 34 0 70" />
      </g>

      <g ref={bridge} opacity={0} visibility="hidden">
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${CX} 0) scale(${side} 1)`} fill="none" strokeLinecap="round">
            <path d="M 302 450 Q 390 640 540 632 Q 610 626 660 566 L 690 648" stroke="#4cc9b0" strokeWidth={13} />
            <path d="M 342 518 V 650 M 392 578 V 650 M 446 615 V 650 M 500 630 V 650 M 600 622 V 650" stroke="#fff4df" strokeWidth={4} />
            <path d="M 660 566 V 650" stroke="#e8cfa8" strokeWidth={24} />
            <path d="M 302 650 H 1440" stroke="#8fa8ff" strokeWidth={24} strokeLinecap="butt" />
            <path d="M 302 638 H 1440" stroke="#fff4df" strokeWidth={6} />
          </g>
        ))}

        <path d="M 620 412 H 980 M 620 440 H 980" stroke="#fff4df" strokeWidth={8} />
        <path d="M 624 438 L 654 414 L 684 438 L 714 414 L 744 438 L 774 414 L 804 438 L 834 414 L 864 438 L 894 414 L 924 438 L 954 414 L 976 432" fill="none" stroke="#8fa8ff" strokeWidth={6} strokeLinejoin="round" />

        <g ref={leftLeaf}><Leaf /></g>
        <g ref={rightLeaf}><Leaf /></g>
        <Tower x={560} />
        <Tower x={1040} />

        {[486, 1114].map((x, i) => (
          <g key={x} transform={`translate(${x} ${DECK})`}>
            <path d="M 0 -8 V -52" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
            <circle ref={(el) => { lamps.current[i] = el }} cy={-60} r={12} fill="#f0587c" stroke="#fff4df" strokeWidth={4} />
          </g>
        ))}

        <g ref={bus}>
          <rect x={-92} y={-128} width={184} height={112} rx={20} fill="#f0587c" stroke="#fff4df" strokeWidth={5} />
          <rect x={-89} y={-72} width={178} height={12} fill="#d13a60" />
          {[-76, -36, 4, 44].map((x) => (
            <g key={x} fill="#ffb443">
              <rect x={x} y={-113} width={32} height={30} rx={7} />
              <rect x={x} y={-55} width={32} height={26} rx={7} />
            </g>
          ))}
          <circle cx={60} cy={-38} r={9} fill="#1d1238" />
          <circle cx={20} cy={-96} r={9} fill="#1d1238" />
          {[-52, 52].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-15} r={18} fill="#1d1238" stroke="#fff4df" strokeWidth={4} />
              <circle cx={x} cy={-15} r={6} fill="#fff4df" />
            </g>
          ))}
        </g>

        <g ref={car}>
          <path d="M -62 -14 V -38 Q -60 -48 -42 -50 Q -28 -80 4 -80 Q 34 -80 40 -50 Q 62 -46 62 -32 V -14 Z" fill="#4cc9b0" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M -30 -52 Q -20 -68 -4 -68 V -52 Z M 8 -68 Q 26 -68 30 -52 H 8 Z" fill="#ffb443" />
          {[-36, 36].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-13} r={15} fill="#1d1238" stroke="#fff4df" strokeWidth={4} />
              <circle cx={x} cy={-13} r={5} fill="#fff4df" />
            </g>
          ))}
        </g>
      </g>

      <g ref={surprise} transform="scale(0)" stroke="#ffb443" strokeWidth={9} strokeLinecap="round">
        <path d="M -38 0 L -66 -10 M -26 -28 L -44 -52 M 2 -36 L 4 -66" />
      </g>

      {FOG.map((bank, i) => (
        <g key={bank.x} ref={(el) => { fog.current[i] = el }} fill={bank.fill} opacity={0}>
          <rect x={-190} y={-8} width={380} height={52} rx={26} />
          <circle cx={-90} cy={-2} r={42} />
          <circle cx={-10} cy={-16} r={62} />
          <circle cx={84} cy={0} r={46} />
        </g>
      ))}

      <g ref={front}>
        <path d={wave(716, 16, 54)} fill="#35245f" />
        <path d={wave(716, 16, 54).split(' L ')[0]} fill="none" stroke="#8fa8ff" strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M ${-560 + i * 172} ${742 + (i % 3) * 7} q 24 -10 48 0`} fill="none" stroke="#8fa8ff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
        ))}
      </g>

      <g ref={rower} transform="translate(190 716)">
        <path d="M -26 -18 Q -28 -74 2 -74 Q 30 -74 28 -18 Z" fill="#4cc9b0" stroke="#1d1238" strokeWidth={4} />
        <circle cx={2} cy={-92} r={23} fill="#ffd2b0" />
        <path d="M -23 -100 Q -18 -128 4 -126 Q 26 -122 25 -100 Z" fill="#f0587c" />
        <circle cx={-3} cy={-129} r={9} fill="#fff4df" />
        <rect x={-26} y={-105} width={54} height={10} rx={5} fill="#fff4df" />
        <circle cx={12} cy={-87} r={4} fill="#1d1238" />
        <g ref={arm}>
          <path d="M 0 0 L 44 -4" stroke="#4cc9b0" strokeWidth={15} strokeLinecap="round" />
          <circle cx={48} cy={-4} r={9} fill="#ffd2b0" />
          <g transform="translate(52 0)">
            <circle cy={20} r={34} fill="#ffb443" opacity={0.2} />
            <path d="M -8 4 Q 0 -10 8 4" fill="none" stroke="#fff4df" strokeWidth={4} />
            <rect x={-13} y={4} width={26} height={32} rx={8} fill="#ffb443" stroke="#fff4df" strokeWidth={4} />
          </g>
        </g>
        <path d="M -100 -34 Q 0 -16 100 -34 Q 86 20 48 24 L -52 24 Q -86 18 -100 -34 Z" fill="#c4765a" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M -82 -6 Q 0 6 82 -6" fill="none" stroke="#9c5445" strokeWidth={8} strokeLinecap="round" />
        <g ref={oar}>
          <path d="M 0 0 L -86 46" stroke="#d89a62" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={-92} cy={50} rx={24} ry={11} transform="rotate(-28 -92 50)" fill="#d89a62" stroke="#fff4df" strokeWidth={3} />
          <circle r={9} fill="#ffd2b0" />
        </g>
      </g>

      <g ref={buoy} transform="translate(1335 714)">
        <path d="M -34 0 L -20 -62 H 20 L 34 0 Z" fill="#f0587c" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
        <path d="M -26 -34 H 26" stroke="#fff4df" strokeWidth={13} />
        <rect x={-14} y={-80} width={28} height={18} rx={6} fill="#ffb443" stroke="#fff4df" strokeWidth={4} />
        <ellipse cy={2} rx={46} ry={13} fill="#d13a60" stroke="#fff4df" strokeWidth={4} />
      </g>

      <g ref={gull} opacity={0}>
        <path d="M -30 -6 L -44 -14 L -32 4 Z" fill="#8fa8ff" />
        <ellipse rx={32} ry={19} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
        <circle cx={24} cy={-17} r={15} fill="#fff4df" stroke="#1d1238" strokeWidth={3} />
        <path d="M 36 -20 L 56 -14 L 36 -9 Z" fill="#ffb443" stroke="#1d1238" strokeWidth={2} strokeLinejoin="round" />
        <circle cx={28} cy={-20} r={3.5} fill="#1d1238" />
        <path ref={wings} d="M -14 -2 Q 2 10 20 -4" fill="none" stroke="#8fa8ff" strokeWidth={9} strokeLinecap="round" />
        <path d="M -6 18 v 9 M 10 18 v 9" stroke="#ffb443" strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
  )
}
