import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import FreezeDance from '../components/FreezeDance'
import GuessSound from '../components/GuessSound'
import MoveLike from '../components/MoveLike'
import PrizeSlide from '../components/PrizeSlide'
import SetupSlide from '../components/SetupSlide'
import SnowmanSays, { isTrick } from '../components/SnowmanSays'
import WhatsMissing from '../components/WhatsMissing'
import WhosHiding, { planTurns } from '../components/WhosHiding'
import { addPlayer, editPlayer, emptyParty, leaders, setWinners, update } from '../lib/party-store'
import type { Party } from '../lib/party-store'
import { MYSTERIES } from '../lib/mystery-sounds'
import { slides } from '../slides'

const partyOf = (...names: string[]) => names.reduce((p, n, i) => addPlayer(p, n, (['little', 'middle', 'big'] as const)[i % 3]!), emptyParty)
const space = () => act(() => { fireEvent.keyDown(window, { key: ' ' }) })
const stored = (): Party => JSON.parse(localStorage.getItem('party:snow-day')!)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  update(() => partyOf('Ava', 'Ben', 'Cleo'))
})
afterEach(() => {
  vi.useRealTimers()
})

describe('party store', () => {
  it('lets each child pick an animal nobody else has, and change it later', () => {
    update(() => emptyParty)
    render(<SetupSlide live />)
    const add = (name: string, animal: string) => {
      fireEvent.change(screen.getByLabelText('Name'), { target: { value: name } })
      fireEvent.click(screen.getByRole('button', { name: 'Add' }))
      fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: new RegExp(`${animal}$`) }))
    }
    add('Ava', 'Lion')
    add('Ben', 'Raccoon')
    expect(stored().players.map((p) => p.animal)).toEqual(['lion', 'raccoon'])

    fireEvent.click(screen.getByRole('button', { name: 'Change Ben’s animal' }))
    const picker = within(screen.getByRole('dialog'))
    expect(picker.getByRole('button', { name: /Ava$/ })).toBeDisabled()
    fireEvent.click(picker.getByRole('button', { name: /Frog$/ }))
    expect(stored().players.map((p) => p.animal)).toEqual(['lion', 'frog'])
  })

  it('shares the win on a tie, and has no winner if nobody scored', () => {
    expect(leaders({ a: 2, b: 5, c: 2 }, 'low')).toEqual(['a', 'c'])
    expect(leaders({ a: 0, b: 0 }, 'high')).toEqual([])
  })
})

describe('games', () => {
  it('Freeze Dance crowns the last dancer', () => {
    render(<FreezeDance live />)
    space()
    act(() => { vi.advanceTimersByTime(16000) })
    expect(screen.getByText('Freeze!')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^Ava/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Ben/ }))
    expect(screen.getByText('Cleo Wins!')).toBeInTheDocument()
    expect(stored().winners.freeze).toEqual([stored().players[2]!.id])
  })

  it('Who’s Hiding gives two turns each and the fewest peeks wins', () => {
    render(<WhosHiding live />)
    for (let turn = 0; turn < 6; turn++) {
      space()
      if (turn % 3 !== 1) space()
      fireEvent.click(screen.getByRole('button', { name: 'Got It!' }))
      space()
    }
    expect(screen.getByText('Ben Wins!')).toBeInTheDocument()
    expect(stored().winners.hiding).toEqual([stored().players[1]!.id])
  })

  it('What’s Missing counts stars over five rounds', () => {
    render(<WhatsMissing live />)
    for (let round = 0; round < 5; round++) {
      space()
      act(() => { vi.advanceTimersByTime(2000) })
      space()
      fireEvent.click(screen.getByRole('button', { name: /^Cleo/ }))
      if (round < 2) fireEvent.click(screen.getByRole('button', { name: /^Ava/ }))
      space()
    }
    expect(screen.getByText('Cleo Wins!')).toBeInTheDocument()
  })

  it('Move Like a… gives the prize to the most stars', () => {
    render(<MoveLike live />)
    space()
    for (let turn = 0; turn < 8; turn++) {
      fireEvent.click(screen.getByRole('button', { name: turn % 3 ? /^Ben/ : /^Ava/ }))
      space()
    }
    expect(screen.getByText('Ben Wins!')).toBeInTheDocument()
  })

  it('Guess the Sound only counts stars after the answer is shown', () => {
    render(<GuessSound live />)
    space()
    for (let turn = 0; turn < MYSTERIES.length; turn++) {
      fireEvent.click(screen.getByRole('button', { name: /^Ava/ }))
      space()
      if (turn < 3) fireEvent.click(screen.getByRole('button', { name: /^Cleo/ }))
      space()
    }
    expect(screen.getByText('Cleo Wins!')).toBeInTheDocument()
  })

  it('Snowman Says starts fair, never repeats itself three times, and crowns the last one in', () => {
    const history: boolean[] = []
    for (let i = 0; i < 40; i++) history.push(isTrick(i, history, Math.random()))
    expect(history.slice(0, 2)).toEqual([false, false])
    expect(history.some((t, i) => i > 1 && t === history[i - 1] && t === history[i - 2])).toBe(false)

    render(<SnowmanSays live />)
    space()
    fireEvent.click(screen.getByRole('button', { name: /^Ava/ }))
    space()
    fireEvent.click(screen.getByRole('button', { name: /^Cleo/ }))
    expect(screen.getByText('Ben Wins!')).toBeInTheDocument()
  })

  it('gives one candy cane, settling a tie first', () => {
    update((p) => setWinners(p, 'hiding', [p.players[0]!.id, p.players[1]!.id]))
    render(<PrizeSlide live game="hiding" />)
    expect(screen.getByText('It’s a Tie!')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^Ben/ }))
    expect(screen.getByText('A Candy Cane for Ben!')).toBeInTheDocument()
    expect(stored().winners.hiding).toEqual([stored().players[1]!.id])
  })

  it('skips anyone sitting out, and never hides the same animal twice', () => {
    const turns = planTurns(partyOf('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H').players)
    expect(turns).toHaveLength(16)
    expect(new Set(turns.map((t) => t.hider)).size).toBe(16)
    update((p) => editPlayer(p, p.players[0]!.id, { resting: true }))
    render(<FreezeDance live />)
    expect(screen.queryByRole('button', { name: /^Ava/ })).not.toBeInTheDocument()
  })
})

it.each([0, 1, 10])('renders every step of every slide with %i players', (count) => {
  update(() => partyOf(...Array.from({ length: count }, (_, i) => `Kid ${i}`)))
  slides.forEach((slide) => {
    for (let step = 0; step < (slide.substeps ?? 1); step++) render(<slide.default activeSubstep={step} />).unmount()
  })
})
