import { useEffect, useRef } from 'react'

// Emil: unseen details compound.
// Active line is the dominant visual element — all others recede into shadow.
// Custom easing (0.23, 1, 0.32, 1) = strong ease-out, feels immediately responsive.

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const DURATION = '240ms'

export default function LyricsDisplay({ lines, activeIndex, showPhonetic, onLineClick }) {
  const activeRef = useRef(null)

  useEffect(() => {
    const id = setTimeout(() => {
      activeRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 60)
    return () => clearTimeout(id)
  }, [activeIndex])

  return (
    <div style={{ padding: '6px 0 40px' }}>
      {lines.map((line, i) => {
        const isActive = i === activeIndex
        const isPast   = i < activeIndex
        const isChoir  = line.text.trim().startsWith('(') && line.text.trim().endsWith(')')

        return (
          <div
            key={i}
            ref={isActive ? activeRef : null}
            onClick={() => onLineClick(i)}
            className="pressable"
            style={{
              padding: isActive && !isChoir ? '13px 20px 12px' : '5px 20px',
              margin: '1px 0',
              borderRadius: '14px',
              backgroundColor: isActive ? `rgba(99,102,241,${isChoir ? '0.05' : '0.09'})` : 'transparent',
              textAlign: 'center',
              transition: `background-color ${DURATION} ease, padding ${DURATION} ${EASE}`,
            }}
          >
            <p
              style={{
                margin: 0,
                lineHeight: 1.4,
                // Choir lines: always smaller, italic, muted — even when active
                fontSize: isChoir
                  ? (isActive ? '0.82rem' : '0.72rem')
                  : (isActive ? '1.22rem' : '0.88rem'),
                fontWeight: isActive && !isChoir ? 700 : 400,
                fontStyle: isChoir ? 'italic' : 'normal',
                color: isChoir
                  ? (isActive ? '#64748b' : '#161826')
                  : (isActive ? '#ffffff' : isPast ? '#2e3250' : '#202335'),
                letterSpacing: isActive && !isChoir ? '-0.015em' : 'normal',
                transition: `color ${DURATION} ${EASE}, font-size ${DURATION} ${EASE}`,
              }}
            >
              {line.text}
            </p>

            {showPhonetic && line.phonetic && !isChoir && (
              <p
                style={{
                  margin: '4px 0 0',
                  fontSize: isActive ? '0.82rem' : '0.76rem',
                  fontStyle: 'italic',
                  letterSpacing: '0.025em',
                  color: isActive ? '#8b7fe8' : '#161826',
                  transition: `color ${DURATION} ${EASE}`,
                }}
              >
                {line.phonetic}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
