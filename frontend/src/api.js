const defaultApiUrl = `${window.location.protocol}//${window.location.hostname}:5000/api/v1`
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || defaultApiUrl).replace(/\/+$/, '')
let refreshSessionPromise

function refreshAdminSession() {
  if (!refreshSessionPromise) {
    refreshSessionPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    }).finally(() => { refreshSessionPromise = undefined })
  }
  return refreshSessionPromise
}

export async function apiRequest(path, options = {}) {
  const { body, credentials = 'omit', headers: suppliedHeaders, ...requestOptions } = options
  const headers = new Headers(suppliedHeaders)
  headers.set('Accept', 'application/json')
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  const sendRequest = () => fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    credentials,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  let response = await sendRequest()
  if (response.status === 401 && credentials === 'include' && !['/auth/login', '/auth/refresh', '/auth/logout'].includes(path)) {
    const refreshResponse = await refreshAdminSession()
    if (refreshResponse.ok) response = await sendRequest()
  }

  const result = await response.json()
  if (!response.ok) {
    const error = new Error(result.message || 'Request could not be completed')
    error.status = response.status
    throw error
  }
  return result
}
