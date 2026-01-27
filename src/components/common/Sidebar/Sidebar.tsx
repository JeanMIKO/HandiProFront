import React, { useState } from 'react'
import { motion } from 'framer-motion'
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
} from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext' 
import { usePermissions } from '@/hooks/usePermissions' 
import SidebarItem from './SidebarItem'
import { cn } from '@/utils/helpers'

const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false)
  const { user } = useAuth()
  const { isPatient, isTherapeute, isEntreprise, isAdmin } = usePermissions()
  const location = useLocation()

  const patientMenu = [
    {
      title: 'Tableau de bord',
      icon: LayoutDashboard,
      href: '/dashboard',
      active: location.pathname === '/dashboard',
    },
    {
      title: 'Mon profil médical',
      icon: Users,
      href: '/profil/handicap',
      active: location.pathname.startsWith('/profil/handicap'),
    },
    {
      title: 'Mon profil professionnel',
      icon: Briefcase,
      href: '/profil/professionnel',
      active: location.pathname.startsWith('/profil/professionnel'),
    },
    {
      title: 'Mes programmes',
      icon: Activity,
      href: '/reeducation/mes-programmes',
      active: location.pathname.startsWith('/reeducation/mes-programmes'),
    },
    {
      title: 'Exercices du jour',
      icon: Video,
      href: '/reeducation/exercices/aujourdhui',
      active: location.pathname === '/reeducation/exercices/aujourdhui',
    },
    {
      title: 'Offres d\'emploi',
      icon: Briefcase,
      href: '/emploi/offres',
      active: location.pathname.startsWith('/emploi/offres'),
    },
    {
      title: 'Mes candidatures',
      icon: FileText,
      href: '/emploi/candidatures',
      active: location.pathname.startsWith('/emploi/candidatures'),
    },
    {
      title: 'Messagerie',
      icon: MessageSquare,
      href: '/messagerie',
      active: location.pathname.startsWith('/messagerie'),
    },
    {
      title: 'Paramètres',
      icon: Settings,
      href: '/parametres',
      active: location.pathname.startsWith('/parametres'),
    },
  ]

  const therapeuteMenu = [
    {
      title: 'Tableau de bord',
      icon: LayoutDashboard,
      href: '/dashboard',
      active: location.pathname === '/dashboard',
    },
    {
      title: 'Mon profil',
      icon: Users,
      href: '/profil/therapeute',
      active: location.pathname.startsWith('/profil/therapeute'),
    },
    {
      title: 'Mes patients',
      icon: Users,
      href: '/patients',
      active: location.pathname.startsWith('/patients'),
    },
    {
      title: 'Programmes',
      icon: Activity,
      href: '/reeducation/programmes',
      active: location.pathname.startsWith('/reeducation/programmes'),
    },
    {
      title: 'Exercices',
      icon: Video,
      href: '/reeducation/exercices',
      active: location.pathname.startsWith('/reeducation/exercices'),
    },
    {
      title: 'Statistiques',
      icon: BarChart3,
      href: '/statistiques',
      active: location.pathname.startsWith('/statistiques'),
    },
    {
      title: 'Messagerie',
      icon: MessageSquare,
      href: '/messagerie',
      active: location.pathname.startsWith('/messagerie'),
    },
    {
      title: 'Paramètres',
      icon: Settings,
      href: '/parametres',
      active: location.pathname.startsWith('/parametres'),
    },
  ]

  const entrepriseMenu = [
    {
      title: 'Tableau de bord',
      icon: LayoutDashboard,
      href: '/dashboard',
      active: location.pathname === '/dashboard',
    },
    {
      title: 'Profil entreprise',
      icon: Briefcase,
      href: '/entreprise/profil',
      active: location.pathname.startsWith('/entreprise/profil'),
    },
    {
      title: 'Offres d\'emploi',
      icon: Briefcase,
      href: '/emploi/offres',
      active: location.pathname.startsWith('/emploi/offres'),
    },
    {
      title: 'Candidatures',
      icon: FileText,
      href: '/emploi/candidatures',
      active: location.pathname.startsWith('/emploi/candidatures'),
    },
    {
      title: 'Statistiques',
      icon: BarChart3,
      href: '/statistiques',
      active: location.pathname.startsWith('/statistiques'),
    },
    {
      title: 'Paramètres',
      icon: Settings,
      href: '/parametres',
      active: location.pathname.startsWith('/parametres'),
    },
  ]

  const adminMenu = [
    {
      title: 'Tableau de bord',
      icon: LayoutDashboard,
      href: '/admin',
      active: location.pathname === '/admin',
    },
    {
      title: 'Utilisateurs',
      icon: Users,
      href: '/admin/utilisateurs',
      active: location.pathname.startsWith('/admin/utilisateurs'),
    },
    {
      title: 'Entreprises',
      icon: Briefcase,
      href: '/admin/entreprises',
      active: location.pathname.startsWith('/admin/entreprises'),
    },
    {
      title: 'Thérapeutes',
      icon: Users,
      href: '/admin/therapeutes',
      active: location.pathname.startsWith('/admin/therapeutes'),
    },
    {
      title: 'Programmes',
      icon: Activity,
      href: '/admin/programmes',
      active: location.pathname.startsWith('/admin/programmes'),
    },
    {
      title: 'Offres d\'emploi',
      icon: Briefcase,
      href: '/admin/offres',
      active: location.pathname.startsWith('/admin/offres'),
    },
    {
      title: 'Validation',
      icon: Shield,
      href: '/admin/validation',
      active: location.pathname.startsWith('/admin/validation'),
    },
    {
      title: 'Statistiques',
      icon: BarChart3,
      href: '/admin/statistiques',
      active: location.pathname.startsWith('/admin/statistiques'),
    },
    {
      title: 'Paramètres',
      icon: Settings,
      href: '/admin/parametres',
      active: location.pathname.startsWith('/admin/parametres'),
    },
  ]

  const getMenu = () => {
    if (isAdmin()) return adminMenu
    if (isPatient()) return patientMenu
    if (isTherapeute()) return therapeuteMenu
    if (isEntreprise()) return entrepriseMenu
    return []
  }

  const menuItems = getMenu()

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
  )
}

export default Sidebar