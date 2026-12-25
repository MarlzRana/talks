import type { ReactNode } from 'react'

const INK = { stroke: '#1d1238', strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

export const ITEMS: Record<string, ReactNode> = {
  Bauble: <><path d="M42,12 h16 v14 h-16Z" fill="#ffb443" {...INK} /><circle cx="50" cy="58" r="33" fill="#f0587c" {...INK} /><path d="M19,50 Q50,68 81,50 M22,70 Q50,86 78,70" fill="none" stroke="#fff4df" strokeWidth="6" /></>,
  Star: <path d="M50,6 L63,36 L95,39 L71,60 L78,92 L50,75 L22,92 L29,60 L5,39 L37,36Z" fill="#ffb443" {...INK} />,
  Present: <><path d="M12,40 H88 V92 H12Z" fill="#8fa8ff" {...INK} /><path d="M6,28 H94 V44 H6Z M42,28 H58 V92 H42Z" fill="#fff4df" {...INK} /><path d="M50,28 C22,-2 12,28 50,28 C88,28 78,-2 50,28Z" fill="#f0587c" {...INK} /></>,
  Sock: <><path d="M34,18 H66 V56 C84,62 90,72 86,84 C80,94 52,94 40,86 C32,80 34,62 34,18Z" fill="#4cc9b0" {...INK} /><path d="M28,8 H72 V26 H28Z" fill="#fff4df" {...INK} /></>,
  Bell: <><path d="M50,12 C74,12 74,40 78,62 L88,76 H12 L22,62 C26,40 26,12 50,12Z" fill="#ffb443" {...INK} /><circle cx="50" cy="84" r="9" fill="#c98a3c" {...INK} /></>,
  Mitten: <><path d="M30,70 V36 C30,4 74,4 74,36 V70Z" fill="#f0587c" {...INK} /><path d="M32,56 C10,56 8,30 24,34 C32,36 34,44 34,50Z" fill="#f0587c" {...INK} /><path d="M26,68 H78 V90 H26Z" fill="#fff4df" {...INK} /></>,
  Candle: <><path d="M50,4 C64,20 58,32 50,32 C42,32 36,20 50,4Z" fill="#ffb443" {...INK} /><path d="M36,36 H64 V80 H36Z" fill="#f0587c" {...INK} /><path d="M18,80 H82 L74,94 H26Z" fill="#c98a3c" {...INK} /></>,
  Drum: <><path d="M12,36 V76 C12,96 88,96 88,76 V36Z" fill="#8fa8ff" {...INK} /><path d="M14,50 L32,86 L50,52 L68,86 L86,50" fill="none" stroke="#ffb443" strokeWidth="5" /><ellipse cx="50" cy="36" rx="38" ry="14" fill="#fff4df" {...INK} /></>,
  Mug: <><path d="M70,44 C98,40 96,78 68,74" fill="none" stroke="#4cc9b0" strokeWidth="11" /><path d="M18,32 H74 V74 C74,94 18,94 18,74Z" fill="#4cc9b0" {...INK} /><path d="M18,32 C22,18 34,26 38,20 C46,14 52,24 58,20 C68,18 74,24 74,34Z" fill="#fff4df" {...INK} /></>,
  Kite: <><path d="M50,4 L82,40 L50,82 L18,40Z" fill="#c58bff" {...INK} /><path d="M50,4 V82 M18,40 H82" {...INK} /><path d="M50,82 Q64,88 52,96" fill="none" {...INK} /></>,
  Boat: <><path d="M10,66 H90 L76,92 H24Z" fill="#f0587c" {...INK} /><path d="M48,8 V66" {...INK} /><path d="M54,12 L86,58 H54Z" fill="#fff4df" {...INK} /><path d="M42,24 L18,58 H42Z" fill="#8fa8ff" {...INK} /></>,
  Umbrella: <><path d="M50,46 V82 C50,96 68,96 68,84" fill="none" stroke="#c98a3c" strokeWidth="7" strokeLinecap="round" /><path d="M6,50 C10,-4 90,-4 94,50 Q82,40 72,50 Q61,40 50,50 Q39,40 28,50 Q18,40 6,50Z" fill="#ff8a5c" {...INK} /></>,
}

export default function Item({ name }: { name: string }) {
  return <svg viewBox="0 0 100 100" overflow="visible" role="img" aria-label={name}>{ITEMS[name]}</svg>
}
