import { useState } from 'react'
import { parseLinks, setTracks, useTracks } from '../lib/dance-music'
import styles from './party.module.css'

export default function MusicPicker({ onClose }: { onClose: () => void }) {
  const tracks = useTracks()
  const [text, setText] = useState(() => tracks.map((t) => (t.kind === 'video' ? `https://youtu.be/${t.id}` : `https://www.youtube.com/playlist?list=${t.id}`)).join('\n'))
  const found = parseLinks(text)
  const songs = found.filter((t) => t.kind === 'video').length
  const lists = found.length - songs

  return (
    <div className={styles.picker} role="dialog" aria-label="Choose Your Music" onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === 'Escape') { e.nativeEvent.stopImmediatePropagation(); onClose() } }}>
      <h2>Choose Your Music</h2>
      <p>In YouTube or YouTube Music, choose Share, copy the link, and paste it here. Add as many songs or playlists as you like, one per line. Playlists must be public or unlisted.</p>
      <textarea autoFocus value={text} aria-label="Song and playlist links" placeholder="https://music.youtube.com/…" onChange={(e) => setText(e.target.value)} />
      <footer>
        <span>{text.trim() && !found.length ? 'No YouTube links found yet' : [songs && `${songs} ${songs === 1 ? 'song' : 'songs'}`, lists && `${lists} ${lists === 1 ? 'playlist' : 'playlists'}`].filter(Boolean).join(' and ')}</span>
        <button onClick={() => { setTracks([]); onClose() }}>Use the Party Tune</button>
        <button className={styles.primary} disabled={!found.length} onClick={() => { setTracks(found); onClose() }}>Use These</button>
      </footer>
    </div>
  )
}
