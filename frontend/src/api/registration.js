import { apiRequest } from './client'

// Public: used by the sign-up form before the user has an account.
export const fetchRegistrationApartments = () =>
  apiRequest('/registration/apartments')

export const submitRegistrationRequest = (payload) =>
  apiRequest('/registration/requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

// Admin only.
export const fetchRegistrationRequests = () =>
  apiRequest('/registration/requests')

export const reviewRegistrationRequest = (requestId, action) =>
  apiRequest(`/registration/requests/${requestId}`, {
    method: 'PATCH',
    body: JSON.stringify({ action }),
  })
