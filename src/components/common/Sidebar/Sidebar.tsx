import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Activity,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Video,
  BarChart3,
  MessageSquare,
  Shield,
  Upload,
  Target,
  TrendingUp,
  CheckCircle,
  Building,
  FileCheck,
  Bell,
  Download,
  UserCheck,
  Send,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePermissions } from '@/hooks/usePermissions';
import SidebarItem from './SidebarItem';
import { cn } from '@/utils/helpers';
import { ROUTES } from '@/config/routes';

const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const { isPatient, isTherapeute, isEntreprise, isAdmin } = usePermissions();
  const location = useLocation();

  const patientMenu = [
    {
      title: 'Tableau de bord',
      icon: LayoutDashboard,
      href: ROUTES.DASHBOARD,
      active: location.pathname === ROUTES.DASHBOARD,
    },
    {
      title: 'Mon profil médical',
      icon: Users,
      href: ROUTES.PROFILE_HANDICAP,
      active: location.pathname === ROUTES.PROFILE_HANDICAP,
    },
    {
      title: 'Mon profil professionnel',
      icon: Briefcase,
      href: ROUTES.PROFILE_PROFESSIONNEL,
      active: location.pathname === ROUTES.PROFILE_PROFESSIONNEL,
    },
    {
      title: 'Mes programmes',
      icon: Activity,
      href: ROUTES.MES_PROGRAMMES,
      active: location.pathname === ROUTES.MES_PROGRAMMES,
    },
    {
      title: 'Exercices du jour',
      icon: Target,
      href: ROUTES.EXERCICES_AUJOURDHUI,
      active: location.pathname === ROUTES.EXERCICES_AUJOURDHUI,
    },
    {
      title: 'Ma progression',
      icon: TrendingUp,
      href: ROUTES.PROGRESSION_PATIENT,
      active: location.pathname === ROUTES.PROGRESSION_PATIENT,
    },
    {
      title: 'Offres d\'emploi',
      icon: Briefcase,
      href: ROUTES.OFFRES_LIST,
      active: location.pathname.startsWith('/emploi/offres') && !location.pathname.includes('/creer'),
    },
    {
      title: 'Mes candidatures',
      icon: FileText,
      href: ROUTES.MES_CANDIDATURES,   
      active: location.pathname === ROUTES.MES_CANDIDATURES,
    },
    {
      title: 'Documents',
      icon: Upload,
      href: ROUTES.UPLOAD_DOCUMENTS,
      active: location.pathname === ROUTES.UPLOAD_DOCUMENTS,
    },
    {
      title: 'Notifications',
      icon: Bell,
      href: ROUTES.PREFERENCES_NOTIFICATIONS,
      active: location.pathname === ROUTES.PREFERENCES_NOTIFICATIONS,
    },
    {
      title: 'Paramètres',
      icon: Settings,
      href: ROUTES.PARAMETRES,
      active: location.pathname.startsWith('/parametres'),
    },
  ];

  const therapeuteMenu = [
    {
      title: 'Tableau de bord',
      icon: LayoutDashboard,
      href: ROUTES.DASHBOARD,
      active: location.pathname === ROUTES.DASHBOARD,
    },
    {
      title: 'Mon profil',
      icon: Users,
      href: ROUTES.PROFILE_THERAPEUTE,
      active: location.pathname === ROUTES.PROFILE_THERAPEUTE,
    },
    {
      title: 'Mes patients',
      icon: UserCheck,
      href: ROUTES.SUIVI_PATIENTS,
      active: location.pathname === ROUTES.SUIVI_PATIENTS,
    },
    {
      title: 'Créer un programme',
      icon: Activity,
      href: ROUTES.PROGRAMME_CREATE,
      active: location.pathname === ROUTES.PROGRAMME_CREATE,
    },
    {
      title: 'Programmes',
      icon: Activity,
      href: ROUTES.PROGRAMMES_LIST,
      active: location.pathname.startsWith('/reeducation/programmes') && !location.pathname.includes('/creer'),
    },
    {
      title: 'Exercices',
      icon: Video,
      href: ROUTES.EXERCICES_LIST,
      active: location.pathname.startsWith('/reeducation/exercices') && !location.pathname.includes('/upload'),
    },
    {
      title: 'Créer un exercice',
      icon: Upload,
      href: ROUTES.EXERCICE_UPLOAD,
      active: location.pathname === ROUTES.EXERCICE_UPLOAD,
    },
    {
      title: 'Attribuer un programme',
      icon: CheckCircle,
      href: ROUTES.ATTRIBUTION_PROGRAMME,
      active: location.pathname === ROUTES.ATTRIBUTION_PROGRAMME,
    },
    {
      title: 'Statistiques',
      icon: BarChart3,
      href: ROUTES.STATISTIQUES,
      active: location.pathname === ROUTES.STATISTIQUES,
    },
    {
      title: 'Documents',
      icon: Upload,
      href: ROUTES.UPLOAD_DOCUMENTS,
      active: location.pathname === ROUTES.UPLOAD_DOCUMENTS,
    },
    {
      title: 'Notifications',
      icon: Bell,
      href: ROUTES.PREFERENCES_NOTIFICATIONS,
      active: location.pathname === ROUTES.PREFERENCES_NOTIFICATIONS,
    },
    {
      title: 'Paramètres',
      icon: Settings,
      href: ROUTES.PARAMETRES,
      active: location.pathname.startsWith('/parametres'),
    },
  ];

  const entrepriseMenu = [
    {
      title: 'Tableau de bord',
      icon: LayoutDashboard,
      href: ROUTES.DASHBOARD,
      active: location.pathname === ROUTES.DASHBOARD,
    },
    {
      title: 'Profil entreprise',
      icon: Building,
      href: ROUTES.ENTREPRISE_PROFILE,
      active: location.pathname === ROUTES.ENTREPRISE_PROFILE,
    },
    {
      title: 'Publier une offre',
      icon: FileText,
      href: ROUTES.OFFRES_CREATE,
      active: location.pathname === ROUTES.OFFRES_CREATE,
    },
   
    {
      title: 'Offres d\'emploi',
      icon: Briefcase,
      href: ROUTES.OFFRES_LIST,
      active: location.pathname.startsWith('/emploi/offres') && !location.pathname.includes('/creer') && !location.pathname.includes('/mes-offres'),
    },
    {
      title: 'Gérer candidatures',
      icon: Users,
      href: ROUTES.CANDIDATURES_GERER,
      active: location.pathname === ROUTES.CANDIDATURES_GERER,
    },
    {
      title: 'Statistiques',
      icon: BarChart3,
      href: ROUTES.STATISTIQUES,
      active: location.pathname === ROUTES.STATISTIQUES,
    },
   
    {
      title: 'Notifications',
      icon: Bell,
      href: ROUTES.PREFERENCES_NOTIFICATIONS,
      active: location.pathname === ROUTES.PREFERENCES_NOTIFICATIONS,
    },
    {
      title: 'Paramètres',
      icon: Settings,
      href: ROUTES.PARAMETRES,
      active: location.pathname.startsWith('/parametres'),
    },
  ];

  const adminMenu = [
    {
      title: 'Tableau de bord',
      icon: LayoutDashboard,
      href: ROUTES.ADMIN_DASHBOARD,
      active: location.pathname === ROUTES.ADMIN_DASHBOARD,
    },
    {
      title: 'Utilisateurs',
      icon: Users,
      href: ROUTES.ADMIN_USERS,
      active: location.pathname === ROUTES.ADMIN_USERS,
    },
    {
      title: 'Entreprises',
      icon: Building,
      href: ROUTES.ADMIN_ENTREPRISES,
      active: location.pathname === ROUTES.ADMIN_ENTREPRISES,
    },
    {
      title: 'Thérapeutes',
      icon: UserCheck,
      href: ROUTES.ADMIN_THERAPEUTES,
      active: location.pathname === ROUTES.ADMIN_THERAPEUTES,
    },
    {
      title: 'Validation comptes',
      icon: Shield,
      href: ROUTES.ADMIN_VALIDATION,
      active: location.pathname === ROUTES.ADMIN_VALIDATION,
    },
    {
      title: 'Programmes',
      icon: Activity,
      href: ROUTES.ADMIN_PROGRAMMES,
      active: location.pathname === ROUTES.ADMIN_PROGRAMMES,
    },
    {
      title: 'Exercices',
      icon: Video,
      href: ROUTES.EXERCICES_LIST,
      active: location.pathname === ROUTES.EXERCICES_LIST,
    },
    {
      title: 'Offres d\'emploi',
      icon: Briefcase,
      href: ROUTES.ADMIN_OFFRES,
      active: location.pathname === ROUTES.ADMIN_OFFRES,
    },
    {
      title: 'Candidatures',
      icon: FileCheck,
      href: ROUTES.CANDIDATURES_GERER,
      active: location.pathname === ROUTES.CANDIDATURES_GERER,
    },
    {
      title: 'Statistiques',
      icon: BarChart3,
      href: ROUTES.ADMIN_STATISTIQUES,
      active: location.pathname === ROUTES.ADMIN_STATISTIQUES,
    },
    {
      title: 'Import/Export',
      icon: Download,
      href: ROUTES.ADMIN_IMPORT_EXPORT,
      active: location.pathname === ROUTES.ADMIN_IMPORT_EXPORT,
    },
    {
      title: 'Paramètres',
      icon: Settings,
      href: ROUTES.ADMIN_PARAMETRES,
      active: location.pathname === ROUTES.ADMIN_PARAMETRES,
    },
  ];

  const getMenu = () => {
    if (isAdmin()) return adminMenu;
    if (isPatient()) return patientMenu;
    if (isTherapeute()) return therapeuteMenu;
    if (isEntreprise()) return entrepriseMenu;
    return [];
  };

  const menuItems = getMenu();

  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className={cn(
        'fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-30 transition-all duration-300',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="h-full flex flex-col">
        {/* Toggle button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 w-6 h-6 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        {/* Menu items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-1">
            {menuItems.map((item, index) => (
              <motion.li
                key={item.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <SidebarItem
                  title={item.title}
                  icon={item.icon}
                  href={item.href}
                  active={item.active}
                  collapsed={collapsed}
                />
              </motion.li>
            ))}
          </ul>
        </nav>

        {/* User info */}
        {!collapsed && user && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <span className="text-white font-bold">
                  {user.prenom?.[0] || user.username?.[0] || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user.nom_complet || user.username}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                  {user.role}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
};

export default Sidebar;