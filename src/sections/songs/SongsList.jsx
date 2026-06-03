import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getAllSongs,
  saveCustomSong,
  deleteCustomSong,
  isBuiltin,
  validateSong,
  slugify,
} from '../../data/songs'

export default function SongsList() {
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [songs, setSongs] = useState(() => getAllSongs())
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  function handleFileChange(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const data = JSON.parse(evt.target.result)
        const error = validateSong(data)
        if (error) { setToast({ type: 'error', msg: error }); return }
        if (!data.id) data.id = slugify(data.title) || `song-${Date.now()}`
        saveCustomSong(data)
        setSongs(getAllSongs())
        setToast({ type: 'success', msg: `"${data.title}" importada ✓` })
      } catch {
        setToast({ type: 'error', msg: 'Archivo JSON inválido' })
      }
      e.target.value = ''
    }
    reader.readAsText(file)
  }

  function handleDelete(id) {
    deleteCustomSong(id)
    setSongs(getAllSongs())
  }

  return (
    <div style={{ padding: '22px 16px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
        <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#f1f3ff' }}>
          Canciones
        </h1>
        <button
          onClick={() => fileRef.current.click()}
          className="pressable"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(99,102,241,0.1)',
            border: '1px solid rgba(99,102,241,0.5)',
            color: '#818cf8',
            borderRadius: '20px',
            padding: '7px 14px',
            fontSize: '0.78rem',
            fontWeight: 600,
            letterSpacing: '0.01em',
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Importar JSON
        </button>
        <input ref={fileRef} type="file" accept=".json" onChange={handleFileChange} style={{ display: 'none' }} />
      </div>

      {/* Toast — animates in from top */}
      {toast && (
        <div
          className="toast-enter"
          style={{
            marginBottom: '18px',
            padding: '11px 14px',
            borderRadius: '12px',
            fontSize: '0.82rem',
            fontWeight: 500,
            backgroundColor: toast.type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
            border: `1px solid ${toast.type === 'success' ? 'rgba(74,222,128,0.35)' : 'rgba(248,113,113,0.35)'}`,
            color: toast.type === 'success' ? '#4ade80' : '#f87171',
          }}
        >
          {toast.msg}
        </div>
      )}

      {/* Song grid — cards stagger in on mount */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
        {songs.map((song, index) => (
          <div
            key={song.id}
            onClick={() => navigate(`/songs/${song.id}`)}
            // Emil: song-card = slideUp keyframe; pressable = scale(0.95) on :active
            className="song-card pressable"
            style={{
              // Stagger: 60ms between cards
              animationDelay: `${index * 60}ms`,
              position: 'relative',
              background: 'linear-gradient(145deg, #0e0e1e, #0a0a18)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          >
            {/* Thumbnail */}
            <div style={{ position: 'relative' }}>
              <img
                src={`https://img.youtube.com/vi/${song.youtubeId}/mqdefault.jpg`}
                alt={song.title}
                style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }}
              />
              {/* Gradient overlay — adds depth, hides thumbnail bottom edge */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to bottom, transparent 40%, rgba(10,10,24,0.7) 100%)',
                pointerEvents: 'none',
              }} />
            </div>

            {/* IMPORTADA badge */}
            {!isBuiltin(song.id) && (
              <span style={{
                position: 'absolute',
                top: '7px', left: '7px',
                background: 'rgba(99,102,241,0.88)',
                backdropFilter: 'blur(8px)',
                color: '#fff',
                fontSize: '0.58rem',
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: '6px',
                letterSpacing: '0.06em',
              }}>
                IMPORTADA
              </span>
            )}

            {/* Delete × */}
            {!isBuiltin(song.id) && (
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(song.id) }}
                className="pressable"
                style={{
                  position: 'absolute',
                  top: '7px', right: '7px',
                  width: '26px', height: '26px',
                  borderRadius: '50%',
                  background: 'rgba(0,0,0,0.6)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#9ca3af',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  lineHeight: 1,
                }}
                title="Eliminar canción"
              >
                ×
              </button>
            )}

            {/* Info */}
            <div style={{ padding: '10px 12px 13px' }}>
              <p style={{ margin: 0, color: '#e8eaf6', fontWeight: 600, fontSize: '0.84rem', lineHeight: 1.3 }}>
                {song.title}
              </p>
              <p style={{ margin: '3px 0 0', color: '#4b5563', fontSize: '0.73rem' }}>
                {song.artist}
              </p>
              <p style={{ margin: '5px 0 0', color: '#1e2035', fontSize: '0.68rem', fontVariantNumeric: 'tabular-nums' }}>
                {song.lyrics.length} líneas
              </p>
            </div>
          </div>
        ))}
      </div>

      {songs.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: '80px', color: '#2d3255' }}>
          <p style={{ margin: 0, fontSize: '0.88rem' }}>No hay canciones aún.</p>
          <p style={{ margin: '6px 0 0', fontSize: '0.78rem' }}>Importa un JSON para comenzar.</p>
        </div>
      )}
    </div>
  )
}
