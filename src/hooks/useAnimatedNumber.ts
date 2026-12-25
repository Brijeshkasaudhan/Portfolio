import { useEffect, useRef, useState } from 'react'

export function useAnimatedNumber(target: number | null, duration = 650): number | null {
  const [display, setDisplay] = useState<number | null>(target)
  const prevRef = useRef<number>(target ?? 0)

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (target === null || prefersReduced) {
      if (target !== null) prevRef.current = target
      return
    }

    const startVal = prevRef.current
    if (startVal === target) return

    let rafId = 0
    const startTime = performance.now()
    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(startVal + (target - startVal) * eased)
      setDisplay(next)
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        prevRef.current = target
      }
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, duration, prefersReduced])

  if (target === null || prefersReduced) return target
  return display ?? target
}
