export interface ProgrammeReeducation {
  id: string
  createur: string
  createur_nom: string
  titre: string
  description: string
  objectifs: string
  duree_estimee_semaines: number
  niveau_difficulte: string
  niveau_difficulte_display: string
  handicaps_cibles: string[]
  categories_cibles: string[]
  resultats_attendus: string
  prerequis?: string
  materiel_necessaire: string[]
  precautions?: string
  statut: string
  statut_display: string
  est_public: boolean
  date_creation: string
  date_modification: string
  nombre_vues: number
  nombre_attributions: number
  exercices_count: number
  exercices: Exercice[]
}

export interface Exercice {
  id: string
  programme?: string
  programme_titre: string
  createur: string
  createur_nom: string
  titre: string
  description: string
  instructions: string
  type_exercice: string
  type_exercice_display: string
  duree_estimee_minutes: number
  frequence_recommandee: string
  url_video?: string
  video_file?: string
  images: string[]
  ordre_dans_programme: number
  materiel_requis: string[]
  precautions?: string
  variantes_adaptees: any[]
  niveaux_difficulte: any[]
  est_valide: boolean
  est_public: boolean
  date_creation: string
  date_modification: string
  nombre_vues: number
  nombre_realisations: number
}

export interface AttributionProgramme {
  id: string
  patient: string
  patient_nom: string
  programme: string
  programme_titre: string
  programme_details: ProgrammeReeducation
  therapeute: string
  therapeute_nom: string
  date_attribution: string
  date_debut: string
  date_fin_prevue?: string
  date_fin_reelle?: string
  statut: string
  statut_display: string
  objectifs_personnalises?: string
  frequence_recommandee: string
  progression: number
  derniere_seance?: string
  prochaine_seance?: string
  notes_therapeute?: string
  notes_patient?: string
  date_modification: string
}

export interface RealisationExercice {
  id: string
  exercice: string
  exercice_titre: string
  exercice_details: Exercice
  attribution: string
  attribution_details: AttributionProgramme
  patient: string
  patient_nom: string
  date_realisation: string
  date_saisie: string
  niveau_douleur?: number
  niveau_difficulte?: number
  duree_minutes?: number
  repetitions?: number
  commentaires_patient?: string
  observations?: string
  est_complete: boolean
  est_valide: boolean
  qualite_execution?: number
  effort_percu?: number
  date_modification: string
}

export interface ProgrammeStats {
  programme_id: string
  programme_titre: string
  nombre_attributions: number
  taux_completion_moyen: number
  progression_moyenne: number
}

export interface ExerciceStats {
  exercice_id: string
  exercice_titre: string
  type_exercice: string
  nombre_realisations: number
  difficulte_moyenne: number
  douleur_moyenne: number
}

export interface PatientProgression {
  date: string
  progression: number
  exercices_completes: number
  duree_totale: number
}

export interface Subtitle {
  id: string;
  exercice_id: string;
  start_time: number; 
  end_time: number; 
  text: string;
  language: string;
  created_at: string;
}

export interface VideoMetadata {
  url: string;
  duration: number; 
  format: string;
  resolution: string;
  has_subtitles: boolean;
  subtitles_languages: string[];
}

export interface PatientProgressionDetail {
  patient_id: string;
  patient_nom: string;
  progression_globale: number;
  exercices_completes: number;
  exercices_total: number;
  temps_total: number; 
  programmes_suivis: number;
  derniere_seance?: string;
  progression_par_programme: Array<{
    programme_id: string;
    programme_titre: string;
    progression: number;
    exercices_completes: number;
    exercices_total: number;
    derniere_seance?: string;
  }>;
  evolution_temporelle: Array<{
    date: string;
    progression: number;
    exercices_completes: number;
    duree_minutes: number;
  }>;
}