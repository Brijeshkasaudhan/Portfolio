import { PROFILE } from '../data/portfolio'

export type ContactFieldName = 'name' | 'email' | 'purpose' | 'subject' | 'message'

export interface ContactValues {
  name: string
  email: string
  purpose: string
  subject: string
  message: string
}

export type ContactErrors = Partial<Record<ContactFieldName, string>>

export const FIELD_LABELS: Record<ContactFieldName, string> = {
  name: 'Full Name',
  email: 'Email',
  purpose: 'Purpose',
  subject: 'Subject',
  message: 'Message',
}

export const PURPOSE_OPTIONS = [
  'Full-Time Engineering Role',
  'AI / RAG Consulting or Build',
  'Freelance Full-Stack Project',
  'Internship or Research Collaboration',
  'Speaking, Judging, or Hackathon',
  'General Inquiry',
] as const

export const CONTACT_LIMITS = {
  name: { maxWords: 6, maxChars: 70, minChars: 2 },
  email: { maxChars: 100 },
  subject: { maxWords: 12, maxChars: 120, minChars: 4 },
  message: { maxWords: 200, maxChars: 1800, minWords: 5, minChars: 15 },
} as const

export const CONTACT_REGEX = {
  // Unicode-safe name pattern: starts with a letter; allows spaces, dots, hyphens, apostrophes
  name: /^\p{L}[\p{L}\s.'-]*$/u,
  // Strict practical email regex: disallows consecutive dots, spaces, missing TLD
  email: /^(?!.*\.\.)[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
  // Starts with letter/number; allows standard prose punctuation in subject lines
  subject: /^[\p{L}\p{N}][\p{L}\p{N}\s.,!?'"():;&/+@#%-]*$/u,
} as const

const EMAIL_DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'hotmial.com': 'hotmail.com',
  'hotamil.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'iclod.com': 'icloud.com',
  'icloud.con': 'icloud.com',
  'protonmial.com': 'protonmail.com',
}

export function suggestEmailCorrection(rawEmail: string): string | null {
  const trimmed = rawEmail.trim()
  const atIndex = trimmed.indexOf('@')
  if (atIndex <= 0 || atIndex !== trimmed.lastIndexOf('@')) return null
  const local = trimmed.slice(0, atIndex)
  const domain = trimmed.slice(atIndex + 1).toLowerCase()
  const corrected = EMAIL_DOMAIN_TYPOS[domain]
  return corrected ? `${local}@${corrected}` : null
}

export function countWords(value: string): number {
  const trimmed = value.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

export function truncateToMaxWords(
  value: string,
  maxWords: number,
): { value: string; truncated: boolean } {
  const wordRegex = /\S+/g
  let count = 0
  let match: RegExpExecArray | null

  while ((match = wordRegex.exec(value)) !== null) {
    count += 1
    if (count === maxWords) {
      const endOfLimit = match.index + match[0].length
      const hasMoreContent = value.slice(endOfLimit).length > 0
      // Stop strictly at the end of the max-th word so trailing space cannot start word N+1
      return {
        value: value.slice(0, endOfLimit),
        truncated: hasMoreContent && /\S/.test(value.slice(endOfLimit)),
      }
    }
  }

  return { value, truncated: false }
}

export interface LimitResult {
  value: string
  hitWordLimit: boolean
  hitCharLimit: boolean
  atLimit: boolean
}

export function enforceWordAndCharLimit(
  rawValue: string,
  maxWords: number,
  maxChars: number,
): LimitResult {
  let value = rawValue
  let hitWordLimit = false
  let hitCharLimit = false

  if (countWords(value) >= maxWords) {
    const res = truncateToMaxWords(value, maxWords)
    if (res.truncated || res.value !== value) {
      hitWordLimit = true
    }
    value = res.value
  }

  if (value.length > maxChars) {
    value = value.slice(0, maxChars)
    hitCharLimit = true
  }

  const atLimit = countWords(value) >= maxWords || value.length >= maxChars
  return { value, hitWordLimit, hitCharLimit, atLimit }
}

export function enforceEmailLimit(rawValue: string): LimitResult {
  const stripped = rawValue.replace(/\s+/g, '')
  let value = stripped
  let hitCharLimit = false

  if (value.length > CONTACT_LIMITS.email.maxChars) {
    value = value.slice(0, CONTACT_LIMITS.email.maxChars)
    hitCharLimit = true
  }

  return {
    value,
    hitWordLimit: false,
    hitCharLimit,
    atLimit: value.length >= CONTACT_LIMITS.email.maxChars,
  }
}

export function shouldBlockKeyInsertion(
  currentValue: string,
  selectionStart: number,
  selectionEnd: number,
  insertedText: string,
  maxWords: number,
  maxChars: number,
): 'word' | 'char' | null {
  const next =
    currentValue.slice(0, selectionStart) + insertedText + currentValue.slice(selectionEnd)

  if (next.length > maxChars) {
    return 'char'
  }

  const isWhitespace = /^\s+$/.test(insertedText)
  const currentWords = countWords(currentValue)
  const nextWords = countWords(next)

  if (nextWords > maxWords) {
    return 'word'
  }

  // Cursor autostop: once maxWords is reached, block whitespace that would start word maxWords+1
  if (isWhitespace && currentWords >= maxWords && selectionStart === selectionEnd) {
    const afterCursor = currentValue.slice(selectionEnd)
    const beforeCursor = currentValue.slice(0, selectionStart)
    if (!/\S/.test(afterCursor) || /\S$/.test(beforeCursor)) {
      return 'word'
    }
  }

  return null
}

export function validateField(name: ContactFieldName, rawValue: string): string | undefined {
  const value = rawValue.trim()

  switch (name) {
    case 'name': {
      if (!value) return 'Please enter your full name.'
      if (value.length < CONTACT_LIMITS.name.minChars) {
        return `Please enter at least ${CONTACT_LIMITS.name.minChars} characters for your name.`
      }
      if (countWords(value) > CONTACT_LIMITS.name.maxWords) {
        return `Please keep your name within ${CONTACT_LIMITS.name.maxWords} words.`
      }
      if (value.length > CONTACT_LIMITS.name.maxChars) {
        return `Please keep your name within ${CONTACT_LIMITS.name.maxChars} characters.`
      }
      if (!CONTACT_REGEX.name.test(value)) {
        return 'Name may only contain letters, spaces, dots, hyphens, or apostrophes.'
      }
      return undefined
    }

    case 'email': {
      if (!value) return 'Please enter your email address.'
      if (/\s/.test(value)) return 'Email address cannot contain spaces.'
      if (value.length > CONTACT_LIMITS.email.maxChars) {
        return `Email address must be ${CONTACT_LIMITS.email.maxChars} characters or fewer.`
      }
      if (!CONTACT_REGEX.email.test(value)) {
        return 'Enter an email address in the format you@example.com.'
      }
      return undefined
    }

    case 'purpose': {
      if (!value) return 'Please select a purpose for reaching out.'
      if (!(PURPOSE_OPTIONS as readonly string[]).includes(value)) {
        return 'Please select a valid purpose from the list.'
      }
      return undefined
    }

    case 'subject': {
      if (!value) return 'Please enter a subject for your message.'
      if (value.length < CONTACT_LIMITS.subject.minChars) {
        return `Please enter at least ${CONTACT_LIMITS.subject.minChars} characters for the subject.`
      }
      if (countWords(value) > CONTACT_LIMITS.subject.maxWords) {
        return `Please keep the subject within ${CONTACT_LIMITS.subject.maxWords} words.`
      }
      if (value.length > CONTACT_LIMITS.subject.maxChars) {
        return `Please keep the subject within ${CONTACT_LIMITS.subject.maxChars} characters.`
      }
      if (!CONTACT_REGEX.subject.test(value)) {
        return 'Subject must start with a letter or number and avoid unusual symbols.'
      }
      return undefined
    }

    case 'message': {
      if (!value) return 'Please enter your message.'
      const words = countWords(value)
      if (value.length < CONTACT_LIMITS.message.minChars || words < CONTACT_LIMITS.message.minWords) {
        return `Please write at least ${CONTACT_LIMITS.message.minWords} words (${CONTACT_LIMITS.message.minChars} characters) with brief context.`
      }
      if (words > CONTACT_LIMITS.message.maxWords) {
        return `Please keep your message within ${CONTACT_LIMITS.message.maxWords} words.`
      }
      if (value.length > CONTACT_LIMITS.message.maxChars) {
        return `Please keep your message within ${CONTACT_LIMITS.message.maxChars} characters.`
      }
      return undefined
    }
  }
}

export function validateAllFields(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {}
  const fields: ContactFieldName[] = ['name', 'email', 'purpose', 'subject', 'message']
  for (const field of fields) {
    const err = validateField(field, values[field])
    if (err) errors[field] = err
  }
  return errors
}

// Public client-side Web3Forms access key (override via VITE_WEB3FORMS_KEY env var)
const DEFAULT_WEB3FORMS_KEY = '5cc9a78b-5237-4b24-b2d6-f8d1d6e5bcfe'

export function getWeb3FormsKey(): string {
  return import.meta.env.VITE_WEB3FORMS_KEY?.trim() || DEFAULT_WEB3FORMS_KEY
}

export function getActiveMailProvider(): 'web3forms' | 'custom' | 'formsubmit' {
  if (import.meta.env.VITE_CONTACT_ENDPOINT?.trim()) return 'custom'
  if (getWeb3FormsKey()) return 'web3forms'
  return 'formsubmit'
}

export function formatPlainTextMessage(values: ContactValues): string {
  const subject = `[Portfolio · ${values.purpose || 'Inquiry'}] ${values.subject.trim() || 'Hello Brijesh'}`
  return [
    `To: ${PROFILE.email}`,
    `Subject: ${subject}`,
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Purpose: ${values.purpose}`,
    '',
    values.message.trim(),
  ].join('\n')
}

export function buildMailtoHref(values: ContactValues): string {
  const subject = encodeURIComponent(
    `[Portfolio · ${values.purpose || 'Inquiry'}] ${values.subject.trim() || 'Hello Brijesh'}`,
  )
  const body = encodeURIComponent(
    [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      `Purpose: ${values.purpose}`,
      '',
      values.message.trim(),
    ].join('\n'),
  )
  return `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
}

export function buildGmailComposeHref(values: ContactValues): string {
  const to = encodeURIComponent(PROFILE.email)
  const su = encodeURIComponent(
    `[Portfolio · ${values.purpose || 'Inquiry'}] ${values.subject.trim() || 'Hello Brijesh'}`,
  )
  const body = encodeURIComponent(
    [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      `Purpose: ${values.purpose}`,
      '',
      values.message.trim(),
    ].join('\n'),
  )
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${body}`
}

export interface SubmissionMeta {
  submittedAtIst: string
  submittedAtUtc: string
  senderLocalTime: string
  senderTimezone: string
  ipAddress: string
  location: string
  isp: string
  coordinates: string
  device: string
}

function describeDevice(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  const isMobile = /Mobi|Android|iPhone|iPod/i.test(ua)
  const isTablet = /iPad|Tablet/i.test(ua)
  const formFactor = isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop'

  const os = /Windows NT/i.test(ua)
    ? 'Windows'
    : /Mac OS X|Macintosh/i.test(ua)
      ? 'macOS'
      : /Android/i.test(ua)
        ? 'Android'
        : /iPhone|iPad|iPod/i.test(ua)
          ? 'iOS'
          : /Linux/i.test(ua)
            ? 'Linux'
            : 'Unknown OS'

  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /Chrome\//i.test(ua) && !/Edg\//i.test(ua)
      ? 'Chrome'
      : /Firefox\//i.test(ua)
        ? 'Firefox'
        : /Safari\//i.test(ua) && !/Chrome\//i.test(ua)
          ? 'Safari'
          : 'Browser'

  const viewport =
    typeof window !== 'undefined' ? `${window.innerWidth}×${window.innerHeight}` : 'unknown'

  return `${formFactor} · ${os} · ${browser} (${viewport})`
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs: number): Promise<T | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    // Plain simple GET (no custom headers) avoids unnecessary CORS preflights
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

export async function collectSubmissionMeta(): Promise<SubmissionMeta> {
  const now = new Date()
  const submittedAtUtc = now.toISOString()

  let submittedAtIst: string
  try {
    submittedAtIst = `${new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium',
      hour12: true,
    }).format(now)} IST`
  } catch {
    submittedAtIst = submittedAtUtc
  }

  let senderTimezone = 'Unknown'
  let senderLocalTime = submittedAtUtc
  try {
    senderTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown'
    senderLocalTime = `${new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'medium',
      hour12: true,
    }).format(now)} (${senderTimezone})`
  } catch {
    // Keep UTC fallback
  }

  const device = describeDevice()

  // Primary: GeoJS (fast, free, CORS *, generous limits, returns IP + city/region/country/ISP/coords)
  const geoJs = await fetchJsonWithTimeout<{
    ip?: string
    city?: string
    region?: string
    country?: string
    latitude?: string | number
    longitude?: string | number
    organization_name?: string
    organization?: string
  }>('https://get.geojs.io/v1/ip/geo.json', 2600)

  if (geoJs?.ip) {
    const parts = [geoJs.city, geoJs.region, geoJs.country].filter(Boolean)
    const lat = geoJs.latitude !== undefined ? Number(geoJs.latitude) : NaN
    const lng = geoJs.longitude !== undefined ? Number(geoJs.longitude) : NaN
    const coordinates =
      Number.isFinite(lat) && Number.isFinite(lng)
        ? `${lat.toFixed(4)}, ${lng.toFixed(4)}`
        : 'Unavailable'
    return {
      submittedAtIst,
      submittedAtUtc,
      senderLocalTime,
      senderTimezone,
      ipAddress: geoJs.ip,
      location: parts.length ? `${parts.join(', ')} (approx. via IP)` : 'Unavailable',
      isp: geoJs.organization_name || geoJs.organization || 'Unavailable',
      coordinates,
      device,
    }
  }

  // Fallback 1: ipwho.is (CORS *, IP + city/region/country/postal/ISP/coords)
  const geo = await fetchJsonWithTimeout<{
    success?: boolean
    ip?: string
    city?: string
    region?: string
    country?: string
    postal?: string
    latitude?: number
    longitude?: number
    connection?: { isp?: string; org?: string }
  }>('https://ipwho.is/', 2500)

  if (geo?.success && geo.ip) {
    const parts = [geo.city, geo.region, geo.country, geo.postal].filter(Boolean)
    const coordinates =
      typeof geo.latitude === 'number' && typeof geo.longitude === 'number'
        ? `${geo.latitude.toFixed(4)}, ${geo.longitude.toFixed(4)}`
        : 'Unavailable'
    return {
      submittedAtIst,
      submittedAtUtc,
      senderLocalTime,
      senderTimezone,
      ipAddress: geo.ip,
      location: parts.length ? `${parts.join(', ')} (approx. via IP)` : 'Unavailable',
      isp: geo.connection?.isp || geo.connection?.org || 'Unavailable',
      coordinates,
      device,
    }
  }

  // Fallback 2: ipify.org (CORS *, IP-only)
  const ipOnly = await fetchJsonWithTimeout<{ ip?: string }>(
    'https://api.ipify.org?format=json',
    1800,
  )

  return {
    submittedAtIst,
    submittedAtUtc,
    senderLocalTime,
    senderTimezone,
    ipAddress: ipOnly?.ip || 'Unavailable (blocked by browser/network)',
    location: 'Unavailable (blocked by browser/network)',
    isp: 'Unavailable',
    coordinates: 'Unavailable',
    device,
  }
}

export interface SubmitResult {
  ok: boolean
  needsActivation?: boolean
  message: string
  meta?: SubmissionMeta
}

export async function submitContactMessage(
  values: ContactValues,
  honeypot: string,
): Promise<SubmitResult> {
  // Silent drop if bot filled the hidden honeypot field
  if (honeypot.trim().length > 0) {
    return { ok: true, message: 'Message received.' }
  }

  const meta = await collectSubmissionMeta()

  const provider = getActiveMailProvider()
  const web3Key = getWeb3FormsKey()
  const customEndpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim()

  const endpoint =
    provider === 'web3forms'
      ? 'https://api.web3forms.com/submit'
      : provider === 'custom' && customEndpoint
        ? customEndpoint
        : `https://formsubmit.co/ajax/${PROFILE.email}`

  const timeoutMs = provider === 'formsubmit' ? 6000 : 12000
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)

  const metadataFields = {
    submitted_at_ist: meta.submittedAtIst,
    submitted_at_utc: meta.submittedAtUtc,
    sender_local_time: meta.senderLocalTime,
    sender_ip_address: meta.ipAddress,
    sender_location: meta.location,
    sender_isp: meta.isp,
    sender_coordinates: meta.coordinates,
    sender_device: meta.device,
  }

  const payload =
    provider === 'web3forms'
      ? {
          access_key: web3Key,
          name: values.name.trim(),
          email: values.email.trim(),
          from_name: values.name.trim(),
          subject: `[Portfolio · ${values.purpose}] ${values.subject.trim()}`,
          purpose: values.purpose,
          message: values.message.trim(),
          ...metadataFields,
          botcheck: '',
        }
      : {
          name: values.name.trim(),
          email: values.email.trim(),
          purpose: values.purpose,
          subject: values.subject.trim(),
          message: values.message.trim(),
          ...metadataFields,
          _subject: `[Portfolio · ${values.purpose}] ${values.subject.trim()}`,
          _template: 'table',
          _captcha: 'false',
          _honey: '',
        }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify(payload),
    })

    const data = (await response.json().catch(() => null)) as {
      ok?: boolean
      success?: boolean | string
      message?: string
      error?: string
    } | null

    const succeeded =
      response.ok &&
      (data?.success === true ||
        data?.success === 'true' ||
        data?.ok === true ||
        data === null)

    if (!succeeded) {
      const serverMsg =
        (typeof data?.message === 'string' && data.message.trim()) ||
        (typeof data?.error === 'string' && data.error.trim()) ||
        'The mail relay did not accept the message right now. Send instantly via Gmail or your email app below.'
      return { ok: false, message: serverMsg }
    }

    const rawMsg = typeof data?.message === 'string' ? data.message : ''
    const needsActivation = provider === 'formsubmit' && /activat/i.test(rawMsg)

    return {
      ok: true,
      needsActivation,
      message: needsActivation
        ? rawMsg
        : `Your message has been sent to ${PROFILE.email}.`,
      meta,
    }
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === 'AbortError'
    return {
      ok: false,
      message: aborted
        ? 'Automatic delivery is temporarily unavailable right now. Send your message instantly via Gmail, your email app, or copy it below — your draft is saved.'
        : 'Unable to reach the mail service right now. Send your message instantly via Gmail, your email app, or copy it below — your draft is saved.',
      meta,
    }
  } finally {
    window.clearTimeout(timer)
  }
}
