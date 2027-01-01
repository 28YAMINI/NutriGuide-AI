
import axios from 'axios'
import { getToken } from '../utils/token'

/**
 * Custom event dispatched when an authenticated request receives
 * a final 401 response.
 */
export const AUTH_UNAUTHORIZED_EVENT =
    'nutriguide:unauthorized'

/**
 * Axios instance configured for the NutriGuide AI backend.
 *
 * - Base URL: /api
 * - Request interceptor: attaches JWT from token.ts
 * - Response interceptor: handles authentication and server errors
 */
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
})

// ─── Request Interceptor ─────────────────────────────────────────────────────

api.interceptors.request.use(
    (config) => {
        const token = getToken()

        console.log(
            '[API] Request:',
            config.method?.toUpperCase(),
            config.url,
            'Token exists:',
            !!token,
        )

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => Promise.reject(error),
)

// ─── Response Interceptor ────────────────────────────────────────────────────

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const { response, config } = error

        if (!response) {
            console.error(
                '[API] Network error — no response received',
            )

            return Promise.reject(error)
        }

        const { status } = response

        switch (status) {
            case 401: {
                console.warn(
                    '[API] 401 Unauthorized:',
                    config?.method?.toUpperCase(),
                    config?.url,
                )

                /*
                 * IMPORTANT:
                 *
                 * Do not immediately clear the user's tokens
                 * and redirect to /login here.
                 *
                 * A 401 can come from an individual endpoint
                 * that has an authentication/authorization issue.
                 *
                 * Clearing the entire authentication state here
                 * makes it impossible for the calling service to
                 * handle the error gracefully.
                 *
                 * The error is still rejected so the calling
                 * service/page can handle it.
                 */
                window.dispatchEvent(
                    new CustomEvent(
                        AUTH_UNAUTHORIZED_EVENT,
                        {
                            detail: {
                                url: config?.url,
                                method:
                                    config?.method,
                            },
                        },
                    ),
                )

                break
            }

            case 403: {
                console.warn(
                    '[API] 403 Forbidden — insufficient permissions',
                )

                break
            }

            case 500: {
                console.error(
                    '[API] 500 Internal Server Error',
                )

                break
            }

            default: {
                break
            }
        }

        return Promise.reject(error)
    },
)

/**
 * Bare axios instance without the authentication interceptor.
 *
 * Used for refresh and logout operations.
 */
const rawApi = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
})

export { rawApi }

export default api

