import { useAuth } from '@/contexts/AuthContext'
import { UserRole } from '@/types/user.types'

export function usePermissions() {
  const { user } = useAuth()

  const hasRole = (role: UserRole | UserRole[]): boolean => {
    if (!user) return false
    
    if (Array.isArray(role)) {
      return role.includes(user.role)
    }
    
    return user.role === role
  }

  const canCreateProgramme = (): boolean => {
    return hasRole([UserRole.THERAPEUTE, UserRole.ADMIN])
  }

  const canCreateExercice = (): boolean => {
    return hasRole([UserRole.THERAPEUTE, UserRole.ADMIN])
  }

  const canAssignProgramme = (): boolean => {
    return hasRole([UserRole.THERAPEUTE, UserRole.ADMIN])
  }

  const canCreateOffre = (): boolean => {
    return hasRole([UserRole.ENTREPRISE, UserRole.ADMIN])
  }

  const canApplyToOffre = (): boolean => {
    return hasRole(UserRole.PATIENT)
  }

  const canManageUsers = (): boolean => {
    return hasRole(UserRole.ADMIN)
  }

  const canValidateContent = (): boolean => {
    return hasRole(UserRole.ADMIN)
  }

  const canViewStats = (): boolean => {
    return hasRole([UserRole.ADMIN, UserRole.THERAPEUTE, UserRole.ENTREPRISE])
  }

  const canEditProfile = (userId?: string): boolean => {
    if (!user) return false
    if (user.role === UserRole.ADMIN) return true
    if (userId) return user.id === userId
    return true
  }

  const isPatient = (): boolean => {
    return hasRole(UserRole.PATIENT)
  }

  const isTherapeute = (): boolean => {
    return hasRole(UserRole.THERAPEUTE)
  }

  const isEntreprise = (): boolean => {
    return hasRole(UserRole.ENTREPRISE)
  }

  const isAdmin = (): boolean => {
    return hasRole(UserRole.ADMIN)
  }

  return {
    hasRole,
    canCreateProgramme,
    canCreateExercice,
    canAssignProgramme,
    canCreateOffre,
    canApplyToOffre,
    canManageUsers,
    canValidateContent,
    canViewStats,
    canEditProfile,
    isPatient,
    isTherapeute,
    isEntreprise,
    isAdmin,
    userRole: user?.role,
  }
}