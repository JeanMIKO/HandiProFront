export const ROUTES = {
  // Public
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  
  // Dashboard
  DASHBOARD: '/dashboard',
  
  // Profile
  PROFILE: '/profil',
  PROFILE_HANDICAP: '/profil/handicap',
  PROFILE_THERAPEUTE: '/profil/therapeute',
  PROFILE_PROFESSIONNEL: '/profil/professionnel',
  PROFILE_ENTREPRISE: '/profil/entreprise',
  
  // Rééducation
  REEDUCATION: '/reeducation',
  PROGRAMMES: '/reeducation/programmes',
  PROGRAMME_DETAIL: '/reeducation/programmes/:id',
  EXERCICES: '/reeducation/exercices',
  EXERCICE_DETAIL: '/reeducation/exercices/:id',
  MES_PROGRAMMES: '/reeducation/mes-programmes',
  EXERCICES_AUJOURDHUI: '/reeducation/exercices/aujourdhui',
  
  // Emploi
  EMPLOI: '/emploi',
  OFFRES: '/emploi/offres',
  OFFRE_DETAIL: '/emploi/offres/:id',
  CANDIDATURES: '/emploi/candidatures',
  ENTREPRISES: '/emploi/entreprises',
  ENTREPRISE_DETAIL: '/emploi/entreprises/:id',
  
  // Admin
  ADMIN: '/admin',
  ADMIN_USERS: '/admin/utilisateurs',
  ADMIN_ENTREPRISES: '/admin/entreprises',
  ADMIN_THERAPEUTES: '/admin/therapeutes',
  ADMIN_PROGRAMMES: '/admin/programmes',
  ADMIN_OFFRES: '/admin/offres',
  ADMIN_VALIDATION: '/admin/validation',
  ADMIN_STATS: '/admin/statistiques',
  
  // Settings
  SETTINGS: '/parametres',
  NOTIFICATIONS_SETTINGS: '/parametres/notifications',
  
  // Help
  HELP: '/aide',
  CONTACT: '/contact',
  FAQ: '/faq',
}

export const getRoute = (route: string, params?: Record<string, string>) => {
  let path = route
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      path = path.replace(`:${key}`, value)
    })
  }
  
  return path
}