const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'
const USER_KEY = 'user'

export const tokenService = {
  // Getters
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY)
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  },

  getUser(): any | null {
    const userStr = localStorage.getItem(USER_KEY)
    return userStr ? JSON.parse(userStr) : null
  },

  // Setters
  setAccessToken(token: string): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, token)
  },

  setRefreshToken(token: string): void {
    localStorage.setItem(REFRESH_TOKEN_KEY, token)
  },

  setUser(user: any): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  setTokens(tokens: { access: string; refresh: string }): void {
    this.setAccessToken(tokens.access)
    this.setRefreshToken(tokens.refresh)
  },

  // Clear
  clearTokens(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },

  // Vérification
  hasTokens(): boolean {
    return !!this.getAccessToken() && !!this.getRefreshToken()
  },

  // Récupération des tokens d'authentification pour les requêtes
  getAuthHeader(): { Authorization: string } | {} {
    const token = this.getAccessToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  },
}