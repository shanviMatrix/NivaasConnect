import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { PATHS, ROLE_HOME } from './paths'

export function FullPageLoader() {
  return <div className="app-loading" role="status">Loading…</div>
}

/**
 * Renders children only for a signed-in user with the given role.
 * - still checking the session -> loading screen
 * - signed out (or session expired) -> /login, remembering this page
 * - signed in with another role -> that role's own dashboard
 *
 * This only controls what the UI shows. The backend enforces the real
 * permissions on every API request.
 */
export function RequireRole({ role, children }) {
  const { user, isCheckingSession } = useAuth()
  const location = useLocation()

  if (isCheckingSession) return <FullPageLoader />

  if (!user) {
    return (
      <Navigate to={PATHS.LOGIN} replace state={{ from: location.pathname }} />
    )
  }

  if (user.role !== role) {
    return <Navigate to={ROLE_HOME[user.role] ?? PATHS.HOME} replace />
  }

  return children
}
