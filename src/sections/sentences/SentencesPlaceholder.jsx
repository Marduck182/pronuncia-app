export default function SentencesPlaceholder() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 'calc(100svh - 64px)', gap: '12px' }}>
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#4b5563" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      <p style={{ color: '#e5e7eb', fontSize: '1.2rem', fontWeight: 600, margin: 0 }}>Oraciones</p>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', margin: 0 }}>Próximamente</p>
    </div>
  )
}
