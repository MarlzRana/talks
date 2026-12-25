import type { ReactNode } from 'react'

const ICONS: Record<string, ReactNode> = {
  geography: (
    <>
      <circle cx="50" cy="44" r="32" fill="#2c4f9e" />
      <path d="M26,28 C38,14 56,22 50,34 C44,44 34,40 32,54 C22,48 20,36 26,28Z M58,42 C72,34 82,44 76,58 C68,70 58,66 58,42Z" fill="#4cc9b0" />
      <path d="M50,76 V90 M30,92 H70" stroke="#ffb443" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  culture: (
    <>
      <path d="M44,34 H88 C90,68 80,88 66,90 C52,88 44,70 44,34Z" fill="#8fa8ff" />
      <path d="M56,74 Q66,62 77,74" fill="none" stroke="#1d1238" strokeWidth="4" strokeLinecap="round" />
      <path d="M10,12 H58 C60,50 48,70 34,72 C18,70 8,50 10,12Z" fill="#f0587c" />
      <path d="M20,46 Q34,64 48,46Z M20,30 h9 M39,30 h9" fill="#1d1238" stroke="#1d1238" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  science: (
    <>
      <path d="M40,10 V38 L16,80 C12,88 18,92 24,92 H76 C82,92 88,88 84,80 L60,38 V10Z" fill="#8fa8ff" opacity="0.45" />
      <path d="M29,58 H71 L84,80 C88,88 82,92 76,92 H24 C18,92 12,88 16,80Z" fill="#4cc9b0" />
      <path d="M34,10 H66" stroke="#1d1238" strokeWidth="7" strokeLinecap="round" />
      <circle cx="42" cy="74" r="6" fill="#fff4df" /><circle cx="60" cy="80" r="4" fill="#fff4df" /><circle cx="54" cy="64" r="3" fill="#fff4df" />
    </>
  ),
  london: (
    <>
      <path d="M36,30 L50,4 L64,30Z" fill="#4cc9b0" />
      <rect x="34" y="30" width="32" height="62" fill="#c98a3c" />
      <path d="M42,60 V88 M50,60 V88 M58,60 V88" stroke="#1d1238" strokeWidth="3" />
      <circle cx="50" cy="43" r="11" fill="#fff4df" stroke="#1d1238" strokeWidth="3" />
      <path d="M50,36 V43 L55,46" fill="none" stroke="#1d1238" strokeWidth="3" strokeLinecap="round" />
      <path d="M22,92 H78" stroke="#1d1238" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  christmas: (
    <>
      <rect x="43" y="76" width="14" height="16" fill="#a8704a" />
      <path d="M50,12 L72,40 H62 L80,60 H68 L88,80 H12 L32,60 H20 L38,40 H28Z" fill="#2f9c86" />
      <path d="M50,2 l4,8 9,1 -7,6 2,9 -8,-5 -8,5 2,-9 -7,-6 9,-1Z" fill="#ffb443" />
      <circle cx="42" cy="54" r="5" fill="#f0587c" /><circle cx="60" cy="68" r="5" fill="#ffb443" /><circle cx="34" cy="72" r="5" fill="#8fa8ff" />
    </>
  ),
}

export default function RoundIcon({ id }: { id: string }) {
  return <svg viewBox="0 0 100 96" aria-hidden>{ICONS[id]}</svg>
}
