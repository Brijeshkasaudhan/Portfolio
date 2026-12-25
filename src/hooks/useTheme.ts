import { useCallback, useEffect, useState } from 'react'

export type ThemePreference = 'dark' | 'light' | 'system'
export type ResolvedTheme = 'dark' | 'light'

const STORAGE_KEY = 'bk-theme'

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

function readStoredPreference(): ThemePreference {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  } catch {
    // Storage unavailable
  }
  return 'dark'
}

function syncMeta(pref: ThemePreference) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  if (!meta) return
  meta.content = pref === 'system' ? 'light dark' : pref

  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor) {
    const resolved = pref === 'system' ? getSystemTheme() : pref
    themeColor.content = resolved === 'light' ? '#f5f3ee' : '#0f1115'
  }
}

export function useTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(readStoredPreference)
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme)

  const resolvedTheme: ResolvedTheme = preference === 'system' ? systemTheme : preference

  const applyWithTransition = useCallback((next: ThemePreference, origin?: { x: number; y: number }) => {
    const commit = () => {
      setPreferenceState(next)
      syncMeta(next)
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Ignore write error
      }
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> }
    }

    if (!doc.startViewTransition || reduced || !origin) {
      commit()
      return
    }

    const maxRadius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    )

    const vt = doc.startViewTransition(commit)
    void vt.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${origin.x}px ${origin.y}px)`,
              `circle(${maxRadius}px at ${origin.x}px ${origin.y}px)`,
            ],
          },
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        )
      })
      .catch(() => {
        // Gracefully ignore interrupted transitions
      })
  }, [])

  const setPreference = useCallback(
    (next: ThemePreference) => {
      applyWithTransition(next)
    },
    [applyWithTransition],
  )

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      applyWithTransition(resolvedTheme === 'dark' ? 'light' : 'dark', origin)
    },
    [resolvedTheme, applyWithTransition],
  )

  useEffect(() => {
    syncMeta(preference)
  }, [preference, systemTheme])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => setSystemTheme(mq.matches ? 'light' : 'dark')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return
      const next: ThemePreference =
        e.newValue === 'light' || e.newValue === 'dark' || e.newValue === 'system'
          ? e.newValue
          : 'dark'
      setPreferenceState(next)
      syncMeta(next)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return { preference, resolvedTheme, setPreference, toggleTheme }
}
