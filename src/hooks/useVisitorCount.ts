import { useEffect, useState } from 'react'
import { PROFILE } from '../data/portfolio'

export type VisitorStatus = 'loading' | 'live' | 'cached' | 'unavailable'

interface VisitorState {
  count: number | null
  status: VisitorStatus
  isNewSession: boolean
}

const SESSION_FLAG_KEY = 'bk_portfolio_session_counted_v1'
const CACHE_KEY = 'bk_portfolio_visitor_cache_v1'

function parseNumericCount(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0) return Math.floor(raw)
  if (typeof raw === 'string' && raw.trim() !== '') {
    const normalized = raw.replaceAll(',', '').trim()
    const parsed = Number(normalized)
    if (Number.isFinite(parsed) && parsed >= 0) return Math.floor(parsed)
  }
  return null
}

function readCachedCount(): number | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? parseNumericCount(raw) : null
  } catch {
    return null
  }
}

function writeCachedCount(value: number) {
  try {
    localStorage.setItem(CACHE_KEY, String(value))
  } catch {
    // Ignore storage errors
  }
}

/**
 * Tracks total portfolio visits via a zero-auth, CORS-enabled JSON counter API.
 * - Increments once per browser session (sessionStorage guard avoids reload inflation).
 * - Falls back gracefully to cached count if offline or blocked by privacy extensions.
 * - Supports optional VITE_GOATCOUNTER_CODE or VITE_COUNTER_API_URL overrides.
 */
export function useVisitorCount(): VisitorState {
  const [state, setState] = useState<VisitorState>(() => {
    const cached = readCachedCount()
    return {
      count: cached,
      status: cached !== null ? 'cached' : 'loading',
      isNewSession: false,
    }
  })

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 7000)

    const run = async () => {
      const goatCode = import.meta.env.VITE_GOATCOUNTER_CODE as string | undefined
      if (goatCode) {
        try {
          const res = await fetch(`https://${goatCode}.goatcounter.com/counter/TOTAL.json`, {
            signal: controller.signal,
            cache: 'no-store',
          })
          if (!res.ok) throw new Error('GoatCounter unavailable')
          const data = (await res.json()) as { count?: string | number }
          const parsed = parseNumericCount(data.count)
          if (parsed === null) throw new Error('Invalid count payload')
          writeCachedCount(parsed)
          if (!cancelled) {
            setState({ count: parsed, status: 'live', isNewSession: false })
          }
          return
        } catch {
          // Fall through to cached state
          if (!cancelled) {
            const cached = readCachedCount()
            setState({
              count: cached,
              status: cached !== null ? 'cached' : 'unavailable',
              isNewSession: false,
            })
          }
          return
        }
      }

      const { endpointBase, key } = PROFILE.visitorCounter
      const base = endpointBase.replace(/\/$/, '')

      let alreadyCounted: boolean
      try {
        alreadyCounted = sessionStorage.getItem(SESSION_FLAG_KEY) === '1'
      } catch {
        alreadyCounted = false
      }

      const fetchCounter = async (action: 'hit' | 'get'): Promise<number | null> => {
        const res = await fetch(`${base}/${action}/${encodeURIComponent(key)}`, {
          signal: controller.signal,
          cache: 'no-store',
        })
        if (res.status === 404 && action === 'get') {
          return null
        }
        if (!res.ok) {
          throw new Error(`Counter HTTP ${res.status}`)
        }
        const data = (await res.json()) as { value?: number | string; count?: number | string }
        return parseNumericCount(data.value ?? data.count)
      }

      try {
        let value: number | null = null
        let incremented = false

        if (!alreadyCounted) {
          value = await fetchCounter('hit')
          incremented = value !== null
          if (incremented) {
            try {
              sessionStorage.setItem(SESSION_FLAG_KEY, '1')
            } catch {
              // Ignore sessionStorage restrictions
            }
          }
        } else {
          value = await fetchCounter('get')
          if (value === null) {
            // Key has not been initialized remotely yet
            value = await fetchCounter('hit')
            incremented = value !== null
          }
        }

        if (value === null) throw new Error('Empty counter response')

        writeCachedCount(value)
        if (!cancelled) {
          setState({ count: value, status: 'live', isNewSession: incremented })
        }
      } catch {
        if (!cancelled) {
          const cached = readCachedCount()
          setState({
            count: cached,
            status: cached !== null ? 'cached' : 'unavailable',
            isNewSession: false,
          })
        }
      }
    }

    void run().finally(() => window.clearTimeout(timeoutId))

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [])

  return state
}
