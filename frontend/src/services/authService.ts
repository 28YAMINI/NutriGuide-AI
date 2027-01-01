import { rawApi } from './api'
import {
  clearTokens,
  setRefreshToken,
  setToken,
} from '../utils/token'

export const authService = {
  login: async (credentials: { email: string; password: string }) => {
    // Use rawApi for login so a stale access token is not attached.
    const response = await rawApi.post('/auth/login', credentials)

    const data = response.data

    // Store tokens using the same centralized keys used by api.ts.
    if (data?.token) {
      setToken(data.token)
    }

    if (data?.refreshToken) {
      setRefreshToken(data.refreshToken)
    }

    // Keep the user profile available for any UI that needs it.
    if (data?.user) {
      localStorage.setItem('user', JSON.stringify(data.user))
    }

    return data
  },

  register: async (data: any) => {
    return rawApi.post('/auth/register', data)
  },

  logout: async (payload?: { refreshToken?: string | null }) => {
    try {
      if (payload?.refreshToken) {
        await rawApi.post('/auth/logout', payload)
      }
    } catch {
      // Best-effort logout.
    } finally {
      clearTokens()
      localStorage.removeItem('user')
    }
  },
}

export default authService