import axios from 'axios'

// Shared axios instance; auth interceptors are added in Phase 3.
const api = axios.create({ baseURL: '/api' })

export default api
