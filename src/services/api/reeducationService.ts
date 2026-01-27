import { apiClient } from './apiClient'
import {
  ProgrammeReeducation,
  Exercice,
  AttributionProgramme,
  RealisationExercice,
  ProgrammeStats,
  ExerciceStats,
} from '@/types/reeducation.types'

export const reeducationService = {
  // Programmes de rééducation
  async getProgrammes(params?: {
    search?: string
    niveau?: string
    handicap?: string
    page?: number
    page_size?: number
  }): Promise<{ results: ProgrammeReeducation[]; count: number }> {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value))
      })
    }
    return apiClient.get(`/api/reeducation/programmes/?${queryParams}`)
  },

  async getProgramme(id: string): Promise<ProgrammeReeducation> {
    return apiClient.get(`/api/reeducation/programmes/${id}/`)
  },

  async createProgramme(data: Partial<ProgrammeReeducation>): Promise<ProgrammeReeducation> {
    return apiClient.post('/api/reeducation/programmes/', data)
  },

  async updateProgramme(id: string, data: Partial<ProgrammeReeducation>): Promise<ProgrammeReeducation> {
    return apiClient.put(`/api/reeducation/programmes/${id}/`, data)
  },

  async deleteProgramme(id: string): Promise<void> {
    await apiClient.delete(`/api/reeducation/programmes/${id}/`)
  },

  // Exercices
  async getExercices(params?: {
    search?: string
    type?: string
    programme?: string
    page?: number
    page_size?: number
  }): Promise<{ results: Exercice[]; count: number }> {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value))
      })
    }
    return apiClient.get(`/api/reeducation/exercices/?${queryParams}`)
  },

  async getExercice(id: string): Promise<Exercice> {
    return apiClient.get(`/api/reeducation/exercices/${id}/`)
  },

  async createExercice(data: Partial<Exercice>): Promise<Exercice> {
    return apiClient.post('/api/reeducation/exercices/', data)
  },

  async updateExercice(id: string, data: Partial<Exercice>): Promise<Exercice> {
    return apiClient.put(`/api/reeducation/exercices/${id}/`, data)
  },

  async deleteExercice(id: string): Promise<void> {
    await apiClient.delete(`/api/reeducation/exercices/${id}/`)
  },

  // Attributions de programmes
  async getAttributions(): Promise<AttributionProgramme[]> {
    return apiClient.get('/api/reeducation/attributions/')
  },

  async createAttribution(data: Partial<AttributionProgramme>): Promise<AttributionProgramme> {
    return apiClient.post('/api/reeducation/attributions/', data)
  },

  async updateAttribution(id: string, data: Partial<AttributionProgramme>): Promise<AttributionProgramme> {
    return apiClient.put(`/api/reeducation/attributions/${id}/`, data)
  },

  async deleteAttribution(id: string): Promise<void> {
    await apiClient.delete(`/api/reeducation/attributions/${id}/`)
  },

  // Réalisations d'exercices
  async getRealisations(): Promise<RealisationExercice[]> {
    return apiClient.get('/api/reeducation/realisations/')
  },

  async createRealisation(data: Partial<RealisationExercice>): Promise<RealisationExercice> {
    return apiClient.post('/api/reeducation/realisations/', data)
  },

  async updateRealisation(id: string, data: Partial<RealisationExercice>): Promise<RealisationExercice> {
    return apiClient.put(`/api/reeducation/realisations/${id}/`, data)
  },

  async deleteRealisation(id: string): Promise<void> {
    await apiClient.delete(`/api/reeducation/realisations/${id}/`)
  },

  // Statistiques
  async getStatistiques(): Promise<any> {
    return apiClient.get('/api/reeducation/statistiques/')
  },

  async getProgression(patientId?: string): Promise<any> {
    const url = patientId 
      ? `/api/reeducation/progression/${patientId}/`
      : '/api/reeducation/progression/'
    return apiClient.get(url)
  },

  // Types d'exercices
  async getTypesExercices(): Promise<Array<{ value: string; label: string }>> {
    return apiClient.get('/api/reeducation/exercices/types_exercices/')
  },

  // Programmes personnels
  async getMesProgrammes(): Promise<ProgrammeReeducation[]> {
    return apiClient.get('/api/reeducation/programmes/mes_programmes/')
  },

  // Programmes publics
  async getProgrammesPublics(): Promise<ProgrammeReeducation[]> {
    return apiClient.get('/api/reeducation/programmes/programmes_publics/')
  },
}