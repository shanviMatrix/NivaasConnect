import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchCurrentUser, loginRequest, logoutRequest } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { AuthContext } from './AuthContext'
import { ROLE_LABELS } from './roles'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // The auth cookie is httpOnly, so the only way to know whether the browser
  // still has a valid session is to ask the server once on startup.
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [sessionMessage, setSessionMessage] = useState('')

  // Any API call that gets a 401 while signed in ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
      setSessionMessage('Your session has expired. Please sign in again.')
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  // Restore the session after a page refresh.
  useEffect(() => {
    let cancelled = false

    fetchCurrentUser({ silent: true })
      .then((account) => {
        if (!cancelled) setUser(account)
      })
      // 401: not signed in. Network error: treated as signed out for now;
      // the cookie is kept, so the next page load can try again.
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsCheckingSession(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (username, password, { expectedRole } = {}) => {
    const { user: account } = await loginRequest(username, password)

    // The server has already set the cookie, so clear it again on a role
    // mismatch rather than leaving a session the UI doesn't show.
    if (expectedRole && account.role !== expectedRole) {
      await logoutRequest().catch(() => {})
      const actual = ROLE_LABELS[account.role] ?? account.role
      throw new Error(
        `This account belongs to ${actual}, not ${ROLE_LABELS[expectedRole]}.`,
      )
    }

    setSessionMessage('')
    setUser(account)
    return account
  }, [])

  const logout = useCallback(async () => {
    // Wait for the server to clear the cookie before showing signed-out UI,
    // so an immediate re-login can't race with the cookie being deleted.
    await logoutRequest().catch(() => {})
    setSessionMessage('')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isCheckingSession, sessionMessage, login, logout }),
    [user, isCheckingSession, sessionMessage, login, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
