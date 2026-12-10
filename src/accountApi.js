export function createAccountApi() {
  let tokens
  let refreshRequest

  async function request(path, options = {}, access) {
    const response = await fetch(`/api/${path}/`, {
      method: options.method || 'GET',
      headers: {
        ...(options.body && { 'Content-Type': 'application/json' }),
        ...(access && { Authorization: `Bearer ${access}` }),
      },
      body: options.body && JSON.stringify(options.body),
    })
    if (response.status === 204) return
    const data = await response.json().catch(() => null)
    if (!response.ok || data === null) {
      const error = new Error(data
        ? Object.entries(data).map(([field, message]) =>
          field === 'detail' ? message : `${field}: ${message}`).join(' ')
        : 'The API is unavailable. Check that Django is running.')
      error.status = response.status
      throw error
    }
    return data
  }

  return {
    async login(credentials, register) {
      if (register) await request('auth/register', { method: 'POST', body: credentials })
      tokens = await request('auth/token', { method: 'POST', body: credentials })
    },
    async call(path, options) {
      const access = tokens.access
      try {
        return await request(path, options, access)
      } catch (error) {
        if (error.status !== 401) throw error
        if (tokens.access === access) {
          refreshRequest ??= request('auth/refresh', {
            method: 'POST',
            body: { refresh: tokens.refresh },
          }).then(result => {
            tokens = { ...tokens, ...result }
          }).finally(() => {
            refreshRequest = undefined
          })
          await refreshRequest
        }
        return request(path, options, tokens.access)
      }
    },
  }
}
