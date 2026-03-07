import { apiClient } from './apiClient';

export const adminService = {
  // Statistiques avancées
  async getAdvancedStats(): Promise<any> {
    return apiClient.get('/api/admin/stats/');
  },

  // Validation des comptes
  async getPendingValidations(): Promise<any> {
    return apiClient.get('/api/admin/validations/pending/');
  },

  async validateAccount(accountId: string, type: 'user' | 'entreprise' | 'therapeute'): Promise<any> {
    return apiClient.post(`/api/admin/validate/${type}/${accountId}/`);
  },

  async rejectAccount(accountId: string, type: 'user' | 'entreprise' | 'therapeute', reason: string): Promise<any> {
    return apiClient.post(`/api/admin/reject/${type}/${accountId}/`, { reason });
  },

  // Import/Export
  async importData(type: string, file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    
    return apiClient.post('/api/admin/import/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  async exportData(type: string, format: 'csv' | 'excel' | 'json'): Promise<Blob> {
    const response = await apiClient.get(`/api/admin/export/${type}/?format=${format}`, {
      responseType: 'blob'
    });
    return response;
  },

  // Audit
  async getAuditLogs(params?: {
    action?: string;
    user?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
  }): Promise<any> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value));
      });
    }
    return apiClient.get(`/api/admin/audit/?${queryParams}`);
  },

  // Maintenance
  async clearCache(): Promise<{ message: string }> {
    return apiClient.post('/api/admin/maintenance/clear-cache/');
  },

  async runBackup(): Promise<{ message: string; backupId: string }> {
    return apiClient.post('/api/admin/maintenance/backup/');
  },

  // Monitoring système
  async getSystemStatus(): Promise<any> {
    return apiClient.get('/api/admin/monitoring/system/');
  },

  async getApiMetrics(): Promise<any> {
    return apiClient.get('/api/admin/monitoring/api-metrics/');
  },

  // Gestion des contenus
  async getFlaggedContent(): Promise<any> {
    return apiClient.get('/api/admin/content/flagged/');
  },

  async moderateContent(contentId: string, action: 'approve' | 'reject' | 'delete', reason?: string): Promise<any> {
    return apiClient.post(`/api/admin/content/moderate/${contentId}/`, { action, reason });
  },

  // Rapports
  async generateReport(type: string, params?: any): Promise<Blob> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, String(value));
      });
    }
    
    const response = await apiClient.get(`/api/admin/reports/${type}/?${queryParams}`, {
      responseType: 'blob'
    });
    return response;
  },

  // Configuration
  async getPlatformConfig(): Promise<any> {
    return apiClient.get('/api/admin/config/');
  },

  async updatePlatformConfig(config: any): Promise<any> {
    return apiClient.put('/api/admin/config/', config);
  }
};