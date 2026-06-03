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
        const isActive  = i === activeIndex
        const isPast    = i < activeIndex
        const isFuture  = i > activeIndex

        return (
          <div
            key={i}
            ref={isActive ? activeRef : null}
            onClick={() => onLineClick(i)}
            className="pressable"
            style={{
              padding: isActive ? '13px 16px 12px' : '7px 16px',
              margin: '1px 0',
              borderLeft: `3px solid ${isActive ? '#6366f1' : 'transparent'}`,
              borderRadius: '0 14px 14px 0',
              backgroundColor: isActive ? 'rgba(99,102,241,0.09)' : 'transparent',
              // Emil: specify exact properties — never transition: all
              transition: `background-color ${DURATION} ease, border-color ${DURATION} ease, padding ${DURATION} ${EASE}`,
            }}
          >
            <p
              style={{
                margin: 0,
                lineHeight: 1.45,
                fontSize: isActive ? '1.22rem' : '0.88rem',
                fontWeight: isActive ? 700 : 400,
                // Active = spotlight. Past = faded. Future = shadow.
                color: isActive ? '#ffffff' : isPast ? '#2e3250' : '#202335',
                letterSpacing: isActive ? '-0.015em' : 'normal',
                transition: `color ${DURATION} ${EASE}, font-size ${DURATION} ${EASE}`,
              }}
            >
              {line.text}
            </p>

            {showPhonetic && line.phonetic && (
              <p
                style={{
                  margin: '4px 0 0',
                  fontSize: isActive ? '0.82rem' : '0.76rem',
                  fontStyle: 'italic',
                  letterSpacing: '0.025em',
                  // Active: visible violet. Inactive: near-invisible — reveals on activation.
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
