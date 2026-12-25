import { useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Menu, Moon, Search, Sun, X } from 'lucide-react'
import type { ResolvedTheme } from '../hooks/useTheme'
import type { VisitorStatus } from '../hooks/useVisitorCount'
import { VisitorBadge } from './VisitorBadge'
import { Magnetic } from './MotionPrimitives'

interface NavbarProps {
  resolvedTheme: ResolvedTheme
  onToggleTheme: (origin?: { x: number; y: number }) => void
  onOpenPalette: () => void
  visitorCount: number | null
  visitorStatus: VisitorStatus
}

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#experience', label: 'About' },
  { href: '#stack', label: 'Stack' },
  { href: '#contact', label: 'Contact' },
]

export function Navbar({
  resolvedTheme,
  onToggleTheme,
  onOpenPalette,
  visitorCount,
  visitorStatus,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 210,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Left Wordmark */}
        <div className="flex shrink-0 items-center">
          <Magnetic strength={0.18}>
            <a
              href="#top"
              className="inline-flex items-baseline gap-0.5 font-serif text-[1.5rem] leading-none tracking-[-0.02em] text-ink transition-colors hover:text-accent"
              aria-label="Brijesh Kasaudhan — Back to top"
            >
              <span>Brijesh</span>
              <span className="ml-1 italic">K</span>
              <span className="text-accent">.</span>
            </a>
          </Magnetic>
        </div>

        {/* Center Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="roll-link text-[13.5px] font-medium tracking-[0.005em] text-muted"
            >
              <span>{link.label}</span>
              <span aria-hidden="true">{link.label}</span>
            </a>
          ))}
        </nav>

        {/* Right Controls — unified h-9 baseline & clear hierarchy */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden sm:flex items-center">
            <VisitorBadge count={visitorCount} status={visitorStatus} variant="pill" />
          </div>

          <button
            type="button"
            onClick={onOpenPalette}
            className="inline-flex h-9 items-center gap-2 border border-line-strong bg-surface px-3 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-ink cursor-pointer"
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
                initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.22 }}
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

      {/* Sapphire ink reading progress hairline */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="pointer-events-none h-[1.5px] w-full bg-accent"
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
            transition={{ duration: 0.24 }}
            className="overflow-hidden border-t border-line bg-canvas md:hidden"
          >
            <div className="divide-y divide-line px-5">
              {NAV_LINKS.map((link, i) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-baseline justify-between py-4 font-serif text-2xl text-ink transition-colors hover:text-accent"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-[11px] text-subtle">0{i + 1}</span>
                </a>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-line px-5 py-4">
              <VisitorBadge count={visitorCount} status={visitorStatus} variant="inline" />
              <a
                href={`${import.meta.env.BASE_URL}resume.pdf`}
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
