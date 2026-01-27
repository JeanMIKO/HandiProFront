export interface PointEntreprise {
  id: string
  utilisateur: string
  utilisateur_nom: string
  nom_entreprise: string
  secteur_activite: string
  secteur_activite_display: string
  taille_entreprise: string
  taille_entreprise_display: string
  description?: string
  localisation_siege: string
  regions_operation: string[]
  contact_rh: string
  email_contact: string
  telephone_contact: string
  site_web?: string
  score_inclusivite: number
  nb_embauches_ph: number
  politiques_inclusion: string[]
  amenagements_disponibles: string[]
  partenariats: string[]
  est_valide: boolean
  date_validation?: string
  logo?: string
  date_creation: string
  date_modification: string
}

export interface OffreEmploi {
  id: string
  entreprise: string
  entreprise_nom: string
  entreprise_details: PointEntreprise
  titre_poste: string
  description: string
  responsabilites: string
  localisation: string
  tele_travail_possible: boolean
  pourcentage_teletravail?: number
  type_contrat: string
  type_contrat_display: string
  salaire_estime?: string
  avantages: string[]
  niveau_adaptation: string
  niveau_adaptation_display: string
  competences_requises: string[]
  competences_souhaitees: string[]
  niveau_etude?: string
  experience_requise?: string
  date_publication: string
  date_limite?: string
  date_debut?: string
  est_valide: boolean
  est_active: boolean
  nombre_vues: number
  nombre_candidatures: number
  date_creation: string
  date_modification: string
  est_expiree: boolean
  jours_restants?: number
  amenagements: AmenagementPoste[]
  candidatures_count: number
}

export interface AmenagementPoste {
  id: string
  offre: string
  categorie: string
  categorie_display: string
  type_amenagement: string
  description: string
  delai_mise_en_oeuvre?: string
  statut_disponibilite: string
  statut_disponibilite_display: string
  cout_estime?: string
  fournisseur?: string
  contact_fournisseur?: string
  garantie?: string
  date_creation: string
  date_modification: string
}

export interface Candidature {
  id: string
  professionnel: string
  professionnel_nom: string
  professionnel_details: any
  offre: string
  offre_titre: string
  offre_details: OffreEmploi
  date_candidature: string
  lettre_motivation: string
  cv_joint?: string
  autres_documents: string[]
  statut: string
  statut_display: string
  score_matching?: number
  feedback_recruteur?: string
  date_feedback?: string
  notes_recruteur?: string
  date_examen?: string
  date_entretien?: string
  date_decision?: string
  date_modification: string
}

export interface OffreSearchParams {
  search?: string
  localisation?: string
  type_contrat?: string
  niveau_adaptation?: string
  teletravail?: boolean
  secteur?: string
  page?: number
  page_size?: number
  match_competences?: boolean
}

// Types pour les enums/constantes
export interface TypeContrat {
  value: string
  label: string
}

export interface NiveauAdaptation {
  value: string
  label: string
}

export interface SecteurActivite {
  value: string
  label: string
}

export interface CategorieAmenagement {
  value: string
  label: string
}

// Types pour les filtres
export interface FiltresDisponibles {
  types_contrat: TypeContrat[]
  niveaux_adaptation: NiveauAdaptation[]
  secteurs_activite: SecteurActivite[]
}

// Types pour les statistiques
export interface EmploiStats {
  total_offres: number
  offres_actives: number
  offres_a_valider: number
  total_candidatures: number
  candidatures_acceptees: number
  candidatures_en_attente: number
  taux_matching_moyen: number
  entreprises_inscrites: number
  entreprises_validees: number
}

// Types pour les résultats de recherche
export interface SearchResult {
  offres: OffreEmploi[]
  total: number
  page: number
  total_pages: number
  filtres_appliques: OffreSearchParams
}