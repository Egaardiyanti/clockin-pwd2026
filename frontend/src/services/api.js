const baseURL = import.meta.env.VITE_API_URL || '/api'

function buildUrl(path, params) {
  const base = baseURL.replace(/\/+$/, '')
  const endpoint = String(path).replace(/^\/+/, '')
  const url = new URL(`${base}/${endpoint}`, window.location.origin)

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue
      if (Array.isArray(value)) {
        for (const item of value) url.searchParams.append(key, String(item))
      } else {
        url.searchParams.set(key, String(value))
      }
    }
  }

  return url.toString()
}

async function request(method, path, data, config = {}) {
  const requestConfig = { ...config, method, url: path }
  const headers = new Headers(config.headers || {})
  headers.set('Accept', 'application/json')

  const token = localStorage.getItem('token')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let body
  if (data !== undefined) {
    if (data instanceof FormData) {
      body = data
    } else {
      headers.set('Content-Type', 'application/json')
      body = JSON.stringify(data)
    }
  }

  const controller = new AbortController()
  const timeout = Number(config.timeout)
  const timeoutId = timeout > 0
    ? window.setTimeout(() => controller.abort(), timeout)
    : null

  let response
  try {
    response = await fetch(buildUrl(path, config.params), {
      method,
      headers,
      body,
      signal: controller.signal,
    })
  } catch (cause) {
    const timedOut = controller.signal.aborted
    const error = new Error(
      timedOut ? 'Request timed out' : cause.message || 'Network request failed',
    )
    error.config = requestConfig
    if (timedOut) error.code = 'ECONNABORTED'
    throw error
  } finally {
    if (timeoutId !== null) window.clearTimeout(timeoutId)
  }

  const text = await response.text()
  let responseData = null
  if (text) {
    try {
      responseData = JSON.parse(text)
    } catch {
      responseData = text
    }
  }

  const result = {
    data: responseData,
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
    config: requestConfig,
  }

  if (!response.ok) {
    const message = responseData && typeof responseData === 'object'
      ? responseData.message
      : null
    const error = new Error(message || `Request failed with status code ${response.status}`)
    error.config = requestConfig
    error.response = result

    if (response.status === 401 && !String(path).includes('/login')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }

    throw error
  }

  return result
}

const api = {
  get: (path, config) => request('GET', path, undefined, config),
  post: (path, data, config) => request('POST', path, data, config),
  put: (path, data, config) => request('PUT', path, data, config),
  patch: (path, data, config) => request('PATCH', path, data, config),
  delete: (path, config) => request('DELETE', path, undefined, config),
}

export default api
