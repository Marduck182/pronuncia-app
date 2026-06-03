import { NavLink } from 'react-router-dom'

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'

const tabs = [
  {
    to: '/',
    label: 'Canciones',
    icon: (active) => (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    ),
  },
  {
    to: '/words',
    label: 'Palabras',
    icon: (active) => (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}
        strokeLinecap="round" strokeLinejoin="round">
        <polyline points="4 7 4 4 20 4 20 7" />
        <line x1="9" y1="20" x2="15" y2="20" />
        <line x1="12" y1="4" x2="12" y2="20" />
      </svg>
    ),
  },
  {
    to: '/sentences',
    label: 'Oraciones',
    icon: (active) => (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
]

export default function BottomNav() {
  return (
    <nav style={{
      position: 'fixed',
      bottom: 0, left: 0, right: 0,
      display: 'flex',
      backgroundColor: 'rgba(10, 10, 22, 0.92)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderTop: '1px solid rgba(255,255,255,0.06)',
      zIndex: 50,
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          style={{ flex: 1, textDecoration: 'none', display: 'flex', justifyContent: 'center' }}
        >
          {({ isActive }) => (
            <div style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              padding: '9px 0 7px',
              width: '100%',
              color: isActive ? '#818cf8' : '#374151',
              fontSize: '11px',
              fontWeight: isActive ? 600 : 500,
              // Emil: specify exact properties
              transition: `color 180ms ease, font-weight 180ms ease`,
            }}>

              {/* Active indicator pill — scales + fades in */}
              <div style={{
                position: 'absolute',
                top: '7px',
                width: '42px',
                height: '30px',
                borderRadius: '10px',
                background: 'rgba(99,102,241,0.16)',
                opacity: isActive ? 1 : 0,
                transform: isActive ? 'scale(1)' : 'scale(0.75)',
                // Emil: ease-out for enters — starts fast, feels responsive
                transition: `opacity 200ms ease, transform 200ms ${EASE}`,
                pointerEvents: 'none',
              }} />

              {/* Icon — subtle lift when active */}
              <div style={{
                transform: isActive ? 'translateY(-1px)' : 'translateY(0)',
                transition: `transform 200ms ${EASE}`,
                display: 'flex',
              }}>
                {tab.icon(isActive)}
              </div>

              <span>{tab.label}</span>
            </div>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
