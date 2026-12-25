import type { Player } from './party-store'

export function winText(players: Player[], winners: string[]) {
  const names = players.filter((p) => winners.includes(p.id)).map((p) => p.name)
  if (names.length === 0) return 'Well Played, Everyone!'
  if (names.length > 3) return 'It’s a Big Tie!'
  return `${names.join(' and ')} ${names.length > 1 ? 'Win' : 'Wins'}!`
}
