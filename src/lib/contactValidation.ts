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

export function getContactEndpoint(): string {
  const override = import.meta.env.VITE_CONTACT_ENDPOINT?.trim()
  return override || `https://formsubmit.co/ajax/${PROFILE.email}`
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
    return {
      ok: true,
      message: 'Message received.',
    }
  }

  const endpoint = getContactEndpoint()
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        purpose: values.purpose,
        subject: values.subject.trim(),
        message: values.message.trim(),
        _subject: `[Portfolio · ${values.purpose}] ${values.subject.trim()}`,
        _template: 'table',
        _captcha: 'false',
        _honey: '',
      }),
    })

    const data = (await response.json().catch(() => null)) as {
      success?: boolean | string
      message?: string
    } | null

    const succeeded =
      response.ok && (data?.success === true || data?.success === 'true' || data === null)

    if (!succeeded) {
      const serverMsg =
        typeof data?.message === 'string' && data.message.trim()
          ? data.message.trim()
          : 'Could not send right now. Please try again or use your email app.'
      return { ok: false, message: serverMsg }
    }

    const rawMsg = typeof data?.message === 'string' ? data.message : ''
    const needsActivation = /activat/i.test(rawMsg)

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
        ? 'Request timed out. Please check your connection or send via your email app below.'
        : 'Unable to reach the mail service right now. You can send directly using your email app below.',
    }
  } finally {
    window.clearTimeout(timer)
  }
}
