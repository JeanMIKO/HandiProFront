export enum UserRole {
  ADMIN = 'admin',
  PATIENT = 'patient',
  THERAPEUTE = 'therapeute',
  ENTREPRISE = 'entreprise',
}

export interface User {
  id: string
  email: string
  username: string
  nom_complet: string
  prenom: string
  nom: string
  telephone?: string
  role: UserRole
  role_display: string
  date_inscription: string
  est_valide: boolean
  est_actif: boolean
  date_naissance?: string
  adresse?: string
  ville?: string
  pays: string
  photo_profil?: string
  is_staff: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  username: string
  password: string
  password2: string
  role: UserRole
  telephone?: string
  prenom?: string
  nom?: string
}

export interface AuthResponse {
  user: User
  access: string
  refresh: string
}

export interface TokenRefreshResponse {
  access: string
  refresh: string
}

export interface ProfilHandicap {
  id: string
  utilisateur: string
  type_handicap: string
  type_handicap_display: string
  nom_handicap: string
  date_diagnostic?: string
  besoins_adaptation: any[]
  capacites_autonomes: any[]
  capacites_motrices: any[]
  condition_medicale?: string
  traitements?: string
  commentaires?: string
  niveau_autonomie: number
  certificat_medical?: string
  date_creation: string
  date_modification: string
}

export interface ProfilTherapeute {
  id: string
  utilisateur: string
  specialite: string
  specialite_display: string
  numero_licence: string
  etablissement_attache: string
  annees_experience: number
  domaines_expertise: any[]
  certifications: any[]
  heures_travail: Record<string, any>
  disponible_teleconsultation: boolean
  tarif_consultation?: string
  pieces_justificatives: any[]
  est_valide: boolean
  date_validation?: string
  date_creation: string
  date_modification: string
}

export interface ProfilProfessionnel {
  id: string
  utilisateur: string
  cv?: string
  lettre_motivation?: string
  competences: any[]
  experiences: any[]
  formations: any[]
  certifications: any[]
  langues: any[]
  niveau_autonomie_pro: number
  preferences_travail: Record<string, any>
  type_contrat_prefere: string
  mobilite_geographique: boolean
  zones_mobilite: any[]
  permis_conduire: boolean
  en_recherche: boolean
  date_disponibilite?: string
  date_creation: string
  date_modification: string
}

export interface PatientTherapeute {
  id: string
  patient: string
  patient_nom: string
  therapeute: string
  therapeute_nom: string
  date_debut: string
  date_fin?: string
  est_actif: boolean
  objectifs?: string
  frequence_suivi: string
  frequence_suivi_display: string
  commentaires?: string
  date_creation: string
}

export interface AuthContextType {
  user: User | null
  loading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  register: (data: RegisterData) => Promise<any>
  logout: () => void
  updateProfile: (data: Partial<User>) => Promise<User>
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>
  refreshAuth: () => Promise<void>
}

export interface ValidationStats {
  total_a_valider: number
  therapeutes_en_attente: number
  entreprises_en_attente: number
  contenus_en_attente: number
}

export interface ModerationStats {
  programmes_en_attente: number
  exercices_en_attente: number
  offres_en_attente: number
}