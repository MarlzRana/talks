import { useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.4

const HOUSES = [
  { x: 165, w: 172, peak: 515, eave: 590, roof: '#4cc9b0', shade: '#2f9c86' },
  { x: 350, w: 188, peak: 462, eave: 560, roof: '#f0587c', shade: '#d13a60' },
  { x: 537, w: 172, peak: 500, eave: 582, roof: '#8fa8ff', shade: '#6c82d6' },
  { x: 800, w: 322, peak: 432, eave: 522, roof: '#f0587c', shade: '#d13a60' },
  { x: 1064, w: 186, peak: 512, eave: 580, roof: '#4cc9b0', shade: '#2f9c86' },
  { x: 1255, w: 182, peak: 458, eave: 558, roof: '#8fa8ff', shade: '#6c82d6' },
  { x: 1436, w: 166, peak: 510, eave: 592, roof: '#f0587c', shade: '#d13a60' },
]
const BAKERY = 3
const CAT_HOUSE = 4

const FLAMES = [
  { x: 537, y: 532, size: 1, at: 0.65 },
  { x: 350, y: 498, size: 1.1, at: 0.95 },
  { x: 1112, y: 540, size: 0.85, at: 1.2 },
  { x: 165, y: 548, size: 0.95, at: 1.4 },
  { x: 1255, y: 494, size: 1.1, at: 1.6 },
  { x: 1436, y: 546, size: 0.95, at: 1.8 },
  { x: 705, y: 496, size: 0.95, at: revealAt },
]

const FLAME_NOTES = [0, 2, 3, 5, 7, 8]

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    pad(v, [-5, -2, 0], 0.1, 0.022, 1.8)
    ;[0.3, 0.52, 0.66, 0.98, 1.1].forEach((at, i) => pluck(v, 10 + ((i * 2) % 5), at, 0.05))
    air(v, 0.9, 0.7, 0.04, 220, 420)
    air(v, 1.7, 0.6, 0.025, 1500, 700)
    musicBox(v, 8, 1.75, 0.06)
  },
  answer: (v) => {
    air(v, 0.05, 0.65, 0.045, 1200, 3600)
    FLAMES.slice(0, -1).forEach((f, i) => {
      pluck(v, FLAME_NOTES[i]!, f.at, 0.11)
      air(v, f.at, 0.35, 0.03, 300, 1400)
    })
    musicBox(v, 12, 1.55, 0.09)
    air(v, 1.9, 0.6, 0.05, 300, 2400)
    ;[-5, 0, 3, 5].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, -2, 0], revealAt, 0.028, 2.2)
    ;[3, 2, 0].forEach((d, i) => pluck(v, d, revealAt + 0.7 + i * 0.24, 0.1))
    pluck(v, -5, revealAt + 1.5, 0.13)
  },
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

const BEAM = '#7a4630'
const PLASTER = '#f3e2c4'
const FLAME = 'M0 8C-34 8 -48 -14 -42 -40C-38 -56 -27 -60 -28 -78C-16 -72 -12 -62 -12 -54C-20 -80 -4 -96 6 -112C8 -86 26 -76 30 -56C36 -60 38 -68 37 -74C52 -52 52 -24 40 -8C32 4 18 8 0 8Z'

function Window({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x - w / 2} y={y} width={w} height={h} rx={8} fill="#ffb443" stroke={BEAM} strokeWidth={7} />
      <path d={`M${x} ${y}v${h}M${x - w / 2} ${y + h / 2}h${w}`} stroke={BEAM} strokeWidth={5} />
    </g>
  )
}

function House({ x, w, peak, eave, roof, shade, index }: (typeof HOUSES)[number] & { index: number }) {
  const half = w / 2
  const bakery = index === BAKERY
  const floor = bakery ? 640 : 646
  const ridge = index === CAT_HOUSE ? 46 : 8
  return (
    <g>
      <rect x={x + half * 0.38} y={peak - 6} width={28} height={80} rx={4} fill="#b9654a" />
      <rect x={x + half * 0.38 - 5} y={peak - 14} width={38} height={16} rx={5} fill="#d98a6a" />

      <rect x={x - half + 16} y={floor} width={w - 32} height={728 - floor} fill="#d9c3a0" />
      <rect x={x - half + 16} y={floor} width={w - 32} height={12} fill="#1d1238" opacity={0.25} />
      <rect x={x - half + 8} y={eave} width={w - 16} height={floor - eave} fill={PLASTER} />

      <g stroke={BEAM} strokeWidth={9} strokeLinecap="round" fill="none">
        <path d={`M${x - half + 12} ${eave}V${floor}M${x + half - 12} ${eave}V${floor}`} />
        {!bakery && <path d={`M${x - half + 14} ${floor - 4}L${x - half + 46} ${eave + 6}M${x + half - 14} ${floor - 4}L${x + half - 46} ${eave + 6}`} />}
        {bakery && <path d={`M${x - half + 16} ${floor - 6}L${x - 100} ${eave + 8}M${x + half - 16} ${floor - 6}L${x + 100} ${eave + 8}`} />}
        <path d={`M${x - half + 20} ${floor}V724M${x + half - 20} ${floor}V724`} />
      </g>
      <rect x={x - half + 2} y={floor - 7} width={w - 4} height={14} rx={7} fill={BEAM} />

      {!bakery && (
        <>
          <Window x={x} y={eave + 12} w={54} h={floor - eave - 28} />
          <path d={`M${x + (index % 2 ? -46 : 6)} 728v-44a20 20 0 0 1 40 0v44Z`} fill="#5a3222" />
          <Window x={x + (index % 2 ? 30 : -30)} y={668} w={40} h={38} />
        </>
      )}

      <path
        d={`M${x - half - 6} ${eave + 8}Q${x - half * 0.5} ${(peak + eave) / 2 + 8} ${x - ridge} ${peak}Q${x} ${peak - 8} ${x + ridge} ${peak}Q${x + half * 0.5} ${(peak + eave) / 2 + 8} ${x + half + 6} ${eave + 8}Q${x} ${eave - 10} ${x - half - 6} ${eave + 8}Z`}
        fill={roof}
        stroke={roof}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <g fill="none" stroke={shade} strokeWidth={6} strokeLinecap="round">
        <path d={`M${x - half * 0.5} ${eave - (eave - peak) * 0.3}q10 10 20 0q10 10 20 0`} />
        <path d={`M${x + half * 0.1} ${eave - (eave - peak) * 0.5}q10 10 20 0q10 10 20 0`} />
        <path d={`M${x - half * 0.2} ${eave - (eave - peak) * 0.72}q10 10 20 0`} />
      </g>
    </g>
  )
}

export default function GreatFireScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const street = useRef<(SVGGElement | null)[]>([])
  const sparks = useRef<(SVGCircleElement | null)[]>([])
  const flames = useRef<(SVGGElement | null)[]>([])
  const zees = useRef<(SVGPathElement | null)[]>([])
  const smoke = useRef<(SVGPathElement | null)[]>([])
  const leap = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const pompom = useRef<SVGGElement>(null)
  const asleep = useRef<SVGGElement>(null)
  const awake = useRef<SVGGElement>(null)
  const snore = useRef<SVGEllipseElement>(null)
  const gasp = useRef<SVGEllipseElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const sweat = useRef<SVGPathElement>(null)
  const alarm = useRef<SVGGElement>(null)
  const loaf = useRef<SVGGElement>(null)
  const cat = useRef<SVGGElement>(null)
  const curled = useRef<SVGGElement>(null)
  const arched = useRef<SVGGElement>(null)
  const tail = useRef<SVGPathElement>(null)

  useFrame((t) => {
    const show = (el: SVGElement | null, on: number | boolean) => el?.setAttribute('opacity', String(Number(on)))

    street.current.forEach((el, i) => {
      const p = answering ? 1 : back(span(t, Math.abs(i - BAKERY) * 0.09, 0.6 + Math.abs(i - BAKERY) * 0.09))
      el?.setAttribute('transform', `translate(0 ${(1 - p) * 420})`)
    })

    sparks.current.forEach((el, i) => {
      if (!el) return
      const speed = 0.14 + (i % 5) * 0.018
      const age = t * speed + i * 0.618
      const p = age % 1
      const side = i % 2 ? 1 : -1
      const reach = 90 + ((i * 137) % 560)
      const x = 875 + side * reach * p + Math.sin(t * 2.1 + i) * 14
      const y = 412 - Math.sin(p * Math.PI * 0.8) * (25 + ((i * 53) % 80)) + Math.cos(t * 2.6 + i * 2) * 9 + p * p * 130
      const born = t > 0.6 + (i % 7) * 0.12 ? 1 : 0
      const faint = y < 390 ? 0.75 : 1
      el.setAttribute('cx', String(x))
      el.setAttribute('cy', String(y))
      el.setAttribute('opacity', String(born * faint * Math.min(1, p * 8) * (1 - p) * 2))
    })

    const fly = span(t, 0.05, 0.65)
    if (answering && fly > 0 && fly < 1) {
      leap.current?.setAttribute('transform', `translate(${875 + (537 - 875) * fly} ${412 + (520 - 412) * fly - Math.sin(fly * Math.PI) * 130}) scale(${1 + 0.25 * Math.sin(t * 30)})`)
      show(leap.current, 1)
    } else show(leap.current, 0)

    flames.current.forEach((el, i) => {
      const f = FLAMES[i]!
      const grown = answering ? back(span(t, f.at, f.at + 0.4)) : 0
      const flare = answering ? 0.25 * Math.sin(Math.PI * span(t, revealAt, revealAt + 0.6)) : 0
      const calm = 1 - 0.2 * smooth(span(t, revealAt + 1, revealAt + 2.5))
      const s = f.size * grown * (calm + flare)
      const flick = Math.sin(t * 9 + i * 2.3)
      el?.setAttribute(
        'transform',
        `translate(${f.x} ${f.y}) scale(${s * (1 - flick * 0.05)} ${s * (1 + flick * 0.08 + 0.04 * Math.sin(t * 17 + i))}) skewX(${Math.sin(t * 4 + i) * 5})`,
      )
      show(el, grown > 0)
    })

    const woke = answering && t > 1.5
    const proud = answering && t > revealAt
    const breath = Math.sin(t * 2.2)
    const jump = woke ? Math.sin(Math.PI * span(t, 1.5, 1.85)) : 0
    const tilt = woke ? (proud ? 4 * Math.sin((t - revealAt) * 2) * Math.exp(-(t - revealAt) * 0.4) + 3 : 0) : 15 + breath * 3
    head.current?.setAttribute('transform', `translate(800 ${(woke ? 576 : 588 + breath * 3) - jump * 22}) rotate(${tilt})`)
    pompom.current?.setAttribute('transform', `translate(56 -20) rotate(${woke ? Math.sin(t * 8) * 18 * Math.exp(-(t - 1.5) * 1.5) : breath * 4}) translate(-56 20)`)
    show(asleep.current, !woke)
    show(awake.current, woke)
    show(snore.current, !woke)
    show(gasp.current, woke && !proud)
    show(grin.current, proud)
    show(sweat.current, proud)
    snore.current?.setAttribute('ry', String(5 + 4 * Math.max(0, breath)))
    sweat.current?.setAttribute('transform', `translate(0 ${((t * 0.7) % 1) * 9})`)

    const startled = woke ? back(span(t, 1.5, 1.75)) * (1 - span(t, revealAt - 0.15, revealAt)) : 0
    alarm.current?.setAttribute('transform', `translate(800 530) scale(${startled})`)
    show(alarm.current, startled > 0.01)

    zees.current.forEach((el, i) => {
      if (!el) return
      const p = (t * 0.3 + i / 3) % 1
      el.setAttribute('transform', `translate(${752 - p * 80 + Math.sin(p * 6) * 10} ${556 - p * 125}) scale(${0.6 + p * 0.8}) rotate(-12)`)
      el.setAttribute('opacity', String(!woke && t > 0.8 ? Math.min(1, p * 6) * (1 - p) * 1.4 : 0))
    })

    const lift = answering ? back(span(t, revealAt - 0.4, revealAt)) : 0
    const bob = proud ? Math.sin((t - revealAt) * 2.4) * 3 : 0
    loaf.current?.setAttribute('transform', `translate(800 ${672 + (1 - lift) * 80 + bob}) scale(${lift})`)
    show(loaf.current, lift > 0.01)

    smoke.current.forEach((el, i) => {
      if (!el) return
      const p = (t * 0.4 + i / 4) % 1
      const side = i % 2 ? 1 : -1
      el.setAttribute('transform', `translate(${800 + side * (105 + p * 35) + Math.sin(t * 2 + i) * 7} ${642 - p * 90}) scale(${0.7 + p * 0.6})`)
      el.setAttribute('opacity', String(proud ? Math.sin(Math.PI * p) * 0.9 * span(t, revealAt, revealAt + 0.4) : 0))
    })

    const scared = answering && t > 1.2
    const hop = scared ? Math.sin(Math.PI * span(t, 1.2, 1.75)) : 0
    cat.current?.setAttribute('transform', `translate(1048 ${508 - hop * 62}) rotate(${-hop * 8})`)
    show(curled.current, !scared)
    show(arched.current, scared)
    curled.current?.setAttribute('transform', `scale(1 ${1 + Math.sin(t * 1.8) * 0.04})`)
    tail.current?.setAttribute('transform', `rotate(${Math.sin(t * (scared ? 7 : 1.6)) * (scared ? 9 : 5)} -38 -30)`)
  }, answering ? 5 : 2)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs>
        <clipPath id="great-fire-window">
          <rect x={708} y={520} width={184} height={108} rx={14} />
        </clipPath>
      </defs>

      {HOUSES.map((house, i) => (
        <g key={i} ref={(el) => { street.current[i] = el }}>
          <House {...house} index={i} />

          {i === BAKERY && (
            <g>
              <rect x={708} y={520} width={184} height={108} rx={14} fill="#4a2a55" />
              <g clipPath="url(#great-fire-window)">
                <g ref={head}>
                  <path d="M-72 92C-70 40 -38 28 0 28S70 40 72 92Z" fill="#8fa8ff" />
                  <path d="M-20 30L0 50L20 30" fill="none" stroke="#fff4df" strokeWidth={8} strokeLinecap="round" />
                  <circle r={44} fill="#f6c7a0" />
                  <path d="M-46 -16C-42 -54 -6 -64 24 -52C48 -42 62 -30 62 -14C50 -22 44 -18 42 -12Q0 -34 -46 -16Z" fill="#f0587c" />
                  <path d="M-46 -17Q0 -39 43 -13" fill="none" stroke="#fff4df" strokeWidth={11} strokeLinecap="round" />
                  <g ref={pompom}>
                    <circle cx={62} cy={-11} r={13} fill="#fff4df" />
                  </g>
                  <g ref={asleep} fill="none" stroke="#1d1238" strokeWidth={5} strokeLinecap="round">
                    <path d="M-27 -4Q-18 5 -9 -4M9 -4Q18 5 27 -4" />
                  </g>
                  <g ref={awake} opacity={0}>
                    {[-17, 17].map((x) => (
                      <g key={x}>
                        <circle cx={x} cy={-5} r={11} fill="#fff" />
                        <circle cx={x} cy={-4} r={5} fill="#1d1238" />
                      </g>
                    ))}
                  </g>
                  <ellipse cx={-29} cy={13} rx={10} ry={7} fill="#f0587c" opacity={0.7} />
                  <ellipse cx={29} cy={13} rx={10} ry={7} fill="#f0587c" opacity={0.7} />
                  <ellipse ref={snore} cy={28} rx={6} ry={6} fill="#1d1238" />
                  <ellipse ref={gasp} cy={29} rx={9} ry={11} fill="#1d1238" opacity={0} />
                  <path ref={grin} d="M-20 24Q0 44 20 24Z" fill="#fff" stroke="#1d1238" strokeWidth={5} strokeLinejoin="round" opacity={0} />
                  <ellipse cy={7} rx={9} ry={8} fill="#e8a882" />
                  <path d="M0 14C-10 8 -24 12 -30 22C-18 24 -8 23 0 17C8 23 18 24 30 22C24 12 10 8 0 14Z" fill="#7a4630" />
                  <path ref={sweat} d="M40 -12Q52 4 44 9Q34 9 40 -12Z" fill="#8fd8ff" opacity={0} />
                </g>
              </g>
              <rect x={708} y={520} width={184} height={108} rx={14} fill="none" stroke={BEAM} strokeWidth={10} />
              {[-1, 1].map((side) => (
                <g key={side} transform={`translate(${800 + side * 119} 520)`}>
                  <rect x={-18} width={36} height={108} rx={7} fill="#4cc9b0" />
                  <path d="M-10 30H10M-10 54H10M-10 78H10" stroke="#2f9c86" strokeWidth={6} strokeLinecap="round" />
                </g>
              ))}
              <rect x={694} y={623} width={212} height={16} rx={8} fill="#9c5f40" />

              <rect x={668} y={656} width={176} height={60} rx={10} fill="#ffb443" stroke={BEAM} strokeWidth={8} />
              <g fill="#c9742f" stroke="#8a4a22" strokeWidth={4}>
                <ellipse cx={706} cy={699} rx={28} ry={15} />
                <ellipse cx={766} cy={699} rx={28} ry={15} />
                <circle cx={814} cy={697} r={17} />
              </g>
              <path d="M694 694l8 12M710 692l8 12M754 694l8 12M770 692l8 12" stroke="#f6d59a" strokeWidth={4} strokeLinecap="round" />
              <path d="M864 728V678a28 28 0 0 1 56 0V728Z" fill="#5a3222" />
              <circle cx={874} cy={696} r={5} fill="#ffb443" />

              <path d="M660 650H602V660" fill="none" stroke="#fff4df" strokeWidth={6} strokeLinecap="round" />
              <circle cx={602} cy={690} r={32} fill="#fff4df" stroke={BEAM} strokeWidth={7} />
              <path d="M582 700C578 678 592 670 602 670S626 678 622 700Q602 708 582 700Z" fill="#c9742f" />
              <path d="M592 678l5 10M606 677l5 10" stroke="#f6d59a" strokeWidth={4} strokeLinecap="round" />
            </g>
          )}
        </g>
      ))}

      <rect x={-320} y={722} width={2240} height={18} rx={9} fill="#493379" />

      <g ref={cat}>
        <g ref={curled}>
          <path d="M-42 4C-48 -36 -18 -46 10 -44C40 -42 52 -18 46 4Z" fill="#ffb443" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M40 -4C30 12 -10 10 -30 4" fill="none" stroke="#e08f2a" strokeWidth={13} strokeLinecap="round" />
          <path d="M-52 -18L-48 -48L-32 -34L-16 -46L-10 -18C-10 6 -52 6 -52 -18Z" fill="#ffb443" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M-44 -18q6 6 12 0M-28 -18q6 6 12 0" fill="none" stroke="#1d1238" strokeWidth={4} strokeLinecap="round" />
          <circle cx={-30} cy={-9} r={3.5} fill="#f0587c" />
        </g>
        <g ref={arched} opacity={0}>
          <path ref={tail} d="M38 -36C68 -44 58 -80 68 -104" fill="none" stroke="#ffb443" strokeWidth={19} strokeLinecap="round" />
          <path d="M-32 4V-30C-20 -82 28 -82 42 -36V4H26V-20Q6 -38 -16 -20V4Z" fill="#ffb443" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <path d="M-62 -46L-60 -84L-42 -68L-22 -82L-16 -46C-16 -14 -62 -14 -62 -46Z" fill="#ffb443" stroke="#fff4df" strokeWidth={5} strokeLinejoin="round" />
          <circle cx={-49} cy={-48} r={8} fill="#fff" />
          <circle cx={-28} cy={-48} r={8} fill="#fff" />
          <circle cx={-49} cy={-48} r={3} fill="#1d1238" />
          <circle cx={-28} cy={-48} r={3} fill="#1d1238" />
          <ellipse cx={-38} cy={-32} rx={5} ry={6} fill="#1d1238" />
        </g>
      </g>

      {FLAMES.map((_, i) => (
        <g key={i} ref={(el) => { flames.current[i] = el }} opacity={0}>
          <path d={FLAME} fill="#f0587c" stroke="#fff4df" strokeWidth={4} strokeLinejoin="round" />
          <path d={FLAME} fill="#ffb443" transform="translate(1 1) scale(0.7)" />
          <path d={FLAME} fill="#fff4df" transform="translate(0 1) scale(0.36)" />
        </g>
      ))}

      <g>
        {Array.from({ length: 34 }, (_, i) => (
          <circle key={i} ref={(el) => { sparks.current[i] = el }} r={4.5 + (i % 3) * 1.7} fill={i % 4 ? '#ffb443' : '#ff7a3d'} opacity={0} />
        ))}
      </g>

      <g ref={leap} opacity={0}>
        <circle r={24} fill="#f0587c" />
        <circle r={16} fill="#ffb443" />
        <circle r={8} fill="#fff4df" />
      </g>

      {[0, 1, 2].map((i) => (
        <path key={i} ref={(el) => { zees.current[i] = el }} d="M-13 -13H13L-13 13H13" fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0} />
      ))}

      <g ref={alarm} opacity={0} stroke="#fff4df" strokeWidth={9} strokeLinecap="round">
        <path d="M-78 16L-108 4M-62 -12L-84 -36M78 16L108 4M62 -12L84 -36" />
      </g>

      <g fill="none" stroke="#cfc4e8" strokeWidth={9} strokeLinecap="round">
        {Array.from({ length: 4 }, (_, i) => (
          <path key={i} ref={(el) => { smoke.current[i] = el }} d="M0 24C-18 8 18 -8 0 -26" opacity={0} />
        ))}
      </g>

      <g ref={loaf} opacity={0}>
        <path d="M-70 -56Q-118 -40 -96 0M70 -56Q118 -40 96 0" fill="none" stroke="#8fa8ff" strokeWidth={24} strokeLinecap="round" />
        <path d="M-102 26C-112 -18 -68 -54 0 -54S112 -18 102 26Q100 40 84 40H-84Q-100 40 -102 26Z" fill="#4a2a1e" stroke="#fff4df" strokeWidth={8} strokeLinejoin="round" />
        <path d="M-101 22Q0 8 101 22Q100 40 84 40H-84Q-100 40 -101 22Z" fill="#2a1714" />
        <path d="M-56 -32Q-34 -20 -30 2M-8 -42Q14 -28 18 -4M40 -36Q60 -22 64 0" fill="none" stroke="#160b09" strokeWidth={15} strokeLinecap="round" />
        <path d="M-50 -24Q-38 -16 -34 -4M-2 -33Q10 -24 14 -11M46 -28Q55 -19 59 -8" fill="none" stroke="#ff7a3d" strokeWidth={5} strokeLinecap="round" />
        <path d="M-84 0Q-78 -24 -58 -34" fill="none" stroke="#8a6055" strokeWidth={7} strokeLinecap="round" />
        <circle cx={-96} cy={12} r={18} fill="#f6c7a0" />
        <circle cx={96} cy={12} r={18} fill="#f6c7a0" />
      </g>
    </svg>
  )
}
