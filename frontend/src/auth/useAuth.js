import { useContext } from 'react'
import { AuthContext } from './AuthContext'

/**
 * Returns { user, isCheckingSession, sessionMessage, login, logout }.
 * user: { account_id, username, role, resident_id, guard_id } or null.
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }
  return context
}
