import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ArrowUpRight, Menu, Moon, Search, Sun, X } from 'lucide-react'
import type { ResolvedTheme } from '../hooks/useTheme'
import type { VisitorStatus } from '../hooks/useVisitorCount'
import { PROFILE } from '../data/portfolio'
import { BrandLogo } from './BrandLogo'
import { VisitorBadge } from './VisitorBadge'
import { Magnetic } from './MotionPrimitives'
import { EDITORIAL_EASE } from './motion'

interface NavbarProps {
  resolvedTheme: ResolvedTheme
  onToggleTheme: (origin?: { x: number; y: number }) => void
  onOpenPalette: () => void
  visitorCount: number | null
  visitorStatus: VisitorStatus
}

const NAV_LINKS = [
  { href: '#work', id: 'work', num: '01', label: 'Work' },
  { href: '#experience', id: 'experience', num: '02', label: 'About' },
  { href: '#stack', id: 'stack', num: '03', label: 'Stack' },
  { href: '#contact', id: 'contact', num: '04', label: 'Contact' },
] as const

export function Navbar({
  resolvedTheme,
  onToggleTheme,
  onOpenPalette,
  visitorCount,
  visitorStatus,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('work')

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Deterministic scroll-spy for gliding layoutId pill across sections of any height
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => ({
      id: l.id,
      el: document.getElementById(l.id),
    })).filter((s): s is { id: (typeof NAV_LINKS)[number]['id']; el: HTMLElement } => Boolean(s.el))
    if (sections.length === 0) return

    const updateActive = () => {
      // Near bottom of page always highlight final section (Contact)
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
        setActiveSection(sections[sections.length - 1].id)
        return
      }
      const marker = window.innerHeight * 0.35
      let current: string = sections[0].id
      for (const sec of sections) {
        if (sec.el.getBoundingClientRect().top <= marker) {
          current = sec.id
        }
      }
      setActiveSection(current)
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? 'border-line-strong bg-canvas/95 shadow-[0_10px_36px_-26px_rgba(0,0,0,0.65)] backdrop-blur-xl'
          : 'border-line bg-canvas'
      }`}
    >
      {/* Ultra-thin top sapphire editorial edge */}
      <div
        className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-accent/65 to-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-8">
        {/* Left: Bespoke BK Monogram + Editorial Wordmark Lockup */}
        <div className="flex shrink-0 items-center">
          <Magnetic strength={0.14}>
            <a
              href="#top"
              className="group/brand inline-flex items-center gap-3 text-ink focus-visible:outline-offset-4"
              aria-label="Brijesh Kasaudhan — Back to top"
            >
              <BrandLogo size={36} showVertexPulse />
              <div className="flex flex-col leading-none">
                <span className="font-serif text-[1.28rem] tracking-[-0.025em] text-ink transition-colors duration-200 group-hover/brand:text-accent sm:text-[1.38rem]">
                  Brijesh <em className="italic">K</em>
                  <span className="text-accent">.</span>
                </span>
                <span className="mt-1 hidden font-mono text-[9px] uppercase tracking-[0.18em] text-subtle xl:block">
                  Full-Stack · AI · New Delhi
                </span>
              </div>
            </a>
          </Magnetic>
        </div>

        {/* Center: Architectural Segmented Pill Nav with Gliding Scroll-Spy Indicator */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 border border-line bg-surface/90 p-1 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveSection(link.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative inline-flex h-8 items-center gap-1.5 px-3.5 text-[13px] font-medium transition-colors duration-200 lg:px-4 ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="nav-active-surface"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 -z-0 border border-line-strong bg-canvas"
                    aria-hidden="true"
                  >
                    <span className="absolute inset-x-2.5 bottom-0 h-[1.5px] bg-accent" />
                  </motion.span>
                ) : null}
                <span
                  className={`relative z-10 font-mono text-[9.5px] tabular-nums transition-colors ${
                    isActive ? 'text-accent' : 'text-subtle/70'
                  }`}
                >
                  {link.num}
                </span>
                <span className="relative z-10">{link.label}</span>
              </a>
            )
          })}
        </nav>

        {/* Right: Precision Command Cluster (unified h-9 controls) */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="hidden items-center sm:flex">
            <VisitorBadge count={visitorCount} status={visitorStatus} variant="pill" />
          </div>

          <button
            type="button"
            onClick={onOpenPalette}
            className="inline-flex h-9 items-center gap-2 border border-line-strong bg-surface px-2.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-ink sm:px-3 cursor-pointer"
            aria-label="Search and command palette"
            title="Search & commands (⌘K)"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-subtle" aria-hidden="true" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden border border-line bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] leading-none text-subtle sm:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              onToggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
            }}
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center border border-line-strong bg-surface text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
            aria-label={
              resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={resolvedTheme === 'dark' ? 'Paper mode (light)' : 'Ink mode (dark)'}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={resolvedTheme}
                initial={{ rotate: -65, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 65, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                className="flex items-center justify-center"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          <a
            href="#contact"
            className="ink-sweep-btn hidden h-9 items-center gap-1.5 border border-ink bg-ink px-3.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-canvas hover:border-accent hover:text-canvas xl:inline-flex"
          >
            <span>Hire me</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-line-strong bg-surface text-ink transition-colors hover:border-accent hover:text-accent md:hidden cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Scroll-linked sapphire reading progress hairline */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="pointer-events-none h-[2px] w-full bg-accent shadow-[0_0_8px_var(--accent-primary)]"
        aria-hidden="true"
      />

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-line bg-canvas md:hidden"
          >
            <div className="divide-y divide-line px-5">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setActiveSection(link.id)
                      setMobileOpen(false)
                    }}
                    className={`flex items-baseline justify-between py-4 font-serif text-2xl transition-colors ${
                      isActive ? 'text-accent' : 'text-ink hover:text-accent'
                    }`}
                  >
                    <span className="inline-flex items-baseline gap-2.5">
                      <span>{link.label}</span>
                      {isActive ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                      ) : null}
                    </span>
                    <span className="font-mono text-[11px] text-subtle">{link.num}</span>
                  </a>
                )
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-5 py-4">
              <VisitorBadge count={visitorCount} status={visitorStatus} variant="inline" />
              <a
                href={`${import.meta.env.BASE_URL}resume.pdf?v=${PROFILE.resumeVersion}`}
                download="Brijesh_Kasaudhan_Resume.pdf"
                onClick={() => setMobileOpen(false)}
                className="ink-link-static text-xs font-medium text-ink"
              >
                Download Resume ↗
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
