import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { jwtDecode } from 'jwt-decode'
import { User, AuthContextType, LoginCredentials, RegisterData } from '@/types/user.types'
import { authService } from '@/services/api/authService'
import { tokenService } from '@/services/storage/tokenService'
import { toast } from 'react-hot-toast'


interface DecodedToken {
  exp?: number
  [key: string]: any
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const accessToken = tokenService.getAccessToken()
      const refreshToken = tokenService.getRefreshToken()

      if (!accessToken || !refreshToken) {
        setLoading(false)
        return
      }

      // Vérifier si le token est expiré
      const decoded = jwtDecode<DecodedToken>(accessToken)
      const currentTime = Date.now() / 1000

      if (decoded.exp && decoded.exp < currentTime) {
        // Token expiré, essayer de rafraîchir
        await refreshAuth()
      } else {
        // Token valide, récupérer les infos utilisateur
        await fetchUser()
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      logout()
    } finally {
      setLoading(false)
    }
  }

  const fetchUser = async () => {
    try {
      const userData = await authService.getCurrentUser()
      setUser(userData)
    } catch (error) {
      console.error('Failed to fetch user:', error)
      logout()
    }
  }

  const refreshAuth = async () => {
    try {
      const newTokens = await authService.refreshToken()
      tokenService.setTokens(newTokens)
      await fetchUser()
    } catch (error) {
      console.error('Token refresh failed:', error)
      logout()
    }
  }

  const login = async (credentials: LoginCredentials) => {
    try {
      setLoading(true)
      const response = await authService.login(credentials)
      tokenService.setTokens(response)
      await fetchUser()
      toast.success('Connexion réussie !')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Échec de la connexion')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const register = async (data: RegisterData) => {
    try {
      setLoading(true)
      const response = await authService.register(data)
      toast.success('Compte créé avec succès !')
      return response
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Échec de l\'inscription')
      throw error
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    tokenService.clearTokens()
    setUser(null)
    toast.success('Déconnexion réussie')
  }

  const updateProfile = async (data: Partial<User>) => {
    try {
      const updatedUser = await authService.updateProfile(data)
      setUser(updatedUser)
      toast.success('Profil mis à jour avec succès')
      return updatedUser
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Échec de la mise à jour')
      throw error
    }
  }


  const changePassword = async (oldPassword: string, newPassword: string) => {
    try {
      
      await authService.changePassword(oldPassword, newPassword)
      toast.success('Mot de passe changé avec succès')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Échec du changement de mot de passe')
      throw error
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}