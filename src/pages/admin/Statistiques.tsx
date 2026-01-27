import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Users, Briefcase, Activity, TrendingUp, CheckCircle, Clock, DollarSign, Building, Award, Target } from 'lucide-react'
import { userService } from '@/services/api/userService'
import { emploiService } from '@/services/api/emploiService'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { UserRole } from '@/types/user.types'

interface UserStats {
  totalPatients: number
  totalTherapeutes: number
  totalEntreprises: number
  therapeutesValides: number
  entreprisesValidees: number
}

const Statistiques: React.FC = () => {
  const { data: userStats, isLoading: userLoading, error: userError } =
    useQuery<UserStats>({
      queryKey: ['admin-user-stats'],
      queryFn: async () => {
        const [patients, therapeutes, entreprises] = await Promise.all([
          userService.searchUsers({ role: UserRole.PATIENT }),
          userService.searchUsers({ role: UserRole.THERAPEUTE }),
          userService.searchUsers({ role: UserRole.ENTREPRISE }),
        ])

        return {
          totalPatients: patients.count,
          totalTherapeutes: therapeutes.count,
          totalEntreprises: entreprises.count,
          therapeutesValides: therapeutes.count_valides ?? 0,
          entreprisesValidees: entreprises.count_valides ?? 0,
        }
      }
    })

  const { data: emploiStats, isLoading: emploiLoading, error: emploiError } = useQuery({
    queryKey: ['admin-emploi-stats'],
    queryFn: () => emploiService.getEmploiStats()
  })

  const isLoading = userLoading || emploiLoading
  const error = userError || emploiError

  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return 100
    return ((current - previous) / previous) * 100
  }

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (error) {
    return (
      <EmptyState
        title="Erreur de chargement"
        description="Impossible de charger les statistiques"
        icon={<TrendingUp className="w-12 h-12" />}
        action={{
          label: 'Réessayer',
          onClick: () => window.location.reload()
        }}
      />
    )
  }

  const statsCards = [
    {
      title: 'Utilisateurs Totaux',
      value: (userStats?.totalPatients || 0) + (userStats?.totalTherapeutes || 0) + (userStats?.totalEntreprises || 0),
      change: '+12.5%',
      icon: <Users className="w-6 h-6" />,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-gradient-to-br from-blue-500 to-cyan-500',
      details: [
        { label: 'Patients', value: userStats?.totalPatients || 0 },
        { label: 'Thérapeutes', value: userStats?.totalTherapeutes || 0 },
        { label: 'Entreprises', value: userStats?.totalEntreprises || 0 },
      ]
    },
    {
      title: 'Offres d\'Emploi',
      value: emploiStats?.total_offres || 0,
      change: '+8.2%',
      icon: <Briefcase className="w-6 h-6" />,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-gradient-to-br from-green-500 to-emerald-500',
      details: [
        { label: 'Actives', value: emploiStats?.offres_actives || 0 },
        { label: 'À valider', value: emploiStats?.offres_a_valider || 0 },
        { label: 'Taux de matching', value: `${emploiStats?.taux_matching_moyen || 0}%` },
      ]
    },
    {
      title: 'Candidatures',
      value: emploiStats?.total_candidatures || 0,
      change: '+15.3%',
      icon: <Activity className="w-6 h-6" />,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-gradient-to-br from-purple-500 to-pink-500',
      details: [
        { label: 'Acceptées', value: emploiStats?.candidatures_acceptees || 0 },
        { label: 'En attente', value: emploiStats?.candidatures_en_attente || 0 },
        { label: 'Taux d\'acceptation', value: `${((emploiStats?.candidatures_acceptees || 0) / (emploiStats?.total_candidatures || 1) * 100).toFixed(1)}%` },
      ]
    },
    {
      title: 'Validations en attente',
      value: (emploiStats?.offres_a_valider || 0) + (0), // Ajouter thérapeutes/entreprises à valider
      change: '-3.1%',
      icon: <Clock className="w-6 h-6" />,
      color: 'from-orange-500 to-red-500',
      bgColor: 'bg-gradient-to-br from-orange-500 to-red-500',
      details: [
        { label: 'Offres', value: emploiStats?.offres_a_valider || 0 },
        { label: 'Thérapeutes', value: userStats?.therapeutesValides || 0 },
        { label: 'Entreprises', value: userStats?.entreprisesValidees || 0 },
      ]
    }
  ]

  const chartsData = [
    { name: 'Lun', patients: 40, candidatures: 20 },
    { name: 'Mar', patients: 30, candidatures: 25 },
    { name: 'Mer', patients: 20, candidatures: 30 },
    { name: 'Jeu', patients: 27, candidatures: 35 },
    { name: 'Ven', patients: 18, candidatures: 28 },
    { name: 'Sam', patients: 23, candidatures: 32 },
    { name: 'Dim', patients: 34, candidatures: 40 },
  ]

  const topCompetences = [
    { name: 'Communication', count: 156, growth: '+12%' },
    { name: 'Développement Web', count: 132, growth: '+8%' },
    { name: 'Gestion de projet', count: 98, growth: '+15%' },
    { name: 'Design UX/UI', count: 76, growth: '+22%' },
    { name: 'Analyse de données', count: 54, growth: '+5%' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Tableau de Bord Administratif
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Statistiques et analyses de la plateforme HandiPro
        </p>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bgColor} text-white`}>
                  {stat.icon}
                </div>
                <div className={`text-sm font-medium ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change}
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stat.value.toLocaleString()}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.title}
                </p>
                <div className="pt-4 space-y-1">
                  {stat.details.map((detail, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">{detail.label}</span>
                      <span className="font-medium text-gray-900 dark:text-white">{detail.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Graphiques et détails */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activité récente */}
        <Card>
          <CardHeader
            title="Activité récente"
            description="Inscriptions et candidatures sur 7 jours"
          />
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-2" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Nouveaux patients</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-green-500 mr-2" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Candidatures</span>
                </div>
              </div>
              <div className="h-64 flex items-end space-x-2">
                {chartsData.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div className="flex items-end space-x-1 mb-2">
                      <div 
                        className="w-4 bg-blue-500 rounded-t"
                        style={{ height: `${day.patients * 2}px` }}
                      />
                      <div 
                        className="w-4 bg-green-500 rounded-t"
                        style={{ height: `${day.candidatures * 2}px` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{day.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top compétences recherchées */}
        <Card>
          <CardHeader
            title="Top compétences recherchées"
            description="Les compétences les plus demandées"
          />
          <CardContent>
            <div className="space-y-4">
              {topCompetences.map((competence, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 flex items-center justify-center mr-3">
                      <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {competence.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {competence.count} offres
                      </div>
                    </div>
                  </div>
                  <div className={`text-sm font-medium ${competence.growth.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                    {competence.growth}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Statistiques détaillées */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader
            title="Répartition des rôles"
            description="Utilisateurs par type de compte"
          />
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-blue-500 mr-2" />
                  <span className="text-gray-700 dark:text-gray-300">Patients</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {userStats?.totalPatients || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Briefcase className="w-5 h-5 text-green-500 mr-2" />
                  <span className="text-gray-700 dark:text-gray-300">Thérapeutes</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {userStats?.totalTherapeutes || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Building className="w-5 h-5 text-purple-500 mr-2" />
                  <span className="text-gray-700 dark:text-gray-300">Entreprises</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {userStats?.totalEntreprises || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Performances emploi"
            description="Statistiques d'emploi"
          />
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Target className="w-5 h-5 text-green-500 mr-2" />
                  <span className="text-gray-700 dark:text-gray-300">Taux de matching moyen</span>
                </div>
                <span className="font-bold text-green-600">
                  {emploiStats?.taux_matching_moyen || 0}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-blue-500 mr-2" />
                  <span className="text-gray-700 dark:text-gray-300">Candidatures acceptées</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {emploiStats?.candidatures_acceptees || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <DollarSign className="w-5 h-5 text-yellow-500 mr-2" />
                  <span className="text-gray-700 dark:text-gray-300">Salaire moyen proposé</span>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  42,500 FCFA
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Taux de validation"
            description="Validation des comptes et offres"
          />
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Thérapeutes validés</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {((userStats?.therapeutesValides || 0) / (userStats?.totalTherapeutes || 1) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${((userStats?.therapeutesValides || 0) / (userStats?.totalTherapeutes || 1) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Offres validées</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {((emploiStats?.total_offres || 0) - (emploiStats?.offres_a_valider || 0)) / (emploiStats?.total_offres || 1) * 100}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${((emploiStats?.total_offres || 0) - (emploiStats?.offres_a_valider || 0)) / (emploiStats?.total_offres || 1) * 100}%` }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Entreprises validées</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {((userStats?.entreprisesValidees || 0) / (userStats?.totalEntreprises || 1) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ width: `${((userStats?.entreprisesValidees || 0) / (userStats?.totalEntreprises || 1) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Statistiques