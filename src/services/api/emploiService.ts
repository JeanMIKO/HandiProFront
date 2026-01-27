import { apiClient } from './apiClient'
import {
  PointEntreprise,
  OffreEmploi,
  AmenagementPoste,
  Candidature,
  OffreSearchParams,
} from '@/types/emploi.types'

export const emploiService = {
  // Points entreprises
  async getEntreprises(params?: {
    search?: string
    secteur?: string
    score_min?: number
    page?: number
    page_size?: number
  }): Promise<{ results: PointEntreprise[]; count: number }> {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value))
      })
    }
    return apiClient.get(`/api/emploi/entreprises/?${queryParams}`)
  },

  async getEntreprise(id: string): Promise<PointEntreprise> {
    return apiClient.get(`/api/emploi/entreprises/${id}/`)
  },

  async createEntreprise(data: Partial<PointEntreprise>): Promise<PointEntreprise> {
    return apiClient.post('/api/emploi/entreprises/', data)
  },

  async updateEntreprise(id: string, data: Partial<PointEntreprise>): Promise<PointEntreprise> {
    return apiClient.put(`/api/emploi/entreprises/${id}/`, data)
  },

  // Offres d'emploi
  async getOffres(params?: OffreSearchParams): Promise<{ results: OffreEmploi[]; count: number }> {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value))
      })
    }
    return apiClient.get(`/api/emploi/offres/?${queryParams}`)
  },

  async getOffre(id: string): Promise<OffreEmploi> {
    return apiClient.get(`/api/emploi/offres/${id}/`)
  },

  async createOffre(data: Partial<OffreEmploi>): Promise<OffreEmploi> {
    return apiClient.post('/api/emploi/offres/', data)
  },

  async updateOffre(id: string, data: Partial<OffreEmploi>): Promise<OffreEmploi> {
    return apiClient.put(`/api/emploi/offres/${id}/`, data)
  },

  async deleteOffre(id: string): Promise<void> {
    await apiClient.delete(`/api/emploi/offres/${id}/`)
  },

  // Candidatures
  async getCandidatures(): Promise<Candidature[]> {
    return apiClient.get('/api/emploi/candidatures/')
  },

  async getCandidature(id: string): Promise<Candidature> {
    return apiClient.get(`/api/emploi/candidatures/${id}/`)
  },

  async createCandidature(data: Partial<Candidature>): Promise<Candidature> {
    return apiClient.post('/api/emploi/candidatures/', data)
  },

  async updateCandidature(id: string, data: Partial<Candidature>): Promise<Candidature> {
    return apiClient.put(`/api/emploi/candidatures/${id}/`, data)
  },

  async deleteCandidature(id: string): Promise<void> {
    await apiClient.delete(`/api/emploi/candidatures/${id}/`)
  },

  // Aménagements de poste
  async getAmenagements(offreId: string): Promise<AmenagementPoste[]> {
    return apiClient.get(`/api/emploi/amenagements/?offre=${offreId}`)
  },

  async createAmenagement(data: Partial<AmenagementPoste>): Promise<AmenagementPoste> {
    return apiClient.post('/api/emploi/amenagements/', data)
  },

  async updateAmenagement(id: string, data: Partial<AmenagementPoste>): Promise<AmenagementPoste> {
    return apiClient.put(`/api/emploi/amenagements/${id}/`, data)
  },

  async deleteAmenagement(id: string): Promise<void> {
    await apiClient.delete(`/api/emploi/amenagements/${id}/`)
  },

  // Statistiques emploi
  async getEmploiStats(): Promise<any> {
    return apiClient.get('/api/emploi/stats/')
  },

  // Recherche avancée
  async searchOffres(params: OffreSearchParams): Promise<{
    offres: OffreEmploi[]
    total: number
    page: number
    total_pages: number
  }> {
    const queryParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) queryParams.append(key, String(value))
    })
    return apiClient.get(`/api/emploi/recherche/?${queryParams}`)
  },

  // Filtres disponibles
  async getFiltresDisponibles(): Promise<{
    types_contrat: Array<{ value: string; label: string }>
    niveaux_adaptation: Array<{ value: string; label: string }>
    secteurs_activite: Array<{ value: string; label: string }>
  }> {
    return apiClient.get('/api/emploi/offres/filtres_disponibles/')
  },

  // Catégories d'aménagement
  async getCategoriesAmenagement(): Promise<Array<{ value: string; label: string }>> {
    return apiClient.get('/api/emploi/amenagements/categories_disponibles/')
  },

  // Validation (admin)
  async validerEntreprise(id: string): Promise<{ message: string }> {
    return apiClient.post(`/api/emploi/entreprises/${id}/valider/`)
  },

  async validerOffre(id: string): Promise<{ message: string }> {
    return apiClient.post(`/api/emploi/offres/${id}/valider/`)
  },

  // Changer statut candidature (entreprise)
  async changerStatutCandidature(id: string, statut: string, feedback?: string): Promise<{ message: string }> {
    return apiClient.post(`/api/emploi/candidatures/${id}/changer_statut/`, {
      statut,
      feedback,
    })
  },
}