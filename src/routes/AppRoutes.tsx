import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePermissions } from '@/hooks/usePermissions';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import MainLayout from '@/layouts/MainLayout';
import AuthLayout from '@/layouts/AuthLayout';
import AdminLayout from '@/layouts/AdminLayout';
import { UserRole } from '@/types/user.types';

import MesCandidatures from '@/pages/emploi/MesCandidatures';

// Lazy load pages - Auth
const LoginPage = lazy(() => import('@/pages/auth/Login'));
const RegisterPage = lazy(() => import('@/pages/auth/Register'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPassword'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPassword'));

// Lazy load pages - Dashboard
const DashboardPage = lazy(() => import('@/pages/dashboard/Dashboard'));

// Lazy load pages - Profile
const ProfilePage = lazy(() => import('@/pages/profile/Profile'));
const HandicapProfilePage = lazy(() => import('@/pages/profile/HandicapProfile'));
const TherapeuteProfilePage = lazy(() => import('@/pages/profile/TherapeuteProfile'));
const ProfessionnelProfilePage = lazy(() => import('@/pages/profile/ProfessionnelProfile'));
const EntrepriseProfilePage = lazy(() => import('@/pages/profile/EntrepriseProfile'));
const UploadDocumentsPage = lazy(() => import('@/pages/profile/UploadDocuments'));

// Lazy load pages - Rééducation (Patient)
const MesProgrammesPage = lazy(() => import('@/pages/reeducation/MesProgrammes'));
const ExercicesAujourdhuiPage = lazy(() => import('@/pages/reeducation/ExercicesAujourdhui'));
const ProgressionPatientPage = lazy(() => import('@/pages/reeducation/ProgressionPatient'));

// Lazy load pages - Rééducation (Thérapeute)
const ProgrammesListPage = lazy(() => import('@/pages/reeducation/Programmes'));
const CreateProgrammePage = lazy(() => import('@/pages/reeducation/CreateProgramme'));
const ProgrammeDetailPage = lazy(() => import('@/pages/reeducation/ProgrammeDetail'));
const ExercicesListPage = lazy(() => import('@/pages/reeducation/Exercices'));
const UploadExercicePage = lazy(() => import('@/pages/reeducation/UploadExercice'));
const ExerciceDetailPage = lazy(() => import('@/pages/reeducation/ExerciceDetail'));
const AttributionProgrammePage = lazy(() => import('@/pages/reeducation/AttributionProgramme'));

// Lazy load pages - Emploi (Patient)
const OffresListPage = lazy(() => import('@/pages/emploi/Offres'));
const OffreDetailPage = lazy(() => import('@/pages/emploi/OffreDetail'));
const PostulerPage = lazy(() => import('@/pages/emploi/Postuler'));
const CandidatureDetailPage = lazy(() => import('@/pages/emploi/CandidatureDetail'));

// Lazy load pages - Emploi (Entreprise)
const CreateOffrePage = lazy(() => import('@/pages/emploi/CreateOffre'));
const GererCandidaturesPage = lazy(() => import('@/pages/emploi/GererCandidatures'));
const AmenagementsOffrePage = lazy(() => import('@/pages/emploi/AmenagementsOffre'));

// Lazy load pages - Admin
const AdminDashboardPage = lazy(() => import('@/pages/admin/Admin'));
const AdminUsersPage = lazy(() => import('@/pages/admin/Users'));
const AdminEntreprisesPage = lazy(() => import('@/pages/admin/Entreprises'));
const AdminTherapeutesPage = lazy(() => import('@/pages/admin/Therapeutes'));
const AdminProgrammesPage = lazy(() => import('@/pages/admin/Programmes'));
const AdminOffresPage = lazy(() => import('@/pages/admin/Offres'));
const ValidationComptesPage = lazy(() => import('@/pages/admin/ValidationComptes'));
const StatistiquesAvanceesPage = lazy(() => import('@/pages/admin/StatistiquesAvancees'));
const ImportExportPage = lazy(() => import('@/pages/admin/ImportExport'));

// Lazy load pages - Statistiques
const StatistiquesPage = lazy(() => import('@/pages/dashboard/Stats'));

// Lazy load pages - Paramètres
const SettingsPage = lazy(() => import('@/pages/settings/Settings'));
const NotificationsSettingsPage = lazy(() => import('@/pages/settings/Notifications'));

// Lazy load pages - Aide
const HelpPage = lazy(() => import('@/pages/help/Help'));
const ContactPage = lazy(() => import('@/pages/help/Contact'));
const FAQPage = lazy(() => import('@/pages/help/FAQ'));


// Protected route wrapper
interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requiredRole?: UserRole | UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  requiredRole,
}) => {
  const { user, loading } = useAuth();
  const { hasRole } = usePermissions();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (requireAuth && !user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen />}>
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={
            <AuthLayout title="Connexion" description="Connectez-vous à votre compte">
              <LoginPage />
            </AuthLayout>
          }
        />
        <Route
          path="/register"
          element={
            <AuthLayout title="Inscription" description="Créez votre compte HandiPro">
              <RegisterPage />
            </AuthLayout>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <AuthLayout title="Mot de passe oublié" description="Réinitialisez votre mot de passe">
              <ForgotPasswordPage />
            </AuthLayout>
          }
        />
        <Route
          path="/reset-password"
          element={
            <AuthLayout title="Réinitialisation" description="Choisissez un nouveau mot de passe">
              <ResetPasswordPage />
            </AuthLayout>
          }
        />

        {/* Protected routes - Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout>
                <DashboardPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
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

        {/* Protected routes - Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/handicap"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <HandicapProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/therapeute"
          element={
            <ProtectedRoute requiredRole={UserRole.THERAPEUTE}>
              <MainLayout>
                <TherapeuteProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/professionnel"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <ProfessionnelProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/entreprise"
          element={
            <ProtectedRoute requiredRole={UserRole.ENTREPRISE}>
              <MainLayout>
                <EntrepriseProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/upload-documents"
          element={
            <ProtectedRoute>
              <MainLayout>
                <UploadDocumentsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
       

        {/* Protected routes - Rééducation Patient */}
        <Route
          path="/reeducation/mes-programmes"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <MesProgrammesPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/exercices/aujourdhui"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <ExercicesAujourdhuiPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/progression"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <ProgressionPatientPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected routes - Rééducation Thérapeute */}
        <Route
          path="/reeducation/programmes"
          element={
            <ProtectedRoute requiredRole={[UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <ProgrammesListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/programmes/creer"
          element={
            <ProtectedRoute requiredRole={[UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <CreateProgrammePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/programmes/:id"
          element={
            <ProtectedRoute requiredRole={[UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <ProgrammeDetailPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/exercices"
          element={
            <ProtectedRoute requiredRole={[UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <ExercicesListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/exercices/upload"
          element={
            <ProtectedRoute requiredRole={[UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <UploadExercicePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/exercices/:id"
          element={
            <ProtectedRoute requiredRole={[UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <ExerciceDetailPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reeducation/attribution"
          element={
            <ProtectedRoute requiredRole={[UserRole.THERAPEUTE, UserRole.ADMIN]}>
              <MainLayout>
                <AttributionProgrammePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        

        {/* Protected routes - Emploi Patient */}
        <Route
          path="/emploi/offres"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <OffresListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/offres/:id"
          element={
            <ProtectedRoute requiredRole={[UserRole.PATIENT, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <OffreDetailPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/offres/:id/postuler"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <PostulerPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/emploi/candidatures/:id"
          element={
            <ProtectedRoute requiredRole={UserRole.PATIENT}>
              <MainLayout>
                <CandidatureDetailPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected routes - Emploi Entreprise */}
        <Route
          path="/emploi/offres/creer"
          element={
            <ProtectedRoute requiredRole={[UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <CreateOffrePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/candidatures/gerer"
          element={
            <ProtectedRoute requiredRole={[UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <GererCandidaturesPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/emploi/offres/:id/amenagements"
          element={
            <ProtectedRoute requiredRole={[UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <AmenagementsOffrePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/emploi/candidatures" element={<MesCandidatures />} /> 
        
        <Route
          path="/entreprise/profil"
          element={
            <ProtectedRoute requiredRole={[UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <EntrepriseProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected routes - Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminDashboardPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/utilisateurs"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminUsersPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/entreprises"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminEntreprisesPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/therapeutes"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminTherapeutesPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/programmes"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminProgrammesPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/offres"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <AdminOffresPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/validation"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <ValidationComptesPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/statistiques"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <StatistiquesAvanceesPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/import-export"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <ImportExportPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/parametres"
          element={
            <ProtectedRoute requiredRole={UserRole.ADMIN}>
              <AdminLayout>
                <SettingsPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected routes - Statistiques */}
        <Route
          path="/statistiques"
          element={
            <ProtectedRoute requiredRole={[UserRole.THERAPEUTE, UserRole.ENTREPRISE, UserRole.ADMIN]}>
              <MainLayout>
                <StatistiquesPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected routes - Paramètres */}
        <Route
          path="/parametres"
          element={
            <ProtectedRoute>
              <MainLayout>
                <SettingsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/parametres/notifications"
          element={
            <ProtectedRoute>
              <MainLayout>
                <NotificationsSettingsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected routes - Aide */}
        <Route
          path="/aide"
          element={
            <MainLayout>
              <HelpPage />
            </MainLayout>
          }
        />
        <Route
          path="/contact"
          element={
            <MainLayout>
              <ContactPage />
            </MainLayout>
          }
        />
        <Route
          path="/faq"
          element={
            <MainLayout>
              <FAQPage />
            </MainLayout>
          }
        />


        {/* 404 - Redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;