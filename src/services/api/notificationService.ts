import { apiClient } from './apiClient'
import { Notification, PreferenceNotification } from '@/types/notification.types'

export const notificationService = {
  // Notifications
  async getNotifications(params?: {
    type?: string
    non_lues?: boolean
    derniers_jours?: number
    page?: number
    page_size?: number
  }): Promise<{ results: Notification[]; count: number }> {
    const queryParams = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value))
      })
    }
    const response = await apiClient.get(`/api/notifications/notifications/?${queryParams}`)
    
   
    if (response.results) {
      return response
    }
    return { results: response, count: response.length }
  },

  async getNotification(id: string): Promise<Notification> {
    return apiClient.get(`/api/notifications/notifications/${id}/`)
  },

  async createNotification(data: Partial<Notification>): Promise<Notification> {
    return apiClient.post('/api/notifications/notifications/', data)
  },

  async updateNotification(id: string, data: Partial<Notification>): Promise<Notification> {
    return apiClient.put(`/api/notifications/notifications/${id}/`, data)
  },

  async deleteNotification(id: string): Promise<void> {
    await apiClient.delete(`/api/notifications/notifications/${id}/`)
  },

  async markAsRead(id: string): Promise<{ message: string }> {
    return apiClient.post(`/api/notifications/notifications/${id}/marquer_lue/`)
  },

  async markAllAsRead(): Promise<{ message: string }> {
    return apiClient.post('/api/notifications/notifications/marquer_toutes_lues/')
  },

  // Préférences de notification
  async getPreferences(): Promise<PreferenceNotification> {
    return apiClient.get('/api/notifications/preferences/')
  },

  async updatePreferences(data: Partial<PreferenceNotification>): Promise<PreferenceNotification> {
    return apiClient.put('/api/notifications/preferences/', data)
  },

  // Rappels personnalisés
  async createRappel(data: {
    titre: string;
    message: string;
    date_rappel: string;
    type_rappel?: string;
  }): Promise<Notification> {
    return apiClient.post('/api/notifications/rappels/', data);
  },

  async getRappels(params?: {
    date_debut?: string;
    date_fin?: string;
    type_rappel?: string;
  }): Promise<Notification[]> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value));
      });
    }
    return apiClient.get(`/api/notifications/rappels/?${queryParams}`);
  },

  async deleteRappel(id: string): Promise<void> {
    await apiClient.delete(`/api/notifications/rappels/${id}/`);
  },

  // Notifications non lues
  async getUnreadCount(): Promise<{ count: number }> {
    return apiClient.get('/api/notifications/notifications/unread_count/');
  },

  // Notifications par type
  async getNotificationsByType(type: string, params?: {
    page?: number;
    page_size?: number;
  }): Promise<{ results: Notification[]; count: number }> {
    const queryParams = new URLSearchParams();
    queryParams.append('type', type);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value));
      });
    }
    return apiClient.get(`/api/notifications/notifications/?${queryParams}`);
  },

  // Préférences par défaut
  async getDefaultPreferences(): Promise<PreferenceNotification> {
    return apiClient.get('/api/notifications/preferences/default/');
  },

  // Test de notification
  async sendTestNotification(type: 'email' | 'push'): Promise<{ message: string }> {
    return apiClient.post('/api/notifications/test/', { type });
  },

  // Désabonnement
  async unsubscribe(token: string): Promise<{ message: string }> {
    return apiClient.post('/api/notifications/unsubscribe/', { token });
  }
}