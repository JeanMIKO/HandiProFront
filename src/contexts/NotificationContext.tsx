import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Notification, NotificationContextType } from '@/types/notification.types'
import { notificationService } from '@/services/api/notificationService'
import { useAuth } from './AuthContext'
import { toast } from 'react-hot-toast'

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}

interface NotificationProviderProps {
  children: ReactNode
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      fetchNotifications()
      // Polling toutes les 30 secondes
      const interval = setInterval(fetchNotifications, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  const fetchNotifications = async () => {
    if (!user) return

    try {
      setLoading(true)
      const data = await notificationService.getNotifications()
      const notifArray = data.results || []
      setNotifications(notifArray)
      updateUnreadCount(notifArray)
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateUnreadCount = (notifs: Notification[]) => {
    const count = notifs.filter(n => !n.est_lue).length
    setUnreadCount(count)
  }

  const markAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId)
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, est_lue: true, date_lecture: new Date().toISOString() } : n
        )
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
      toast.error('Échec de la mise à jour')
    }
  }

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead()
      setNotifications(prev =>
        prev.map(n => ({ ...n, est_lue: true, date_lecture: new Date().toISOString() }))
      )
      setUnreadCount(0)
      toast.success('Toutes les notifications marquées comme lues')
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
      toast.error('Échec de la mise à jour')
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      await notificationService.deleteNotification(notificationId)
      setNotifications(prev => prev.filter(n => n.id !== notificationId))
      // Mettre à jour le compteur si la notification était non lue
      const notification = notifications.find(n => n.id === notificationId)
      if (notification && !notification.est_lue) {
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (error) {
      console.error('Failed to delete notification:', error)
      toast.error('Échec de la suppression')
    }
  }

  const addNotification = (notification: Notification) => {
    setNotifications(prev => [notification, ...prev])
    if (!notification.est_lue) {
      setUnreadCount(prev => prev + 1)
    }
  }

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification,
  }

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export { NotificationContext } // ✅ AJOUTÉ pour l'export nommé