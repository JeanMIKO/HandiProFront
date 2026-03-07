import { Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { NotificationProvider } from './contexts/NotificationContext'
import ErrorBoundary from './components/common/ErrorBoundary'
import LoadingSpinner from './components/common/LoadingSpinner'
import AppRoutes from './routes/AppRoutes'
import './index.css'
import { WebSocketProvider } from '@/contexts/WebSocketContext';


function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NotificationProvider>
          <WebSocketProvider>
            <Suspense fallback={<LoadingSpinner fullScreen />}>
              <Routes>
                <Route path="/*" element={<AppRoutes />} />
              </Routes>
            </Suspense>
          </WebSocketProvider>
        </NotificationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App