import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, FileText, Layers, X } from 'lucide-react'
import type { ProjectCaseStudy } from '../data/portfolio'
import type { LiveGitHubStats } from '../hooks/useGitHubStats'
import { ArchitectureDiagram } from './ArchitectureDiagram'

interface CaseStudyDialogProps {
  project: ProjectCaseStudy | null
  githubStats: LiveGitHubStats
  onClose: () => void
}

export function CaseStudyDialog({ project, githubStats, onClose }: CaseStudyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [tabState, setTabState] = useState<{
    projectId: string | null
    tab: 'overview' | 'readme'
  }>({ projectId: null, tab: 'overview' })

  const activeTab: 'overview' | 'readme' =
    project && tabState.projectId === project.id ? tabState.tab : 'overview'

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (project) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [project])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }

    let pressedOutside = false
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e)
    }
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close()
      pressedOutside = false
    }

    dialog.addEventListener('pointerdown', onDown)
    dialog.addEventListener('pointerup', onUp)
    return () => {
      dialog.removeEventListener('pointerdown', onDown)
      dialog.removeEventListener('pointerup', onUp)
    }
  }, [])

  const stars =
    project?.repoName && githubStats.repoMeta[project.repoName]
      ? githubStats.repoMeta[project.repoName].stars
      : project?.stars

  const updated =
    project?.repoName && githubStats.repoMeta[project.repoName]?.updatedAt
      ? githubStats.repoMeta[project.repoName].updatedAt
      : project?.updatedAt

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="case-study-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = ''
        onClose()
      }}
      className="portfolio-dialog w-[min(94vw,49rem)]"
    >
      {project && (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-line-strong px-6 py-5 sm:px-8">
            <div className="min-w-0">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-subtle">
                <span className="text-accent">{project.index}</span> · {project.category}
                {project.repoUrl && typeof stars === 'number'
                  ? ` · ★ ${stars}`
                  : ' · Private Study'}
                {updated ? ` · ${updated}` : ''}
              </p>
              <h1
                id="case-study-title"
                className="mt-1.5 font-serif text-3xl leading-[1.06] tracking-[-0.02em] text-ink sm:text-[2.3rem]"
              >
                {project.title}
              </h1>
              <p className="mt-1 text-sm text-muted">{project.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close case study"
              autoFocus
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-line-strong text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {project.readmeExcerpt && (
            <div className="flex items-center gap-6 border-b border-line px-6 py-2.5 sm:px-8">
              <button
                type="button"
                onClick={() => setTabState({ projectId: project.id, tab: 'overview' })}
                className={`inline-flex items-center gap-1.5 border-b pb-1 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                  activeTab === 'overview'
                    ? 'border-accent text-ink'
                    : 'border-transparent text-subtle hover:text-ink'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Architecture Notes
              </button>
              <button
                type="button"
                onClick={() => setTabState({ projectId: project.id, tab: 'readme' })}
                className={`inline-flex items-center gap-1.5 border-b pb-1 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                  activeTab === 'readme'
                    ? 'border-accent text-ink'
                    : 'border-transparent text-subtle hover:text-ink'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                README Excerpt
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 space-y-7">
            {activeTab === 'overview' ? (
              <>
                {project.architectureKind !== 'none' && (
                  <ArchitectureDiagram kind={project.architectureKind} animateDraw={false} />
                )}

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent">
                      The Problem
                    </h2>
                    <p className="mt-2 text-sm leading-[1.7] text-muted">
                      {project.caseStudy.problem}
                    </p>
                  </div>

                  <div>
                    <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent">
                      Architecture
                    </h2>
                    <p className="mt-2 text-sm leading-[1.7] text-muted">
                      {project.caseStudy.architecture}
                    </p>
                  </div>
                </div>

                <div className="border-t border-line pt-6">
                  <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-subtle">
                    Key Engineering Decisions
                  </h2>
                  <ul className="mt-3 space-y-2.5">
                    {project.caseStudy.decisions.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-[1.68] text-muted"
                      >
                        <span className="mt-2.5 h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-line pt-6">
                  <h2 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-gold">
                    Testing, Edge Cases &amp; Outcome
                  </h2>
                  <ul className="mt-3 space-y-2.5">
                    {project.caseStudy.testingAndImpact.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-[1.68] text-muted"
                      >
                        <span className="mt-2.5 h-px w-3 shrink-0 bg-gold" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-line pt-5">
                  <p className="font-mono text-[11px] leading-relaxed text-subtle">
                    <span className="uppercase tracking-[0.1em] text-ink">Stack — </span>
                    {project.techStack.join('  ·  ')}
                  </p>
                </div>
              </>
            ) : (
              <div className="space-y-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-subtle">
                  {project.repoName} / README.md
                </p>
                <div className="border border-line-strong bg-surface-elevated p-5 font-mono text-xs leading-relaxed text-ink/90 whitespace-pre-wrap">
                  {project.readmeExcerpt}
                </div>
                <ul className="space-y-2">
                  {project.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-3 text-sm text-muted">
                      <span className="mt-2.5 h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line-strong px-6 py-4 sm:px-8">
            <div className="flex flex-wrap items-center gap-5">
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.08em] text-canvas transition-colors hover:bg-accent"
                >
                  View GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ink-link-static inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-accent"
                >
                  Open Live Demo
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="font-mono text-[11px] uppercase tracking-[0.1em] text-subtle transition-colors hover:text-ink cursor-pointer"
            >
              Close (Esc)
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}
