import { useEffect, useRef, useState } from 'react'

/**
 * Custom hook for horizontally resizing the Explorer sidebar.
 * Returns full width ('100%') on mobile (<768px) and adjustable px width on md+ screens.
 */
export const useSidebarAdjustable = ({
  defaultWidth = 288,
  minWidth = 180,
  maxWidth = 500,
} = {}) => {
  const [width, setWidth] = useState(defaultWidth)
  const [isResizing, setIsResizing] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const cleanupRef = useRef(null)

  const clampWidth = (next) => {
    const viewportMax =
      typeof window !== 'undefined'
        ? Math.max(minWidth, Math.min(maxWidth, Math.floor(window.innerWidth * 0.5)))
        : maxWidth
    return Math.min(viewportMax, Math.max(minWidth, next))
  }

  useEffect(() => {
    const handleWindowResize = () => {
      const desktop = window.innerWidth >= 768
      setIsDesktop(desktop)
      if (desktop) {
        setWidth((prev) => clampWidth(prev))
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
    const startW = width
    document.body.style.userSelect = 'none'

    const onMove = (ev) => {
      setWidth(clampWidth(startW + (ev.clientX - startX)))
    }

    const onUp = () => {
      setIsResizing(false)
      document.body.style.userSelect = ''
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      cleanupRef.current = null
    }

    cleanupRef.current = onUp
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  return {
    sidebarWidth: isDesktop ? width : '100%',
    isDesktop,
    isResizing,
    handleResizeStart,
  }
}
