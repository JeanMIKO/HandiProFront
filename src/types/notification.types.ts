export interface Notification {
  id: string
  utilisateur: string
  type_notification: string
  priorite: string
  titre: string
  message: string
  donnees: Record<string, any>
  lien_type?: string
  lien_id?: string
  lien_url?: string
  date_creation: string
  date_envoi: string
  date_lecture?: string
  est_lue: boolean
  est_envoyee: boolean
  icone?: string
  couleur?: string
}

export interface PreferenceNotification {
  utilisateur: string
  email_reeducation: boolean
  email_emploi: boolean
  email_messages: boolean
  email_rappels: boolean
  email_systeme: boolean
  push_reeducation: boolean
  push_emploi: boolean
  push_messages: boolean
  push_rappels: boolean
  frequence_rappels: string
  heure_rappels: string
  notifications_desactivees: boolean
  date_modification: string
}

export interface NotificationContextType {
  notifications: Notification[]
  unreadCount: number
  loading: boolean
  fetchNotifications: () => Promise<void>
  markAsRead: (notificationId: string) => Promise<void>
  markAllAsRead: () => Promise<void>
  deleteNotification: (notificationId: string) => Promise<void>
  addNotification: (notification: Notification) => void
}