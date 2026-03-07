import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationContext';

interface WebSocketContextType {
  isConnected: boolean;
  sendMessage: (type: string, data: any) => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

interface WebSocketProviderProps {
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Fonction helper pour construire une notification complète
  const buildNotification = useCallback((data: any, type: string, defaultTitre: string) => {
    return {
      id: data.id || Date.now().toString(),
      type_notification: type,
      titre: data.titre || defaultTitre,
      message: data.message,
      est_lue: false,
      date_creation: new Date().toISOString(),
      lien_url: data.url,
      utilisateur: user?.id || '',
      priorite: data.priorite || 'normale',
      donnees: data.donnees || {},
      date_envoi: new Date().toISOString(),
      est_envoyee: true
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const wsUrl = import.meta.env.VITE_WS_URL || `ws://localhost:8000/ws/notifications/`;
    const ws = new WebSocket(`${wsUrl}?token=${localStorage.getItem('accessToken')}`);

    ws.onopen = () => {
      setIsConnected(true);
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'new_offre':
            addNotification(buildNotification(data, 'nouvelle_offre', 'Nouvelle offre disponible'));
            break;

          case 'candidature_update':
            addNotification(buildNotification(data, 'statut_candidature', 'Mise à jour candidature'));
            break;

          case 'new_programme':
            addNotification(buildNotification(data, 'nouveau_programme', 'Nouveau programme attribué'));
            break;

          case 'exercice_reminder':
            addNotification(buildNotification(data, 'exercice_a_faire', 'Rappel exercice'));
            break;

          default:
            console.log('Type de notification non géré:', data.type);
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      setIsConnected(false);
      console.log('WebSocket disconnected');
      // Reconnexion automatique après 5 secondes
      setTimeout(() => {
        setSocket(ws);
      }, 5000);
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [user, addNotification, buildNotification]);

  const sendMessage = (type: string, data: any) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type, data }));
    }
  };

  const value = {
    isConnected,
    sendMessage
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};