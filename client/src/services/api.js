import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const tokenStore = {
  get access() { return localStorage.getItem('accessToken') },
  get refresh() { return localStorage.getItem('refreshToken') },
  set({ accessToken, refreshToken }) {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
  },
  clear() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  },
}

api.interceptors.request.use((config) => {
  if (tokenStore.access) config.headers.Authorization = `Bearer ${tokenStore.access}`
  return config
})

// On 401, try once to get a new access token with the refresh token, then retry the request.
let refreshing = null
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    const isAuthCall = original?.url?.startsWith('/auth/')
    if (error.response?.status === 401 && !original._retry && !isAuthCall && tokenStore.refresh) {
      original._retry = true
      try {
        refreshing ??= axios.post('/api/auth/refresh', { refreshToken: tokenStore.refresh }).finally(() => { refreshing = null })
        const { data } = await refreshing
        tokenStore.set(data.data)
        original.headers.Authorization = `Bearer ${data.data.accessToken}`
        return api(original)
      } catch {
        tokenStore.clear()
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Turns an axios error into a readable message (includes field-level validation details).
export const errorMessage = (err) => {
  const data = err.response?.data
  if (!data) return err.message || 'Something went wrong'
  if (Array.isArray(data.details) && data.details.length && data.details[0].message) {
    return `${data.message}: ${data.details.map((d) => d.message).join(', ')}`
  }
  return data.message || 'Something went wrong'
}

export default api
