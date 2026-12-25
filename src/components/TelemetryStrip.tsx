import { motion } from 'framer-motion'
import { PROFILE } from '../data/portfolio'
import type { LiveGitHubStats } from '../hooks/useGitHubStats'
import type { VisitorStatus } from '../hooks/useVisitorCount'
import { useAnimatedNumber } from '../hooks/useAnimatedNumber'
import { EDITORIAL_EASE } from './motion'

interface TelemetryStripProps {
  githubStats: LiveGitHubStats
  visitorCount: number | null
  visitorStatus: VisitorStatus
}

export function TelemetryStrip({
  githubStats,
  visitorCount,
  visitorStatus,
}: TelemetryStripProps) {
  const animatedViews = useAnimatedNumber(visitorCount, 850)
  const animatedRepos = useAnimatedNumber(githubStats.publicRepos, 700)
  const animatedStars = useAnimatedNumber(githubStats.totalStars, 750)

  const displayViews =
    animatedViews !== null
      ? animatedViews.toLocaleString('en-IN')
      : visitorStatus === 'loading'
        ? '···'
        : '—'

  const items = [
    {
      index: 'I',
      label: 'Portfolio Views',
      value: displayViews,
      note:
        visitorStatus === 'live'
          ? 'Live visitor count'
          : visitorStatus === 'cached'
            ? 'Cached locally'
            : 'Offline fallback',
      highlight: true,
    },
    {
      index: 'II',
      label: 'Public Repositories',
      value: String(animatedRepos ?? githubStats.publicRepos),
      note: `${PROFILE.githubSnapshot.liveDeployments} live demos`,
      highlight: false,
    },
    {
      index: 'III',
      label: 'GitHub Stars',
      value: String(animatedStars ?? githubStats.totalStars),
      note: githubStats.isLive ? 'Synced live' : 'Snapshot total',
      highlight: false,
    },
    {
      index: 'IV',
      label: 'B.Tech (Hons.) CGPA',
      value: '8.28',
      note: 'CSE · Cyber Security',
      highlight: false,
    },
  ]

  return (
    <section aria-label="Portfolio figures" className="border-t border-b border-line-strong">
      <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-line md:grid-cols-4 md:divide-y-0">
        {items.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, delay: idx * 0.06, ease: EDITORIAL_EASE }}
            className="px-5 py-7 sm:px-8 sm:py-8"
          >
            <div className="flex items-baseline justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-subtle">
              <span>{item.label}</span>
              <span className="italic">{item.index}</span>
            </div>
            <p
              className={`mt-2.5 font-serif text-4xl leading-none tracking-[-0.025em] tabular-nums sm:text-[2.85rem] ${
                item.highlight ? 'text-accent' : 'text-ink'
              }`}
            >
              {item.value}
            </p>
            <p className="mt-2 font-mono text-[11px] text-muted">{item.note}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
