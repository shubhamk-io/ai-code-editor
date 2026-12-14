import { useEffect, useRef, useState } from 'react'

/**
 * Custom hook for horizontally resizing the right-side AI Chat panel.
 * Returns '100%' on mobile (<768px), adjustable px width on md+ screens,
 * and calls onClose if dragged all the way shut to the right.
 */
export const useAiChatAdjustable = ({
  defaultWidth = 320,
  minWidth = 220,
  closeThreshold = 110,
  maxWidth = 560,
  maxRatio = 0.5,
  onClose,
} = {}) => {
  const getMaxWidth = () =>
    typeof window !== 'undefined'
      ? Math.max(minWidth + 40, Math.min(maxWidth, Math.floor(window.innerWidth * maxRatio)))
      : maxWidth

  const clampWidth = (next, min = minWidth) =>
    Math.min(getMaxWidth(), Math.max(min, next))

  const [width, setWidth] = useState(() => clampWidth(defaultWidth))
  const [isResizing, setIsResizing] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const latestWidthRef = useRef(width)
  const cleanupRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const handleWindowResize = () => {
      const desktop = window.innerWidth >= 768
      setIsDesktop(desktop)
      if (desktop) {
        setWidth((prev) => {
          const clamped = clampWidth(prev)
          latestWidthRef.current = clamped
          return clamped
        })
      }
    }
    window.addEventListener('resize', handleWindowResize)
    return () => {
      window.removeEventListener('resize', handleWindowResize)
      cleanupRef.current?.()
    }
  }, [])

  const handleResizeStart = (e) => {
    if (!isDesktop) return
    e.preventDefault()
    setIsResizing(true)
    const startX = e.clientX
    const startW = latestWidthRef.current
    document.body.style.userSelect = 'none'

    const stopListeners = () => {
      setIsResizing(false)
      document.body.style.userSelect = ''
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      cleanupRef.current = null
    }

    const onMove = (ev) => {
      const raw = startW + (startX - ev.clientX)
      if (onCloseRef.current && raw <= closeThreshold) {
        stopListeners()
        onCloseRef.current()
        return
      }
      const next = clampWidth(raw, onCloseRef.current ? closeThreshold : minWidth)
      latestWidthRef.current = next
      setWidth(next)
    }

    const onUp = () => {
      stopListeners()
      if (onCloseRef.current && latestWidthRef.current < minWidth) {
        onCloseRef.current()
      }
    }

    cleanupRef.current = stopListeners
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  return {
    aiChatWidth: isDesktop ? width : '100%',
    isDesktop,
    isResizing,
    handleResizeStart,
  }
}
