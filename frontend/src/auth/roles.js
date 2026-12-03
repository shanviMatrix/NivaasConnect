// Must match the CHECK constraint on user_accounts.role in the database.
export const ROLES = {
  ADMIN: 'Admin',
  RESIDENT: 'Resident',
  SECURITY: 'Security',
}

// Text shown in the UI for each role.
export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.RESIDENT]: 'Resident',
  [ROLES.SECURITY]: 'Security Guard',
}
