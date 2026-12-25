import { useId, useRef } from 'react'
import { useFrame } from '../../lib/useFrame'
import { air, bell, musicBox, pad, pluck } from '../../lib/cues'
import type { QuestionScene, SceneProps } from '../index'
import styles from '../scenes.module.css'

export const revealAt = 2.3

export const cues: QuestionScene['cues'] = {
  question: (v) => {
    air(v, 0.05, 0.8, 0.03, 1800, 500)
    ;[5, 3, 7, 4].forEach((d, i) => pluck(v, d, 0.6 + i * 0.14, 0.1))
    musicBox(v, 8, 1.4, 0.06)
    musicBox(v, 10, 1.62, 0.06)
  },
  answer: (v) => {
    ;[0.25, 0.5, 0.75].forEach((at, i) => {
      air(v, at, 0.35, 0.03, 600, 2200)
      pluck(v, 3 + i * 2, at, 0.09)
      musicBox(v, 5 + i * 2, at + 0.68, 0.07)
    })
    pluck(v, 2, 1.45, 0.11)
    pluck(v, 0, 1.78, 0.11)
    air(v, 1.95, 0.45, 0.035, 2600, 700)
    ;[0, 3, 5, 7].forEach((d) => bell(v, d, revealAt, 0.09))
    pad(v, [-5, -2, 0], revealAt, 0.025, 2)
    musicBox(v, 12, revealAt + 0.55, 0.07)
    musicBox(v, 10, revealAt + 0.75, 0.07)
  },
}

const WATER = 618
const FLOAT = 532
const TABLE = 714

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const smooth = (p: number) => p * p * (3 - 2 * p)
const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2
const mix = (a: number, b: number, p: number) => a + (b - a) * p

type Letter = {
  d: string
  x: number
  eyes: [number, number][]
  mouth: [number, number]
  leap?: { at: number; to: number; hat: string; hatAt: [number, number, number] }
}

const LETTERS: Letter[] = [
  {
    d: 'M-14 -60H46M28 -60V26C28 76 -42 76 -42 30',
    x: 500,
    eyes: [[-2, -62], [36, -62]],
    mouth: [28, -18],
    leap: { at: 0.25, to: 215, hat: '#4cc9b0', hatAt: [17, -80, -8] },
  },
  {
    d: 'M0 -64A58 58 0 1 1 -0.1 -64ZM22 22L80 74',
    x: 700,
    eyes: [[-22, -58], [22, -58]],
    mouth: [0, 49],
  },
  {
    d: 'M-46 -58L46 62M46 -58L-46 62',
    x: 900,
    eyes: [[-39, -52], [39, -52]],
    mouth: [0, 2],
    leap: { at: 0.5, to: 1318, hat: '#f0587c', hatAt: [-40, -72, -18] },
  },
  {
    d: 'M-44 -58H44L-44 60H44',
    x: 1095,
    eyes: [[-19, -60], [19, -60]],
    mouth: [0, 1],
    leap: { at: 0.75, to: 1456, hat: '#8fa8ff', hatAt: [0, -80, 10] },
  },
]

const Q = 1
const DROPS = [[-1, 0.8], [-0.55, 1.15], [0.1, 1.3], [0.6, 1.1], [1, 0.75]] as const
const SPARKS = [[640, 455, 0.9], [960, 448, 1], [330, 500, 0.7], [1300, 462, 0.65], [118, 540, 0.6]] as const

export default function MissingLetterScene({ phase }: SceneProps) {
  const answering = phase === 'answer'
  const clip = useId()
  const bowl = useRef<SVGGElement>(null)
  const clips = useRef<(SVGGElement | null)[]>([])
  const bodies = useRef<(SVGGElement | null)[]>([])
  const ripples = useRef<(SVGPathElement | null)[]>([])
  const splashes = useRef<(SVGGElement | null)[]>([])
  const pupils = useRef<(SVGGElement | null)[]>([])
  const hats = useRef<(SVGGElement | null)[]>([])
  const calm = useRef<SVGPathElement>(null)
  const sad = useRef<SVGGElement>(null)
  const grin = useRef<SVGPathElement>(null)
  const shades = useRef<SVGGElement>(null)
  const duck = useRef<SVGGElement>(null)
  const drink = useRef<SVGGElement>(null)
  const spoon = useRef<SVGGElement>(null)
  const steam = useRef<(SVGPathElement | null)[]>([])
  const bubbles = useRef<(SVGCircleElement | null)[]>([])
  const sparks = useRef<(SVGGElement | null)[]>([])

  useFrame((time) => {
    const t = answering ? 1.55 : time
    const since = t - revealAt
    const rise = answering ? 1 : back(span(t, 0, 0.6))
    bowl.current?.setAttribute('transform', `translate(0 ${(1 - rise) * 340})`)

    LETTERS.forEach((letter, i) => {
      let x = letter.x
      let y = FLOAT + Math.sin(t * 2.1 + i * 1.8) * 7
      let turn = Math.sin(t * 1.4 + i * 2.3) * 8
      let scale = 1
      let squash = 0
      let inSoup = true
      let splashAge = -1
      let splashX = letter.x

      if (!answering) {
        const land = 0.6 + i * 0.14
        const fall = span(t, land - 0.55, land)
        y = mix(-160, y, fall * fall)
        turn += (1 - fall) * (i % 2 ? -260 : 260)
        squash = t > land ? Math.sin((t - land) * 16) * 0.14 * Math.exp(-(t - land) * 5) : 0
        splashAge = t - land

        const beat = t - 2.6
        if (beat > 0 && Math.floor(beat / 2.2) % 4 === i) {
          const p = span(beat % 2.2, 0, 0.9)
          y -= Math.sin(p * Math.PI) * 62
          turn += smooth(p) * (i % 2 ? -360 : 360)
          if (p >= 1) splashAge = (beat % 2.2) - 0.9
          else if (p > 0) splashAge = -1
        }
      } else if (letter.leap) {
        const { at, to } = letter.leap
        const p = span(t, at, at + 0.7)
        const ground = TABLE - 88 * 0.86
        if (p > 0) {
          const hop = since > 0 ? Math.abs(Math.sin(since * 3.2 + i)) * 22 * Math.exp(-((since % 3) * 0.5)) : 0
          x = mix(letter.x, to, p)
          y = mix(FLOAT, ground, p) - Math.sin(p * Math.PI) * 190 - hop
          scale = mix(1, 0.86, p)
          turn = p < 1 ? (to < letter.x ? -360 : 360) * smooth(p) : Math.sin(t * 2.4 + i) * 5
          inSoup = p < 0.5
          squash = p >= 1 ? Math.sin((t - at - 0.7) * 16) * 0.18 * Math.exp(-(t - at - 0.7) * 5) : 0
        }
        splashAge = t - at
        const hat = back(span(t, at + 0.68, at + 0.98))
        hats.current[i]?.setAttribute('transform', `translate(${letter.leap.hatAt[0]} ${letter.leap.hatAt[1]}) rotate(${letter.leap.hatAt[2]}) scale(${t > at + 0.68 ? hat : 0})`)
      } else {
        const glide = smooth(span(t, 1.1, 1.7))
        const dip = Math.sin(span(t, 1.85, revealAt) * Math.PI)
        const pop = back(span(t, revealAt - 0.08, revealAt + 0.35))
        x = mix(letter.x, 800, glide)
        scale = mix(1, 1.1, glide) + 0.22 * (t > revealAt - 0.08 ? pop : 0)
        y = mix(y, 528, glide) + dip * 48 - span(t, revealAt - 0.08, revealAt + 0.3) * 14
        turn = turn * (1 - glide) - 9 * smooth(span(t, revealAt, revealAt + 0.6)) + (since > 0 ? Math.sin(since * 1.6) * 4 : 0)
        squash = dip * -0.12
        splashAge = since
        splashX = 800
      }

      clips.current[i]?.setAttribute('clip-path', inSoup ? `url(#${clip})` : 'none')
      bodies.current[i]?.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(${scale * (1 + squash)} ${scale * (1 - squash)})`)

      const ripple = ripples.current[i]
      const floating = inSoup && y > FLOAT - 40
      ripple?.setAttribute('transform', `translate(${x} ${WATER}) scale(${scale * (1 + Math.sin(t * 3 + i) * 0.06)} 1)`)
      ripple?.setAttribute('opacity', floating ? '1' : '0')

      const splash = splashes.current[i]
      const s = span(splashAge, 0, 0.55)
      splash?.setAttribute('opacity', splashAge >= 0 && s < 1 ? '1' : '0')
      DROPS.forEach(([dx, dy], n) => {
        const drop = splash?.children[n]
        drop?.setAttribute('cx', String(splashX + dx * (50 + s * 70)))
        drop?.setAttribute('cy', String(WATER - Math.sin(s * Math.PI) * 85 * dy))
        drop?.setAttribute('r', String(11 * (1 - s * 0.6)))
      })

      let lookX = Math.sin(t * 0.9 + i * 2) * 4
      let lookY = 1
      if (answering) {
        if (i === Q) {
          lookX = t < 1.85 ? -6 * Math.sin(span(t, 1.15, 1.85) * Math.PI * 2) : 0
          lookY = 3
        } else if (t > 1.3) lookX = letter.x < 800 && letter.leap!.to < 800 ? 6 : -6
      }
      pupils.current[i]?.setAttribute('transform', `translate(${lookX} ${lookY})`)
    })

    const lonely = answering && t > 1.1 && t < revealAt - 0.08
    const smug = answering && t >= revealAt - 0.08
    calm.current?.setAttribute('opacity', lonely || smug ? '0' : '1')
    sad.current?.setAttribute('opacity', lonely ? '1' : '0')
    grin.current?.setAttribute('opacity', smug ? '1' : '0')

    const wear = answering ? span(t, revealAt - 0.35, revealAt) : 0
    shades.current?.setAttribute('transform', `translate(0 ${-58 - (1 - wear * wear) * 150}) rotate(${(1 - wear) * -25})`)
    shades.current?.setAttribute('opacity', wear > 0 ? '1' : '0')

    const treat = (el: SVGGElement | null, x: number, at: number) => {
      const shown = answering && t > at ? back(span(t, at, at + 0.4)) : 0
      el?.setAttribute('transform', `translate(${x} ${WATER + Math.sin(t * 2.3 + x) * 4}) rotate(${Math.sin(t * 1.9 + x) * 5}) scale(${shown})`)
    }
    treat(duck.current, 1012, revealAt + 0.3)
    treat(drink.current, 606, revealAt + 0.12)

    spoon.current?.setAttribute('transform', `translate(1168 604) rotate(${24 + Math.sin(t * 1.1) * 4})`)

    steam.current.forEach((el, i) => {
      const p = (t * 0.16 + i * 0.27) % 1
      el?.setAttribute('transform', `translate(${470 + i * 220 + Math.sin(t + i) * 14} ${540 - p * 200})`)
      el?.setAttribute('opacity', String(Math.sin(p * Math.PI) * 0.22 * span(t, 0.5, 1.5)))
    })

    bubbles.current.forEach((el, i) => {
      const p = (t * (answering && since > 0 ? 0.7 : 0.35) + i * 0.37) % 1
      el?.setAttribute('cx', String(450 + ((i * 263) % 700)))
      el?.setAttribute('cy', String(626 + (i % 3) * 7))
      el?.setAttribute('r', String(3 + p * 9))
      el?.setAttribute('opacity', p < 0.85 ? String(0.9 * span(t, 0.6, 1)) : '0')
    })

    sparks.current.forEach((el, i) => {
      const [x, y, s] = SPARKS[i]!
      const shown = answering && since > 0 ? back(span(since, i * 0.08, 0.4 + i * 0.08)) : 0
      el?.setAttribute('transform', `translate(${x} ${y}) scale(${s * shown * (1 + 0.2 * Math.sin(t * 2.6 + i * 1.9))}) rotate(${Math.sin(t + i) * 14})`)
    })
  }, answering ? 4 : 1.8)

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <clipPath id={clip}>
        <rect x={-400} y={-600} width={2400} height={600 + WATER} />
      </clipPath>

      <g fill="none" stroke="#fff4df" strokeWidth={16} strokeLinecap="round">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} ref={(el) => { steam.current[i] = el }} d="M0 0C-30 -30 30 -55 0 -90" opacity={0} />
        ))}
      </g>

      <rect x={-400} y={TABLE} width={2400} height={16} rx={8} fill="#493379" />

      <g ref={bowl}>
        <ellipse cx={800} cy={710} rx={190} ry={15} fill="#2f9c86" />
        <path d="M368 592C380 672 520 714 800 714C1080 714 1220 672 1232 592Z" fill="#4cc9b0" />
        <path d="M430 660C510 700 640 714 800 714C960 714 1090 700 1170 660C1060 686 940 694 800 694C660 694 540 686 430 660Z" fill="#2f9c86" />
        <g fill="#fff4df">
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
            <circle key={i} cx={800 + i * 108} cy={678 - i * i * 3.2} r={11} />
          ))}
        </g>
        <ellipse cx={800} cy={592} rx={440} ry={70} fill="#fff4df" />
        <ellipse cx={800} cy={596} rx={408} ry={54} fill="#bf4530" />
        <ellipse cx={800} cy={603} rx={392} ry={46} fill="#e0603f" />
        <path d="M470 596C500 576 560 564 620 560" fill="none" stroke="#f08a5f" strokeWidth={9} strokeLinecap="round" />
        <path d="M1000 636C1050 632 1095 622 1120 610" fill="none" stroke="#f08a5f" strokeWidth={9} strokeLinecap="round" />
        <g fill="#4cc9b0">
          <ellipse cx={590} cy={634} rx={13} ry={5} transform="rotate(-14 590 634)" />
          <ellipse cx={804} cy={641} rx={12} ry={5} transform="rotate(10 804 641)" />
          <ellipse cx={1010} cy={574} rx={12} ry={5} transform="rotate(18 1010 574)" />
        </g>

        <g ref={spoon}>
          <rect x={-13} y={-176} width={26} height={180} rx={13} fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} />
          <ellipse cy={-176} rx={28} ry={36} fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} />
          <ellipse cx={-7} cy={-184} rx={8} ry={16} fill="#fff4df" opacity={0.7} />
        </g>
      </g>

      {LETTERS.map((letter, i) => (
        <g key={i} ref={(el) => { clips.current[i] = el }}>
          <g ref={(el) => { bodies.current[i] = el }} transform="scale(0)">
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={letter.d} stroke="#9a4d1e" strokeWidth={54} />
              <path d={letter.d} stroke="#ffd27a" strokeWidth={40} />
              <path d={letter.d} stroke="#fff0c2" strokeWidth={9} transform="translate(-7 -7)" opacity={0.75} />
            </g>
            {letter.eyes.map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r={18} fill="#fff" stroke="#1d1238" strokeWidth={4} />
            ))}
            <g ref={(el) => { pupils.current[i] = el }}>
              {letter.eyes.map(([x, y]) => (
                <g key={x}>
                  <circle cx={x} cy={y} r={8.5} fill="#1d1238" />
                  <circle cx={x + 3} cy={y - 3} r={3} fill="#fff" />
                </g>
              ))}
            </g>
            <g transform={`translate(${letter.mouth[0]} ${letter.mouth[1]})`} fill="none" stroke="#1d1238" strokeWidth={7} strokeLinecap="round">
              <path ref={i === Q ? calm : undefined} d="M-13 -4Q0 11 13 -4" />
              {i === Q && (
                <>
                  <g ref={sad} opacity={0}>
                    <path d="M-13 6Q0 -9 13 6" />
                    <path d="M-42 -132L-16 -142M42 -132L16 -142" />
                  </g>
                  <path ref={grin} opacity={0} d="M-16 -7Q0 -1 17 -10Q12 11 -1 11Q-13 9 -16 -7Z" fill="#1d1238" />
                </>
              )}
            </g>
            {i === Q && (
              <g ref={shades} opacity={0}>
                <path d="M-48 -10H48" stroke="#1d1238" strokeWidth={9} strokeLinecap="round" />
                {[-23, 23].map((x) => (
                  <g key={x} transform={`translate(${x} 0)`}>
                    <path d="M-21 -13H21Q23 18 0 20Q-23 18 -21 -13Z" fill="#1d1238" stroke="#f0587c" strokeWidth={6} strokeLinejoin="round" />
                    <path d="M-11 6L5 -7" stroke="#fff4df" strokeWidth={5} strokeLinecap="round" />
                  </g>
                ))}
              </g>
            )}
            {letter.leap && (
              <g ref={(el) => { hats.current[i] = el }} transform="scale(0)">
                <path d="M-29 0L0 -68L29 0Q0 10 -29 0Z" fill={letter.leap.hat} stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
                <path d="M-17 -23Q0 -16 18 -25" fill="none" stroke="#fff4df" strokeWidth={7} strokeLinecap="round" />
                <circle cy={-70} r={12} fill="#ffb443" />
              </g>
            )}
          </g>
        </g>
      ))}

      {LETTERS.map((_, i) => (
        <path key={i} ref={(el) => { ripples.current[i] = el }} opacity={0} d="M-84 -4C-60 16 60 16 84 -4" fill="none" stroke="#ffb08a" strokeWidth={11} strokeLinecap="round" />
      ))}

      <g fill="#fff4df">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} ref={(el) => { bubbles.current[i] = el }} r={0} fill="#f08a5f" stroke="#ffd0b5" strokeWidth={3} />
        ))}
      </g>

      {LETTERS.map((_, i) => (
        <g key={i} ref={(el) => { splashes.current[i] = el }} opacity={0} fill="#f08a5f">
          {DROPS.map(([dx]) => <circle key={dx} />)}
        </g>
      ))}

      <g ref={drink} transform="scale(0)">
        <ellipse cy={2} rx={66} ry={15} fill="#8fa8ff" stroke="#fff4df" strokeWidth={6} />
        <path d="M-6 -48L20 -122L40 -128" fill="none" stroke="#f0587c" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-32 -74H32L22 -4Q0 4 -22 -4Z" fill="#fff4df" />
        <path d="M-27 -52H27L20 -9Q0 -2 -20 -9Z" fill="#4cc9b0" />
        <circle cx={-30} cy={-74} r={17} fill="#ffb443" stroke="#fff4df" strokeWidth={5} />
      </g>

      <g ref={duck} transform="scale(0)">
        <path d="M-58 -34Q-62 8 0 8Q66 8 68 -52Q42 -30 14 -40Q-20 -52 -58 -34Z" fill="#ffd83d" stroke="#fff4df" strokeWidth={6} strokeLinejoin="round" />
        <circle cx={-32} cy={-66} r={33} fill="#ffd83d" stroke="#fff4df" strokeWidth={6} />
        <path d="M-60 -68Q-92 -70 -90 -56Q-78 -46 -58 -52Z" fill="#f28a2e" stroke="#f28a2e" strokeWidth={5} strokeLinejoin="round" />
        <circle cx={-40} cy={-74} r={6.5} fill="#1d1238" />
        <path d="M-4 -22Q18 0 44 -24" fill="none" stroke="#e8b21c" strokeWidth={9} strokeLinecap="round" />
      </g>

      {SPARKS.map((_, i) => (
        <g key={i} ref={(el) => { sparks.current[i] = el }} transform="scale(0)">
          <path d="M0 -34Q7 -7 34 0Q7 7 0 34Q-7 7 -34 0Q-7 -7 0 -34Z" fill="#fff4df" />
        </g>
      ))}
    </svg>
  )
}
