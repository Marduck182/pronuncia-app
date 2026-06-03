import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getSongById } from '../../data/songs'
import { useYouTubePlayer } from '../../hooks/useYouTubePlayer'
import LyricsDisplay from './LyricsDisplay'

const YT_CONTAINER_ID = 'yt-player-container'

export default function SongPlayer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const song = getSongById(id)

  const hasTimestamps = song?.lyrics[0]?.start != null
  const [showPhonetic, setShowPhonetic] = useState(true)
  const [loopActive,   setLoopActive]   = useState(false)
  const [manualIndex,  setManualIndex]  = useState(0)

  const { isReady, isPlaying, currentTime, duration, seekTo, togglePlay } =
    useYouTubePlayer(YT_CONTAINER_ID, song?.youtubeId)

  // Auto mode: find active line from currentTime
  let autoIndex = -1
  if (hasTimestamps && song) {
    for (let i = song.lyrics.length - 1; i >= 0; i--) {
      if (currentTime >= song.lyrics[i].start) { autoIndex = i; break }
    }
  }

  const activeIndex = hasTimestamps ? autoIndex : manualIndex

  // Loop: only in auto mode
  useEffect(() => {
    if (!hasTimestamps || !loopActive || !song || autoIndex === -1) return
    const line = song.lyrics[autoIndex]
    if (currentTime >= line.end) seekTo(line.start)
  }, [currentTime, loopActive, autoIndex, hasTimestamps, song, seekTo])

  const handleLineClick = useCallback(
    (i) => { hasTimestamps ? seekTo(song.lyrics[i].start) : setManualIndex(i) },
    [hasTimestamps, song, seekTo],
  )

  const prevLine = () => setManualIndex((i) => Math.max(0, i - 1))
  const nextLine = () => setManualIndex((i) => Math.min(song.lyrics.length - 1, i + 1))

  if (!song) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100svh', color: '#6b7280' }}>
        Canción no encontrada
      </div>
    )
  }

  const thumb = `https://img.youtube.com/vi/${song.youtubeId}/mqdefault.jpg`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100svh - 64px)', backgroundColor: '#070712', position: 'relative' }}>

      {/* ── Header ───────────────────────────────── */}
      <div style={{
        flexShrink: 0, display: 'flex', alignItems: 'center', gap: '10px',
        padding: '10px 14px',
        backgroundColor: 'rgba(10,10,20,0.88)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <button onClick={() => navigate('/')} className="pressable"
          style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, color: '#f3f4f6', fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {song.title}
          </p>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '0.73rem' }}>{song.artist}</p>
        </div>

        <PillBtn active={showPhonetic} onClick={() => setShowPhonetic((v) => !v)}>Fonética</PillBtn>
        {hasTimestamps && (
          <PillBtn active={loopActive} onClick={() => setLoopActive((v) => !v)} title="Repetir línea">⟳</PillBtn>
        )}
      </div>

      {/* ── Mini Player ──────────────────────────── */}
      <div style={{ flexShrink: 0, position: 'relative', overflow: 'hidden', background: `url(${thumb}) center/cover no-repeat` }}>

        {/* Blurred dark overlay */}
        <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', background: 'rgba(7,7,18,0.78)' }} />

        {/* Content row */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px 10px' }}>
          <img src={thumb} alt="" style={{ width: 46, height: 46, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, color: '#e8eaff', fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {song.title}
            </p>
            <p style={{ margin: '2px 0 0', color: '#4b5563', fontSize: '0.73rem' }}>{song.artist}</p>
          </div>
          <a href={`https://youtube.com/watch?v=${song.youtubeId}`} target="_blank" rel="noopener noreferrer"
            style={{ color: '#2d3255', fontSize: '0.65rem', textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
            YouTube ↗
          </a>
        </div>

        {/* Progress bar */}
        <ProgressBar currentTime={currentTime} duration={duration} onSeek={seekTo} />

        {/* Controls row */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 20px 14px' }}>
          <TimeLabel>{formatTime(currentTime)}</TimeLabel>

          <button
            onClick={togglePlay}
            disabled={!isReady}
            className="pressable"
            style={{
              width: 46, height: 46, borderRadius: '50%', border: 'none',
              background: isReady ? 'rgba(99,102,241,0.22)' : 'rgba(255,255,255,0.04)',
              color: isReady ? '#818cf8' : '#2d3255',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: isReady ? 'pointer' : 'default',
              outline: isReady ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.06)',
            }}
          >
            {!isReady ? (
              <div style={{ width: 16, height: 16, border: '2px solid #2d3255', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            ) : isPlaying ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,3 19,12 5,21" />
              </svg>
            )}
          </button>

          <TimeLabel muted>{formatTime(duration)}</TimeLabel>
        </div>
      </div>

      {/* ── Hidden YouTube iframe (audio only) ───── */}
      {/* Wrapper height:0 clips visually; inner div has real dimensions so YT API initializes */}
      <div style={{ flexShrink: 0, height: 0, overflow: 'hidden' }}>
        <div id={YT_CONTAINER_ID} style={{ width: '320px', height: '180px' }} />
      </div>

      {/* ── Lyrics scroll area ────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <LyricsDisplay
          lines={song.lyrics}
          activeIndex={activeIndex}
          showPhonetic={showPhonetic}
          onLineClick={handleLineClick}
        />
      </div>

      {/* ── Manual nav bar (no timestamps) ───────── */}
      {!hasTimestamps && (
        <div style={{
          flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 16px',
          backgroundColor: 'rgba(10,10,20,0.9)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          gap: '12px',
        }}>
          <NavBtn onClick={prevLine} disabled={manualIndex === 0}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Anterior
          </NavBtn>

          <span style={{ color: '#374151', fontSize: '0.8rem', fontVariantNumeric: 'tabular-nums' }}>
            {manualIndex + 1} / {song.lyrics.length}
          </span>

          <NavBtn onClick={nextLine} disabled={manualIndex === song.lyrics.length - 1} primary>
            Siguiente
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </NavBtn>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

/* ── Sub-components ──────────────────────────────── */

function ProgressBar({ currentTime, duration, onSeek }) {
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  function handleClick(e) {
    if (!duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const fraction = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    onSeek(fraction * duration)
  }

  return (
    <div onClick={handleClick} style={{ position: 'relative', margin: '0 16px', height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', cursor: 'pointer' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`, background: '#6366f1', borderRadius: '2px', transition: 'width 200ms linear' }} />
      <div style={{ position: 'absolute', top: '50%', left: `${pct}%`, transform: 'translate(-50%, -50%)', width: '11px', height: '11px', borderRadius: '50%', background: '#818cf8', boxShadow: '0 0 6px rgba(129,140,248,0.7)', transition: 'left 200ms linear' }} />
    </div>
  )
}

function formatTime(s) {
  if (!s || isNaN(s)) return '0:00'
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`
}

function TimeLabel({ children, muted }) {
  return (
    <span style={{ color: muted ? '#2d3255' : '#6b7280', fontSize: '0.72rem', fontVariantNumeric: 'tabular-nums', minWidth: '32px', textAlign: muted ? 'right' : 'left' }}>
      {children}
    </span>
  )
}

function PillBtn({ active, onClick, title, children }) {
  return (
    <button onClick={onClick} title={title} className="pressable" style={{
      background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
      border: `1px solid ${active ? 'rgba(99,102,241,0.6)' : 'rgba(255,255,255,0.08)'}`,
      color: active ? '#818cf8' : '#4b5563',
      borderRadius: '20px', padding: '5px 11px', fontSize: '0.75rem', fontWeight: 500,
      transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
      whiteSpace: 'nowrap',
    }}>
      {children}
    </button>
  )
}

function NavBtn({ onClick, disabled, primary, children }) {
  return (
    <button onClick={onClick} disabled={disabled} className={disabled ? '' : 'pressable'} style={{
      display: 'flex', alignItems: 'center', gap: '6px',
      background: primary && !disabled ? 'rgba(99,102,241,0.15)' : 'transparent',
      border: `1px solid ${disabled ? 'rgba(255,255,255,0.05)' : primary ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)'}`,
      color: disabled ? '#1e2035' : primary ? '#818cf8' : '#9ca3af',
      borderRadius: '20px', padding: '7px 14px', fontSize: '0.8rem', fontWeight: primary ? 500 : 400,
      cursor: disabled ? 'default' : 'pointer',
      transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
    }}>
      {children}
    </button>
  )
}
