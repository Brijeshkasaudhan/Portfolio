import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Copy, Download, Eye, Monitor, Moon, Phone, Search, Sun, X } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'
import { ALL_PROJECTS, PROFILE, type ProjectCaseStudy } from '../data/portfolio'
import type { ResolvedTheme, ThemePreference } from '../hooks/useTheme'

interface CommandItem {
  id: string
  group: 'Navigation' | 'Case Studies' | 'Actions' | 'External'
  label: string
  hint?: string
  keywords: string
  icon: typeof ArrowRight
  run: () => void
}

interface CommandPaletteProps {
  open: boolean
  resolvedTheme: ResolvedTheme
  onClose: () => void
  onSelectProject: (project: ProjectCaseStudy) => void
  onPreviewResume: () => void
  onCopyEmail: () => void
  onCopyPhone: () => void
  onSetTheme: (pref: ThemePreference) => void
}

export function CommandPalette({
  open,
  resolvedTheme,
  onClose,
  onSelectProject,
  onPreviewResume,
  onCopyEmail,
  onCopyPhone,
  onSetTheme,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const commands = useMemo<CommandItem[]>(() => {
    const goTo = (hash: string) => {
      onClose()
      requestAnimationFrame(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
      })
    }

    const nav: CommandItem[] = [
      { id: 'nav-top', group: 'Navigation', label: 'Overview', hint: '00', keywords: 'home hero top', icon: ArrowRight, run: () => goTo('#top') },
      { id: 'nav-work', group: 'Navigation', label: 'Selected Work', hint: '01', keywords: 'projects case studies work', icon: ArrowRight, run: () => goTo('#work') },
      { id: 'nav-exp', group: 'Navigation', label: 'About & Experience', hint: '02', keywords: 'internships mobiloitte brain mentors iit education', icon: ArrowRight, run: () => goTo('#experience') },
      { id: 'nav-stack', group: 'Navigation', label: 'Technical Repertoire', hint: '03', keywords: 'skills stack rag sql python react', icon: ArrowRight, run: () => goTo('#stack') },
      { id: 'nav-contact', group: 'Navigation', label: 'Correspondence', hint: '04', keywords: 'contact email hire phone', icon: ArrowRight, run: () => goTo('#contact') },
    ]

    const projects: CommandItem[] = ALL_PROJECTS.map((project) => ({
      id: `proj-${project.id}`,
      group: 'Case Studies',
      label: project.title,
      hint: project.index,
      keywords: `${project.title} ${project.subtitle} ${project.category} ${project.techStack.join(' ')}`,
      icon: ArrowRight,
      run: () => {
        onClose()
        onSelectProject(project)
      },
    }))

    const actions: CommandItem[] = [
      { id: 'act-email', group: 'Actions', label: `Copy ${PROFILE.email}`, hint: 'Email', keywords: 'copy email gmail', icon: Copy, run: () => { onCopyEmail(); onClose() } },
      { id: 'act-phone', group: 'Actions', label: `Copy ${PROFILE.phone}`, hint: 'Phone', keywords: 'copy phone mobile', icon: Phone, run: () => { onCopyPhone(); onClose() } },
      { id: 'act-theme', group: 'Actions', label: resolvedTheme === 'dark' ? 'Switch to Paper Mode (Light)' : 'Switch to Ink Mode (Dark)', hint: 'Theme', keywords: 'theme toggle dark light paper ink', icon: resolvedTheme === 'dark' ? Sun : Moon, run: () => { onSetTheme(resolvedTheme === 'dark' ? 'light' : 'dark'); onClose() } },
      { id: 'act-theme-sys', group: 'Actions', label: 'Match System Appearance', hint: 'Auto', keywords: 'theme system auto', icon: Monitor, run: () => { onSetTheme('system'); onClose() } },
      {
        id: 'act-resume-preview',
        group: 'Actions',
        label: 'Preview Resume (PDF)',
        hint: 'View',
        keywords: 'resume cv preview view read pdf',
        icon: Eye,
        run: () => {
          onClose()
          onPreviewResume()
        },
      },
      {
        id: 'act-resume',
        group: 'Actions',
        label: 'Download Resume (PDF)',
        hint: 'PDF',
        keywords: 'resume cv download pdf',
        icon: Download,
        run: () => {
          const link = document.createElement('a')
          link.href = `${import.meta.env.BASE_URL}resume.pdf?v=${PROFILE.resumeVersion}`
          link.download = 'Brijesh_Kasaudhan_Resume.pdf'
          link.click()
          onClose()
        },
      },
    ]

    const external: CommandItem[] = [
      { id: 'ext-github', group: 'External', label: 'GitHub Profile', hint: '↗', keywords: 'github repos', icon: GitHubIcon as typeof ArrowRight, run: () => { window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer'); onClose() } },
      { id: 'ext-linkedin', group: 'External', label: 'LinkedIn Profile', hint: '↗', keywords: 'linkedin connect', icon: LinkedInIcon as typeof ArrowRight, run: () => { window.open(PROFILE.linkedinUrl, '_blank', 'noopener,noreferrer'); onClose() } },
    ]

    return [...nav, ...actions, ...projects, ...external]
  }, [onClose, onCopyEmail, onCopyPhone, onPreviewResume, onSelectProject, onSetTheme, resolvedTheme])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q),
    )
  }, [commands, query])

  const safeActiveIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) dialog.showModal()
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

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

  const groups = useMemo(() => {
    const map = new Map<string, { item: CommandItem; flatIdx: number }[]>()
    filtered.forEach((item, flatIdx) => {
      const list = map.get(item.group) ?? []
      list.push({ item, flatIdx })
      map.set(item.group, list)
    })
    return Array.from(map.entries())
  }, [filtered])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === 'Enter' && filtered[safeActiveIndex]) {
      e.preventDefault()
      filtered[safeActiveIndex].run()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Command palette"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = ''
        setQuery('')
        setActiveIndex(0)
        onClose()
      }}
      className="portfolio-dialog w-[min(92vw,36rem)]"
    >
      <div className="flex items-center gap-3 border-b border-line-strong px-5 py-4">
        <Search className="h-4 w-4 shrink-0 text-subtle" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search work, jump to section, or copy contact…"
          className="w-full bg-transparent text-sm text-ink placeholder:text-subtle focus:outline-none"
          aria-label="Search commands"
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close command palette"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-accent hover:text-accent cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[min(60svh,26rem)] overflow-y-auto px-2 py-2">
        {groups.length === 0 ? (
          <p className="px-4 py-10 text-center font-mono text-xs text-subtle">
            Nothing matched “{query}”
          </p>
        ) : (
          groups.map(([groupName, entries]) => (
            <div key={groupName} className="mb-3 last:mb-0">
              <p className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                {groupName}
              </p>
              <ul role="listbox" aria-label={groupName}>
                {entries.map(({ item, flatIdx }) => {
                  const Icon = item.icon
                  const isActive = flatIdx === safeActiveIndex
                  return (
                    <li key={item.id} role="option" aria-selected={isActive}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={item.run}
                        className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-accent-soft text-accent'
                            : 'text-ink/90 hover:bg-surface-elevated'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isActive ? 'text-accent' : 'text-subtle'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.hint && (
                          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-subtle">
                            {item.hint}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between border-t border-line px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-subtle">
        <div className="flex items-center gap-4">
          <span>↑↓ Move</span>
          <span>↵ Open</span>
          <span>Esc Close</span>
        </div>
        <span>{filtered.length}</span>
      </div>
    </dialog>
  )
}
