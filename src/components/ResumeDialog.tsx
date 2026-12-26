import { useEffect, useRef } from 'react'
import { ArrowUpRight, Download, FileText, X } from 'lucide-react'

import { PROFILE } from '../data/portfolio'

interface ResumeDialogProps {
  open: boolean
  onClose: () => void
}

export function ResumeDialog({ open, onClose }: ResumeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const resumeHref = `${import.meta.env.BASE_URL}resume.pdf?v=${PROFILE.resumeVersion}`

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  // Safari fallback for light dismiss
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

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="resume-preview-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = ''
        onClose()
      }}
      className="portfolio-dialog h-[min(90svh,900px)] w-[min(95vw,58rem)]"
    >
      {open && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-strong px-5 py-3.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-line-strong bg-surface-elevated text-accent">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1
                  id="resume-preview-title"
                  className="font-serif text-xl leading-none tracking-[-0.01em] text-ink sm:text-2xl"
                >
                  Resume Preview
                </h1>
                <p className="mt-1 truncate font-mono text-[10.5px] text-subtle">
                  Brijesh_Kasaudhan_Resume.pdf · 1 page
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={resumeHref}
                target="_blank"
                rel="noreferrer"
                className="hidden h-8 items-center gap-1.5 border border-line-strong bg-surface-elevated px-3 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent sm:inline-flex"
              >
                <span>Open tab</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <a
                href={resumeHref}
                download="Brijesh_Kasaudhan_Resume.pdf"
                className="inline-flex h-8 items-center gap-1.5 bg-ink px-3 text-xs font-medium text-canvas transition-colors hover:bg-accent"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </a>

              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close resume preview"
                autoFocus
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-line-strong bg-surface text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden bg-surface-elevated">
            <object
              data={`${resumeHref}#view=FitH`}
              type="application/pdf"
              aria-label="Brijesh Kasaudhan Resume PDF"
              className="h-full w-full"
            >
              <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                <FileText className="h-10 w-10 text-subtle" aria-hidden="true" />
                <div>
                  <p className="font-serif text-2xl text-ink">
                    Inline PDF preview isn&apos;t supported in this browser
                  </p>
                  <p className="mt-1.5 max-w-sm text-sm text-muted">
                    Open the PDF in a new tab or download it directly to view all formatting and
                    clickable links.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={resumeHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center gap-2 border border-line-strong bg-surface px-4 text-sm font-medium text-ink hover:border-accent hover:text-accent"
                  >
                    Open in new tab
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={resumeHref}
                    download="Brijesh_Kasaudhan_Resume.pdf"
                    className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-sm font-medium text-canvas hover:bg-accent"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download PDF
                  </a>
                </div>
              </div>
            </object>
          </div>
        </>
      )}
    </dialog>
  )
}
