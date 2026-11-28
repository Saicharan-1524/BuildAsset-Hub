import { createContext, useContext, useMemo, useState } from 'react'
import api, { DEMO_MODE, endpoints } from '../services/api'

const AuthContext = createContext(null)
const DEMO_ACCOUNTS_KEY = 'buildasset_demo_accounts'

function readDemoAccounts() {
  try {
    const accounts = JSON.parse(localStorage.getItem(DEMO_ACCOUNTS_KEY) || '[]')
    return Array.isArray(accounts) ? accounts : []
  } catch {
    return []
  }
}

function encodeBytes(bytes) {
  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
}

function decodeBytes(value) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0))
}

async function hashDemoPassword(password, salt) {
  if (!globalThis.crypto?.subtle) throw new Error('Secure demo sign-in requires a modern browser on localhost or HTTPS.')
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const result = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, key, 256)
  return encodeBytes(new Uint8Array(result))
}

function restoreSavedUser() {
  try {
    const savedUser = JSON.parse(localStorage.getItem('buildasset_user') || 'null')
    const savedToken = localStorage.getItem('buildasset_token')
    if (!savedUser || !savedToken) throw new Error('No saved session')

    const isDemoToken = savedToken.startsWith('demo-')
    if (isDemoToken !== DEMO_MODE) throw new Error('Session belongs to a different mode')
    if (isDemoToken) {
      const account = readDemoAccounts().find(item => String(item.username || '').toLowerCase() === String(savedUser.username || '').toLowerCase())
      if (!account) throw new Error('Demo session is not a registered account')
      return { username: account.username, name: account.name || account.username, email: account.email, phone: account.phone, role: 'USER' }
    }
    return savedUser
  } catch {
    localStorage.removeItem('buildasset_token')
    localStorage.removeItem('buildasset_user')
    return null
  }
}

function decodeToken(token) {
  try {
    const encoded = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '='))
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return {}
  }
}

function extractToken(responseData) {
  const value = typeof responseData === 'string'
    ? responseData.trim()
    : responseData?.token || responseData?.accessToken || responseData?.jwt
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('The authentication service did not return a token.')
  }
  return value.trim().replace(/^"|"$/g, '')
}

function normalizeRole(value, fallback = 'USER') {
  const role = Array.isArray(value)
    ? value.map(item => typeof item === 'string' ? item : item?.authority || item?.name || '').join(' ')
    : String(value || '')
  if (/ADMIN/i.test(role)) return 'ADMIN'
  if (/USER/i.test(role)) return 'USER'
  return fallback
}

export function getHomePath(profile) {
  return isAdminRole(profile?.role) ? '/monitoring' : '/dashboard'
}

export function isAdminRole(role) {
  return String(role || '').toUpperCase().replace(/^ROLE_/, '') === 'ADMIN'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(restoreSavedUser)
  const [token, setToken] = useState(() => localStorage.getItem('buildasset_token'))

  const saveSession = (responseData, fallbackUser = {}, fallbackRole = 'USER') => {
    const accessToken = extractToken(responseData)
    const claims = decodeToken(accessToken)
    const claimedRole = claims.role || claims.roles || claims.authorities || claims.authority
    const username = claims.username || claims.user_name || claims.sub || fallbackUser.username
    const profile = {
      ...fallbackUser,
      ...(claims.id != null ? { id: claims.id } : claims.userId != null ? { id: claims.userId } : {}),
      ...(claims.userId != null ? { userId: claims.userId } : {}),
      ...(username ? { username, name: fallbackUser.name || claims.name || username } : {}),
      ...(claims.email ? { email: claims.email } : {}),
      role: normalizeRole(claimedRole, fallbackRole)
    }
    localStorage.setItem('buildasset_token', accessToken)
    localStorage.setItem('buildasset_user', JSON.stringify(profile))
    setToken(accessToken)
    setUser(profile)
    return profile
  }

  const login = async (username, password) => {
    if (DEMO_MODE) {
      const account = readDemoAccounts().find(item => item.username.toLowerCase() === String(username || '').trim().toLowerCase())
      if (!account) throw new Error('Account not found. Create an account before signing in.')
      const actualHash = await hashDemoPassword(password, decodeBytes(account.salt))
      if (actualHash !== account.passwordHash) throw new Error('Invalid password. Please try again.')
      return saveSession('demo-user-session', { username: account.username, name: account.name || account.username, email: account.email, phone: account.phone }, 'USER')
    }
    const response = await api.post(`${endpoints.auth}/login`, { username, password })
    return saveSession(response.data, { username }, 'USER')
  }

  const loginAdmin = async (username, password) => {
    if (DEMO_MODE) throw new Error('Administrator sign-in requires backend mode.')
    const response = await api.post(`${endpoints.auth}/login`, { username, password })
    return saveSession(response.data, { username }, 'ADMIN')
  }

  const register = async form => {
    if (DEMO_MODE) {
      const username = String(form.username || form.email || '').trim()
      if (!username || !form.password) throw new Error('Enter a username and password.')
      const accounts = readDemoAccounts()
      if (accounts.some(account => account.username.toLowerCase() === username.toLowerCase())) {
        throw new Error('An account with this username already exists.')
      }
      const salt = crypto.getRandomValues(new Uint8Array(16))
      const account = {
        username,
        name: form.name || username,
        email: form.email || '',
        phone: form.phone || '',
        salt: encodeBytes(salt),
        passwordHash: await hashDemoPassword(form.password, salt)
      }
      localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify([...accounts, account]))
      return saveSession('demo-user-session', { username: account.username, name: account.name, email: account.email, phone: account.phone }, 'USER')
    }
    const username = String(form.username || '').trim()
    if (!username || !form.password) throw new Error('Enter a username and password.')
    await api.post(`${endpoints.auth}/register`, { username, password: form.password })
    return login(username, form.password)
  }

  const logout = () => {
    localStorage.removeItem('buildasset_token')
    localStorage.removeItem('buildasset_user')
    setToken(null)
    setUser(null)
  }

  const value = useMemo(() => ({ user, token, login, loginAdmin, register, logout }), [user, token])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
