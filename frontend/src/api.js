import { friendlyError, friendlyStatus } from './constants'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'
const TOKEN_KEY = 'techstock_token'

let token = null
let tokenPromise = null

export function resetSession() {
  token = null
  tokenPromise = null
  localStorage.removeItem(TOKEN_KEY)
}

async function createToken() {
  const response = await fetch(`${API_BASE}/sessions`, { method: 'POST' })
  if (!response.ok) throw new Error('network')
  const data = await response.json()
  token = data.token
  localStorage.setItem(TOKEN_KEY, token)
  return token
}

export async function ensureToken(force = false) {
  if (force) resetSession()
  if (token) return token
  const stored = localStorage.getItem(TOKEN_KEY)
  if (stored) {
    token = stored
    return token
  }
  if (!tokenPromise) {
    tokenPromise = createToken().finally(() => {
      tokenPromise = null
    })
  }
  return tokenPromise
}

async function readError(response) {
  try {
    const data = await response.json()
    if (typeof data.detail === 'string') return data.detail
    if (Array.isArray(data.detail)) {
      return data.detail.map((item) => item.msg || 'Invalid value').join('. ')
    }
  } catch {
    // Fall through to the status text.
  }
  return response.status === 401 ? 'Session required' : response.statusText || 'Request failed'
}

export async function api(path, options = {}, retried = false) {
  const session = await ensureToken()
  const headers = {
    Authorization: `Bearer ${session}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new Error('network')
  }
  if (response.status === 401 && !retried) {
    await ensureToken(true)
    return api(path, options, true)
  }
  if (!response.ok) {
    const detail = await readError(response)
    throw new Error(friendlyError(detail))
  }
  if (response.status === 204) return null
  return response.json()
}

export function statusLabel(status) {
  return friendlyStatus(status)
}

export const apiBase = API_BASE
