import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import CandleTimer from '../components/CandleTimer'
import { tick, timeUp } from '../lib/cues'
import { play } from '../lib/sound'
import { emptyState, update } from '../lib/score-store'

const SECONDS = 20

vi.mock('../lib/music', () => ({ setMood: vi.fn() }))
vi.mock('../lib/sound', () => ({ play: vi.fn() }))
const timesPlayed = (cue: unknown) => vi.mocked(play).mock.calls.filter(([c]) => c === cue).length

beforeEach(() => {
  vi.useFakeTimers()
  vi.mocked(play).mockClear()
  update(() => emptyState)
})
afterEach(() => {
  vi.useRealTimers()
})

const wait = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000))

it('starts by itself and rings once when time is up', () => {
  render(<CandleTimer questionId="q1" seconds={SECONDS} live />)
  expect(screen.getByRole('button', { name: 'Stop timer' })).toBeInTheDocument()
  wait(SECONDS - 1)
  expect(timesPlayed(timeUp)).toBe(0)
  wait(5)
  expect(timesPlayed(timeUp)).toBe(1)
  expect(timesPlayed(tick)).toBe(5)
  expect(screen.getByText('Time!')).toBeInTheDocument()
})

it('starts afresh on the next question', () => {
  const { rerender } = render(<CandleTimer key="q1" questionId="q1" seconds={SECONDS} live />)
  wait(12)
  rerender(<CandleTimer key="q2" questionId="q2" seconds={SECONDS} live />)
  expect(screen.getByText(String(SECONDS))).toBeInTheDocument()
})

it('stays silent and unlit in the next-slide thumbnail', () => {
  render(<CandleTimer questionId="q1" seconds={SECONDS} live={false} />)
  wait(SECONDS + 1)
  expect(screen.getByRole('button', { name: 'Start timer' })).toBeInTheDocument()
  expect(play).not.toHaveBeenCalled()
})
