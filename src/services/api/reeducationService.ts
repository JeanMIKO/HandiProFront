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

  // Upload de vidéo pour exercice
  async uploadVideo(exerciceId: string, videoFile: File): Promise<any> {
    const formData = new FormData();
    formData.append('video_file', videoFile);
    
    return apiClient.patch(`/api/reeducation/exercices/${exerciceId}/upload_video/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Ajouter des sous-titres à une vidéo
  async addSubtitles(exerciceId: string, subtitles: Array<{
    start_time: number;
    end_time: number;
    text: string;
    language: string;
  }>): Promise<void> {
    return apiClient.post(`/api/reeducation/exercices/${exerciceId}/add_subtitles/`, {
      subtitles,
    });
  },

  // Créer une réalisation d'exercice
  async createRealisation(data: {
  exercice: string;
  attribution?: string;
  patient?: string;
  niveau_douleur?: number;
  niveau_difficulte?: number;
  duree_minutes?: number;
  repetitions?: number;
  commentaires_patient?: string;
  observations?: string;
  qualite_execution?: number;
  effort_percu?: number;
  est_complete: boolean;
  date_realisation?: string;
}): Promise<any> {
  return apiClient.post('/api/reeducation/realisations/', data);
},

  // Marquer exercice comme complété
  async markAsComplete(realisationId: string, data: Partial<any>): Promise<any> {
    return apiClient.patch(`/api/reeducation/realisations/${realisationId}/`, data);
  },

  // Récupérer les exercices d'aujourd'hui
  async getTodayExercices(patientId: string): Promise<any[]> {
    const today = new Date().toISOString().split('T')[0];
    return apiClient.get(`/api/reeducation/exercices/aujourdhui/?patient=${patientId}&date=${today}`);
  },

  // Statistiques de progression
  async getPatientProgression(patientId: string): Promise<any> {
    return apiClient.get(`/api/reeducation/progression/${patientId}/`);
  },

  

// Obtenir la progression détaillée d'un patient
async getPatientProgressionDetail(patientId: string): Promise<{
  progression_globale: number;
  exercices_completes: number;
  exercices_total: number;
  temps_total: number;
  progression_par_programme: Array<{
    programme_id: string;
    programme_titre: string;
    progression: number;
    derniere_seance: string;
  }>;
  evolution_7_jours: Array<{
    date: string;
    progression: number;
    exercices_completes: number;
  }>;
}> {
  return apiClient.get(`/api/reeducation/patients/${patientId}/progression_detail/`);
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