import React from 'react'
import { Bell, Check, Trash2, MessageSquare, Briefcase, Activity } from 'lucide-react'
import { motion } from 'framer-motion'
import { useNotifications } from '@/hooks/useNotifications' 
import { formatRelativeTime } from '@/utils/helpers'
import Dropdown from '../common/Dropdown'
import Badge from '../common/Badge'

interface NotificationsMenuProps {
  unreadCount: number
}

const NotificationsMenu: React.FC<NotificationsMenuProps> = ({ unreadCount }) => {
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotifications()

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageSquare className="w-5 h-5 text-blue-500" />
      case 'emploi':
        return <Briefcase className="w-5 h-5 text-green-500" />
      case 'reeducation':
        return <Activity className="w-5 h-5 text-purple-500" />
      default:
        return <Bell className="w-5 h-5 text-gray-500" />
    }
  }

  const notificationItems = [
    ...notifications.slice(0, 5).map((notification) => ({
      label: (
        <div className="py-2">
          <div className="flex items-start">
            <div className="mr-3 mt-0.5">
              {getNotificationIcon(notification.type_notification)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {notification.titre}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                {notification.message}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {formatRelativeTime(notification.date_creation)}
              </p>
            </div>
            {!notification.est_lue && (
              <div className="w-2 h-2 rounded-full bg-primary-500 ml-2" />
            )}
          </div>
        </div>
      ),
      value: notification.id,
      onClick: () => {
        markAsRead(notification.id)
        if (notification.lien_url) {
          window.location.href = notification.lien_url
        }
      },
    })),
    {
      label: (
        <div className="flex items-center justify-between p-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Marquer tout comme lu
          </span>
          <Check className="w-4 h-4" />
        </div>
      ),
      value: 'mark-all-read',
      onClick: markAllAsRead,
    },
    {
      label: (
        <div className="flex items-center justify-between p-2">
          <span className="text-sm font-medium text-red-600 dark:text-red-400">
            Supprimer tout
          </span>
          <Trash2 className="w-4 h-4" />
        </div>
      ),
      value: 'delete-all',
      danger: true,
      onClick: () => {
        notifications.forEach(notification => {
          deleteNotification(notification.id)
        })
      },
    },
  ]

  return (
    <Dropdown
      items={notificationItems}
      trigger={
        <button className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          {unreadCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1"
            >
              <Badge variant="danger" size="sm" className="px-1.5">
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            </motion.div>
          )}
        </button>
      }
      align="right"
      className="w-96"
    />
  )
}

export default NotificationsMenu