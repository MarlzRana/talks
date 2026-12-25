import { describe, expect, it, vi } from 'vitest'
import { rounds } from '../quiz'
import { addTeam, clampScore, emptyState, removeTeam, setScore, standings, pickJoker } from '../lib/score-store'

const withTeams = (...names: string[]) => names.reduce(addTeam, emptyState)

describe('score store', () => {
  it('ignores blank team names', () => {
    expect(addTeam(emptyState, '   ').teams).toHaveLength(0)
  })

  it('adds teams when crypto.randomUUID is unavailable', () => {
    const uuid = vi.spyOn(crypto, 'randomUUID').mockImplementation(() => { throw new TypeError('not a function') })
    const { teams } = withTeams('A', 'B')
    uuid.mockRestore()
    expect(new Set(teams.map((t) => t.id)).size).toBe(2)
  })

  it('clamps scores to the maximum and rounds to half points', () => {
    expect(clampScore(15, 12)).toBe(12)
    expect(clampScore(-1, 12)).toBe(0)
    expect(clampScore(7.6, 12)).toBe(7.5)
    expect(clampScore(40)).toBe(40)
  })

  it('doubles only the latest round a team picked for its joker', () => {
    let s = withTeams('A')
    const id = s.teams[0]!.id
    s = pickJoker(s, id, 'r1')
    s = pickJoker(s, id, 'r2')
    s = setScore(setScore(s, 'r1', id, 5), 'r2', id, 3)
    expect(standings(s, ['r1', 'r2'])[0]!.total).toBe(11)
  })

  it('clears a joker when the same round is picked again', () => {
    const s = withTeams('A')
    const id = s.teams[0]!.id
    expect(pickJoker(pickJoker(s, id, 'r1'), id, 'r1').jokers).toEqual({})
  })

  it('gives level teams the same rank', () => {
    let s = withTeams('A', 'B', 'C')
    const [a, b, c] = s.teams.map((t) => t.id) as [string, string, string]
    s = setScore(setScore(setScore(s, 'r', a, 4), 'r', b, 9), 'r', c, 9)
    expect(standings(s, ['r']).map((x) => [x.team.name, x.rank])).toEqual([['B', 1], ['C', 1], ['A', 3]])
  })

  it('drops scores and jokers with a removed team', () => {
    let s = withTeams('A')
    const id = s.teams[0]!.id
    s = removeTeam(setScore(pickJoker(s, id, 'r'), 'r', id, 4), id)
    expect(s).toEqual({ ...emptyState, scores: { r: {} } })
  })
})

describe('quiz data', () => {
  it('lists every multiple-choice answer among its options', () => {
    for (const { q, options, answer } of rounds.flatMap((r) => r.questions)) {
      if (options) expect(options, q).toEqual(expect.arrayContaining([answer].flat()))
    }
  })
})
