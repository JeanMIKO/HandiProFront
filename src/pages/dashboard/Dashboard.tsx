import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Users, 
  Activity, 
  Briefcase, 
  TrendingUp, 
  Calendar,
  Target,
  Award
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import { authService } from '@/services/api/authService'
import { reeducationService } from '@/services/api/reeducationService'
import { emploiService } from '@/services/api/emploiService'
import StatsCard from '@/components/dashboard/StatsCard'
import ProgressChart from '@/components/dashboard/ProgressChart'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import { Card, CardContent } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'

// Interfaces mises à jour pour correspondre aux réponses réelles des API
interface ReeducationStats {
  progression_actuelle?: number;
  exercices_aujourdhui?: number;
  serie_jours?: number;
  patients_actifs?: number;
  programmes_actifs?: number;
  progression_moyenne?: number;
  realisations_7_jours?: number;
  total_programmes?: number;
}

interface EmploiStats {
  score_inclusivite?: number;
  offres_actives?: number;
  candidatures_total?: number;
  score_matching_moyen?: number;
  nb_embauches_ph?: number;
  offres_total?: number;
}

interface UserStats {
  total_users?: number;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth()
  const { isPatient, isTherapeute, isEntreprise, isAdmin } = usePermissions()

  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats', user?.id],
    queryFn: () => authService.getUserStats(),
    enabled: !!user
  })

  const { data: reeducationStats, isLoading: reeducationLoading } = useQuery({
    queryKey: ['reeducationStats', user?.id],
    queryFn: () => reeducationService.getStatistiques(),
    enabled: isPatient() || isTherapeute()
  })

  const { data: emploiStats, isLoading: emploiLoading } = useQuery({
    queryKey: ['emploiStats', user?.id],
    queryFn: () => emploiService.getEmploiStats(),
    enabled: isPatient() || isEntreprise()
  })

  const isLoading = statsLoading || reeducationLoading || emploiLoading

  // Données mockées pour le graphique et activités (à remplacer plus tard par des données réelles)
  const progressionData = [
    { date: '2024-01-01', value: 20 },
    { date: '2024-01-08', value: 35 },
    { date: '2024-01-15', value: 50 },
    { date: '2024-01-22', value: 65 },
    { date: '2024-01-29', value: 80 },
    { date: '2024-02-05', value: 90 },
    { date: '2024-02-12', value: 95 },
  ]

  const activities = [
    {
      id: '1',
      type: 'success' as const,
      title: 'Exercice terminé',
      description: 'Étirement des épaules complété avec succès',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      user: { name: user?.nom_complet || user?.username || '' },
    },
    {
      id: '2',
      type: 'info' as const,
      title: 'Nouvelle offre d\'emploi',
      description: 'Développeur Frontend React - Télétravail possible',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      action: {
        label: 'Voir l\'offre',
        onClick: () => window.location.href = '/emploi/offres',
      },
    },
    {
      id: '3',
      type: 'warning' as const,
      title: 'Rappel programme',
      description: 'Votre programme de rééducation se termine dans 3 jours',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '4',
      type: 'success' as const,
      title: 'Candidature envoyée',
      description: 'Votre candidature a été envoyée avec succès',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      action: {
        label: 'Suivre',
        onClick: () => window.location.href = '/emploi/candidatures',
      },
    },
  ]

  if (isLoading) {
    return <LoadingSpinner />
  }

  // Patient
  if (isPatient()) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Bienvenue, {user?.prenom || user?.username} 👋
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Suivez votre progression et découvrez de nouvelles opportunités
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Progression globale"
            value={`${(reeducationStats as ReeducationStats)?.progression_actuelle || 0}%`}
            icon={<TrendingUp className="w-6 h-6" />}
            trend={{
              value: 12,
              isPositive: true,
              label: 'vs mois dernier',
            }}
            color="primary"
          />

          <StatsCard
            title="Exercices aujourd'hui"
            value={(reeducationStats as ReeducationStats)?.exercices_aujourdhui || 0}
            icon={<Activity className="w-6 h-6" />}
            description="sur 5 prévus"
            color="success"
          />

          <StatsCard
            title="Série actuelle"
            value={`${(reeducationStats as ReeducationStats)?.serie_jours || 0} jours`}
            icon={<Calendar className="w-6 h-6" />}
            trend={{
              value: 3,
              isPositive: true,
              label: 'nouveau record',
            }}
            color="warning"
          />

          <StatsCard
            title="Candidatures actives"
            value={(emploiStats as EmploiStats)?.candidatures_total || 0}
            icon={<Briefcase className="w-6 h-6" />}
            description="en attente de réponse"
            color="info"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ProgressChart
            data={progressionData}
            title="Progression hebdomadaire"
            description="Évolution de votre progression sur les 7 derniers jours"
            color="#3b82f6"
            height={300}
          />

          <ActivityFeed
            activities={activities}
            title="Activité récente"
            maxItems={4}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card hoverable clickable onClick={() => window.location.href = '/reeducation/exercices/aujourdhui'}>
            <CardContent className="flex items-center space-x-4">
              <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                <Target className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Exercices du jour
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Continuez votre programme
                </p>
              </div>
            </CardContent>
          </Card>

          <Card hoverable clickable onClick={() => window.location.href = '/emploi/offres'}>
            <CardContent className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Briefcase className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Offres d'emploi
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Découvrir les nouvelles opportunités
                </p>
              </div>
            </CardContent>
          </Card>

          <Card hoverable clickable onClick={() => window.location.href = '/profil/professionnel'}>
            <CardContent className="flex items-center space-x-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Badge "Capacité certifiée"
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Complétez votre profil pour l'obtenir
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Thérapeute
  if (isTherapeute()) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Tableau de bord thérapeute
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gérez vos patients et programmes de rééducation
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Patients actifs"
            value={(reeducationStats as ReeducationStats)?.patients_actifs || 0}
            icon={<Users className="w-6 h-6" />}
            trend={{
              value: 5,
              isPositive: true,
              label: 'ce mois-ci',
            }}
            color="primary"
          />

          <StatsCard
            title="Programmes actifs"
            value={(reeducationStats as ReeducationStats)?.programmes_actifs || 0}
            icon={<Activity className="w-6 h-6" />}
            color="success"
          />

          <StatsCard
            title="Progression moyenne"
            value={`${(reeducationStats as ReeducationStats)?.progression_moyenne || 0}%`}
            icon={<TrendingUp className="w-6 h-6" />}
            color="warning"
          />

          <StatsCard
            title="Réalisations (7j)"
            value={(reeducationStats as ReeducationStats)?.realisations_7_jours || 0}
            icon={<Calendar className="w-6 h-6" />}
            trend={{
              value: 15,
              isPositive: true,
              label: 'vs semaine dernière',
            }}
            color="info"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card hoverable clickable onClick={() => window.location.href = '/reeducation/programmes'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Créer un programme
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Concevez un nouveau programme de rééducation
              </p>
            </CardContent>
          </Card>

          <Card hoverable clickable onClick={() => window.location.href = '/patients'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Gérer les patients
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Consultez la progression de vos patients
              </p>
            </CardContent>
          </Card>

          <Card hoverable clickable onClick={() => window.location.href = '/reeducation/exercices'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Bibliothèque d'exercices
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Ajoutez de nouveaux exercices
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Entreprise
  if (isEntreprise()) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Tableau de bord entreprise
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gérez vos offres d'emploi et candidatures
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Score d'inclusivité"
            value={(emploiStats as EmploiStats)?.score_inclusivite || 0}
            icon={<Award className="w-6 h-6" />}
            description="/100"
            color="primary"
          />

          <StatsCard
            title="Offres actives"
            value={(emploiStats as EmploiStats)?.offres_actives || 0}
            icon={<Briefcase className="w-6 h-6" />}
            color="success"
          />

          <StatsCard
            title="Candidatures totales"
            value={(emploiStats as EmploiStats)?.candidatures_total || 0}
            icon={<Users className="w-6 h-6" />}
            trend={{
              value: 20,
              isPositive: true,
              label: 'ce mois-ci',
            }}
            color="warning"
          />

          <StatsCard
            title="Taux de matching moyen"
            value={`${(emploiStats as EmploiStats)?.score_matching_moyen || 0}%`}
            icon={<TrendingUp className="w-6 h-6" />}
            color="info"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card hoverable clickable onClick={() => window.location.href = '/emploi/offres/creer'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Publier une offre
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Créez une nouvelle offre d'emploi inclusive
              </p>
            </CardContent>
          </Card>

          <Card hoverable clickable onClick={() => window.location.href = '/emploi/candidatures'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Examiner les candidatures
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Consultez et traitez les candidatures reçues
              </p>
            </CardContent>
          </Card>

          <Card hoverable clickable onClick={() => window.location.href = '/entreprise/profil'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Badge "Employeur Inclusif"
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Améliorez votre score d'inclusivité
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Admin
  if (isAdmin()) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Tableau de bord administrateur
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Supervisez la plateforme et gérez les validations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Utilisateurs total"
            value={(userStats as UserStats)?.total_users || 0}
            icon={<Users className="w-6 h-6" />}
            color="primary"
          />

          <StatsCard
            title="À valider"
            value="12"
            icon={<Activity className="w-6 h-6" />}
            description="thérapeutes & entreprises"
            color="warning"
          />

          <StatsCard
            title="Programmes"
            value={(reeducationStats as ReeducationStats)?.total_programmes || 0}
            icon={<Briefcase className="w-6 h-6" />}
            color="success"
          />

          <StatsCard
            title="Offres actives"
            value={(emploiStats as EmploiStats)?.offres_actives || 0}
            icon={<TrendingUp className="w-6 h-6" />}
            color="info"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card hoverable clickable onClick={() => window.location.href = '/admin/validation'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Validation des comptes
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Validez les thérapeutes et entreprises
              </p>
            </CardContent>
          </Card>

          <Card hoverable clickable onClick={() => window.location.href = '/admin/utilisateurs'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Gestion des utilisateurs
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Gérez tous les comptes utilisateurs
              </p>
            </CardContent>
          </Card>

          <Card hoverable clickable onClick={() => window.location.href = '/admin/statistiques'}>
            <CardContent>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Statistiques détaillées
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Analysez l'usage de la plateforme
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <EmptyState
      title="Aucun tableau de bord disponible"
      description="Votre profil ne dispose pas d'un tableau de bord personnalisé."
      icon={<Users className="w-12 h-12" />}
    />
  )
}

export default Dashboard