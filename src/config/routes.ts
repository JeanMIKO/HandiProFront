export const ROUTES = {
  // Public routes
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  
  // Dashboard
  DASHBOARD: '/dashboard',
  
  // Profile
  PROFILE: '/profile',
  PROFILE_HANDICAP: '/profile/handicap',
  PROFILE_THERAPEUTE: '/profile/therapeute',
  PROFILE_PROFESSIONNEL: '/profile/professionnel',
  PROFILE_ENTREPRISE: '/profile/entreprise',
  UPLOAD_DOCUMENTS: '/profile/upload-documents',
  PREFERENCES_NOTIFICATIONS: '/profile/preferences-notifications',
  
  // Rééducation - Patient
  REEDUCATION: '/reeducation',
  MES_PROGRAMMES: '/reeducation/mes-programmes',
  EXERCICES_AUJOURDHUI: '/reeducation/exercices/aujourdhui',
  PROGRESSION_PATIENT: '/reeducation/progression',
  
  // Rééducation - Thérapeute
  PROGRAMMES_LIST: '/reeducation/programmes',
  PROGRAMME_CREATE: '/reeducation/programmes/creer',
  PROGRAMME_DETAIL: '/reeducation/programmes/:id',
  EXERCICES_LIST: '/reeducation/exercices',
  EXERCICE_UPLOAD: '/reeducation/exercices/upload',
  EXERCICE_DETAIL: '/reeducation/exercices/:id',
  ATTRIBUTION_PROGRAMME: '/reeducation/attribution',
  SUIVI_PATIENTS: '/reeducation/patients',
  
  // Emploi - Patient
  EMPLOI: '/emploi',
  OFFRES_LIST: '/emploi/offres',
  OFFRE_DETAIL: '/emploi/offres/:id',
  POSTULER: '/emploi/offres/:id/postuler',
  MES_CANDIDATURES: '/emploi/candidatures',
  CANDIDATURE_DETAIL: '/emploi/candidatures/:id',
  
  // Emploi - Entreprise
  OFFRES_CREATE: '/emploi/offres/creer',
  OFFRES_GERER: '/emploi/offres/mes-offres',
  CANDIDATURES_GERER: '/emploi/candidatures/gerer',
  AMENAGEMENTS_OFFRE: '/emploi/offres/:id/amenagements',
  ENTREPRISE_PROFILE: '/entreprise/profil',
  
  // Admin
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/utilisateurs',
  ADMIN_ENTREPRISES: '/admin/entreprises',
  ADMIN_THERAPEUTES: '/admin/therapeutes',
  ADMIN_PROGRAMMES: '/admin/programmes',
  ADMIN_OFFRES: '/admin/offres',
  ADMIN_VALIDATION: '/admin/validation',
  ADMIN_STATISTIQUES: '/admin/statistiques',
  ADMIN_PARAMETRES: '/admin/parametres',
  ADMIN_IMPORT_EXPORT: '/admin/import-export',
  
  // Statistiques
  STATISTIQUES: '/statistiques',
  
  // Paramètres
  PARAMETRES: '/parametres',
  PARAMETRES_NOTIFICATIONS: '/parametres/notifications',
  
  // Aide
  AIDE: '/aide',
  CONTACT: '/contact',
  FAQ: '/faq',
  
  // Messagerie
  MESSAGERIE: '/messagerie',
};

export const getRoute = (route: string, params?: Record<string, string | number>): string => {
  let path = route;
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      path = path.replace(`:${key}`, String(value));
    });
  }
  
  return path;
};