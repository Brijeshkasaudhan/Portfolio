import { useEffect, useState } from 'react'
import { PROFILE } from '../data/portfolio'

export interface LiveGitHubStats {
  publicRepos: number
  totalStars: number
  followers: number
  repoMeta: Record<
    string,
    { stars: number; language: string | null; updatedAt: string; liveUrl?: string }
  >
  isLive: boolean
}

const CACHE_KEY = 'bk_github_stats_cache_v1'
const CACHE_TTL_MS = 1000 * 60 * 30 // 30 minutes to stay friendly to unauthenticated API limits

interface CachedStats extends LiveGitHubStats {
  fetchedAt: number
}

interface RawRepo {
  name: string
  stargazers_count: number
  language: string | null
  pushed_at: string
  homepage: string | null
}

interface RawUser {
  public_repos: number
  followers: number
}

const INITIAL_STATS: LiveGitHubStats = {
  publicRepos: PROFILE.githubSnapshot.publicRepos,
  totalStars: PROFILE.githubSnapshot.totalStars,
  followers: PROFILE.githubSnapshot.followers,
  repoMeta: {},
  isLive: false,
}

export function useGitHubStats(): LiveGitHubStats {
  const [stats, setStats] = useState<LiveGitHubStats>(() => {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY)
      if (!raw) return INITIAL_STATS
      const parsed = JSON.parse(raw) as CachedStats
      if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS) {
        return {
          publicRepos: parsed.publicRepos,
          totalStars: parsed.totalStars,
          followers: parsed.followers,
          repoMeta: parsed.repoMeta ?? {},
          isLive: true,
        }
      }
    } catch {
      // Ignore cache read failures
    }
    return INITIAL_STATS
  })

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as CachedStats
        if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS) return
      }
    } catch {
      // Proceed to fetch
    }

    let cancelled = false
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 7000)

    const hydrate = async () => {
      try {
        const headers = { Accept: 'application/vnd.github+json' }
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${PROFILE.githubUsername}`, {
            headers,
            signal: controller.signal,
          }),
          fetch(
            `https://api.github.com/users/${PROFILE.githubUsername}/repos?sort=updated&per_page=100`,
            { headers, signal: controller.signal },
          ),
        ])
        if (!userRes.ok || !reposRes.ok) return

        const user = (await userRes.json()) as RawUser
        const repos = (await reposRes.json()) as RawRepo[]
        if (!Array.isArray(repos)) return

        const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0)
        const repoMeta: LiveGitHubStats['repoMeta'] = {}
        for (const repo of repos) {
          repoMeta[repo.name] = {
            stars: repo.stargazers_count || 0,
            language: repo.language,
            updatedAt: repo.pushed_at ? repo.pushed_at.slice(0, 7) : '',
            liveUrl:
              repo.homepage && !repo.homepage.includes('github.com') ? repo.homepage : undefined,
          }
        }

        const next: LiveGitHubStats = {
          publicRepos: user.public_repos ?? PROFILE.githubSnapshot.publicRepos,
          totalStars,
          followers: user.followers ?? PROFILE.githubSnapshot.followers,
          repoMeta,
          isLive: true,
        }

        try {
          const payload: CachedStats = { ...next, fetchedAt: Date.now() }
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload))
        } catch {
          // Ignore storage write issues
        }

        if (!cancelled) setStats(next)
      } catch {
        // Silently keep build-time snapshot
      }
    }

    void hydrate().finally(() => window.clearTimeout(timeoutId))

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [])

  return stats
}
