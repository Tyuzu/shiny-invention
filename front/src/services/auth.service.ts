import type { User } from "../core/events/events"
import { StorageAdapter } from "../core/storage/storage"
import { ApiClient } from "../core/api/api-client"

export interface AuthCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  user: User
}

export class AuthService {
  private api: ApiClient
  private tokenKey = 'auth_token'

  constructor(
    private storage: StorageAdapter,
    private key: string,
    private baseUrl: string = ""
  ) {
    this.api = new ApiClient(this.baseUrl)
  }

  getUser(): User | null {
    return this.storage.get<User | null>(this.key, null)
  }

  getToken(): string | null {
    return this.storage.get<string | null>(this.tokenKey, null)
  }

  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUser()
  }

  async login(credentials: AuthCredentials): Promise<User> {
    try {
      const response = await this.api.post<AuthResponse>('/api/v1/auth/login', credentials)
      
      // Store token and user
      this.storage.set(this.tokenKey, response.token)
      this.storage.set(this.key, response.user)
      
      // Set auth header for future requests
      this.setAuthHeader(response.token)
      
      return response.user
    } catch (error) {
      throw new Error(`Login failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  logout() {
    this.storage.remove(this.key)
    this.storage.remove(this.tokenKey)
    this.clearAuthHeader()
  }

  restoreSession(): boolean {
    const token = this.getToken()
    const user = this.getUser()
    
    if (token && user) {
      this.setAuthHeader(token)
      return true
    }
    
    return false
  }

  private setAuthHeader(token: string): void {
    sessionStorage.setItem('Authorization', `Bearer ${token}`)
  }

  private clearAuthHeader(): void {
    sessionStorage.removeItem('Authorization')
  }
}
