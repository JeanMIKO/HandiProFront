import React, { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import MainLayout from '@/layouts/MainLayout'
import AuthLayout from '@/layouts/AuthLayout'
import AdminLayout from '@/layouts/AdminLayout'
import { UserRole } from '@/types/user.types'

const lazyWithRetry = (componentImport: any) =>
  lazy(async () => {
    try {
      return await componentImport()
    } catch (error) {
      
      console.warn('Chunk loading error, retrying...', error)
      return componentImport()
    }
  })

// Public pages
const Home = lazyWithRetry(() => import('@/pages/Home'))

// Auth pages
const LoginPage = lazyWithRetry(() => import('@/pages/auth/Login'))
const RegisterPage = lazyWithRetry(() => import('@/pages/auth/Register'))
const ForgotPasswordPage = lazyWithRetry(() => import('@/pages/auth/ForgotPassword'))
const ResetPasswordPage = lazyWithRetry(() => import('@/pages/auth/ResetPassword'))

// Dashboard pages
const DashboardPage = lazyWithRetry(() => import('@/pages/dashboard/Dashboard'))
const StatsPage = lazyWithRetry(() => import('@/pages/dashboard/Stats'))

// Profile pages
const ProfilePage = lazyWithRetry(() => import('@/pages/profile/Profile'))
const HandicapProfile = lazyWithRetry(() => import('@/pages/profile/HandicapProfile'))
const TherapeuteProfile = lazyWithRetry(() => import('@/pages/profile/TherapeuteProfile'))
const ProfessionnelProfile = lazyWithRetry(() => import('@/pages/profile/ProfessionnelProfile'))
const EntrepriseProfile = lazyWithRetry(() => import('@/pages/profile/EntrepriseProfile'))

// Rééducation pages
const ReeducationPage = lazyWithRetry(() => import('@/pages/reeducation/Reeducation'))
const Programmes = lazyWithRetry(() => import('@/pages/reeducation/Programmes'))
const ProgrammeDetail = lazyWithRetry(() => import('@/pages/reeducation/ProgrammeDetail'))
const Exercices = lazyWithRetry(() => import('@/pages/reeducation/Exercices'))
const ExerciceDetail = lazyWithRetry(() => import('@/pages/reeducation/ExerciceDetail'))
const MesProgrammes = lazyWithRetry(() => import('@/pages/reeducation/MesProgrammes'))
const ExercicesAujourdhui = lazyWithRetry(() => import('@/pages/reeducation/ExercicesAujourdhui'))
const Progression = lazyWithRetry(() => import('@/pages/reeducation/Progression'))

// Emploi pages
const EmploiPage = lazyWithRetry(() => import('@/pages/emploi/Emploi'))
const Offres = lazyWithRetry(() => import('@/pages/emploi/Offres'))
const OffreDetail = lazyWithRetry(() => import('@/pages/emploi/OffreDetail'))
const Candidatures = lazyWithRetry(() => import('@/pages/emploi/Candidatures'))
const Entreprises = lazyWithRetry(() => import('@/pages/emploi/Entreprises'))
const EntrepriseDetail = lazyWithRetry(() => import('@/pages/emploi/EntrepriseDetail'))
const Postuler = lazyWithRetry(() => import('@/pages/emploi/Postuler'))

// Admin pages
const Admin = lazyWithRetry(() => import('@/pages/admin/Admin'))
const Users = lazyWithRetry(() => import('@/pages/admin/Users'))
const AdminEntreprises = lazyWithRetry(() => import('@/pages/admin/Entreprises'))
const Therapeutes = lazyWithRetry(() => import('@/pages/admin/Therapeutes'))
const AdminProgrammes = lazyWithRetry(() => import('@/pages/admin/Programmes'))
const AdminOffres = lazyWithRetry(() => import('@/pages/admin/Offres'))
const Validation = lazyWithRetry(() => import('@/pages/admin/Validation'))
const Statistiques = lazyWithRetry(() => import('@/pages/admin/Statistiques'))

// Settings & Help pages
const Settings = lazyWithRetry(() => import('@/pages/settings/Settings'))
const NotificationsSettings = lazyWithRetry(() => import('@/pages/settings/Notifications'))
const Help = lazyWithRetry(() => import('@/pages/help/Help'))
const Contact = lazyWithRetry(() => import('@/pages/help/Contact'))
const FAQ = lazyWithRetry(() => import('@/pages/help/FAQ'))

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  requiredRole?: UserRole | UserRole[]
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  requiredRole,
}) => {
  const { user, loading } = useAuth()
  const { hasRole } = usePermissions()

  if (loading) {
    return <LoadingSpinner fullScreen />
  }

  if (requireAuth && !user) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && !hasRole(requiredRole)) {
   
    if (user) {
      return <Navigate to="/dashboard" replace />
    }
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

const AppRoutes: React.FC = () => {
  const { user } = useAuth()

  return (
    <Suspense fallback={<LoadingSpinner fullScreen />}>
      <Routes>
        {/* Public Home */}
        <Route
          path="/"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Home />
            )
          }
        />

        {/* Auth routes - accessibles seulement si non connecté */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthLayout title="Connexion" description="Connectez-vous à votre compte HandiPro">
                <LoginPage />
              </AuthLayout>
            )
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthLayout title="Inscription" description="Créez votre compte HandiPro">
                <RegisterPage />
              </AuthLayout>
            )
          }
        />
        <Route
          path="/forgot-password"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthLayout title="Mot de passe oublié" description="Réinitialisez votre mot de passe">
                <ForgotPasswordPage />
              </AuthLayout>
            )
          }
        />
        <Route
          path="/reset-password"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthLayout title="Nouveau mot de passe" description="Choisissez un nouveau mot de passe">
                <ResetPasswordPage />
              </AuthLayout>
            )
          }
        />

        {/* Dashboard routes - accessibles à tous les utilisateurs connectés */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <DashboardPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/statistiques"
          element={
            <ProtectedRoute>
              <MainLayout>
                <StatsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Profile routes */}
        <Route
          path="/profil"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profil/handicap"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <HandicapProfile />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profil/therapeute"
          element={
            <ProtectedRoute requiredRole={UserRole.THERAPEUTE}>
              <MainLayout>
                <TherapeuteProfile />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profil/professionnel"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ENTREPRISE]}>
              <MainLayout>
                <ProfessionnelProfile />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profil/entreprise"
          element={
            <ProtectedRoute requiredRole={UserRole.ENTREPRISE}>
              <MainLayout>
                <EntrepriseProfile />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Rééducation routes - accessibles aux patients et thérapeutes */}
        <Route
          path="/reeducation"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <ReeducationPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/programmes"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <Programmes />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/programmes/:id"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <ProgrammeDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/exercices"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <Exercices />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/exercices/:id"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <ExerciceDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/mes-programmes"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <MesProgrammes />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/exercices/aujourdhui"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <ExercicesAujourdhui />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/progression"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <Progression />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Emploi routes - accessibles aux patients et entreprises */}
        <Route
          path="/emploi"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <EmploiPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/offres"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <Offres />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/offres/:id"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <OffreDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/candidatures"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <Candidatures />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/entreprises"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <Entreprises />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/entreprises/:id"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <EntrepriseDetail />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/postuler/:id"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <Postuler />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Admin routes - accessibles seulement aux administrateurs */}
          <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <Admin />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/utilisateurs"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <Users />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/entreprises"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminEntreprises />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/therapeutes"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <Therapeutes />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/programmes"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminProgrammes />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/offres"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminOffres />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/validation"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <Validation />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/statistiques"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <Statistiques />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        

        {/* Settings routes - accessibles à tous les utilisateurs connectés */}
        <Route
          path="/parametres"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Settings />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/parametres/notifications"
          element={
            <ProtectedRoute>
              <MainLayout>
                <NotificationsSettings />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Help routes - accessibles à tous (public) */}
        <Route
          path="/aide"
          element={
            <MainLayout showSidebar={false} showFooter={false}>
              <Help />
            </MainLayout>
          }
        />
        <Route
          path="/contact"
          element={
            <MainLayout showSidebar={false} showFooter={false}>
              <Contact />
            </MainLayout>
          }
        />
        <Route
          path="/faq"
          element={
            <MainLayout showSidebar={false} showFooter={false}>
              <FAQ />
            </MainLayout>
          }
        />

        {/* 404 - Redirection vers la page appropriée */}
        <Route 
          path="*" 
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />
      </Routes>
    </Suspense>
  )
}

export default AppRoutes