import { useSyncExternalStore } from 'react'

export interface Team {
  id: string
  name: string
  color: string
}

export interface QuizState {
  teams: Team[]
  /** sectionId -> teamId -> points, before any joker is applied */
  scores: Record<string, Record<string, number>>
  /** teamId -> the round they are doubling */
  jokers: Record<string, string>
  timer: { questionId: string; endsAt: number } | null
}

export interface Standing {
  team: Team
  total: number
  position: number
  rank: number
}

export const MAX_TEAMS = 12
const STORAGE_KEY = 'quiz:christmas-2026-pub-quiz'
const COLORS = ['#FFB443', '#F0587C', '#4CC9B0', '#8FA8FF', '#FF8A5C', '#C58BFF', '#A6D85B', '#5CC8F2', '#FFD98A', '#FF9FC0', '#7FE3C9', '#D9C7FF']

/** Stable per team, so each keeps the same musical signature all night */
export const teamVoice = (team: Team) => COLORS.indexOf(team.color)

export const emptyState: QuizState = { teams: [], scores: {}, jokers: {}, timer: null }

// crypto.randomUUID is unavailable when the dev server is opened over plain HTTP in some browsers
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export const roundToHalf = (n: number) => Math.round(n * 2) / 2

export function clampScore(value: number, max?: number) {
  return roundToHalf(Math.min(Math.max(value, 0), max ?? Infinity))
}

export function addTeam(state: QuizState, name: string): QuizState {
  const trimmed = name.trim()
  if (!trimmed || state.teams.length >= MAX_TEAMS) return state
  const color = COLORS.find((c) => !state.teams.some((t) => t.color === c)) ?? COLORS[0]!
  return { ...state, teams: [...state.teams, { id: newId(), name: trimmed, color }] }
}

export function renameTeam(state: QuizState, id: string, name: string): QuizState {
  return { ...state, teams: state.teams.map((t) => (t.id === id ? { ...t, name } : t)) }
}

export function removeTeam(state: QuizState, id: string): QuizState {
  const { [id]: _joker, ...jokers } = state.jokers
  const scores = Object.fromEntries(
    Object.entries(state.scores).map(([section, byTeam]) => {
      const { [id]: _score, ...rest } = byTeam
      return [section, rest]
    }),
  )
  return { ...state, teams: state.teams.filter((t) => t.id !== id), scores, jokers }
}

export function setScore(state: QuizState, sectionId: string, teamId: string, points: number | null): QuizState {
  const section = { ...state.scores[sectionId] }
  if (points === null) delete section[teamId]
  else section[teamId] = points
  return { ...state, scores: { ...state.scores, [sectionId]: section } }
}

/** Each team has one joker, so picking a round replaces any earlier pick. Picking the same round again clears it. */
export function pickJoker(state: QuizState, teamId: string, roundId: string): QuizState {
  const { [teamId]: current, ...rest } = state.jokers
  return { ...state, jokers: current === roundId ? rest : { ...rest, [teamId]: roundId } }
}

export function sectionPoints(state: QuizState, sectionId: string, teamId: string) {
  const raw = state.scores[sectionId]?.[teamId] ?? 0
  return state.jokers[teamId] === sectionId ? raw * 2 : raw
}

export function standings(state: QuizState, sectionIds: string[]): Standing[] {
  const totals = state.teams.map((team) => ({
    team,
    total: sectionIds.reduce((sum, id) => sum + sectionPoints(state, id, team.id), 0),
  }))
  return [...totals]
    .sort((a, b) => b.total - a.total)
    .map((entry, position, sorted) => ({
      ...entry,
      position,
      rank: sorted.findIndex((other) => other.total === entry.total) + 1,
    }))
}

function load(): QuizState {
  try {
    return { ...emptyState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }
  } catch {
    return emptyState
  }
}

let state = load()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY && e.key !== null) return
    state = load()
    emit()
  })
}

export function update(fn: (s: QuizState) => QuizState) {
  state = fn(state)
  emit()
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    console.warn('Quiz scores could not be saved, so they will be lost on refresh')
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useQuiz = () => useSyncExternalStore(subscribe, () => state)
