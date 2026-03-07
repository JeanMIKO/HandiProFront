import { apiClient } from './apiClient'
import {
  LoginCredentials,
  RegisterData,
  User,
  AuthResponse,
  TokenRefreshResponse,
} from '@/types/user.types'

export const authService = {
  // Connexion
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/api/auth/login/', credentials)
  },

  // Inscription
  async register(data: RegisterData): Promise<{ user: User; message: string }> {
    return apiClient.post<{ user: User; message: string }>('/api/auth/register/', data)
  },

  // Déconnexion
  async logout(): Promise<{ message: string }> {
    const refreshToken = localStorage.getItem('refreshToken')
    return apiClient.post<{ message: string }>('/api/auth/logout/', { refresh: refreshToken })
  },

  // Rafraîchir le token
  async refreshToken(): Promise<TokenRefreshResponse> {
    const refreshToken = localStorage.getItem('refreshToken')
    return apiClient.post<TokenRefreshResponse>('/api/auth/token/refresh/', { refresh: refreshToken })
  },

  // Récupérer l'utilisateur courant
  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>('/api/auth/profile/')
  },

  // Mettre à jour le profil
  async updateProfile(data: Partial<User>): Promise<User> {
    return apiClient.put<User>('/api/auth/profile/', data)
  },

  // Changer le mot de passe
  async changePassword(oldPassword: string, newPassword: string): Promise<{ message: string }> {
    return apiClient.put<{ message: string }>('/api/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
    })
  },

  // Récupérer les statistiques utilisateur
  async getUserStats(): Promise<any> {
    return apiClient.get<any>('/api/auth/stats/')
  },

  // Vérifier si l'email existe
  async checkEmail(email: string): Promise<{ exists: boolean }> {
    return apiClient.get<{ exists: boolean }>(`/api/auth/check-email/?email=${email}`)
  },

  // Demander une réinitialisation de mot de passe
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>('/api/auth/password-reset/', { email })
  },


  // Confirmer la réinitialisation de mot de passe
  async confirmPasswordReset(
    uid: string,
    token: string,
    newPassword: string
  ): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>('/api/auth/password-reset/confirm/', {
      uid,
      token,
      new_password: newPassword,
    })
  },
  
}

