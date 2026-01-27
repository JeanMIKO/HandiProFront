import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Users, 
  Briefcase, 
  Activity, 
  TrendingUp,
  UserCheck,
  AlertCircle,
  CheckCircle,
  Clock,
  Building
} from 'lucide-react'
import { authService } from '@/services/api/authService'
import { reeducationService } from '@/services/api/reeducationService'
import { emploiService } from '@/services/api/emploiService'
import StatsCard from '@/components/dashboard/StatsCard'
import ProgressChart from '@/components/dashboard/ProgressChart'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const Admin: React.FC = () => {
  const navigate = useNavigate()

  const { data: userStats, isLoading: userStatsLoading } = useQuery({
    queryKey: ['adminUserStats'],
    queryFn: () => authService.getUserStats(),
  })

  const { data: reeducationStats, isLoading: reeducationLoading } = useQuery({
    queryKey: ['adminReeducationStats'],
    queryFn: () => reeducationService.getStatistiques(),
  })

  const { data: emploiStats, isLoading: emploiLoading } = useQuery({
    queryKey: ['adminEmploiStats'],
    queryFn: () => emploiService.getEmploiStats(),
  })

  const isLoading = userStatsLoading || reeducationLoading || emploiLoading

  const chartData = [
    { date: '2024-01-01', value: 120 },
    { date: '2024-01-08', value: 145 },
    { date: '2024-01-15', value: 168 },
    { date: '2024-01-22', value: 192 },
    { date: '2024-01-29', value: 215 },
    { date: '2024-02-05', value: 248 },
    { date: '2024-02-12', value: 280 },
  ]

  const recentActivities = [
    {
      id: '1',
      type: 'success' as const,
      title: 'Nouveau thérapeute validé',
      description: 'Dr. Marie Kouassi a été validée et peut maintenant créer des programmes',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      action: {
        label: 'Voir le profil',
        onClick: () => navigate('/admin/therapeutes'),
      },
    },
    {
      id: '2',
      type: 'info' as const,
      title: 'Nouvelle entreprise inscrite',
      description: 'TechCorp SA a créé un compte et attend la validation',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      action: {
        label: 'Valider',
        onClick: () => navigate('/admin/validation'),
      },
    },
    {
      id: '3',
      type: 'warning' as const,
      title: 'Programme signalé',
      description: 'Un utilisateur a signalé un contenu inapproprié dans un programme',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      action: {
        label: 'Examiner',
        onClick: () => navigate('/admin/programmes'),
      },
    },
    {
      id: '4',
      type: 'success' as const,
      title: 'Offre d\'emploi validée',
      description: 'L\'offre "Développeur Full Stack" a été approuvée',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ]

  const pendingValidations = [
    {
      type: 'therapeute',
      count: 5,
      icon: <UserCheck className="w-5 h-5" />,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      type: 'entreprise',
      count: 3,
      icon: <Building className="w-5 h-5" />,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
    },
    {
      type: 'programme',
      count: 8,
      icon: <Activity className="w-5 h-5" />,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      type: 'offre',
      count: 12,
      icon: <Briefcase className="w-5 h-5" />,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    },
  ]

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Tableau de bord administrateur
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Vue d'ensemble de la plateforme HandiPro
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Utilisateurs total"
          value={userStats?.total_users || 0}
          icon={<Users className="w-6 h-6" />}
          trend={{
            value: 12,
            isPositive: true,
            label: 'ce mois-ci',
          }}
          color="primary"
        />

        <StatsCard
          title="Programmes actifs"
          value={reeducationStats?.total_programmes || 0}
          icon={<Activity className="w-6 h-6" />}
          trend={{
            value: 8,
            isPositive: true,
            label: 'vs mois dernier',
          }}
          color="success"
        />

        <StatsCard
          title="Offres d'emploi"
          value={emploiStats?.offres_actives || 0}
          icon={<Briefcase className="w-6 h-6" />}
          description="offres actives"
          color="warning"
        />

        <StatsCard
          title="En attente"
          value="28"
          icon={<Clock className="w-6 h-6" />}
          description="validations à traiter"
          color="danger"
        />
      </div>

      {/* Pending Validations */}
      <Card>
        <CardHeader title="Validations en attente">
          <div className="flex items-center space-x-2 mt-1">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Éléments nécessitant votre attention
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {pendingValidations.map((item, index) => (
              <motion.div
                key={item.type}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate('/admin/validation')}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-lg ${item.bgColor} ${item.color}`}>
                    {item.icon}
                  </div>
                  <Badge variant="warning" size="sm">
                    {item.count}
                  </Badge>
                </div>
                <h3 className="font-medium text-gray-900 dark:text-white capitalize">
                  {item.type}s
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {item.count} en attente
                </p>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/admin/validation')}
            >
              Tout afficher
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ProgressChart
          data={chartData}
          title="Croissance des utilisateurs"
          description="Évolution du nombre d'utilisateurs sur les 7 derniers jours"
          color="#3b82f6"
          height={300}
          type="line"
        />

        <ActivityFeed
          activities={recentActivities}
          title="Activité récente"
          maxItems={4}
        />
      </div>

      {/* Platform Health */}
      <Card>
        <CardHeader title="État de la plateforme">
          <div className="flex items-center space-x-2 mt-1">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Tous les systèmes fonctionnent normalement
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="font-medium text-gray-900 dark:text-white">
                  API Backend
                </span>
              </div>
              <Badge variant="success">Opérationnel</Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="font-medium text-gray-900 dark:text-white">
                  Base de données
                </span>
              </div>
              <Badge variant="success">Opérationnel</Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="font-medium text-gray-900 dark:text-white">
                  Système de notifications
                </span>
              </div>
              <Badge variant="success">Opérationnel</Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="font-medium text-gray-900 dark:text-white">
                  Stockage fichiers
                </span>
              </div>
              <Badge variant="success">Opérationnel</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="card-hover cursor-pointer" onClick={() => navigate('/admin/utilisateurs')}>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                <Users className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Gérer les utilisateurs
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Consulter et modérer les comptes
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover cursor-pointer" onClick={() => navigate('/admin/validation')}>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <AlertCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Validations
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Approuver les contenus en attente
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover cursor-pointer" onClick={() => navigate('/admin/statistiques')}>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Statistiques
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Analyser l'usage de la plateforme
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Admin