import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight, Check, Copy, Download, Eye } from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import type { LiveGitHubStats } from '../hooks/useGitHubStats'
import type { VisitorStatus } from '../hooks/useVisitorCount'
import { HairlineRule, Magnetic, MaskReveal } from './MotionPrimitives'
import { EDITORIAL_EASE } from './motion'

interface HeroProps {
  githubStats: LiveGitHubStats
  visitorCount: number | null
  visitorStatus: VisitorStatus
  onCopyEmail: () => void
  onPreviewResume: () => void
  copiedEmail: boolean
}

function useDelhiClock(): string {
  const [time, setTime] = useState<string>('')

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: PROFILE.timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date())
        setTime(`${formatted.toUpperCase()} IST`)
      } catch {
        setTime('IST')
      }
    }
    update()
    const id = window.setInterval(update, 30_000)
    return () => window.clearInterval(id)
  }, [])

  return time || 'IST'
}

export function Hero({ onCopyEmail, onPreviewResume, copiedEmail }: HeroProps) {
  const delhiTime = useDelhiClock()
  const resumeHref = `${import.meta.env.BASE_URL}resume.pdf?v=${PROFILE.resumeVersion}`
  const sectionRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 56])
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.035])
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -34])
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35])

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Introduction"
      className="relative pt-8 pb-16 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Top quiet editorial masthead metadata row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle"
        >
          <span>
            {PROFILE.location} · {delhiTime}
          </span>
          <span className="text-gold">
            ★ Winner, AI Odyssey — IIT Kharagpur ’25
          </span>
        </motion.div>

        <HairlineRule immediate delay={0.1} />

        {/* Monumental Human Editorial Headline with scroll-linked drift */}
        <motion.div
          style={{ y: headlineY, opacity: headlineOpacity }}
          className="mt-10 sm:mt-14 lg:mt-16"
        >
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
            Full-Stack Engineer · GenAI &amp; RAG · Cyber Security
          </p>

          <h1 className="font-serif text-[clamp(3.15rem,7.8vw,6.15rem)] font-normal leading-[0.98] tracking-[-0.032em] text-ink">
            <MaskReveal delay={0.08}>
              <span>Brijesh</span>{' '}
              <span className="italic text-accent">Kasaudhan</span>
            </MaskReveal>
            <MaskReveal delay={0.2}>
              <span className="mt-2 block font-serif text-[clamp(1.9rem,4.3vw,3.45rem)] font-normal leading-[1.1] tracking-[-0.022em] text-ink/90">
                Software that <em className="italic">thinks</em> — and holds up in production.
              </span>
            </MaskReveal>
          </h1>
        </motion.div>

        <HairlineRule immediate delay={0.35} className="mt-10 sm:mt-14" />

        {/* Asymmetric lower editorial band: Human bio & actions left, gallery portrait right */}
        <div className="mt-10 grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.4, ease: EDITORIAL_EASE }}
            className="lg:col-span-7"
          >
            <p className="max-w-xl text-[15.5px] leading-[1.75] text-muted sm:text-[17px]">
              I&apos;m a B.Tech graduate in Computer Science (Specialisation: Cyber Security) from{' '}
              <span className="text-ink">IMS Engineering College, Ghaziabad</span> — CGPA{' '}
              <span className="font-mono text-[0.92em] text-ink">{PROFILE.cgpa}</span>. Most
              recently at <span className="text-ink">Mobiloitte Technology</span> (intern converted
              full-time), I shipped regional sites, manual &amp; automated QA, and technical SEO
              across GTM, GA4, GSC, and Bing — alongside Python RAG chatbots, SQL/PL/SQL, and
              MERN/Next.js apps.
            </p>

            <p className="mt-4 max-w-xl font-mono text-[11px] uppercase tracking-[0.1em] text-subtle">
              Currently open to full-time Software &amp; AI Engineering roles
            </p>

            {/* Primary Actions — balanced h-12 buttons in crisp Geist Variable */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Magnetic strength={0.22}>
                <a
                  href="#work"
                  className="ink-sweep-btn group inline-flex h-12 items-center gap-2.5 bg-ink px-6 font-sans text-sm font-medium tracking-[0.005em] text-canvas"
                >
                  <span>Explore selected work</span>
                  <ArrowDownRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </Magnetic>

              <div className="inline-flex h-12 items-stretch border border-line-strong bg-surface">
                <a
                  href={resumeHref}
                  download="Brijesh_Kasaudhan_Resume.pdf"
                  className="inline-flex items-center gap-2 px-5 font-sans text-sm font-medium tracking-[0.005em] text-ink transition-colors hover:bg-surface-elevated hover:text-accent"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Download Resume</span>
                </a>
                <button
                  type="button"
                  onClick={onPreviewResume}
                  className="inline-flex items-center gap-1.5 border-l border-line-strong px-4 font-sans text-sm font-medium text-muted transition-colors hover:bg-accent-soft hover:text-accent cursor-pointer"
                  aria-label="Preview resume PDF"
                  title="Preview resume in modal"
                >
                  <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {/* Quiet direct links ledger */}
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 font-mono text-xs text-muted">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="ink-link hover:text-ink"
              >
                GitHub ↗
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="ink-link hover:text-ink"
              >
                LinkedIn ↗
              </a>
              <a href={`mailto:${PROFILE.email}`} className="ink-link hover:text-ink">
                {PROFILE.email}
              </a>
              <button
                type="button"
                onClick={onCopyEmail}
                className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-subtle transition-colors hover:text-accent cursor-pointer"
                aria-label="Copy email address"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3 w-3 text-accent" aria-hidden="true" />
                    <span className="text-accent">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Right: Gallery Print Portrait with curtain reveal & gentle scroll parallax */}
          <motion.figure
            style={{ y: portraitY, scale: portraitScale }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="mx-auto w-full max-w-[280px] lg:col-span-5 lg:ml-auto lg:mr-0 lg:max-w-[300px]"
          >
            <motion.div
              initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={{ duration: 0.95, delay: 0.28, ease: EDITORIAL_EASE }}
              className="print-frame overflow-hidden border border-line-strong bg-surface-elevated"
            >
              <motion.img
                src={PROFILE.avatarUrl}
                alt="Portrait of Brijesh Kasaudhan"
                width={300}
                height={300}
                loading="eager"
                initial={{ scale: 1.12 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.15, delay: 0.28, ease: EDITORIAL_EASE }}
                className="aspect-square w-full object-cover object-top grayscale-[30%] contrast-[1.04] transition-all duration-500 hover:grayscale-0"
              />
            </motion.div>
            <figcaption className="mt-4 flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-subtle">
              <span>{PROFILE.name}</span>
              <span>New Delhi, IN</span>
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  )
}
