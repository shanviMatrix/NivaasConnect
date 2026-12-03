import { ROLES } from '../auth/roles'

export const PATHS = {
  HOME: '/',
  LOGIN: '/login',
  ADMIN: '/admin',
  RESIDENT: '/resident',
  SECURITY: '/security',
}

// Where each role lands after signing in.
export const ROLE_HOME = {
  [ROLES.ADMIN]: PATHS.ADMIN,
  [ROLES.RESIDENT]: PATHS.RESIDENT,
  [ROLES.SECURITY]: PATHS.SECURITY,
}

// 'Security Guards' -> 'security-guards' (used for section URLs).
export const toSlug = (label) => label.toLowerCase().replace(/\s+/g, '-')

// After sign-in, return to the page the user was sent away from, but only if
// it belongs to their role; otherwise go to their role's home.
export function getPostLoginPath(user, from) {
  const home = ROLE_HOME[user.role] ?? PATHS.HOME
  const isOwnPage =
    typeof from === 'string' && (from === home || from.startsWith(`${home}/`))
  return isOwnPage ? from : home
}
