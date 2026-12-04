export function normalizeApiError(
  error,
  fallbackMessage = 'Something went wrong. Please try again.',
) {
  if (error?.isNormalizedError) {
    return error
  }

  const status = error?.response?.status ?? error?.status ?? null
  const responseData = error?.response?.data
  const envelopeError =
    responseData?.error ??
    (error?.code && error?.message && Array.isArray(error?.details)
      ? error
      : null)

  const details = Array.isArray(envelopeError?.details)
    ? envelopeError.details
    : []

  const fieldErrors = {}
  let retryAfterSeconds = null

  for (const item of details) {
    if (item && typeof item === 'object') {
      if (typeof item.field === 'string' && typeof item.message === 'string') {
        if (!fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message
        }
      }
      if (
        typeof item.retry_after_seconds === 'number' &&
        Number.isFinite(item.retry_after_seconds)
      ) {
        retryAfterSeconds = item.retry_after_seconds
      }
    }
  }

  const retryHeader = error?.response?.headers?.['retry-after']
  if (retryAfterSeconds === null && retryHeader !== undefined) {
    const parsedHeader = Number.parseInt(String(retryHeader), 10)
    if (!Number.isNaN(parsedHeader) && parsedHeader > 0) {
      retryAfterSeconds = parsedHeader
    }
  }

  const isNetworkFailure =
    Boolean(error?.isAxiosError) && !error?.response && error?.code !== 'ERR_CANCELED'

  const code =
    envelopeError?.code ||
    (isNetworkFailure ? 'NETWORK_ERROR' : null) ||
    (status === 429 ? 'RATE_LIMITED' : null) ||
    (status === 401 ? 'UNAUTHORIZED_ACCESS' : null) ||
    (status === 403 ? 'FORBIDDEN' : null) ||
    (status === 404 ? 'NOT_FOUND' : null) ||
    'INTERNAL_ERROR'

  const message =
    envelopeError?.message ||
    responseData?.message ||
    (isNetworkFailure
      ? 'Unable to reach the server. Check that the backend is running.'
      : null) ||
    error?.message ||
    fallbackMessage

  const normalized = new Error(message, { cause: error })
  normalized.name = 'NormalizedApiError'
  normalized.isNormalizedError = true
  normalized.status = status
  normalized.code = code
  normalized.details = details
  normalized.fieldErrors = fieldErrors
  normalized.retryAfterSeconds = retryAfterSeconds

  return normalized
}

export function getErrorMessage(
  error,
  fallbackMessage = 'Something went wrong. Please try again.',
) {
  return normalizeApiError(error, fallbackMessage).message
}
