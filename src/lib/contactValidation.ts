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

export function getActiveMailProvider(): 'web3forms' | 'custom' | 'formsubmit' {
  if (import.meta.env.VITE_WEB3FORMS_KEY?.trim()) return 'web3forms'
  if (import.meta.env.VITE_CONTACT_ENDPOINT?.trim()) return 'custom'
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

export interface SubmitResult {
  ok: boolean
  needsActivation?: boolean
  message: string
}

export async function submitContactMessage(
  values: ContactValues,
  honeypot: string,
): Promise<SubmitResult> {
  // Silent drop if bot filled the hidden honeypot field
  if (honeypot.trim().length > 0) {
    return { ok: true, message: 'Message received.' }
  }

  const provider = getActiveMailProvider()
  const web3Key = import.meta.env.VITE_WEB3FORMS_KEY?.trim()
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
          botcheck: '',
        }
      : {
          name: values.name.trim(),
          email: values.email.trim(),
          purpose: values.purpose,
          subject: values.subject.trim(),
          message: values.message.trim(),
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
    }
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === 'AbortError'
    return {
      ok: false,
      message: aborted
        ? provider === 'formsubmit'
          ? 'The free mail relay (formsubmit.co) timed out. Send your message instantly via Gmail, your email app, or copy it below — your draft is saved.'
          : 'Request timed out. Please try again or send via Gmail / your email app below.'
        : 'Unable to reach the mail relay right now. Send your message instantly via Gmail, your email app, or copy it below — your draft is saved.',
    }
  } finally {
    window.clearTimeout(timer)
  }
}
