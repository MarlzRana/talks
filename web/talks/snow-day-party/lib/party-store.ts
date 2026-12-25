import { useSyncExternalStore } from 'react'
import { PLAYER_ANIMALS } from '../animals'
import type { AnimalName } from '../animals'

export type Level = 'little' | 'middle' | 'big'
export type GameId = 'freeze' | 'hiding' | 'move' | 'missing' | 'sound' | 'says'

export interface Player {
  id: string
  name: string
  level: Level
  animal: AnimalName
  /** Off playing with their toys: skipped by every game until tapped back in */
  resting: boolean
}

export interface Party {
  players: Player[]
  winners: Partial<Record<GameId, string[]>>
}

export const MAX_PLAYERS = 10
const KEY = 'party:snow-day'
export const emptyParty: Party = { players: [], winners: {} }

/** Without an animal, gives them the first one nobody has. */
export function addPlayer(party: Party, name: string, level: Level, chosen?: AnimalName): Party {
  const trimmed = name.trim()
  if (!trimmed || party.players.length >= MAX_PLAYERS) return party
  const animal = chosen ?? PLAYER_ANIMALS.find((a) => !party.players.some((p) => p.animal === a)) ?? PLAYER_ANIMALS[0]!
  return { ...party, players: [...party.players, { id: crypto.randomUUID(), name: trimmed, level, animal, resting: false }] }
}

export const removePlayer = (party: Party, id: string): Party => ({ ...party, players: party.players.filter((p) => p.id !== id) })

export const editPlayer = (party: Party, id: string, change: Partial<Player>): Party => ({
  ...party,
  players: party.players.map((p) => (p.id === id ? { ...p, ...change } : p)),
})

export const setWinners = (party: Party, game: GameId, ids: string[]): Party => ({ ...party, winners: { ...party.winners, [game]: ids } })

export const winsFor = (party: Party, id: string) => Object.values(party.winners).filter((ids) => ids.includes(id)).length

/** Everyone sharing the best score. `best` picks whether high or low wins. */
export function leaders(scores: Record<string, number>, best: 'high' | 'low'): string[] {
  const values = Object.values(scores)
  if (values.length === 0) return []
  const target = best === 'high' ? Math.max(...values) : Math.min(...values)
  if (best === 'high' && target === 0) return []
  return Object.keys(scores).filter((id) => scores[id] === target)
}

function load(): Party {
  try {
    return { ...emptyParty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return emptyParty
  }
}

let party = load()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return
    party = load()
    emit()
  })
}

export function update(fn: (p: Party) => Party) {
  party = fn(party)
  localStorage.setItem(KEY, JSON.stringify(party))
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useParty = () => useSyncExternalStore(subscribe, () => party)
