import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  TrendingUp, 
  Users, 
  Activity, 
  Calendar, 
  Target,
  DollarSign,
  Heart
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import { authService } from '@/services/api/authService'
import { reeducationService } from '@/services/api/reeducationService'
import { emploiService } from '@/services/api/emploiService'
import StatsCard from '@/components/dashboard/StatsCard'
import ProgressChart from '@/components/dashboard/ProgressChart'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'

const Stats: React.FC = () => {
  const { user } = useAuth()
  const { isPatient, isTherapeute, isEntreprise, isAdmin } = usePermissions()

  const { data: userStats, isLoading: userStatsLoading } = useQuery({
    queryKey: ['detailedStats', user?.id],
    queryFn: () => authService.getUserStats(),
    enabled: !!user
  })

  const { data: reeducationStats, isLoading: reeducationLoading } = useQuery({
    queryKey: ['reeducationDetailedStats', user?.id],
    queryFn: () => reeducationService.getStatistiques(),
    enabled: isPatient() || isTherapeute()
  })

  const { data: emploiStats, isLoading: emploiLoading } = useQuery({
    queryKey: ['emploiDetailedStats', user?.id],
    queryFn: () => emploiService.getEmploiStats(),
    enabled: isPatient() || isEntreprise()
  })

  const isLoading = userStatsLoading || reeducationLoading || emploiLoading

  const weeklyData = [
    { date: 'Lun', value: 65 },
    { date: 'Mar', value: 70 },
    { date: 'Mer', value: 75 },
    { date: 'Jeu', value: 80 },
    { date: 'Ven', value: 85 },
    { date: 'Sam', value: 90 },
    { date: 'Dim', value: 95 },
  ]

  const monthlyData = [
    { date: 'Sem 1', value: 40 },
    { date: 'Sem 2', value: 55 },
    { date: 'Sem 3', value: 70 },
    { date: 'Sem 4', value: 85 },
  ]

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (isPatient()) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Statistiques détaillées
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Analysez votre progression et vos performances
          </p>
        </div>

        <Tabs defaultValue="weekly">
          <TabsList className="mb-8">
            <TabsTrigger value="weekly">Cette semaine</TabsTrigger>
            <TabsTrigger value="monthly">Ce mois</TabsTrigger>
            <TabsTrigger value="quarterly">Trimestre</TabsTrigger>
          </TabsList>

          <TabsContent value="weekly" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Taux de complétion"
                value="92%"
                icon={<Target className="w-6 h-6" />}
                trend={{ value: 8, isPositive: true }}
                color="success"
              />
              <StatsCard
                title="Durée moyenne"
                value="45 min"
                icon={<Calendar className="w-6 h-6" />}
                trend={{ value: 5, isPositive: false }}
                color="warning"
              />
              <StatsCard
                title="Niveau d'effort"
                value="7/10"
                icon={<Activity className="w-6 h-6" />}
                description="optimal"
                color="primary"
              />
              <StatsCard
                title="Consistance"
                value="6/7 jours"
                icon={<TrendingUp className="w-6 h-6" />}
                trend={{ value: 14, isPositive: true }}
                color="info"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ProgressChart
                data={weeklyData}
                title="Progression hebdomadaire"
                description="Évolution jour par jour"
                type="bar"
                color="#10b981"
                height={300}
              />
              <Card>
                <CardHeader title="Répartition des exercices" />
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Étirements</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500" style={{ width: '75%' }} />
                        </div>
                        <span className="text-sm font-medium">75%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Renforcement</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: '60%' }} />
                        </div>
                        <span className="text-sm font-medium">60%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Équilibre</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-yellow-500" style={{ width: '45%' }} />
                        </div>
                        <span className="text-sm font-medium">45%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Séances complétées"
                value="24"
                icon={<Activity className="w-6 h-6" />}
                trend={{ value: 20, isPositive: true }}
                color="success"
              />
              <StatsCard
                title="Heures totales"
                value="18h"
                icon={<Calendar className="w-6 h-6" />}
                color="warning"
              />
              <StatsCard
                title="Progression mensuelle"
                value="+25%"
                icon={<TrendingUp className="w-6 h-6" />}
                description="vs mois dernier"
                color="primary"
              />
              <StatsCard
                title="Score d'engagement"
                value="8.5/10"
                icon={<Heart className="w-6 h-6" />}
                color="info"
              />
            </div>

            <ProgressChart
              data={monthlyData}
              title="Progression mensuelle"
              description="Évolution semaine par semaine"
              color="#3b82f6"
              height={350}
            />
          </TabsContent>
        </Tabs>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card>
            <CardHeader title="Objectifs mensuels" />
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Exercices complétés</span>
                    <span className="text-sm">24/30</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: '80%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Heures de pratique</span>
                    <span className="text-sm">18/20h</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: '90%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Taux de réussite</span>
                    <span className="text-sm">92%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500" style={{ width: '92%' }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Performances comparatives" />
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Votre moyenne</span>
                  <span className="text-sm font-medium">8.5/10</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Moyenne HandiPro</span>
                  <span className="text-sm font-medium">7.8/10</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Top 10%</span>
                  <span className="text-sm font-medium">9.2/10</span>
                </div>
                <div className="mt-6 p-4 bg-primary-50 dark:bg-primary-900/30 rounded-lg">
                  <p className="text-sm text-primary-800 dark:text-primary-300">
                    Vous êtes dans le <strong>top 25%</strong> des utilisateurs en termes de progression !
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // For therapists and other roles, show different stats
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Statistiques
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Consultez vos performances et indicateurs clés
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Patients actifs"
          value="12"
          icon={<Users className="w-6 h-6" />}
          trend={{ value: 20, isPositive: true }}
          color="primary"
        />
        <StatsCard
          title="Taux de rétention"
          value="85%"
          icon={<Heart className="w-6 h-6" />}
          description="patients satisfaits"
          color="success"
        />
        <StatsCard
          title="Revenus estimés"
          value="2 450 €"
          icon={<DollarSign className="w-6 h-6" />}
          trend={{ value: 15, isPositive: true }}
          color="warning"
        />
      </div>

      <Card>
        <CardHeader title="Analyse détaillée" />
        <CardContent>
          <p className="text-gray-600 dark:text-gray-400">
            Les statistiques détaillées seront disponibles prochainement avec l'analyse avancée des données.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default Stats