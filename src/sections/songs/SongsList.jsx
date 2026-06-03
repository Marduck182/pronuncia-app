import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import JSZip from 'jszip'
import {
  getAllSongs,
  saveCustomSong,
  deleteCustomSong,
  isBuiltin,
  validateSong,
  slugify,
} from '../../data/songs'

function readAsText(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = (e) => resolve(e.target.result)
    r.onerror = reject
    r.readAsText(file)
  })
}

function validateAndSave(data) {
  const err = validateSong(data)
  if (err) return err
  if (!data.id) data.id = slugify(data.title) || `song-${Date.now()}`
  saveCustomSong(data)
  return null
}

export default function SongsList() {
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [songs, setSongs] = useState(() => getAllSongs())
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  async function handleFileChange(e) {
    const files = Array.from(e.target.files)
    e.target.value = ''
    if (!files.length) return

    let imported = 0
    const errors = []

    for (const file of files) {
      if (file.name.endsWith('.zip')) {
        // ── ZIP: extract all .json files inside ──
        try {
          const zip = await JSZip.loadAsync(file)
          const jsonEntries = Object.entries(zip.files).filter(
            ([name, entry]) => name.endsWith('.json') && !entry.dir
          )
          for (const [name, entry] of jsonEntries) {
            try {
              const text = await entry.async('string')
              const data = JSON.parse(text)
              const err = validateAndSave(data)
              if (err) errors.push(`${name}: ${err}`)
              else imported++
            } catch {
              errors.push(`${name}: JSON inválido`)
            }
          }
          if (jsonEntries.length === 0) errors.push(`${file.name}: no contiene archivos .json`)
        } catch {
          errors.push(`${file.name}: ZIP inválido`)
        }
      } else {
        // ── JSON individual ──
        try {
          const text = await readAsText(file)
          const data = JSON.parse(text)
          const err = validateAndSave(data)
          if (err) errors.push(`${file.name}: ${err}`)
          else imported++
        } catch {
          errors.push(`${file.name}: JSON inválido`)
        }
      }
    }

    setSongs(getAllSongs())

    if (imported > 0 && errors.length === 0) {
      setToast({ type: 'success', msg: imported === 1 ? '1 canción importada ✓' : `${imported} canciones importadas ✓` })
    } else if (imported > 0) {
      setToast({ type: 'success', msg: `${imported} importada${imported > 1 ? 's' : ''} · ${errors.length} error${errors.length > 1 ? 'es' : ''}` })
    } else {
      setToast({ type: 'error', msg: errors[0] || 'Error al importar' })
    }
  }

  function handleDelete(id) {
    deleteCustomSong(id)
    setSongs(getAllSongs())
  }

  // Export one song as JSON
  function handleExportSong(e, song) {
    e.stopPropagation()
    const blob = new Blob([JSON.stringify(song, null, 2)], { type: 'application/json' })
    triggerDownload(blob, `${song.id}.json`)
  }

  // Export all custom songs as ZIP
  async function handleExportAll() {
    const { getCustomSongs } = await import('../../data/songs')
    const custom = getCustomSongs()
    if (custom.length === 0) {
      setToast({ type: 'error', msg: 'No hay canciones importadas para exportar' })
      return
    }
    const zip = new JSZip()
    for (const song of custom) {
      zip.file(`${song.id}.json`, JSON.stringify(song, null, 2))
    }
    const blob = await zip.generateAsync({ type: 'blob' })
    triggerDownload(blob, 'canciones.zip')
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ padding: '22px 16px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
        <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#f1f3ff' }}>
          Canciones
        </h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          {/* Export all */}
          <button
            onClick={handleExportAll}
            className="pressable"
            title="Exportar todas las canciones importadas como ZIP"
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#4b5563',
              borderRadius: '20px', padding: '7px 12px',
              fontSize: '0.78rem', fontWeight: 500,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Exportar
          </button>

          {/* Import */}
          <button
            onClick={() => fileRef.current.click()}
            className="pressable"
            title="Importar JSON o ZIP con canciones"
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              background: 'rgba(99,102,241,0.1)',
              border: '1px solid rgba(99,102,241,0.5)',
              color: '#818cf8',
              borderRadius: '20px', padding: '7px 12px',
              fontSize: '0.78rem', fontWeight: 600,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Importar
          </button>
          <input ref={fileRef} type="file" accept=".json,.zip" multiple onChange={handleFileChange} style={{ display: 'none' }} />
        </div>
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

            {/* Download + Delete (custom only) */}
            {!isBuiltin(song.id) && (
              <div style={{ position: 'absolute', top: '7px', right: '7px', display: 'flex', gap: '4px' }}>
                <button
                  onClick={(e) => handleExportSong(e, song)}
                  className="pressable"
                  style={{
                    width: '26px', height: '26px', borderRadius: '50%',
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.12)', color: '#6b7280',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                  title="Descargar JSON"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                    <path d="M5 20h14" />
                  </svg>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(song.id) }}
                  className="pressable"
                  style={{
                    width: '26px', height: '26px', borderRadius: '50%',
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.12)', color: '#9ca3af',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1rem', lineHeight: 1,
                  }}
                  title="Eliminar canción"
                >
                  ×
                </button>
              </div>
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
