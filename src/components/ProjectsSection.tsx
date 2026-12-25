import { type PointerEvent as ReactPointerEvent, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react'
import {
  ALL_PROJECTS,
  ARCHIVE_REPOS,
  type ProjectCaseStudy,
  type ProjectCategory,
} from '../data/portfolio'
import type { LiveGitHubStats } from '../hooks/useGitHubStats'
import { ArchitectureDiagram } from './ArchitectureDiagram'
import { HairlineRule } from './MotionPrimitives'
import { EDITORIAL_EASE } from './motion'

type FilterOption = 'All' | ProjectCategory

const FILTER_OPTIONS: FilterOption[] = ['All', 'AI & RAG', 'Full-Stack', 'IoT & Systems']

interface ProjectsSectionProps {
  githubStats: LiveGitHubStats
  onSelectProject: (project: ProjectCaseStudy) => void
}

export function ProjectsSection({ githubStats, onSelectProject }: ProjectsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All')
  const [showArchive, setShowArchive] = useState(false)
  const [hoveredProject, setHoveredProject] = useState<ProjectCaseStudy | null>(null)

  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const previewX = useSpring(cursorX, { stiffness: 260, damping: 28, mass: 0.4 })
  const previewY = useSpring(cursorY, { stiffness: 260, damping: 28, mass: 0.4 })

  const handleLedgerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    cursorX.set(e.clientX + 28)
    cursorY.set(e.clientY - 78)
  }

  const handleRowEnter = (e: ReactPointerEvent<HTMLElement>, project: ProjectCaseStudy) => {
    if (e.pointerType === 'mouse' && !hoveredProject) {
      const tx = e.clientX + 28
      const ty = e.clientY - 78
      cursorX.jump(tx)
      cursorY.jump(ty)
      previewX.jump(tx)
      previewY.jump(ty)
    }
    setHoveredProject(project)
  }

  const filtered =
    activeFilter === 'All'
      ? ALL_PROJECTS
      : ALL_PROJECTS.filter((p) => p.category === activeFilter)

  const flagship = filtered.filter((p) => p.featured)
  const secondary = filtered.filter((p) => !p.featured)

  const getRepoStars = (project: ProjectCaseStudy): number | undefined => {
    if (project.repoName && githubStats.repoMeta[project.repoName]) {
      return githubStats.repoMeta[project.repoName].stars
    }
    return project.stars
  }

  const getRepoUpdated = (project: ProjectCaseStudy): string | undefined => {
    if (project.repoName && githubStats.repoMeta[project.repoName]?.updatedAt) {
      return githubStats.repoMeta[project.repoName].updatedAt
    }
    return project.updatedAt
  }

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="border-b border-line-strong py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header + Underline Filter Tabs */}
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
              01 — Selected Work
            </p>
            <h2
              id="work-heading"
              className="mt-3 font-serif text-[clamp(2.5rem,5.5vw,4.1rem)] font-normal leading-[1] tracking-[-0.025em] text-ink"
            >
              Built &amp; <span className="italic text-accent">shipped</span> systems
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by domain"
            className="flex flex-wrap items-center gap-6 border-b border-line pb-2"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = activeFilter === option
              return (
                <button
                  key={option}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveFilter(option)}
                  className={`relative pb-2 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                    active ? 'text-ink' : 'text-subtle hover:text-ink'
                  }`}
                >
                  <span>{option}</span>
                  {active && (
                    <motion.span
                      layoutId="work-tab-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-0 -bottom-[9px] h-[2px] bg-accent"
                      aria-hidden="true"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Flagship Case Studies — Alternating Magazine Spreads */}
        <AnimatePresence mode="popLayout">
          {flagship.length > 0 && (
            <div className="mt-10 space-y-14 sm:mt-14 sm:space-y-20">
              {flagship.map((project, idx) => {
                const stars = getRepoStars(project)
                const reverse = idx % 2 === 1
                return (
                  <motion.article
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.18 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.62, ease: EDITORIAL_EASE }}
                  >
                    <HairlineRule className="mb-8 sm:mb-12" />

                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                      {/* Copy Column */}
                      <div className={`lg:col-span-5 ${reverse ? 'lg:order-2' : ''}`}>
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="font-serif text-5xl italic leading-none text-accent sm:text-6xl">
                            {project.index}
                          </span>
                          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-subtle">
                            {project.category}
                            {project.repoUrl && typeof stars === 'number'
                              ? ` · ★ ${stars}`
                              : ' · Private Study'}
                          </span>
                        </div>

                        <h3 className="mt-5 font-serif text-3xl leading-[1.08] tracking-[-0.02em] text-ink sm:text-[2.45rem]">
                          {project.title}
                        </h3>
                        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                          {project.subtitle}
                        </p>

                        <p className="mt-5 text-[15px] leading-[1.72] text-muted">
                          {project.summary}
                        </p>

                        <p className="mt-5 font-mono text-[11px] leading-relaxed text-subtle">
                          {project.techStack.join('  ·  ')}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-6">
                          <button
                            type="button"
                            onClick={() => onSelectProject(project)}
                            className="group inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
                          >
                            <span>Read case study</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </button>

                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="ink-link font-mono text-xs text-muted hover:text-ink"
                            >
                              GitHub source
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Draftsman Schematic Column */}
                      <div className={`lg:col-span-7 ${reverse ? 'lg:order-1' : ''}`}>
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="group block w-full text-left transition-transform duration-500 hover:-translate-y-1 cursor-pointer"
                          aria-label={`Open ${project.title} architecture case study`}
                        >
                          <ArchitectureDiagram kind={project.architectureKind} />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </div>
          )}
        </AnimatePresence>

        {/* Secondary Open-Source Index Ledger */}
        {secondary.length > 0 && (
          <div className="mt-24">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                Index of Shipped Repositories ({secondary.length})
              </h3>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-subtle">
                Synced from github.com/Brijeshkasaudhan
              </span>
            </div>

            <HairlineRule />

            <div
              className="divide-y divide-line border-b border-line"
              onPointerMove={handleLedgerMove}
              onPointerLeave={() => setHoveredProject(null)}
            >
              {secondary.map((project) => {
                const stars = getRepoStars(project)
                const updated = getRepoUpdated(project)
                const isHovered = hoveredProject?.id === project.id
                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                    onPointerEnter={(e) => handleRowEnter(e, project)}
                    className={`group relative transition-colors duration-300 ${
                      isHovered ? 'bg-surface-elevated/70' : ''
                    }`}
                  >
                    <div className="grid items-center gap-4 px-2 py-6 sm:grid-cols-12 sm:px-4">
                      <span className="font-mono text-[11px] text-subtle tabular-nums sm:col-span-1">
                        {project.index}
                      </span>

                      <div className="sm:col-span-4">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="text-left font-serif text-[1.72rem] leading-tight tracking-[-0.004em] text-ink transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-accent cursor-pointer"
                        >
                          {project.title}
                        </button>
                        <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-subtle">
                          {project.category}
                          {typeof stars === 'number' && stars > 0 ? ` · ★ ${stars}` : ''}
                        </p>
                      </div>

                      <div className="sm:col-span-4">
                        <p className="text-[13.5px] leading-relaxed text-muted">
                          {project.subtitle}
                        </p>
                        <p className="mt-1 font-mono text-[10.5px] text-subtle">
                          {project.techStack.slice(0, 4).join(' · ')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 sm:col-span-3 sm:justify-end">
                        {updated && (
                          <span className="hidden font-mono text-[11px] tabular-nums text-subtle xl:inline">
                            {updated}
                          </span>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ink-link font-mono text-[11px] uppercase tracking-wider text-accent"
                          >
                            Live ↗
                          </a>
                        )}
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ink-link font-mono text-[11px] uppercase tracking-wider text-muted hover:text-ink"
                          >
                            Code ↗
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          aria-label={`Open ${project.title} case study`}
                          className="inline-flex h-8 w-8 items-center justify-center border border-line-strong text-ink transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-canvas cursor-pointer"
                        >
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </div>
          </div>
        )}

        {/* Collapsible Archive Ledger */}
        <div className="mt-14 border-t border-b border-line">
          <button
            type="button"
            onClick={() => setShowArchive((v) => !v)}
            aria-expanded={showArchive}
            aria-controls="oss-archive-panel"
            className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-accent cursor-pointer"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
              Additional Archive &amp; DSA Practice{' '}
              <span className="text-subtle">({ARCHIVE_REPOS.length} repositories)</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-subtle transition-transform duration-300 ${
                showArchive ? 'rotate-180 text-accent' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence>
            {showArchive && (
              <motion.div
                id="oss-archive-panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                className="overflow-hidden"
              >
                <div className="overflow-x-auto border-t border-line pb-4 pt-2">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">
                      <tr>
                        <th className="py-2.5 pr-4 font-normal">Repository</th>
                        <th className="px-4 py-2.5 font-normal">Notes</th>
                        <th className="px-4 py-2.5 font-normal">Language</th>
                        <th className="px-4 py-2.5 text-right font-normal">Stars</th>
                        <th className="py-2.5 pl-4 text-right font-normal">Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {ARCHIVE_REPOS.map((repo) => {
                        const liveStars = githubStats.repoMeta[repo.name]?.stars ?? repo.stars
                        return (
                          <tr key={repo.name} className="transition-colors hover:bg-surface-elevated/45">
                            <td className="py-3 pr-4 font-mono text-xs font-medium text-ink">
                              {repo.name}
                            </td>
                            <td className="px-4 py-3 text-[13px] text-muted">
                              {repo.description}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-subtle">
                              {repo.language}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-[11px] tabular-nums text-muted">
                              ★ {liveStars}
                            </td>
                            <td className="py-3 pl-4 text-right font-mono text-[11px]">
                              <div className="inline-flex items-center gap-3">
                                {repo.liveUrl && (
                                  <a
                                    href={repo.liveUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="ink-link text-accent"
                                  >
                                    Live ↗
                                  </a>
                                )}
                                <a
                                  href={repo.repoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="ink-link text-muted hover:text-ink"
                                >
                                  Source ↗
                                </a>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {/* Signature Cursor-Tracked Floating Project Preview (desktop mouse only) */}
        <AnimatePresence>
          {hoveredProject && (
            <motion.div
              key="ledger-float-preview"
              style={{ x: previewX, y: previewY }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
              aria-hidden="true"
              className="pointer-events-none fixed left-0 top-0 z-50 hidden w-72 border border-accent-border bg-surface p-4 shadow-2xl lg:block"
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
                <span>{hoveredProject.index} · {hoveredProject.category}</span>
                {hoveredProject.liveUrl && <span>Live ↗</span>}
              </div>
              <p className="mt-1.5 font-serif text-xl leading-tight text-ink">
                {hoveredProject.title}
              </p>
              <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted">
                {hoveredProject.summary}
              </p>
              <p className="mt-3 border-t border-line pt-2 font-mono text-[10px] text-subtle">
                {hoveredProject.techStack.slice(0, 4).join(' · ')}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
