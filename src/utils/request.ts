import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import type { RefreshTokenRequest, RefreshTokenResponse } from '@/types/auth'
import { useTokenStore } from '@/stores/token'
import { useUserStore } from '@/stores/user'
import { ApiCode, ApiError, ApiType, type ApiBody } from '@/types/http'

declare module 'axios' {
  interface AxiosRequestConfig {
    skipAuth?: boolean
  }
}

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

const baseURL = import.meta.env.VITE_BASE_URL.replace(/\/$/, '')

const http = axios.create({
  baseURL,
  timeout: 10000,
})

http.interceptors.request.use((config) => {
  if (config.skipAuth) {
    return config
  }
  const { token } = useTokenStore.getState()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/** 刷新访问令牌。使用独立 axios，避免走带鉴权拦截器的实例。 */
async function refreshToken(data: RefreshTokenRequest): Promise<RefreshTokenResponse> {
  const { data: payload } = await axios.post<ApiBody<RefreshTokenResponse>>(
    `${baseURL}/refresh/token`,
    data,
    { timeout: 10000 },
  )
  if (payload.code !== ApiCode.Success || !payload.data?.token) {
    throw new ApiError(payload.type ?? ApiType.Error, payload.message || '刷新令牌失败')
  }
  return payload.data
}

let refreshing: Promise<string> | null = null

async function refreshAccessToken() {
  const { token, refreshToken: currentRefreshToken } = useTokenStore.getState()
  if (!currentRefreshToken) {
    throw new Error('缺少刷新令牌')
  }

  const data = await refreshToken({
    token,
    refresh_token: currentRefreshToken,
  })
  useTokenStore.getState().setToken(data.token, data.refresh_token)
  return data.token
}

function refreshOnce() {
  refreshing ??= refreshAccessToken().finally(() => {
    refreshing = null
  })
  return refreshing
}

http.interceptors.response.use(
  (response) => {
    const payload = response.data as ApiBody<unknown>
    if (payload && typeof payload === 'object' && 'code' in payload) {
      if (payload.code !== ApiCode.Success) {
        return Promise.reject(new ApiError(payload.type ?? ApiType.Error, payload.message || '请求失败'))
      }
    }
    return response
  },
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error)
    }

    const config = error.config as RetryConfig | undefined
    const isRefresh = config?.url?.includes('/refresh/token')
    const unauthorized = !config?.skipAuth && error.response?.status === 401
    if (unauthorized && config && !config._retry && !isRefresh) {
      config._retry = true
      try {
        const token = await refreshOnce()
        config.headers.Authorization = `Bearer ${token}`
        return http.request(config)
      } catch (refreshError) {
        useTokenStore.getState().clearToken()
        useUserStore.getState().clearUser()
        return Promise.reject(refreshError)
      }
    }

    if (unauthorized) {
      useTokenStore.getState().clearToken()
      useUserStore.getState().clearUser()
    }

    const data = error.response?.data
    let payload: unknown = data
    if (data instanceof Blob) {
      const text = await data.text()
      try {
        payload = JSON.parse(text) as unknown
      } catch {
        payload = text
      }
    }
    const message =
      typeof payload === 'string'
        ? payload
        : (payload as ApiBody<unknown> | undefined)?.message
    const type =
      payload && typeof payload === 'object' && 'type' in payload
        ? Number((payload as ApiBody<unknown>).type)
        : ApiType.Error
    return Promise.reject(new ApiError(Number.isFinite(type) ? type : ApiType.Error, message || '请求失败'))
  },
)

export function request<T>(config: AxiosRequestConfig) {
  return http.request<ApiBody<T>>(config).then((response) => response.data)
}

export function get<T>(url: string, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: 'GET', url })
}

/** 走统一鉴权的原始请求，供 blob 等非 JSON 响应使用。 */
export function requestRaw<T>(config: AxiosRequestConfig) {
  return http.request<T>(config)
}

export function post<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: 'POST', url, data })
}

export function put<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: 'PUT', url, data })
}

export function del<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
  return request<T>({ ...config, method: 'DELETE', url, data })
}
