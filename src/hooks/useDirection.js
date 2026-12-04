import { useCallback, useEffect, useState } from 'react'

function getInitialDirection() {
  if (typeof document === 'undefined') return 'ltr'
  return document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr'
}

/**
 * Direction system for the bilingual design. Components are written with
 * logical properties, so switching direction is a single document-level
 * change rather than a separate Arabic component tree.
 */
export function useDirection() {
  const [direction, setDirection] = useState(getInitialDirection)

  useEffect(() => {
    const root = document.documentElement
    root.dir = direction
    root.lang = direction === 'rtl' ? 'ar' : 'en'
  }, [direction])

  const toggleDirection = useCallback(() => {
    setDirection((current) => (current === 'rtl' ? 'ltr' : 'rtl'))
  }, [])

  return { direction, setDirection, toggleDirection }
}
