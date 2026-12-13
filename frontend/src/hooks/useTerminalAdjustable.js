import { useEffect, useRef, useState } from 'react'

/**
 * Custom hook for vertically resizing the BottomPanel (terminal).
 * Clamps height responsively to viewport height and closes panel if dragged all the way down.
 */
export const useTerminalAdjustable = ({
  defaultHeight = 256,
  minHeight = 100,
  closeThreshold = 55,
  maxRatio = 0.7,
  onClose,
} = {}) => {
  const getMaxHeight = () =>
    typeof window !== 'undefined'
      ? Math.max(minHeight + 40, Math.floor(window.innerHeight * maxRatio))
      : 550

  const clampHeight = (next, min = minHeight) =>
    Math.min(getMaxHeight(), Math.max(min, next))

  const [height, setHeight] = useState(() => clampHeight(defaultHeight))
  const [isResizing, setIsResizing] = useState(false)
  const latestHeightRef = useRef(height)
  const cleanupRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const handleWindowResize = () => {
      setHeight((prev) => {
        const clamped = clampHeight(prev)
        latestHeightRef.current = clamped
        return clamped
      })
    }
    window.addEventListener('resize', handleWindowResize)
    return () => {
      window.removeEventListener('resize', handleWindowResize)
      cleanupRef.current?.()
    }
  }, [])

  const handleResizeStart = (e) => {
    e.preventDefault()
    setIsResizing(true)
    const startY = e.clientY
    const startH = latestHeightRef.current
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
      const raw = startH + (startY - ev.clientY)
      if (onCloseRef.current && raw <= closeThreshold) {
        stopListeners()
        onCloseRef.current()
        return
      }
      const next = clampHeight(raw, onCloseRef.current ? closeThreshold : minHeight)
      latestHeightRef.current = next
      setHeight(next)
    }

    const onUp = () => {
      stopListeners()
      if (onCloseRef.current && latestHeightRef.current < minHeight) {
        onCloseRef.current()
      }
    }

    cleanupRef.current = stopListeners
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  return {
    terminalHeight: height,
    isResizing,
    handleResizeStart,
  }
}
