import { useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { PROFILE, type ProjectCaseStudy } from './data/portfolio'
import { useTheme } from './hooks/useTheme'
import { useVisitorCount } from './hooks/useVisitorCount'
import { useGitHubStats } from './hooks/useGitHubStats'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { TelemetryStrip } from './components/TelemetryStrip'
import { KineticTicker } from './components/KineticTicker'
import { ProjectsSection } from './components/ProjectsSection'
import { ExperienceTimeline } from './components/ExperienceTimeline'
import { TechStackMatrix } from './components/TechStackMatrix'
import { ContactFooter } from './components/ContactFooter'
import { CaseStudyDialog } from './components/CaseStudyDialog'
import { ResumeDialog } from './components/ResumeDialog'
import { CommandPalette } from './components/CommandPalette'
import { Toast } from './components/Toast'

export function App() {
  const { resolvedTheme, setPreference, toggleTheme } = useTheme()
  const { count: visitorCount, status: visitorStatus } = useVisitorCount()
  const githubStats = useGitHubStats()

  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const toastTimerRef = useRef<number>(0)
  const copyTimerRef = useRef<number>(0)

  const showToast = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const copyText = useCallback(
    async (text: string, feedback: string, markEmail = false) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        const ta = document.createElement('textarea')
        ta.value = text
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        ta.remove()
      }
      showToast(feedback)
      if (markEmail) {
        setCopiedEmail(true)
        window.clearTimeout(copyTimerRef.current)
        copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2200)
      }
    },
    [showToast],
  )

  const handleCopyEmail = useCallback(() => {
    void copyText(PROFILE.email, `Copied ${PROFILE.email}`, true)
  }, [copyText])

  const handleCopyPhone = useCallback(() => {
    void copyText(PROFILE.phone, `Copied ${PROFILE.phone}`)
  }, [copyText])

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current)
      window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-canvas text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-canvas"
        >
          Skip to main content
        </a>

        <Navbar
          resolvedTheme={resolvedTheme}
          onToggleTheme={(origin) => {
            toggleTheme(origin)
            showToast(resolvedTheme === 'dark' ? 'Paper mode' : 'Ink mode')
          }}
          onOpenPalette={() => setPaletteOpen(true)}
          visitorCount={visitorCount}
          visitorStatus={visitorStatus}
        />

        <main id="main-content">
          <Hero
            githubStats={githubStats}
            visitorCount={visitorCount}
            visitorStatus={visitorStatus}
            onCopyEmail={handleCopyEmail}
            onPreviewResume={() => setResumeOpen(true)}
            copiedEmail={copiedEmail}
          />
          <TelemetryStrip
            githubStats={githubStats}
            visitorCount={visitorCount}
            visitorStatus={visitorStatus}
          />
          <KineticTicker />
          <ProjectsSection
            githubStats={githubStats}
            onSelectProject={setSelectedProject}
          />
          <ExperienceTimeline />
          <TechStackMatrix />
          <ContactFooter
            visitorCount={visitorCount}
            visitorStatus={visitorStatus}
            onCopyEmail={handleCopyEmail}
            onPreviewResume={() => setResumeOpen(true)}
            onShowToast={showToast}
            copiedEmail={copiedEmail}
          />
        </main>

        <CaseStudyDialog
          project={selectedProject}
          githubStats={githubStats}
          onClose={() => setSelectedProject(null)}
        />

        <ResumeDialog open={resumeOpen} onClose={() => setResumeOpen(false)} />

        <CommandPalette
          open={paletteOpen}
          resolvedTheme={resolvedTheme}
          onClose={() => setPaletteOpen(false)}
          onSelectProject={setSelectedProject}
          onPreviewResume={() => setResumeOpen(true)}
          onCopyEmail={handleCopyEmail}
          onCopyPhone={handleCopyPhone}
          onSetTheme={(pref) => {
            setPreference(pref)
            showToast(`Theme set to ${pref}`)
          }}
        />

        <Toast message={toast} />
      </div>
    </MotionConfig>
  )
}

export default App
