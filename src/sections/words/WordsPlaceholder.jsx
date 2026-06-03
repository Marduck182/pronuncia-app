export default function WordsPlaceholder() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 'calc(100svh - 64px)', gap: '12px' }}>
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#4b5563" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 7 4 4 20 4 20 7" />
        <line x1="9" y1="20" x2="15" y2="20" />
        <line x1="12" y1="4" x2="12" y2="20" />
      </svg>
      <p style={{ color: '#e5e7eb', fontSize: '1.2rem', fontWeight: 600, margin: 0 }}>Palabras</p>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', margin: 0 }}>Próximamente</p>
    </div>
  )
}
