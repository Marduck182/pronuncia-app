import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom'
import { getSongById, saveCustomSong } from '../../data/songs'
import { useYouTubePlayer } from '../../hooks/useYouTubePlayer'
import LyricsDisplay from './LyricsDisplay'

function extractYouTubeId(input) {
  const s = input.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s
  const m = s.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)
  return m ? m[1] : null
}

const YT_CONTAINER_ID = 'yt-player-container'

export default function SongPlayer() {
  const { id } = useParams()
  const navigate = useNavigate()

  // song as state so we can reload it after saving timestamps
  const [song, setSong] = useState(() => getSongById(id))

  const hasTimestamps = song?.lyrics[0]?.start != null

  const [manualIndex,     setManualIndex]     = useState(0)
  const [isRecording,     setIsRecording]     = useState(false)
  const [recordedStarts,  setRecordedStarts]  = useState([])
  const [confirmRerecord, setConfirmRerecord] = useState(false)
  const [showYtHelp,      setShowYtHelp]      = useState(false)
  const [ytInput,         setYtInput]         = useState('')
  const [ytInputError,    setYtInputError]    = useState('')
  const ytInputRef = useRef(null)

  const { isReady, isPlaying, currentTime, duration, playerError, seekTo, togglePlay } =
    useYouTubePlayer(YT_CONTAINER_ID, song?.youtubeId)

  // Show help modal on player error or 12s timeout without loading
  useEffect(() => {
    setShowYtHelp(false)
    if (!song?.youtubeId) return
    if (playerError !== null) { setShowYtHelp(true); return }
    const t = setTimeout(() => { if (!isReady) setShowYtHelp(true) }, 12000)
    return () => clearTimeout(t)
  }, [song?.youtubeId, playerError]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isReady) setShowYtHelp(false)
  }, [isReady])

  // Auto mode: find active line from currentTime
  let autoIndex = -1
  if (hasTimestamps && song) {
    for (let i = song.lyrics.length - 1; i >= 0; i--) {
      if (currentTime >= song.lyrics[i].start) { autoIndex = i; break }
    }
  }

  const activeIndex = hasTimestamps ? autoIndex : manualIndex

  // While recording: keep manualIndex in sync with recorded lines
  useEffect(() => {
    if (isRecording) setManualIndex(Math.max(0, recordedStarts.length - 1))
  }, [recordedStarts, isRecording])

  const handleLineClick = useCallback(
    (i) => {
      if (isRecording) return
      if (hasTimestamps) {
        seekTo(song.lyrics[i].start)
        if (!isPlaying) togglePlay()   // auto-play si estaba pausado
      } else {
        setManualIndex(i)
      }
    },
    [hasTimestamps, isRecording, isPlaying, song, seekTo, togglePlay],
  )

  const prevLine = () => setManualIndex((i) => Math.max(0, i - 1))
  const nextLine = () => setManualIndex((i) => Math.min(song.lyrics.length - 1, i + 1))

  // ── Recording actions ─────────────────────

  function handleYtUpdate() {
    const newId = extractYouTubeId(ytInput)
    if (!newId) { setYtInputError('URL o ID no válido'); return }
    const updated = { ...song, youtubeId: newId }
    saveCustomSong(updated)
    setSong(updated)
    setShowYtHelp(false)
    setYtInput('')
    setYtInputError('')
  }

  function handleGrabarClick() {
    if (hasTimestamps && !confirmRerecord) {
      setConfirmRerecord(true)
      return
    }
    setConfirmRerecord(false)
    startRecording()
  }

  function startRecording() {
    seekTo(0)
    setRecordedStarts([0])
    setManualIndex(0)
    setIsRecording(true)
    if (!isPlaying) togglePlay()
  }

  function tapNext() {
    if (recordedStarts.length >= song.lyrics.length) return
    setRecordedStarts((prev) => [...prev, currentTime])
  }

  function cancelRecording() {
    setIsRecording(false)
    setRecordedStarts([])
    setManualIndex(0)
  }

  function saveRecording() {
    const n = song.lyrics.length
    const updatedLyrics = song.lyrics.map((line, i) => {
      const start = recordedStarts[i] ?? (recordedStarts[recordedStarts.length - 1] ?? 0) + (i - recordedStarts.length + 1) * 3
      const end   = recordedStarts[i + 1] ?? (i === n - 1 ? (duration || start + 5) : start + 3)
      return { ...line, start, end }
    })
    const updated = { ...song, lyrics: updatedLyrics }
    saveCustomSong(updated)
    setIsRecording(false)
    setRecordedStarts([])
    setManualIndex(0)
    setSong(updated) // reload in-place → switches to auto mode
  }

  if (!song) return <Navigate to="/" replace />

  const thumb = `https://img.youtube.com/vi/${song.youtubeId}/mqdefault.jpg`
  const recordProgress = `${recordedStarts.length} / ${song.lyrics.length}`
  const allLinesRecorded = recordedStarts.length >= song.lyrics.length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100svh - 64px)', backgroundColor: '#070712' }}>

      {/* ── Header ───────────────────────────────── */}
      <div style={{
        flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px',
        padding: '10px 14px',
        backgroundColor: 'rgba(10,10,20,0.88)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <button onClick={() => navigate('/')} className="pressable"
          style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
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

        {isRecording ? (
          /* Modo grabación */
          <>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#f87171', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0 }}>
              <span style={{ animation: 'recPulse 1s ease-in-out infinite', fontSize: '0.9rem' }}>●</span>
              {recordProgress}
            </span>
            <PillBtn onClick={cancelRecording}>Cancelar</PillBtn>
            <PillBtn active onClick={saveRecording} disabled={recordedStarts.length < 2}>Guardar</PillBtn>
          </>
        ) : confirmRerecord ? (
          /* Confirmación re-grabación */
          <>
            <span style={{ color: '#fbbf24', fontSize: '0.7rem', flexShrink: 0 }}>⚠ ¿Sobreescribir?</span>
            <PillBtn active onClick={startRecording}>Sí</PillBtn>
            <PillBtn onClick={() => setConfirmRerecord(false)}>No</PillBtn>
          </>
        ) : (
          /* Normal */
          isReady && (
            <PillBtn onClick={handleGrabarClick} rec={!hasTimestamps} warn={hasTimestamps}>
              ● {hasTimestamps ? 'Re-grabar' : 'Grabar'}
            </PillBtn>
          )
        )}
      </div>

      {/* ── Mini Player ──────────────────────────── */}
      <div style={{ flexShrink: 0, position: 'relative', overflow: 'hidden', background: `url(${thumb}) center/cover no-repeat` }}>
        <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', background: 'rgba(7,7,18,0.78)' }} />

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

        <ProgressBar currentTime={currentTime} duration={duration} onSeek={seekTo} />

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 20px 14px' }}>
          <TimeLabel>{formatTime(currentTime)}</TimeLabel>
          <button onClick={togglePlay} disabled={!isReady} className="pressable"
            style={{
              width: 46, height: 46, borderRadius: '50%', border: 'none',
              background: isReady ? 'rgba(99,102,241,0.22)' : 'rgba(255,255,255,0.04)',
              color: isReady ? '#818cf8' : '#2d3255',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: isReady ? 'pointer' : 'default',
              outline: isReady ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.06)',
            }}>
            {!isReady ? (
              <div style={{ width: 16, height: 16, border: '2px solid #2d3255', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            ) : isPlaying ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21" /></svg>
            )}
          </button>
          <TimeLabel muted>{formatTime(duration)}</TimeLabel>
        </div>
      </div>

      {/* Hidden YouTube iframe */}
      <div style={{ flexShrink: 0, height: 0, overflow: 'hidden' }}>
        <div id={YT_CONTAINER_ID} style={{ width: '320px', height: '180px' }} />
      </div>

      {/* ── Lyrics ───────────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <LyricsDisplay
          lines={song.lyrics}
          activeIndex={activeIndex}
          showPhonetic
          onLineClick={handleLineClick}
        />
      </div>

      {/* ── Bottom bar ───────────────────────────── */}
      {isRecording ? (
        /* Recording nav */
        <div style={{
          flexShrink: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
          padding: '12px 16px 16px',
          backgroundColor: 'rgba(10,10,20,0.95)',
          backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(248,113,113,0.2)',
        }}>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '0.72rem' }}>
            Presiona cuando empiece a cantarse cada línea
          </p>
          <button
            onClick={tapNext}
            disabled={allLinesRecorded}
            className={allLinesRecorded ? '' : 'pressable'}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '14px',
              border: 'none',
              background: allLinesRecorded ? 'rgba(255,255,255,0.04)' : 'rgba(248,113,113,0.15)',
              color: allLinesRecorded ? '#2d3255' : '#fca5a5',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: allLinesRecorded ? 'default' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              outline: allLinesRecorded ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(248,113,113,0.3)',
            }}
          >
            {allLinesRecorded ? '✓ Todas las líneas marcadas' : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5,3 19,12 5,21" /><line x1="19" y1="5" x2="19" y2="19" />
                </svg>
                Marcar siguiente línea
              </>
            )}
          </button>
        </div>
      ) : !hasTimestamps ? (
        /* Manual nav */
        <div style={{
          flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 16px',
          backgroundColor: 'rgba(10,10,20,0.9)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255,255,255,0.05)', gap: '12px',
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
      ) : null}

      {/* ── YouTube Help Modal ───────────────────── */}
      {showYtHelp && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 100,
          backgroundColor: 'rgba(7,7,18,0.92)',
          backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px',
        }}>
          <div style={{
            width: '100%', maxWidth: '360px',
            background: '#0e0e1e',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '20px',
            padding: '28px 24px 24px',
            display: 'flex', flexDirection: 'column', gap: '16px',
          }}>
            {/* Icon + title */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🎬</div>
              <p style={{ margin: 0, color: '#f1f3ff', fontWeight: 700, fontSize: '1rem' }}>
                Video no disponible
              </p>
              <p style={{ margin: '6px 0 0', color: '#4b5563', fontSize: '0.82rem', lineHeight: 1.5 }}>
                El video de YouTube no pudo cargar.<br />
                Pega la URL del video correcto:
              </p>
            </div>

            {/* Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <input
                ref={ytInputRef}
                value={ytInput}
                onChange={(e) => { setYtInput(e.target.value); setYtInputError('') }}
                onKeyDown={(e) => e.key === 'Enter' && handleYtUpdate()}
                placeholder="https://youtube.com/watch?v=..."
                autoFocus
                style={{
                  background: '#13131f',
                  border: `1px solid ${ytInputError ? 'rgba(248,113,113,0.5)' : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: '12px',
                  padding: '11px 14px',
                  color: '#f1f3ff',
                  fontSize: '0.82rem',
                  outline: 'none',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              />
              {ytInputError && (
                <p style={{ margin: 0, color: '#f87171', fontSize: '0.75rem' }}>{ytInputError}</p>
              )}
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => { setShowYtHelp(false); setYtInput(''); setYtInputError('') }}
                className="pressable"
                style={{
                  flex: 1, padding: '11px', borderRadius: '12px',
                  background: 'transparent', border: '1px solid rgba(255,255,255,0.08)',
                  color: '#4b5563', fontSize: '0.85rem', cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleYtUpdate}
                className="pressable"
                style={{
                  flex: 2, padding: '11px', borderRadius: '12px',
                  background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.5)',
                  color: '#818cf8', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                }}
              >
                Actualizar video
              </button>
            </div>
          </div>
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
    onSeek(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * duration)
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

function PillBtn({ active, rec, warn, onClick, title, disabled, children }) {
  const bg    = rec ? 'rgba(248,113,113,0.12)' : warn ? 'rgba(251,191,36,0.1)'  : active ? 'rgba(99,102,241,0.15)' : 'transparent'
  const bdr   = rec ? 'rgba(248,113,113,0.45)' : warn ? 'rgba(251,191,36,0.45)' : active ? 'rgba(99,102,241,0.6)'  : 'rgba(255,255,255,0.08)'
  const color = rec ? '#fca5a5'                : warn ? '#fbbf24'                : active ? '#818cf8'               : '#4b5563'
  return (
    <button onClick={onClick} title={title} disabled={disabled} className={disabled ? '' : 'pressable'}
      style={{
        background: bg, border: `1px solid ${bdr}`, color,
        borderRadius: '20px', padding: '5px 10px', fontSize: '0.72rem', fontWeight: 500,
        transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
        whiteSpace: 'nowrap', opacity: disabled ? 0.4 : 1, cursor: disabled ? 'default' : 'pointer',
      }}>
      {children}
    </button>
  )
}

function NavBtn({ onClick, disabled, primary, children }) {
  return (
    <button onClick={onClick} disabled={disabled} className={disabled ? '' : 'pressable'}
      style={{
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
