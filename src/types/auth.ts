import type { User } from './user'

export interface LoginRequest {
  phone: string
  password: string
}

export interface RefreshTokenRequest {
  token: string
  refresh_token: string
}

export interface LoginResponse {
  token: string
  refresh_token: string
  user: User
}

export interface RefreshTokenResponse {
  token: string
  refresh_token: string
}
