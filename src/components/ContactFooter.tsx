import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Eye } from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import type { VisitorStatus } from '../hooks/useVisitorCount'
import { VisitorBadge } from './VisitorBadge'
import { HairlineRule, Magnetic } from './MotionPrimitives'
import { EDITORIAL_EASE } from './motion'

interface ContactFooterProps {
  visitorCount: number | null
  visitorStatus: VisitorStatus
  onCopyEmail: () => void
  onPreviewResume: () => void
  copiedEmail: boolean
}

export function ContactFooter({
  visitorCount,
  visitorStatus,
  onCopyEmail,
  onPreviewResume,
  copiedEmail,
}: ContactFooterProps) {
  const resumeHref = `${import.meta.env.BASE_URL}resume.pdf`

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="py-20 sm:py-28 lg:py-32"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
            04 — Correspondence
          </p>

          <motion.h2
            id="contact-heading"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="mt-4 max-w-4xl font-serif text-[clamp(2.85rem,7.2vw,5.8rem)] font-normal leading-[0.98] tracking-[-0.03em] text-ink"
          >
            Have a role, problem, or idea?{' '}
            <span className="italic text-accent">Say hello.</span>
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, delay: 0.1, ease: EDITORIAL_EASE }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4"
          >
            <Magnetic strength={0.14}>
              <a
                href={`mailto:${PROFILE.email}`}
                className="ink-link-static font-display text-lg font-medium tracking-[-0.02em] text-ink sm:text-2xl"
              >
                {PROFILE.email}
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={onCopyEmail}
              className="ink-sweep-btn inline-flex h-10 items-center gap-1.5 border border-line-strong px-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink hover:border-accent hover:text-canvas cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span className="text-accent">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy address</span>
                </>
              )}
            </button>
          </motion.div>

          <HairlineRule className="mt-14" />

          <div className="mt-8 grid gap-6 font-mono text-xs sm:grid-cols-2 lg:grid-cols-4">
            <a
              href={PROFILE.phoneHref}
              className="group flex items-baseline justify-between border-b border-line pb-3 text-muted transition-colors hover:border-accent hover:text-ink"
            >
              <span>{PROFILE.phone}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-subtle group-hover:text-accent" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-baseline justify-between border-b border-line pb-3 text-muted transition-colors hover:border-accent hover:text-ink"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-subtle group-hover:text-accent" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-baseline justify-between border-b border-line pb-3 text-muted transition-colors hover:border-accent hover:text-ink"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-subtle group-hover:text-accent" aria-hidden="true" />
            </a>
            <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
              <button
                type="button"
                onClick={onPreviewResume}
                className="group inline-flex items-center gap-1.5 text-ink transition-colors hover:text-accent cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-subtle group-hover:text-accent" aria-hidden="true" />
                <span>Preview Resume</span>
              </button>
              <a
                href={resumeHref}
                download="Brijesh_Kasaudhan_Resume.pdf"
                className="ink-link text-[11px] uppercase tracking-wider text-muted hover:text-accent"
              >
                PDF ↓
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line py-9">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-5 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-serif text-lg text-ink">
              Brijesh <em className="italic">Kasaudhan</em>
              <span className="text-accent">.</span>
            </p>
            <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-subtle">
              © {new Date().getFullYear()} · New Delhi, India · Hand-typeset for GitHub Pages
            </p>
          </div>

          <VisitorBadge count={visitorCount} status={visitorStatus} variant="footer" />
        </div>
      </footer>
    </>
  )
}
