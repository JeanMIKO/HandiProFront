import React from 'react'
import { LogOut, User, Settings, HelpCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import Avatar from '../Avatar'
import Dropdown from '../Dropdown'

interface UserMenuProps {
  user: any
}

const UserMenu: React.FC<UserMenuProps> = ({ user }) => {
  const { logout } = useAuth() 

  const items = [
    {
      label: 'Mon profile',
      value: 'profile',
      icon: <User className="w-4 h-4" />,
      onClick: () => (window.location.href = '/profile'),
    },
    {
      label: 'Paramètres',
      value: 'settings',
      icon: <Settings className="w-4 h-4" />,
      onClick: () => (window.location.href = '/parametres'),
    },
    {
      label: 'Aide & Support',
      value: 'help',
      icon: <HelpCircle className="w-4 h-4" />,
      onClick: () => (window.location.href = '/aide'),
    },
    {
      label: 'Déconnexion',
      value: 'logout',
      icon: <LogOut className="w-4 h-4" />,
      onClick: logout,
      danger: true,
    },
  ]

  return (
    <Dropdown
      items={items}
      trigger={
        <button className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <Avatar
            src={user.photo_profil}
            name={user.nom_complet || user.username}
            size="sm"
            status="online"
          />
          <div className="hidden md:block text-left">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {user.nom_complet || user.username}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {user.role}
            </p>
          </div>
        </button>
      }
      align="right"
    />
  )
}

export default UserMenu