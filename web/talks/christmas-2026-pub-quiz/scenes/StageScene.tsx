import { useRef } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

const ease = (t: number) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3

function Mask({ color, shade, sad }: { color: string; shade: string; sad?: boolean }) {
  return (
    <g>
      <path d="M0,90 V250" stroke="#ffb443" strokeWidth="12" strokeLinecap="round" />
      <path d="M-92,-80 Q0,-112 92,-80 C100,30 62,112 0,124 C-62,112 -100,30 -92,-80Z" fill={color} />
      <path d="M0,-98 Q50,-96 92,-80 C100,30 62,112 0,124Z" fill={shade} />
      <g fill="#1d1238">
        <path d={sad ? 'M-62,-14 Q-40,-44 -18,-24 Q-40,-14 -62,-14Z M62,-14 Q40,-44 18,-24 Q40,-14 62,-14Z' : 'M-64,-20 Q-40,-52 -16,-20 Q-40,-32 -64,-20Z M64,-20 Q40,-52 16,-20 Q40,-32 64,-20Z'} />
        <path d={sad ? 'M-46,74 Q0,16 46,74 Q0,48 -46,74Z' : 'M-52,26 Q0,48 52,26 Q34,90 0,90 Q-34,90 -52,26Z'} />
      </g>
    </g>
  )
}

export default function StageScene() {
  const left = useRef<SVGGElement>(null)
  const right = useRef<SVGGElement>(null)
  const happy = useRef<SVGGElement>(null)
  const sad = useRef<SVGGElement>(null)
  const beamA = useRef<SVGPathElement>(null)
  const beamB = useRef<SVGPathElement>(null)

  useFrame((t) => {
    const open = ease((t - 0.3) / 1.6)
    const sway = Math.sin(t * 1.2) * 0.012
    left.current?.setAttribute('transform', `translate(810 0) scale(${1 - open * 0.68 + sway} 1)`)
    right.current?.setAttribute('transform', `translate(1450 0) scale(${-(1 - open * 0.68 - sway)} 1)`)
    const rise = (delay: number) => 330 * (1 - ease((t - delay) / 0.9))
    happy.current?.setAttribute('transform', `translate(1050 ${440 + rise(1) + Math.sin(t * 2) * 12}) rotate(${-8 + Math.sin(t * 1.6) * 6})`)
    sad.current?.setAttribute('transform', `translate(1220 ${480 + rise(1.3) + Math.sin(t * 2 + 2) * 12}) rotate(${10 + Math.sin(t * 1.4 + 1) * 6})`)
    beamA.current?.setAttribute('transform', `rotate(${Math.sin(t * 0.7) * 9} 900 150)`)
    beamB.current?.setAttribute('transform', `rotate(${Math.sin(t * 0.6 + 2) * 9} 1360 150)`)
  })

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      <defs><clipPath id="stage-opening"><path d="M810,160 H1450 V690 H810Z" /></clipPath></defs>
      <path d="M810,160 H1450 V690 H810Z" fill="#1d1238" />
      <g clipPath="url(#stage-opening)">
        <path ref={beamA} d="M890,140 L1010,700 H1250 L910,140Z" fill="#fff4df" opacity="0.13" />
        <path ref={beamB} d="M1350,140 L1010,700 H1250 L1370,140Z" fill="#fff4df" opacity="0.13" />
        <ellipse cx="1130" cy="676" rx="220" ry="26" fill="#fff4df" opacity="0.18" />
        <g ref={sad}><Mask color="#8fa8ff" shade="#7890ea" sad /></g>
        <g ref={happy}><Mask color="#ffb443" shade="#eb9d2c" /></g>
        {[left, right].map((ref, i) => (
          <g key={i} ref={ref}>
            {[0, 1, 2, 3].map((n) => <path key={n} d={`M${n * 80},150 H${n * 80 + 80} V676 Q${n * 80 + 40},704 ${n * 80},676Z`} fill={n % 2 ? '#d13a60' : '#f0587c'} />)}
          </g>
        ))}
      </g>
      <path d="M786,130 H1474 V206 Q1440,246 1405,206 Q1370,246 1336,206 Q1302,246 1268,206 Q1233,246 1199,206 Q1165,246 1130,206 Q1096,246 1061,206 Q1027,246 992,206 Q958,246 924,206 Q890,246 855,206 Q820,246 786,206Z" fill="#d13a60" stroke="#ffb443" strokeWidth="7" strokeLinejoin="round" />
      <path d="M770,686 H1490 L1516,740 H744Z" fill="#a8704a" />
      <path d="M744,740 H1516 V764 H744Z" fill="#7c4f33" />
      {[0, 1, 2, 3, 4, 5, 6].map((n) => <path key={n} d={`M${800 + n * 110},740 a18,18 0 0 1 36,0Z`} fill="#ffb443" />)}
    </svg>
  )
}
