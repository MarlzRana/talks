import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import FreezeDance from '../components/FreezeDance'
import { parseLinks, setTracks, songsIn } from '../lib/dance-music'
import { addPlayer, emptyParty, update } from '../lib/party-store'

const A = 'aaaaaaaaaaa'
const B = 'bbbbbbbbbbb'

it('reads songs and playlists from YouTube and YouTube Music links', () => {
  expect(parseLinks(`https://music.youtube.com/watch?v=${A}&list=RDAMVM${A}
    https://youtu.be/${B}?si=xyz  https://music.youtube.com/playlist?list=PL123_-x&si=q
    https://www.youtube.com/watch?v=${A} hello https://example.com/watch?v=${B}`)).toEqual([
    { kind: 'video', id: A },
    { kind: 'video', id: B },
    { kind: 'playlist', id: 'PL123_-x' },
  ])
})

const player = { playVideo: vi.fn(), pauseVideo: vi.fn(), nextVideo: vi.fn(), loadVideoById: vi.fn(), loadPlaylist: vi.fn(), cueVideoById: vi.fn(), cuePlaylist: vi.fn(), getPlaylist: () => null, getPlaylistIndex: () => 0, setVolume: vi.fn(), destroy: vi.fn() }
let events: { onReady(): void; onStateChange(e: { data: number }): void; onError(e: { data: number }): void }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  Object.values(player).forEach((f) => 'mockClear' in f && f.mockClear())
  window.YT = { Player: function (_: HTMLElement, options: { events: typeof events }) { events = options.events; return player } as never }
  update(() => ['Ava', 'Ben'].reduce((p, n) => addPlayer(p, n, 'middle'), emptyParty))
  setTracks([{ kind: 'video', id: A }, { kind: 'video', id: B }])
})
afterEach(() => {
  vi.unstubAllGlobals()
  setTracks([])
  vi.useRealTimers()
})

const settle = () => act(async () => { for (let i = 0; i < 12; i++) await Promise.resolve() })
const space = () => act(() => { fireEvent.keyDown(window, { key: ' ' }) })

it('plays while dancing, pauses on the freeze, and skips songs that refuse to play', async () => {
  render(<FreezeDance live />)
  await settle()
  act(() => events.onReady())
  expect(player.cueVideoById).toHaveBeenCalledWith(A)
  space()
  expect(player.playVideo).toHaveBeenCalled()
  act(() => events.onError({ data: 150 }))
  expect(player.loadVideoById).toHaveBeenCalledWith(B)
  player.pauseVideo.mockClear()
  act(() => { vi.advanceTimersByTime(16000) })
  expect(screen.getByText('Freeze!')).toBeInTheDocument()
  expect(player.pauseVideo).toHaveBeenCalled()
})

it('goes back to the party tune if nothing will play', async () => {
  render(<FreezeDance live />)
  await settle()
  act(() => events.onReady())
  for (let i = 0; i < 4; i++) {
    act(() => events.onError({ data: 150 }))
    await settle()
  }
  expect(screen.getByRole('alert')).toBeInTheDocument()
})

const feed = (...ids: string[]) => `<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">${ids.map((id) => `<entry><yt:videoId>${id}</yt:videoId></entry>`).join('')}</feed>`

it('plays a playlist song by song, as the playlist itself may not be embeddable', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(feed(B, A))))
  expect(await songsIn('PLx')).toEqual({ songs: [{ kind: 'video', id: B }, { kind: 'video', id: A }], complete: true })
  setTracks([{ kind: 'playlist', id: 'PLx' }])
  render(<FreezeDance live />)
  await settle()
  act(() => events.onReady())
  expect(player.cueVideoById).toHaveBeenCalledWith(B)
  expect(player.cuePlaylist).not.toHaveBeenCalled()
})

it('moves on when a song silently fails to start', async () => {
  render(<FreezeDance live />)
  await settle()
  act(() => events.onReady())
  space()
  act(() => { vi.advanceTimersByTime(6100) })
  await settle()
  expect(player.loadVideoById).toHaveBeenCalledWith(B)
})
