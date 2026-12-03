import { apiRequest } from './client'

// On success the backend sets the httpOnly auth cookie.
export const loginRequest = (username, password) =>
  apiRequest('/auth/login', {
    method: 'POST',
    silent: true, // a 401 here means wrong credentials, not an expired session
    body: JSON.stringify({ username, password }),
  })

// The backend clears the cookie (JavaScript can't delete an httpOnly cookie).
export const logoutRequest = () =>
  apiRequest('/auth/logout', { method: 'POST', silent: true })

export const fetchCurrentUser = ({ silent = false } = {}) =>
  apiRequest('/auth/me', { silent })
