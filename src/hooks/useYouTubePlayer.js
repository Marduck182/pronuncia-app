import { useEffect, useRef, useState, useCallback } from 'react'

let apiReady = false
const pendingInits = []

function loadAPI() {
  if (typeof window === 'undefined') return
  if (window.YT?.Player) { apiReady = true; return }
  if (document.querySelector('script[src*="youtube.com/iframe_api"]')) return

  const prev = window.onYouTubeIframeAPIReady
  window.onYouTubeIframeAPIReady = () => {
    apiReady = true
    prev?.()
    pendingInits.forEach((fn) => fn())
    pendingInits.length = 0
  }

  const tag = document.createElement('script')
  tag.src = 'https://www.youtube.com/iframe_api'
  document.head.appendChild(tag)
}

export function useYouTubePlayer(containerId, videoId) {
  const playerRef   = useRef(null)
  const intervalRef = useRef(null)
  const [isReady,     setIsReady]     = useState(false)
  const [isPlaying,   setIsPlaying]   = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration,    setDuration]    = useState(0)
  const [playerError, setPlayerError] = useState(null)

  useEffect(() => {
    if (!videoId || !containerId) return
    let cancelled = false

    function destroyPlayer() {
      clearInterval(intervalRef.current)
      try { playerRef.current?.destroy() } catch (_) {}
      playerRef.current = null
    }

    function initPlayer() {
      if (cancelled) return
      destroyPlayer()

      playerRef.current = new window.YT.Player(containerId, {
        videoId,
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, enablejsapi: 1 },
        events: {
          onReady() {
            if (cancelled) return
            setIsReady(true)
            setPlayerError(null)
            const d = playerRef.current?.getDuration?.()
            if (d) setDuration(d)
          },
          onError(e) {
            if (!cancelled) setPlayerError(e.data)
          },
          onStateChange(e) {
            if (cancelled) return
            const YTS = window.YT.PlayerState
            if (e.data === YTS.PLAYING) {
              setIsPlaying(true)
              // Duration may not be set until playback starts
              const d = playerRef.current?.getDuration?.()
              if (d) setDuration(d)
              intervalRef.current = setInterval(() => {
                const t = playerRef.current?.getCurrentTime?.()
                if (t != null) setCurrentTime(t)
              }, 200)
            } else {
              clearInterval(intervalRef.current)
              setIsPlaying(false)
              const t = playerRef.current?.getCurrentTime?.()
              if (t != null) setCurrentTime(t)
            }
          },
        },
      })
    }

    if (apiReady) {
      initPlayer()
    } else {
      pendingInits.push(initPlayer)
      loadAPI()
    }

    return () => {
      cancelled = true
      const idx = pendingInits.indexOf(initPlayer)
      if (idx !== -1) pendingInits.splice(idx, 1)
      destroyPlayer()
      setIsReady(false)
      setIsPlaying(false)
      setCurrentTime(0)
      setDuration(0)
      setPlayerError(null)
    }
  }, [containerId, videoId])

  const seekTo = useCallback((s) => playerRef.current?.seekTo(s, true), [])

  const togglePlay = useCallback(() => {
    if (!playerRef.current) return
    const state = playerRef.current.getPlayerState?.()
    if (state === window.YT?.PlayerState?.PLAYING) {
      playerRef.current.pauseVideo()
    } else {
      playerRef.current.playVideo()
    }
  }, [])

  return { isReady, isPlaying, currentTime, duration, playerError, seekTo, togglePlay }
}
