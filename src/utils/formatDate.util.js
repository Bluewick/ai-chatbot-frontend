const relativeTimeFormatter = new Intl.RelativeTimeFormat('en', {
  numeric: 'auto',
})

const fullDateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const shortTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

const shortMonthDayFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
})

const shortMonthDayYearFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const utcChartDateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const compactNumberFormatter = new Intl.NumberFormat(undefined, {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const standardNumberFormatter = new Intl.NumberFormat(undefined)

function toValidDate(dateInput) {
  if (!dateInput) return null
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatRelativeTime(dateInput) {
  const date = toValidDate(dateInput)
  if (!date) return ''

  const now = Date.now()
  const diffSeconds = Math.round((date.getTime() - now) / 1000)
  const absSeconds = Math.abs(diffSeconds)

  if (absSeconds < 45) {
    return 'just now'
  }

  const diffMinutes = Math.round(diffSeconds / 60)
  if (Math.abs(diffMinutes) < 60) {
    return relativeTimeFormatter.format(diffMinutes, 'minute')
  }

  const diffHours = Math.round(diffSeconds / 3600)
  if (Math.abs(diffHours) < 24) {
    return relativeTimeFormatter.format(diffHours, 'hour')
  }

  const diffDays = Math.round(diffSeconds / 86400)
  if (Math.abs(diffDays) < 7) {
    return relativeTimeFormatter.format(diffDays, 'day')
  }

  const currentYear = new Date().getFullYear()
  return date.getFullYear() === currentYear
    ? shortMonthDayFormatter.format(date)
    : shortMonthDayYearFormatter.format(date)
}

export function formatDateTime(dateInput) {
  const date = toValidDate(dateInput)
  return date ? fullDateTimeFormatter.format(date) : '—'
}

export function formatMessageTime(dateInput) {
  const date = toValidDate(dateInput)
  return date ? shortTimeFormatter.format(date) : ''
}

export function formatChartDateLabel(isoDateString) {
  if (typeof isoDateString !== 'string') return ''
  const match = isoDateString.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (match) {
    const year = Number.parseInt(match[1], 10)
    const month = Number.parseInt(match[2], 10) - 1
    const day = Number.parseInt(match[3], 10)
    return utcChartDateFormatter.format(new Date(Date.UTC(year, month, day)))
  }
  const fallback = toValidDate(isoDateString)
  return fallback ? shortMonthDayFormatter.format(fallback) : isoDateString
}

export function formatLatency(latencyMs) {
  if (typeof latencyMs !== 'number' || !Number.isFinite(latencyMs) || latencyMs < 0) {
    return null
  }
  if (latencyMs < 1000) {
    return `${Math.round(latencyMs)}ms`
  }
  return `${(latencyMs / 1000).toFixed(1)}s`
}

export function formatCompactNumber(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '0'
  }
  return compactNumberFormatter.format(value)
}

export function formatNumber(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '0'
  }
  return standardNumberFormatter.format(value)
}
