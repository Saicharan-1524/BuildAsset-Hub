import axios from 'axios'

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
  timeout: 12000
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('buildasset_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  response => response,
  error => Promise.reject(error)
)

export default api

export const endpoints = {
  auth: '/api/auth',
  contractors: '/api/contractors',
  equipment: '/api/equipment',
  rentals: '/api/rentals',
  dispatches: '/api/dispatches',
  payments: '/api/payments'
}
