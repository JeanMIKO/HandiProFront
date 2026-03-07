import { apiClient } from './apiClient'
import {
    User, 
  ProfilHandicap,
  ProfilTherapeute,
  ProfilProfessionnel,
  PatientTherapeute,
} from '@/types/user.types'


export const userService = {
  // Profil handicap
  async getProfilHandicap(): Promise<ProfilHandicap> {
    return apiClient.get('/api/auth/profil-handicap/')
  },

  async updateProfilHandicap(data: Partial<ProfilHandicap>): Promise<ProfilHandicap> {
    return apiClient.put('/api/auth/profil-handicap/', data)
  },

  async getUserDetails(userId: string): Promise<any> {
    return apiClient.get(`/api/auth/users/${userId}/details/`);
  },

  

  // Profil thérapeute
  async getProfilTherapeute(): Promise<ProfilTherapeute> {
    return apiClient.get('/api/auth/profil-therapeute/')
  },

  async updateProfilTherapeute(data: Partial<ProfilTherapeute>): Promise<ProfilTherapeute> {
    return apiClient.put('/api/auth/profil-therapeute/', data)
  },

  async getAdminStats(): Promise<any> {
    return apiClient.get('/api/auth/admin/stats/');
  },


  // Profil professionnel
  async getProfilProfessionnel(): Promise<ProfilProfessionnel> {
    return apiClient.get('/api/auth/profil-professionnel/')
  },

  async updateProfilProfessionnel(data: Partial<ProfilProfessionnel>): Promise<ProfilProfessionnel> {
    return apiClient.put('/api/auth/profil-professionnel/', data)
  },

  // Relations patient-thérapeute
  async getPatientTherapeuteRelations(): Promise<PatientTherapeute[]> {
    return apiClient.get('/api/auth/patient-therapeute/')
  },

  async createPatientTherapeuteRelation(data: Partial<PatientTherapeute>): Promise<PatientTherapeute> {
    return apiClient.post('/api/auth/patient-therapeute/', data)
  },

  async updatePatientTherapeuteRelation(id: string, data: Partial<PatientTherapeute>): Promise<PatientTherapeute> {
    return apiClient.put(`/api/auth/patient-therapeute/${id}/`, data)
  },

  async deletePatientTherapeuteRelation(id: string): Promise<void> {
    await apiClient.delete(`/api/auth/patient-therapeute/${id}/`)
  },


  // Recherche d'utilisateurs (admin)
  async searchUsers(params: {
    search?: string
    role?: string
    is_active?: boolean
    page?: number
  }): Promise<any> {
    const queryParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) queryParams.append(key, String(value))
    })
    return apiClient.get(`/api/auth/users/?${queryParams}`)
    
  },

  // Gestion des utilisateurs (admin)
  async updateUserStatus(id: string, is_active: boolean): Promise<User> {
    return apiClient.patch(`/api/auth/users/${id}/`, { is_active })
  },

  async validateUser(id: string, est_valide: boolean): Promise<User> {
    return apiClient.patch(`/api/auth/users/${id}/`, { est_valide })
  },

   deleteUser: async (id: string): Promise<void> => {
  return apiClient.delete(`/api/auth/users/${id}/`);
}

}