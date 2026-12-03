const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// Set by AuthProvider so an expired/invalid session logs the user out everywhere.
let onUnauthorized = null

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

// FastAPI returns `detail` as a string for HTTPException and as a list of
// objects for request validation (422) errors.
function getErrorMessage(data, status) {
  const { detail } = data

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item) => String(item.msg || '').replace(/^Value error, /, ''))
      .filter(Boolean)
      .join(' ')
  }

  return status >= 500
    ? 'Server error. Please try again later.'
    : 'Something went wrong.'
}

/**
 * The login token lives in an httpOnly cookie set by the backend. JavaScript
 * never sees it; `credentials: 'include'` makes the browser send it.
 *
 * @param {string} path  API path, e.g. '/auth/me'
 * @param {RequestInit & { silent?: boolean }} options
 *   silent: a 401 is just an error for the caller and does not end the
 *   session (used for login and the startup session check).
 */
export async function apiRequest(path, { silent = false, headers, ...options } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
    })
  } catch {
    throw new ApiError(
      'Cannot reach the server. Check your connection and try again.',
      0,
    )
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    if (response.status === 401 && !silent) {
      onUnauthorized?.()
    }
    throw new ApiError(getErrorMessage(data, response.status), response.status)
  }

  return data
}
