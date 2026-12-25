import styles from './party.module.css'

const COLORS = ['#f0587c', '#ffb443', '#4cc9b0', '#8fa8ff', '#fff4df']
const PIECES = Array.from({ length: 30 }, (_, i) => ({ left: (i * 61.8) % 100, delay: ((i * 7) % 20) / 10, color: COLORS[i % 5]! }))

export default function Falling({ shape }: { shape: 'cane' | 'star' }) {
  return (
    <div className={styles.rain} aria-hidden>
      {PIECES.map((p, i) => (
        <svg key={i} viewBox="0 0 60 60" style={{ left: `${p.left}%`, animationDelay: `${p.delay}s` }}>
          {shape === 'star'
            ? <path d="M30,4 L37,22 L56,23 L41,35 L46,54 L30,43 L14,54 L19,35 L4,23 L23,22Z" fill={p.color} />
            : <g fill="none" strokeLinecap="round"><path d="M22,54 V22 C22,2 48,2 48,22" stroke="#1d1238" strokeWidth="16" /><path d="M22,54 V22 C22,2 48,2 48,22" stroke="#fff" strokeWidth="11" /><path d="M22,54 V22 C22,2 48,2 48,22" stroke={i % 2 ? '#f0587c' : '#2f9c86'} strokeWidth="11" strokeDasharray="7 9" strokeLinecap="butt" /></g>}
        </svg>
      ))}
    </div>
  )
}
