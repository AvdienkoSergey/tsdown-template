/**
 * Date formatting options
 */
export interface FormatDateOptions {
  /** Include time in output */
  includeTime?: boolean
  /** Use 12-hour format (AM/PM) */
  use12Hour?: boolean
  /** Locale for formatting */
  locale?: string
  /** Date style */
  dateStyle?: 'full' | 'long' | 'medium' | 'short'
  /** Time style */
  timeStyle?: 'full' | 'long' | 'medium' | 'short'
}

/**
 * Format a date into a human-readable string
 *
 * @param date - The date to format (Date object, timestamp, or ISO string)
 * @param options - Formatting options
 * @returns Formatted date string
 *
 * @example
 * ```typescript
 * import { formatDate } from 'tsdown-template/utils'
 *
 * // Basic date formatting
 * formatDate(new Date())
 * // => "12/12/2025"
 *
 * // With time
 * formatDate(new Date(), { includeTime: true })
 * // => "12/12/2025, 10:30:45 AM"
 *
 * // Custom locale and style
 * formatDate(new Date(), {
 *   locale: 'en-US',
 *   dateStyle: 'long',
 *   timeStyle: 'short',
 *   includeTime: true
 * })
 * // => "December 12, 2025 at 10:30 AM"
 * ```
 */
export function formatDate(
  date: Date | number | string,
  options: FormatDateOptions = {}
): string {
  const {
    includeTime = false,
    use12Hour = true,
    locale = 'en-US',
    dateStyle = 'short',
    timeStyle = 'short',
  } = options

  // Normalize input to Date object
  const dateObj = normalizeDate(date)

  if (!isValidDate(dateObj)) {
    throw new Error(`Invalid date: ${date}`)
  }

  // Use Intl.DateTimeFormat for locale-aware formatting
  const formatOptions: Intl.DateTimeFormatOptions = {}

  if (includeTime) {
    formatOptions.dateStyle = dateStyle
    formatOptions.timeStyle = timeStyle
    if (use12Hour) {
      formatOptions.hour12 = true
    }
  } else {
    formatOptions.dateStyle = dateStyle
  }

  const formatter = new Intl.DateTimeFormat(locale, formatOptions)
  return formatter.format(dateObj)
}

/**
 * Format date as relative time (e.g., "2 hours ago", "in 3 days")
 *
 * @param date - The date to format
 * @param options - Formatting options
 * @returns Relative time string
 *
 * @example
 * ```typescript
 * import { formatRelativeTime } from 'tsdown-template/utils'
 *
 * const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000)
 * formatRelativeTime(pastDate)
 * // => "2 hours ago"
 *
 * const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
 * formatRelativeTime(futureDate)
 * // => "in 3 days"
 * ```
 */
export function formatRelativeTime(
  date: Date | number | string,
  options: { locale?: string } = {}
): string {
  const { locale = 'en-US' } = options
  const dateObj = normalizeDate(date)

  if (!isValidDate(dateObj)) {
    throw new Error(`Invalid date: ${date}`)
  }

  const now = Date.now()
  const diffMs = dateObj.getTime() - now

  // Define time units in milliseconds
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['year', 365 * 24 * 60 * 60 * 1000],
    ['month', 30 * 24 * 60 * 60 * 1000],
    ['week', 7 * 24 * 60 * 60 * 1000],
    ['day', 24 * 60 * 60 * 1000],
    ['hour', 60 * 60 * 1000],
    ['minute', 60 * 1000],
    ['second', 1000],
  ]

  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })

  for (const [unit, ms] of units) {
    if (Math.abs(diffMs) >= ms) {
      const value = Math.round(diffMs / ms)
      return formatter.format(value, unit)
    }
  }

  return formatter.format(0, 'second')
}

/**
 * Check if a date is valid
 */
function isValidDate(date: Date): boolean {
  return date instanceof Date && !isNaN(date.getTime())
}

/**
 * Normalize various date inputs to Date object
 */
function normalizeDate(date: Date | number | string): Date {
  if (date instanceof Date) {
    return date
  }
  if (typeof date === 'number') {
    return new Date(date)
  }
  if (typeof date === 'string') {
    return new Date(date)
  }
  throw new Error(`Unsupported date type: ${typeof date}`)
}
