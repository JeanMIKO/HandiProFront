import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/helpers'

interface SidebarItemProps {
  title: string
  icon: LucideIcon
  href: string
  active: boolean
  collapsed: boolean
  badge?: number
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  title,
  icon: Icon,
  href,
  active,
  collapsed,
  badge,
}) => {
  const location = useLocation()
  const isActive = active || location.pathname === href

  return (
    <Link to={href}>
      <motion.div
        whileHover={{ x: 4 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          'flex items-center px-3 py-2.5 rounded-lg mb-1 transition-colors relative',
          isActive
            ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
        )}
      >
        <Icon className="w-5 h-5 flex-shrink-0" />
        
        {!collapsed && (
          <>
            <span className="ml-3 text-sm font-medium truncate">{title}</span>
            {badge && (
              <span className="ml-auto bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-300 text-xs font-medium px-2 py-0.5 rounded-full">
                {badge > 9 ? '9+' : badge}
              </span>
            )}
          </>
        )}

        {isActive && !collapsed && (
          <motion.div
            layoutId="sidebarActive"
            className="absolute left-0 top-0 bottom-0 w-1 bg-primary-600 dark:bg-primary-400 rounded-r"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
      </motion.div>
    </Link>
  )
}

export default SidebarItem