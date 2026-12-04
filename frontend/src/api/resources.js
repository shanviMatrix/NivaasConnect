import { apiRequest } from './client'

const withBody = (method, body) => ({ method, body: JSON.stringify(body) })

export const apiGet = (path) => apiRequest(path)
export const apiPost = (path, body) => apiRequest(path, withBody('POST', body))
export const apiPut = (path, body) => apiRequest(path, withBody('PUT', body))
export const apiDelete = (path) => apiRequest(path, { method: 'DELETE' })

// The backend returns lists in pages of at most 100 rows. Read every page so
// tables and counts reflect the whole database, not just the first page.
const PAGE_SIZE = 100

export async function fetchAll(path) {
  const separator = path.includes('?') ? '&' : '?'
  const rows = []

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await apiRequest(
      `${path}${separator}limit=${PAGE_SIZE}&offset=${offset}`,
    )
    rows.push(...page)
    if (page.length < PAGE_SIZE) return rows
  }
}
