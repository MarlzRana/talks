import { useRef } from 'react'
import { useFrame } from '../lib/useFrame'
import styles from './scenes.module.css'

const HOUSES = [
  { x: 720, w: 130, h: 250, color: '#4cc9b0', shade: '#2f9c86' },
  { x: 850, w: 120, h: 290, color: '#ffb443', shade: '#eb9d2c' },
  { x: 1190, w: 130, h: 270, color: '#8fa8ff', shade: '#7088e0' },
  { x: 1320, w: 120, h: 310, color: '#f59ab0', shade: '#e07f98' },
  { x: 1440, w: 140, h: 240, color: '#fff4df', shade: '#e8d8bb' },
]
const pop = (t: number) => {
  const p = Math.min(Math.max(t, 0), 1)
  return 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2
}

export default function StreetScene() {
  const houses = useRef<(SVGGElement | null)[]>([])
  const tower = useRef<SVGGElement>(null)
  const minute = useRef<SVGPathElement>(null)
  const hour = useRef<SVGPathElement>(null)
  const bus = useRef<SVGGElement>(null)
  const wheels = useRef<(SVGGElement | null)[]>([])

  useFrame((t) => {
    HOUSES.forEach((h, i) => houses.current[i]?.setAttribute('transform', `translate(${h.x} 690) scale(1 ${Math.max(0.001, pop((t - 0.15 - i * 0.12) / 0.7))})`))
    tower.current?.setAttribute('transform', `translate(1080 690) scale(1 ${Math.max(0.001, pop((t - 0.4) / 0.8))})`)
    minute.current?.setAttribute('transform', `rotate(${t * 40})`)
    hour.current?.setAttribute('transform', `rotate(${120 + t * 3.3})`)
    // Drives across, disappears, and comes round again
    const x = -500 + ((t * 230 + 900) % 2700)
    bus.current?.setAttribute('transform', `translate(${x} ${716 + Math.abs(Math.sin(t * 7)) * -4}) rotate(${Math.sin(t * 7) * 0.5})`)
    wheels.current.forEach((w, i) => w?.setAttribute('transform', `translate(${i ? 98 : -98} 0) rotate(${t * 420})`))
  })

  return (
    <svg className={styles.scene} viewBox="0 0 1600 900" aria-hidden>
      {HOUSES.map((h, i) => (
        <g key={h.x} ref={(el) => { houses.current[i] = el }}>
          <path d={`M0,0 V${-h.h} L${h.w / 2},${-h.h - 60} L${h.w},${-h.h} V0Z`} fill={h.color} />
          <path d={`M${h.w / 2},${-h.h - 60} L${h.w},${-h.h} V0 H${h.w * 0.78} V${-h.h}Z`} fill={h.shade} />
          {[0, 1].map((row) => [0, 1].map((col) => <path key={`${row}${col}`} d={`M${18 + col * (h.w / 2 - 6)},${-h.h + 28 + row * 76} h32 v46 h-32Z`} fill={(row + col + i) % 3 ? '#1d1238' : '#ffe2a0'} stroke="#fff4df" strokeWidth="4" />))}
        </g>
      ))}
      <g ref={tower}>
        <path d="M-52,0 V-400 H52 V0Z" fill="#c98a3c" />
        <path d="M22,0 V-400 H52 V0Z" fill="#a86f2b" />
        {[-30, -10, 10, 30].map((x) => <path key={x} d={`M${x},-20 V-250`} stroke="#7c4f1f" strokeWidth="7" strokeLinecap="round" />)}
        <path d="M-64,-400 H64 V-420 H-64Z M-64,-268 H64 V-284 H-64Z" fill="#fff4df" />
        <path d="M-52,-420 L0,-530 L52,-420Z" fill="#2f9c86" />
        <path d="M0,-526 V-562" stroke="#ffb443" strokeWidth="8" strokeLinecap="round" />
        <g transform="translate(0 -342)">
          <circle r="44" fill="#fff4df" stroke="#1d1238" strokeWidth="7" />
          <path ref={hour} d="M0,4 V-20" stroke="#1d1238" strokeWidth="8" strokeLinecap="round" />
          <path ref={minute} d="M0,4 V-32" stroke="#1d1238" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
      <path d="M690,688 H2400 V704 H690Z" fill="#cdbfe6" />
      <path d="M690,704 H2400 V790 H690Z" fill="#1d1238" />
      <path d="M730,752 H2400" stroke="#fff4df" strokeWidth="6" strokeDasharray="46 40" opacity="0.5" />
      <svg x="690" y="0" width="1700" height="900" viewBox="690 0 1700 900">
        <g ref={bus}>
          <path d="M-170,-10 V-212 Q-170,-236 -146,-236 H146 Q170,-236 170,-212 V-10Z" fill="#e0403f" />
          <path d="M-170,-44 H170 V-10 H-170Z" fill="#b82f35" />
          <path d="M-170,-126 H170 V-114 H-170Z" fill="#fff4df" />
          {[0, 1, 2, 3].map((n) => <path key={n} d={`M${-150 + n * 76},-212 h62 v64 h-62Z`} fill="#ffe2a0" />)}
          {[0, 1, 2].map((n) => <path key={n} d={`M${-150 + n * 76},-104 h62 v52 h-62Z`} fill="#c7d4ff" />)}
          <path d="M84,-104 h70 v52 h-70Z" fill="#c7d4ff" />
          <circle cx="164" cy="-30" r="9" fill="#ffe2a0" />
          {[0, 1].map((n) => (
            <g key={n} ref={(el) => { wheels.current[n] = el }}>
              <circle r="33" fill="#1d1238" stroke="#fff4df" strokeWidth="5" /><circle r="13" fill="#cdbfe6" /><path d="M0,-24 V24" stroke="#cdbfe6" strokeWidth="5" />
            </g>
          ))}
        </g>
      </svg>
    </svg>
  )
}
