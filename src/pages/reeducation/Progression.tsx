import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  TrendingUp,
  Calendar,
  Target,
  Award,
  Activity,
  BarChart3,
  Download,
  Share2
} from 'lucide-react'
import { reeducationService } from '@/services/api/reeducationService'
import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import ProgressChart from '@/components/dashboard/ProgressChart'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'
import Select from '@/components/common/Select'

const Progression: React.FC = () => {
  const { user } = useAuth()
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month')

  const { data: progressionData, isLoading: progressionLoading } = useQuery({
    queryKey: ['progressionDetailed', user?.id, timeRange],
    queryFn: () => reeducationService.getProgression(),
    enabled: !!user
  })

  const { data: statistiques, isLoading: statsLoading } = useQuery({
    queryKey: ['statistiquesProgression', user?.id],
    queryFn: () => reeducationService.getStatistiques(),
    enabled: !!user
  })

  const isLoading = progressionLoading || statsLoading

  // Données simulées pour les graphiques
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

  const yearlyData = [
    { date: 'Jan', value: 30 },
    { date: 'Fév', value: 45 },
    { date: 'Mar', value: 60 },
    { date: 'Avr', value: 70 },
    { date: 'Mai', value: 75 },
    { date: 'Juin', value: 80 },
    { date: 'Juil', value: 85 },
    { date: 'Août', value: 88 },
    { date: 'Sep', value: 90 },
    { date: 'Oct', value: 92 },
    { date: 'Nov', value: 94 },
    { date: 'Déc', value: 95 },
  ]

  const getChartData = () => {
    switch (timeRange) {
      case 'week': return weeklyData
      case 'month': return monthlyData
      case 'year': return yearlyData
      default: return monthlyData
    }
  }

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Ma progression
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Suivez votre évolution et vos performances
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exporter
          </Button>
          <Button variant="outline">
            <Share2 className="w-4 h-4 mr-2" />
            Partager
          </Button>
        </div>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-4">
                <TrendingUp className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {statistiques?.progression_actuelle || 0}%
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Progression actuelle
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg mr-4">
                <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {progressionData?.exercices_completes || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Exercices complétés
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg mr-4">
                <Calendar className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {statistiques?.serie_jours || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Jours consécutifs
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg mr-4">
                <Activity className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {progressionData?.duree_totale || 0}h
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Heures totales
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main chart */}
      <Card>
        <CardHeader
          title="Évolution de la progression"
          action={
            <div className="flex items-center space-x-3">
              <Select
                options={[
                  { value: 'week', label: 'Cette semaine' },
                  { value: 'month', label: 'Ce mois' },
                  { value: 'year', label: 'Cette année' },
                ]}
                value={timeRange}
                onChange={(value) => setTimeRange(value as any)}
                className="w-40"
              />
            </div>
          }
        />
        <CardContent>
          <ProgressChart
            data={getChartData()}
            title=""
            description=""
            color="#3b82f6"
            height={400}
            type="line"
          />
        </CardContent>
      </Card>

      <Tabs defaultValue="detailed">
        <TabsList>
          <TabsTrigger value="detailed">Détails</TabsTrigger>
          <TabsTrigger value="achievements">Réussites</TabsTrigger>
          <TabsTrigger value="comparison">Comparaison</TabsTrigger>
        </TabsList>

        <TabsContent value="detailed">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader title="Indicateurs de performance" />
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Consistance
                      </span>
                      <span className="text-sm font-medium">85%</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500" style={{ width: '85%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Effort moyen
                      </span>
                      <span className="text-sm font-medium">7.2/10</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: '72%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Qualité d'exécution
                      </span>
                      <span className="text-sm font-medium">8.5/10</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500" style={{ width: '85%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Douleur moyenne
                      </span>
                      <span className="text-sm font-medium">2.1/10</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-500" style={{ width: '21%' }} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader title="Répartition par type" />
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-blue-500 mr-3" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Étirements</span>
                    </div>
                    <span className="text-sm font-medium">35%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-green-500 mr-3" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Renforcement</span>
                    </div>
                    <span className="text-sm font-medium">28%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-yellow-500 mr-3" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Équilibre</span>
                    </div>
                    <span className="text-sm font-medium">22%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-purple-500 mr-3" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Mobilité</span>
                    </div>
                    <span className="text-sm font-medium">15%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="achievements">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'Série de 7 jours', description: '7 jours consécutifs d\'exercices', icon: <Calendar className="w-6 h-6" />, achieved: true },
              { title: 'Première semaine', description: 'Compléter une semaine complète', icon: <Award className="w-6 h-6" />, achieved: true },
              { title: '10 heures', description: '10 heures de pratique cumulée', icon: <Activity className="w-6 h-6" />, achieved: true },
              { title: 'Expert en étirements', description: '50 exercices d\'étirement', icon: <Target className="w-6 h-6" />, achieved: false },
              { title: 'Série de 30 jours', description: '30 jours consécutifs', icon: <TrendingUp className="w-6 h-6" />, achieved: false },
              { title: 'Parfaitement équilibré', description: 'Score parfait en équilibre', icon: <BarChart3 className="w-6 h-6" />, achieved: false },
            ].map((achievement, index) => (
              <Card key={index} className={achievement.achieved ? 'border-green-200 dark:border-green-800' : ''}>
                <CardContent className="p-6">
                  <div className={`p-3 rounded-lg w-fit mb-4 ${
                    achievement.achieved 
                      ? 'bg-green-100 dark:bg-green-900/30' 
                      : 'bg-gray-100 dark:bg-gray-800'
                  }`}>
                    <div className={achievement.achieved ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}>
                      {achievement.icon}
                    </div>
                  </div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {achievement.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {achievement.description}
                  </p>
                  {achievement.achieved ? (
                    <div className="flex items-center text-sm text-green-600 dark:text-green-400">
                      <Award className="w-4 h-4 mr-2" />
                      Réussite obtenue
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      En progression...
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="comparison">
          <Card>
            <CardHeader title="Comparaison avec la communauté" />
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Votre progression
                    </span>
                    <span className="text-sm font-medium text-primary-600">
                      {statistiques?.progression_actuelle || 0}%
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary-500" 
                      style={{ width: `${statistiques?.progression_actuelle || 0}%` }} 
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Moyenne HandiPro
                    </span>
                    <span className="text-sm font-medium">68%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gray-500" style={{ width: '68%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Top 25%
                    </span>
                    <span className="text-sm font-medium">85%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-500" style={{ width: '85%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Top 10%
                    </span>
                    <span className="text-sm font-medium">92%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: '92%' }} />
                  </div>
                </div>
                <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                  <p className="text-sm text-primary-800 dark:text-primary-300">
                    <strong>Statut :</strong> Vous êtes dans le{' '}
                    <strong>top 35%</strong> des utilisateurs HandiPro en termes de progression !
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Progression