import styles from './toboggan.module.css'

export default function Toboggan({ color, racing }: { color: string; racing: boolean }) {
  return (
    <svg className={styles.toboggan} viewBox="0 0 130 80" data-racing={racing} aria-hidden>
      <g className={styles.spray} fill="currentColor">
        <circle cx="8" cy="66" r="5" /><circle cx="-6" cy="58" r="3.5" /><circle cx="-16" cy="68" r="3" />
      </g>
      <g className={styles.rider}>
        <path className={styles.scarf} d="M50,36 C36,30 28,42 12,34 L14,44 C28,50 38,42 50,46Z" fill="currentColor" />
        <path d="M42,60 C40,36 52,32 62,34 C74,36 76,48 74,60Z" fill={color} />
        <path d="M64,44 L90,48" stroke={color} strokeWidth="9" strokeLinecap="round" />
        <path d="M58,58 H86 L92,50" fill="none" stroke="#1d1238" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="62" cy="24" r="12" fill="#ffd9b8" />
        <circle cx="67" cy="23" r="1.8" fill="#1d1238" />
        <path d="M66,29 Q70,31 72,27" fill="none" stroke="#1d1238" strokeWidth="2" strokeLinecap="round" />
        <path d="M49,20 C48,4 36,4 26,8 C36,-6 68,-6 74,16Z" fill={color} />
        <path d="M49,20 L75,16" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <circle cx="25" cy="9" r="5" fill="currentColor" />
      </g>
      <path d="M22,64 H98 C116,64 122,44 108,40" fill="none" stroke="#c98a3c" strokeWidth="8" strokeLinecap="round" />
      <path d="M26,73 H100" stroke="#ffb443" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
