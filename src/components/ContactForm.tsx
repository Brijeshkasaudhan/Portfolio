import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Loader2,
  Lock,
  Mail,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import {
  CONTACT_LIMITS,
  FIELD_LABELS,
  PURPOSE_OPTIONS,
  buildGmailComposeHref,
  buildMailtoHref,
  countWords,
  enforceEmailLimit,
  enforceWordAndCharLimit,
  formatPlainTextMessage,
  shouldBlockKeyInsertion,
  submitContactMessage,
  suggestEmailCorrection,
  validateAllFields,
  validateField,
  type ContactErrors,
  type ContactFieldName,
  type ContactValues,
} from '../lib/contactValidation'
import { EDITORIAL_EASE } from './motion'

interface ContactFormProps {
  onShowToast: (message: string) => void
}

const DRAFT_STORAGE_KEY = 'bk_contact_draft_v1'

const INITIAL_VALUES: ContactValues = {
  name: '',
  email: '',
  purpose: '',
  subject: '',
  message: '',
}

const FIELD_ORDER: ContactFieldName[] = ['name', 'email', 'purpose', 'subject', 'message']

type LimitNoticeMap = Partial<Record<ContactFieldName, string>>
type TouchedMap = Partial<Record<ContactFieldName, boolean>>

interface SentReceipt {
  name: string
  purpose: string
  subject: string
  needsActivation: boolean
  message: string
  submittedAtIst?: string
}

const ALLOWED_SINGLE_KEYS = new Set([
  'Backspace',
  'Delete',
  'Tab',
  'Escape',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
])

function readSavedDraft(): ContactValues {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY)
    if (!raw) return INITIAL_VALUES
    const parsed = JSON.parse(raw) as Partial<ContactValues>
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      purpose: typeof parsed.purpose === 'string' ? parsed.purpose : '',
      subject: typeof parsed.subject === 'string' ? parsed.subject : '',
      message: typeof parsed.message === 'string' ? parsed.message : '',
    }
  } catch {
    return INITIAL_VALUES
  }
}

function clearSavedDraft() {
  try {
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY)
  } catch {
    // Ignore storage errors in private browsing
  }
}

export function ContactForm({ onShowToast }: ContactFormProps) {
  const uid = useId()
  const formHeadingId = `${uid}-heading`
  const readinessId = `${uid}-readiness`

  const [values, setValues] = useState<ContactValues>(readSavedDraft)
  const [honeypot, setHoneypot] = useState('')
  const [touched, setTouched] = useState<TouchedMap>({})
  const [errors, setErrors] = useState<ContactErrors>({})
  const [limitNotices, setLimitNotices] = useState<LimitNoticeMap>({})
  const [liveAnnouncement, setLiveAnnouncement] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<SentReceipt | null>(null)
  const [copiedFallback, setCopiedFallback] = useState(false)

  const fieldRefs = useRef<Partial<Record<ContactFieldName, HTMLElement | null>>>({})
  const announceTimerRef = useRef<number>(0)
  const copyTimerRef = useRef<number>(0)
  const announcedErrorsRef = useRef<Partial<Record<ContactFieldName, string>>>({})
  const receiptHeadingRef = useRef<HTMLHeadingElement | null>(null)

  const allErrors = useMemo(() => validateAllFields(values), [values])
  const missingFields = useMemo(
    () => FIELD_ORDER.filter((f) => Boolean(allErrors[f])),
    [allErrors],
  )
  const completedCount = FIELD_ORDER.length - missingFields.length
  const isFormValid = missingFields.length === 0
  const hasAnyContent = FIELD_ORDER.some((f) => values[f].trim().length > 0)
  const emailSuggestion = useMemo(
    () => (allErrors.email ? null : suggestEmailCorrection(values.email)),
    [allErrors.email, values.email],
  )

  useEffect(() => {
    try {
      if (hasAnyContent && !receipt) {
        window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values))
      } else {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY)
      }
    } catch {
      // Ignore storage quota / privacy restrictions
    }
  }, [values, hasAnyContent, receipt])

  useEffect(() => {
    return () => {
      window.clearTimeout(announceTimerRef.current)
      window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (receipt) {
      receiptHeadingRef.current?.focus()
    }
  }, [receipt])

  const fieldId = (name: ContactFieldName) => `${uid}-${name}`
  const hintId = (name: ContactFieldName) => `${uid}-${name}-hint`
  const errorId = (name: ContactFieldName) => `${uid}-${name}-error`

  const isFieldInvalid = (name: ContactFieldName) => Boolean(touched[name] && errors[name])
  const isFieldValid = (name: ContactFieldName) => !allErrors[name]

  const describedBy = (name: ContactFieldName): string => {
    const ids = [hintId(name)]
    if (isFieldInvalid(name)) ids.push(errorId(name))
    return ids.join(' ')
  }

  const queuePoliteAnnouncement = (field: ContactFieldName, label: string, msg: string) => {
    if (announcedErrorsRef.current[field] === msg) return
    announcedErrorsRef.current[field] = msg
    window.clearTimeout(announceTimerRef.current)
    setLiveAnnouncement('')
    announceTimerRef.current = window.setTimeout(() => {
      setLiveAnnouncement(`${label}: ${msg}`)
    }, 450)
  }

  const clearPoliteAnnouncementIfMatch = (field: ContactFieldName) => {
    if (announcedErrorsRef.current[field]) {
      delete announcedErrorsRef.current[field]
      window.clearTimeout(announceTimerRef.current)
      setLiveAnnouncement('')
    }
  }

  const setLimitNotice = (field: ContactFieldName, msg: string | undefined) => {
    setLimitNotices((prev) => {
      if (!msg) {
        if (!(field in prev)) return prev
        const next = { ...prev }
        delete next[field]
        return next
      }
      if (prev[field] === msg) return prev
      return { ...prev, [field]: msg }
    })
  }

  // When moving forward into a later field, validate any skipped earlier fields immediately
  const handleFocus = (field: ContactFieldName) => {
    const idx = FIELD_ORDER.indexOf(field)
    if (idx <= 0) return

    const priorFields = FIELD_ORDER.slice(0, idx)
    setTouched((prev) => {
      let changed = false
      const next = { ...prev }
      for (const prior of priorFields) {
        if (!next[prior]) {
          next[prior] = true
          changed = true
        }
      }
      return changed ? next : prev
    })

    setErrors((prev) => {
      let changed = false
      const next = { ...prev }
      for (const prior of priorFields) {
        const err = validateField(prior, values[prior])
        if (err && next[prior] !== err) {
          next[prior] = err
          changed = true
        } else if (!err && next[prior]) {
          delete next[prior]
          changed = true
        }
      }
      return changed ? next : prev
    })
  }

  const applyFieldValue = (field: ContactFieldName, rawValue: string, fromPaste = false) => {
    let nextValue = rawValue
    let notice: string | undefined

    if (field === 'name') {
      const lim = enforceWordAndCharLimit(
        rawValue,
        CONTACT_LIMITS.name.maxWords,
        CONTACT_LIMITS.name.maxChars,
      )
      nextValue = lim.value
      if (lim.hitWordLimit) {
        notice = fromPaste
          ? `Trimmed to the ${CONTACT_LIMITS.name.maxWords}-word limit.`
          : `Word limit reached (${CONTACT_LIMITS.name.maxWords}/${CONTACT_LIMITS.name.maxWords}) — cursor stopped.`
      } else if (lim.hitCharLimit) {
        notice = `Character limit reached (${CONTACT_LIMITS.name.maxChars}/${CONTACT_LIMITS.name.maxChars}) — cursor stopped.`
      }
    } else if (field === 'subject') {
      const lim = enforceWordAndCharLimit(
        rawValue,
        CONTACT_LIMITS.subject.maxWords,
        CONTACT_LIMITS.subject.maxChars,
      )
      nextValue = lim.value
      if (lim.hitWordLimit) {
        notice = fromPaste
          ? `Trimmed to the ${CONTACT_LIMITS.subject.maxWords}-word limit.`
          : `Word limit reached (${CONTACT_LIMITS.subject.maxWords}/${CONTACT_LIMITS.subject.maxWords}) — cursor stopped.`
      } else if (lim.hitCharLimit) {
        notice = `Character limit reached (${CONTACT_LIMITS.subject.maxChars}/${CONTACT_LIMITS.subject.maxChars}) — cursor stopped.`
      }
    } else if (field === 'message') {
      const lim = enforceWordAndCharLimit(
        rawValue,
        CONTACT_LIMITS.message.maxWords,
        CONTACT_LIMITS.message.maxChars,
      )
      nextValue = lim.value
      if (lim.hitWordLimit) {
        notice = fromPaste
          ? `Trimmed to the ${CONTACT_LIMITS.message.maxWords}-word limit.`
          : `Word limit reached (${CONTACT_LIMITS.message.maxWords}/${CONTACT_LIMITS.message.maxWords}) — cursor stopped.`
      } else if (lim.hitCharLimit) {
        notice = `Character limit reached (${CONTACT_LIMITS.message.maxChars}/${CONTACT_LIMITS.message.maxChars}) — cursor stopped.`
      }
    } else if (field === 'email') {
      const hadSpaces = /\s/.test(rawValue)
      const lim = enforceEmailLimit(rawValue)
      nextValue = lim.value
      if (lim.hitCharLimit) {
        notice = `Character limit reached (${CONTACT_LIMITS.email.maxChars}/${CONTACT_LIMITS.email.maxChars}) — cursor stopped.`
      } else if (hadSpaces) {
        notice = 'Spaces are not allowed in email addresses.'
      }
    }

    setValues((prev) => ({ ...prev, [field]: nextValue }))
    setLimitNotice(field, notice)
    setSubmitError(null)

    // Real-time auto-clear (and live message update if an error is already displayed)
    const nextErr = validateField(field, nextValue)
    if (!nextErr) {
      setErrors((prev) => {
        if (!prev[field]) return prev
        const next = { ...prev }
        delete next[field]
        return next
      })
      clearPoliteAnnouncementIfMatch(field)
    } else if (touched[field]) {
      setErrors((prev) => (prev[field] === nextErr ? prev : { ...prev, [field]: nextErr }))
    }
  }

  const handleLimitedKeyDown = (
    field: 'name' | 'subject' | 'message',
    e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    if (ALLOWED_SINGLE_KEYS.has(e.key)) return
    if (e.key === 'Enter' && field !== 'message') return

    const inserted = e.key === 'Enter' ? '\n' : e.key.length === 1 ? e.key : null
    if (!inserted) return

    const target = e.currentTarget
    const start = target.selectionStart ?? target.value.length
    const end = target.selectionEnd ?? target.value.length
    const limits = CONTACT_LIMITS[field]

    const blocked = shouldBlockKeyInsertion(
      target.value,
      start,
      end,
      inserted,
      limits.maxWords,
      limits.maxChars,
    )

    if (blocked === 'word') {
      e.preventDefault()
      setLimitNotice(
        field,
        `Word limit reached (${limits.maxWords}/${limits.maxWords}) — cursor stopped.`,
      )
    } else if (blocked === 'char') {
      e.preventDefault()
      setLimitNotice(
        field,
        `Character limit reached (${limits.maxChars}/${limits.maxChars}) — cursor stopped.`,
      )
    }
  }

  const handleEmailKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    if (ALLOWED_SINGLE_KEYS.has(e.key) || e.key === 'Enter') return

    if (e.key === ' ') {
      e.preventDefault()
      setLimitNotice('email', 'Spaces are not allowed in email addresses.')
      return
    }

    const target = e.currentTarget
    const start = target.selectionStart ?? target.value.length
    const end = target.selectionEnd ?? target.value.length
    if (e.key.length === 1 && start === end && target.value.length >= CONTACT_LIMITS.email.maxChars) {
      e.preventDefault()
      setLimitNotice(
        'email',
        `Character limit reached (${CONTACT_LIMITS.email.maxChars}/${CONTACT_LIMITS.email.maxChars}) — cursor stopped.`,
      )
    }
  }

  const handlePaste = (
    field: 'name' | 'email' | 'subject' | 'message',
    e: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text')
    const target = e.currentTarget
    const start = target.selectionStart ?? target.value.length
    const end = target.selectionEnd ?? target.value.length
    const combined = target.value.slice(0, start) + pasted + target.value.slice(end)
    applyFieldValue(field, combined, true)
  }

  const handleBlur = (field: ContactFieldName, label: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const err = validateField(field, values[field])
    setErrors((prev) => {
      if (!err) {
        if (!prev[field]) return prev
        const next = { ...prev }
        delete next[field]
        return next
      }
      return { ...prev, [field]: err }
    })
    if (err) {
      queuePoliteAnnouncement(field, label, err)
    } else {
      clearPoliteAnnouncementIfMatch(field)
    }
  }

  const handleApplyEmailSuggestion = (suggested: string) => {
    setTouched((prev) => ({ ...prev, email: true }))
    applyFieldValue('email', suggested)
    onShowToast(`Updated email to ${suggested}`)
  }

  const handleCopyFallback = async () => {
    const text = formatPlainTextMessage(values)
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
    setCopiedFallback(true)
    onShowToast('Formatted message copied')
    window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopiedFallback(false), 2400)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting) return

    setSubmitError(null)
    const nextErrors = validateAllFields(values)
    if (Object.keys(nextErrors).length > 0) {
      setTouched({
        name: true,
        email: true,
        purpose: true,
        subject: true,
        message: true,
      })
      setErrors(nextErrors)
      const firstInvalid = FIELD_ORDER.find((field) => Boolean(nextErrors[field]))
      if (firstInvalid) {
        window.clearTimeout(announceTimerRef.current)
        announcedErrorsRef.current = { ...nextErrors }
        fieldRefs.current[firstInvalid]?.focus()
      }
      return
    }

    setIsSubmitting(true)
    const result = await submitContactMessage(values, honeypot)
    setIsSubmitting(false)

    if (!result.ok) {
      setSubmitError(result.message)
      setLiveAnnouncement(result.message)
      return
    }

    clearSavedDraft()
    setReceipt({
      name: values.name.trim(),
      purpose: values.purpose,
      subject: values.subject.trim(),
      needsActivation: Boolean(result.needsActivation),
      message: result.message,
      submittedAtIst: result.meta?.submittedAtIst,
    })
    onShowToast('Message dispatched to Brijesh')
  }

  const handleReset = () => {
    clearSavedDraft()
    setValues(INITIAL_VALUES)
    setHoneypot('')
    setTouched({})
    setErrors({})
    setLimitNotices({})
    setSubmitError(null)
    setReceipt(null)
    setCopiedFallback(false)
    setLiveAnnouncement('')
    announcedErrorsRef.current = {}
  }

  const nameWords = countWords(values.name)
  const subjectWords = countWords(values.subject)
  const messageWords = countWords(values.message)
  const messageChars = values.message.length
  const messageProgress = Math.min(100, (messageWords / CONTACT_LIMITS.message.maxWords) * 100)
  const messageNearLimit =
    messageWords >= CONTACT_LIMITS.message.maxWords * 0.9 ||
    messageChars >= CONTACT_LIMITS.message.maxChars * 0.95

  return (
    <div className="border border-line bg-surface p-6 sm:p-8 lg:p-9">
      {/* One polite live region for delayed blur error announcements */}
      <div aria-live="polite" className="visually-hidden">
        {liveAnnouncement}
      </div>

      {/* Form Header + Live 5-Step Readiness Bar */}
      <div className="border-b border-line pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-subtle">
              Direct Dispatch
            </p>
            <h3
              id={formHeadingId}
              className="mt-1 font-serif text-2xl font-normal tracking-[-0.02em] text-ink sm:text-[1.75rem]"
            >
              Send a <span className="italic text-accent">note.</span>
            </h3>
          </div>

          <div className="flex items-center gap-3">
            {hasAnyContent && !receipt ? (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-subtle transition-colors hover:text-danger cursor-pointer"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            ) : null}
            <p
              className={`font-mono text-[10.5px] uppercase tracking-[0.08em] tabular-nums ${
                isFormValid ? 'text-valid' : 'text-subtle'
              }`}
            >
              {completedCount}/{FIELD_ORDER.length} ready
            </p>
          </div>
        </div>

        {/* 5-segment progress indicator */}
        <div className="mt-4 grid grid-cols-5 gap-1.5" aria-hidden="true">
          {FIELD_ORDER.map((field) => {
            const valid = isFieldValid(field)
            const invalid = isFieldInvalid(field)
            return (
              <div
                key={field}
                className={`h-[2.5px] transition-colors duration-300 ${
                  valid ? 'bg-accent' : invalid ? 'bg-danger' : 'bg-surface-subtle'
                }`}
              />
            )
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {receipt ? (
          <motion.div
            key="receipt"
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
            className="py-10 sm:py-12"
          >
            <div className="inline-flex h-11 w-11 items-center justify-center border border-accent-border bg-accent-soft text-accent">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>

            <h4
              ref={receiptHeadingRef}
              tabIndex={-1}
              className="mt-5 font-serif text-3xl font-normal tracking-[-0.02em] text-ink outline-none"
            >
              Thank you, <span className="italic text-accent">{receipt.name}.</span>
            </h4>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
              {receipt.needsActivation
                ? `Your inquiry reached the mail relay for ${PROFILE.email}. Check the inbox once to complete activation so future messages deliver straight through.`
                : `Your message regarding "${receipt.subject}" has been sent to ${PROFILE.email}. I typically reply within 24 hours.`}
            </p>

            <dl className="mt-6 grid gap-3 border-y border-line py-4 font-mono text-[11px] sm:grid-cols-2">
              <div>
                <dt className="uppercase tracking-[0.1em] text-subtle">Purpose</dt>
                <dd className="mt-1 text-ink">{receipt.purpose}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.1em] text-subtle">Subject</dt>
                <dd className="mt-1 text-ink">{receipt.subject}</dd>
              </div>
              {receipt.submittedAtIst ? (
                <div className="sm:col-span-2 border-t border-line pt-3">
                  <dt className="uppercase tracking-[0.1em] text-subtle">Dispatched</dt>
                  <dd className="mt-1 text-muted">{receipt.submittedAtIst}</dd>
                </div>
              ) : null}
            </dl>

            <button
              type="button"
              onClick={handleReset}
              className="ink-sweep-btn mt-7 inline-flex min-h-12 items-center gap-2 border border-line-strong px-5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:border-accent hover:text-canvas cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send another message</span>
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            method="POST"
            action={`https://formsubmit.co/${PROFILE.email}`}
            aria-labelledby={formHeadingId}
            noValidate
            onSubmit={handleSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="mt-6 space-y-5"
          >
            {/* Anti-spam honeypot hidden from keyboard & assistive tech */}
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor={`${uid}-honey`}>Leave this field empty</label>
              <input
                id={`${uid}-honey`}
                type="text"
                name="_honey"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {/* Row 1: Full Name + Email */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <label
                    htmlFor={fieldId('name')}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink"
                  >
                    <span>
                      Full Name <span className="text-danger" aria-hidden="true">*</span>
                    </span>
                    {isFieldValid('name') ? (
                      <Check className="h-3.5 w-3.5 text-valid" aria-label="Valid" />
                    ) : null}
                  </label>
                  <span
                    id={hintId('name')}
                    className={`font-mono text-[10.5px] tabular-nums ${
                      nameWords >= CONTACT_LIMITS.name.maxWords ? 'text-gold' : 'text-subtle'
                    }`}
                  >
                    {nameWords}/{CONTACT_LIMITS.name.maxWords} words
                  </span>
                </div>
                <input
                  ref={(el) => {
                    fieldRefs.current.name = el
                  }}
                  id={fieldId('name')}
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  maxLength={CONTACT_LIMITS.name.maxChars}
                  placeholder="Aarav Sharma"
                  value={values.name}
                  aria-invalid={isFieldInvalid('name') ? 'true' : 'false'}
                  aria-describedby={describedBy('name')}
                  onFocus={() => handleFocus('name')}
                  onKeyDown={(e) => handleLimitedKeyDown('name', e)}
                  onPaste={(e) => handlePaste('name', e)}
                  onChange={(e) => applyFieldValue('name', e.target.value)}
                  onBlur={() => handleBlur('name', 'Full Name')}
                  className={`editorial-field ${
                    isFieldInvalid('name')
                      ? 'is-invalid'
                      : isFieldValid('name')
                        ? 'is-valid'
                        : ''
                  }`}
                />
                <FieldFeedback
                  id={errorId('name')}
                  error={isFieldInvalid('name') ? errors.name : undefined}
                  notice={limitNotices.name}
                />
              </div>

              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <label
                    htmlFor={fieldId('email')}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink"
                  >
                    <span>
                      Email Address <span className="text-danger" aria-hidden="true">*</span>
                    </span>
                    {isFieldValid('email') ? (
                      <Check className="h-3.5 w-3.5 text-valid" aria-label="Valid" />
                    ) : null}
                  </label>
                  <span
                    id={hintId('email')}
                    className={`font-mono text-[10.5px] tabular-nums ${
                      values.email.length >= CONTACT_LIMITS.email.maxChars
                        ? 'text-gold'
                        : 'text-subtle'
                    }`}
                  >
                    {values.email.length}/{CONTACT_LIMITS.email.maxChars}
                  </span>
                </div>
                <input
                  ref={(el) => {
                    fieldRefs.current.email = el
                  }}
                  id={fieldId('email')}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  maxLength={CONTACT_LIMITS.email.maxChars}
                  placeholder="you@company.com"
                  value={values.email}
                  aria-invalid={isFieldInvalid('email') ? 'true' : 'false'}
                  aria-describedby={describedBy('email')}
                  onFocus={() => handleFocus('email')}
                  onKeyDown={handleEmailKeyDown}
                  onPaste={(e) => handlePaste('email', e)}
                  onChange={(e) => applyFieldValue('email', e.target.value)}
                  onBlur={() => handleBlur('email', 'Email Address')}
                  className={`editorial-field ${
                    isFieldInvalid('email')
                      ? 'is-invalid'
                      : isFieldValid('email')
                        ? 'is-valid'
                        : ''
                  }`}
                />
                <FieldFeedback
                  id={errorId('email')}
                  error={isFieldInvalid('email') ? errors.email : undefined}
                  notice={limitNotices.email}
                />
                {emailSuggestion && !isFieldInvalid('email') ? (
                  <button
                    type="button"
                    onClick={() => handleApplyEmailSuggestion(emailSuggestion)}
                    className="mt-2 inline-flex items-center gap-1 font-mono text-[10.5px] text-accent underline underline-offset-4 hover:opacity-80 cursor-pointer"
                  >
                    Did you mean {emailSuggestion}?
                  </button>
                ) : null}
              </div>
            </div>

            {/* Row 2: Purpose + Subject */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <label
                    htmlFor={fieldId('purpose')}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink"
                  >
                    <span>
                      Purpose <span className="text-danger" aria-hidden="true">*</span>
                    </span>
                    {isFieldValid('purpose') ? (
                      <Check className="h-3.5 w-3.5 text-valid" aria-label="Valid" />
                    ) : null}
                  </label>
                  <span
                    id={hintId('purpose')}
                    className="font-mono text-[10.5px] text-subtle"
                  >
                    Select one
                  </span>
                </div>
                <div className="relative">
                  <select
                    ref={(el) => {
                      fieldRefs.current.purpose = el
                    }}
                    id={fieldId('purpose')}
                    name="purpose"
                    required
                    value={values.purpose}
                    aria-invalid={isFieldInvalid('purpose') ? 'true' : 'false'}
                    aria-describedby={describedBy('purpose')}
                    onFocus={() => handleFocus('purpose')}
                    onChange={(e) => {
                      const val = e.target.value
                      setValues((prev) => ({ ...prev, purpose: val }))
                      setTouched((prev) => ({ ...prev, purpose: true }))
                      setSubmitError(null)
                      const err = validateField('purpose', val)
                      setErrors((prev) => {
                        if (!err) {
                          if (!prev.purpose) return prev
                          const next = { ...prev }
                          delete next.purpose
                          return next
                        }
                        return { ...prev, purpose: err }
                      })
                      if (!err) clearPoliteAnnouncementIfMatch('purpose')
                    }}
                    onBlur={() => handleBlur('purpose', 'Purpose')}
                    className={`editorial-field editorial-select pr-10 ${
                      !values.purpose ? 'text-subtle' : 'text-ink'
                    } ${
                      isFieldInvalid('purpose')
                        ? 'is-invalid'
                        : isFieldValid('purpose')
                          ? 'is-valid'
                          : ''
                    }`}
                  >
                    <option value="" disabled>
                      Choose a purpose…
                    </option>
                    {PURPOSE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="select-fallback-chevron pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                    aria-hidden="true"
                  />
                </div>
                <FieldFeedback
                  id={errorId('purpose')}
                  error={isFieldInvalid('purpose') ? errors.purpose : undefined}
                />
              </div>

              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <label
                    htmlFor={fieldId('subject')}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink"
                  >
                    <span>
                      Subject <span className="text-danger" aria-hidden="true">*</span>
                    </span>
                    {isFieldValid('subject') ? (
                      <Check className="h-3.5 w-3.5 text-valid" aria-label="Valid" />
                    ) : null}
                  </label>
                  <span
                    id={hintId('subject')}
                    className={`font-mono text-[10.5px] tabular-nums ${
                      subjectWords >= CONTACT_LIMITS.subject.maxWords
                        ? 'text-gold'
                        : 'text-subtle'
                    }`}
                  >
                    {subjectWords}/{CONTACT_LIMITS.subject.maxWords} words
                  </span>
                </div>
                <input
                  ref={(el) => {
                    fieldRefs.current.subject = el
                  }}
                  id={fieldId('subject')}
                  name="subject"
                  type="text"
                  required
                  enterKeyHint="next"
                  maxLength={CONTACT_LIMITS.subject.maxChars}
                  placeholder="Role, project, or question"
                  value={values.subject}
                  aria-invalid={isFieldInvalid('subject') ? 'true' : 'false'}
                  aria-describedby={describedBy('subject')}
                  onFocus={() => handleFocus('subject')}
                  onKeyDown={(e) => handleLimitedKeyDown('subject', e)}
                  onPaste={(e) => handlePaste('subject', e)}
                  onChange={(e) => applyFieldValue('subject', e.target.value)}
                  onBlur={() => handleBlur('subject', 'Subject')}
                  className={`editorial-field ${
                    isFieldInvalid('subject')
                      ? 'is-invalid'
                      : isFieldValid('subject')
                        ? 'is-valid'
                        : ''
                  }`}
                />
                <FieldFeedback
                  id={errorId('subject')}
                  error={isFieldInvalid('subject') ? errors.subject : undefined}
                  notice={limitNotices.subject}
                />
              </div>
            </div>

            {/* Row 3: Message */}
            <div>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor={fieldId('message')}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink"
                >
                  <span>
                    Message <span className="text-danger" aria-hidden="true">*</span>
                  </span>
                  {isFieldValid('message') ? (
                    <Check className="h-3.5 w-3.5 text-valid" aria-label="Valid" />
                  ) : null}
                </label>
                <span
                  id={hintId('message')}
                  className={`font-mono text-[10.5px] tabular-nums ${
                    messageNearLimit ? 'text-gold' : 'text-subtle'
                  }`}
                >
                  {messageWords}/{CONTACT_LIMITS.message.maxWords} words · {messageChars}/
                  {CONTACT_LIMITS.message.maxChars} chars
                </span>
              </div>
              <textarea
                ref={(el) => {
                  fieldRefs.current.message = el
                }}
                id={fieldId('message')}
                name="message"
                required
                rows={5}
                maxLength={CONTACT_LIMITS.message.maxChars}
                placeholder="Share a quick overview of the role, project scope, timeline, or question…"
                value={values.message}
                aria-invalid={isFieldInvalid('message') ? 'true' : 'false'}
                aria-describedby={describedBy('message')}
                onFocus={() => handleFocus('message')}
                onKeyDown={(e) => handleLimitedKeyDown('message', e)}
                onPaste={(e) => handlePaste('message', e)}
                onChange={(e) => applyFieldValue('message', e.target.value)}
                onBlur={() => handleBlur('message', 'Message')}
                className={`editorial-field min-h-[144px] resize-y py-3 leading-relaxed ${
                  isFieldInvalid('message')
                    ? 'is-invalid'
                    : isFieldValid('message')
                      ? 'is-valid'
                      : ''
                }`}
              />
              {/* Smooth sapphire -> brass word-budget hairline */}
              <div className="h-[2px] w-full bg-surface-subtle overflow-hidden" aria-hidden="true">
                <div
                  className={`h-full transition-[width,background-color] duration-200 ${
                    messageNearLimit ? 'bg-gold' : 'bg-accent'
                  }`}
                  style={{ width: `${messageProgress}%` }}
                />
              </div>
              <FieldFeedback
                id={errorId('message')}
                error={isFieldInvalid('message') ? errors.message : undefined}
                notice={limitNotices.message}
              />
            </div>

            {/* Submit error banner with 3 instant zero-friction fallback options */}
            <AnimatePresence initial={false}>
              {submitError ? (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  role="alert"
                  className="border border-danger-border bg-danger-soft p-4 text-xs leading-relaxed text-ink"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-danger">{submitError}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        <a
                          href={buildGmailComposeHref(values)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 border border-accent bg-accent px-3.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-canvas transition-opacity hover:opacity-90"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Send via Gmail</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <a
                          href={buildMailtoHref(values)}
                          className="inline-flex min-h-9 items-center gap-1.5 border border-line-strong bg-surface px-3.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink transition-colors hover:border-accent hover:text-accent"
                        >
                          <span>Email App</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleCopyFallback()}
                          className="inline-flex min-h-9 items-center gap-1.5 border border-line-strong bg-surface px-3.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink transition-colors hover:border-accent hover:text-accent cursor-pointer"
                        >
                          {copiedFallback ? (
                            <>
                              <Check className="h-3 w-3 text-valid" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>Copy Message</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Footer submit bar with live readiness summary */}
            <div className="space-y-2 border-t border-line pt-5">
              <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
                <p
                  id={readinessId}
                  className="font-mono text-[10.5px] leading-relaxed text-subtle"
                >
                  {isFormValid ? (
                    <span className="inline-flex items-center gap-1.5 text-valid">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>All 5 fields valid — ready to send to {PROFILE.email}</span>
                    </span>
                  ) : (
                    <span>
                      Complete to send:{' '}
                      <span className="text-muted">
                        {missingFields.map((f) => FIELD_LABELS[f]).join(', ')}
                      </span>
                    </span>
                  )}
                </p>

                <button
                  type="submit"
                  disabled={!isFormValid || isSubmitting}
                  aria-describedby={readinessId}
                  className={`ink-sweep-btn inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 border px-6 font-mono text-[11px] uppercase tracking-[0.12em] sm:w-auto ${
                    !isFormValid || isSubmitting
                      ? 'cursor-not-allowed border-line-strong bg-surface-elevated text-subtle opacity-75'
                      : 'cursor-pointer border-ink bg-ink text-canvas hover:border-accent hover:text-canvas'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Sending…</span>
                    </>
                  ) : !isFormValid ? (
                    <>
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
              <p className="font-mono text-[10px] leading-relaxed text-subtle/80">
                Includes submission timestamp, device info &amp; approximate IP location for security verification.
              </p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

function FieldFeedback({
  id,
  error,
  notice,
}: {
  id: string
  error?: string
  notice?: string
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {error ? (
        <motion.p
          key="err"
          id={id}
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
          className="mt-2 flex items-start gap-1.5 text-xs font-medium leading-snug text-danger"
        >
          <AlertCircle className="mt-[1px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </motion.p>
      ) : notice ? (
        <motion.p
          key="notice"
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
          className="mt-2 font-mono text-[10.5px] leading-snug text-gold"
        >
          {notice}
        </motion.p>
      ) : null}
    </AnimatePresence>
  )
}
