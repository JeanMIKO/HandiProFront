import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Activity,
  PlayCircle,
  Target,
  TrendingUp,
  Calendar,
  Award,
  Video,
  Clock,
  Users,
  Plus
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import { reeducationService } from '@/services/api/reeducationService'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import StatsCard from '@/components/dashboard/StatsCard'
import ProgressChart from '@/components/dashboard/ProgressChart'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'
import { formatDate } from '@/utils/helpers'

const Reeducation: React.FC = () => {
  const { user } = useAuth()
  const { canCreateProgramme, isPatient, isTherapeute } = usePermissions()
  const [activeTab, setActiveTab] = useState<'overview' | 'programmes' | 'exercices'>('overview')

  const { data: mesProgrammes, isLoading: programmesLoading } = useQuery({
    queryKey: ['mesProgrammes', user?.id],
    queryFn: () => reeducationService.getMesProgrammes(),
    enabled: !!user && isPatient()
  })

  const { data: statistiques, isLoading: statsLoading } = useQuery({
    queryKey: ['reeducationStats', user?.id],
    queryFn: () => reeducationService.getStatistiques(),
  })

  const { data: exercicesRecents, isLoading: exercicesLoading } = useQuery({
    queryKey: ['exercicesRecents', user?.id],
    queryFn: () => reeducationService.getExercices({ page_size: 3 }),
  })

  const { data: programmesPublics, isLoading: publicsLoading } = useQuery({
    queryKey: ['programmesPublics'],
    queryFn: () => reeducationService.getProgrammesPublics(),
  })

  const isLoading = programmesLoading || statsLoading || exercicesLoading || publicsLoading

  const progressionData = [
    { date: 'Lun', value: 65 },
    { date: 'Mar', value: 70 },
    { date: 'Mer', value: 75 },
    { date: 'Jeu', value: 80 },
    { date: 'Ven', value: 85 },
    { date: 'Sam', value: 90 },
    { date: 'Dim', value: 95 },
  ]

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (isPatient()) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Rééducation
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Suivez vos programmes de rééducation personnalisés
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Link to="/reeducation/exercices/aujourdhui">
              <Button>
                <PlayCircle className="w-4 h-4 mr-2" />
                Commencer les exercices
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Progression globale"
            value={`${statistiques?.progression_actuelle || 0}%`}
            icon={<TrendingUp className="w-6 h-6" />}
            color="primary"
          />
          <StatsCard
            title="Programmes actifs"
            value={mesProgrammes?.length || 0}
            icon={<Activity className="w-6 h-6" />}
            color="success"
          />
          <StatsCard
            title="Exercices aujourd'hui"
            value={statistiques?.exercices_aujourdhui || 0}
            icon={<Target className="w-6 h-6" />}
            color="warning"
          />
          <StatsCard
            title="Série actuelle"
            value={`${statistiques?.serie_jours || 0} jours`}
            icon={<Calendar className="w-6 h-6" />}
            color="info"
          />
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <TabsList>
            <TabsTrigger value="overview">Aperçu</TabsTrigger>
            <TabsTrigger value="programmes">Mes programmes</TabsTrigger>
            <TabsTrigger value="exercices">Exercices</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ProgressChart
                data={progressionData}
                title="Progression de la semaine"
                description="Évolution de votre progression sur les 7 derniers jours"
                color="#10b981"
                height={300}
              />

              <Card>
                <CardHeader title="Exercices recommandés" />
                <CardContent>
                  {exercicesRecents?.results && exercicesRecents.results.length > 0 ? (
                    <div className="space-y-4">
                      {exercicesRecents.results.slice(0, 3).map((exercice) => (
                        <div
                          key={exercice.id}
                          className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {exercice.titre}
                              </h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                {exercice.description?.substring(0, 80)}...
                              </p>
                              <div className="flex items-center mt-2 space-x-4">
                                <span className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                  <Clock className="w-4 h-4 mr-1" />
                                  {exercice.duree_estimee_minutes} min
                                </span>
                                <span className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                  <Video className="w-4 h-4 mr-1" />
                                  Vidéo incluse
                                </span>
                              </div>
                            </div>
                            <Link to={`/reeducation/exercices/${exercice.id}`}>
                              <Button size="sm" variant="outline">
                                Démarrer
                              </Button>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="Aucun exercice recommandé"
                      description="Complétez votre profil médical pour recevoir des recommandations personnalisées"
                      icon={<Activity className="w-8 h-8" />}
                      action={{
                        label: "Compléter mon profil",
                        onClick: () => window.location.href = '/profil/handicap'
                      }}
                    />
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Programmes actifs */}
            <Card>
              <CardHeader
                title="Mes programmes actifs"
                action={
                  <Link to="/reeducation/mes-programmes">
                    <Button variant="outline" size="sm">
                      Voir tous
                    </Button>
                  </Link>
                }
              />
              <CardContent>
                {mesProgrammes && mesProgrammes.length > 0 ? (
                  <div className="space-y-4">
                    {mesProgrammes.slice(0, 3).map((programme) => (
                      <div
                        key={programme.id}
                        className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center mb-2">
                              <h4 className="font-medium text-gray-900 dark:text-white mr-3">
                                {programme.titre}
                              </h4>
                              <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-300 rounded">
                                {programme.niveau_difficulte_display}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {programme.description?.substring(0, 100)}...
                            </p>
                            <div className="flex items-center mt-3 space-x-4">
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                {programme.exercices_count} exercices
                              </span>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                Durée: {programme.duree_estimee_semaines} semaines
                              </span>
                            </div>
                          </div>
                          <Link to={`/reeducation/programmes/${programme.id}`}>
                            <Button size="sm">
                              Continuer
                            </Button>
                          </Link>
                        </div>
                        <div className="mt-4">
                          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                            <span>Progression</span>
                            <span>75%</span>
                          </div>
                          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div className="h-full bg-green-500" style={{ width: '75%' }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="Aucun programme actif"
                    description="Commencez un nouveau programme de rééducation adapté à vos besoins"
                    icon={<Target className="w-8 h-8" />}
                    action={{
                      label: "Découvrir les programmes",
                      onClick: () => window.location.href = '/reeducation/programmes'
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="programmes">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Tous mes programmes
                </h2>
                <Link to="/reeducation/programmes">
                  <Button variant="outline">
                    Explorer tous les programmes
                  </Button>
                </Link>
              </div>
              
              {mesProgrammes && mesProgrammes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mesProgrammes.map((programme) => (
                    <Card key={programme.id} hoverable>
                      <CardContent className="p-6">
                        <div className="flex items-center mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white mr-3">
                            {programme.titre}
                          </h3>
                          <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-300 rounded">
                            {programme.statut_display}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                          {programme.description}
                        </p>
                        <div className="space-y-3 mb-6">
                          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <Clock className="w-4 h-4 mr-2" />
                            {programme.duree_estimee_semaines} semaines
                          </div>
                          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <Activity className="w-4 h-4 mr-2" />
                            {programme.exercices_count} exercices
                          </div>
                          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <Users className="w-4 h-4 mr-2" />
                            {programme.nombre_attributions} participants
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <Link to={`/reeducation/programmes/${programme.id}`}>
                            <Button size="sm">
                              Continuer
                            </Button>
                          </Link>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Créé le {formatDate(programme.date_creation)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Aucun programme trouvé"
                  description="Commencez par rejoindre un programme de rééducation"
                  icon={<Target className="w-12 h-12" />}
                  action={{
                    label: "Découvrir les programmes",
                    onClick: () => window.location.href = '/reeducation/programmes'
                  }}
                />
              )}
            </div>
          </TabsContent>

          <TabsContent value="exercices">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Bibliothèque d'exercices
                </h2>
                <Link to="/reeducation/exercices">
                  <Button>
                    <Activity className="w-4 h-4 mr-2" />
                    Voir tous les exercices
                  </Button>
                </Link>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {exercicesRecents?.results && exercicesRecents.results.length > 0 ? (
                  exercicesRecents.results.map((exercice) => (
                    <Card key={exercice.id} hoverable>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                              {exercice.titre}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                              {exercice.description}
                            </p>
                          </div>
                          {exercice.url_video && (
                            <Video className="w-5 h-5 text-blue-500" />
                          )}
                        </div>
                        <div className="space-y-3 mb-6">
                          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <Clock className="w-4 h-4 mr-2" />
                            {exercice.duree_estimee_minutes} minutes
                          </div>
                          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <Activity className="w-4 h-4 mr-2" />
                            {exercice.type_exercice_display}
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <Link to={`/reeducation/exercices/${exercice.id}`}>
                            <Button size="sm">
                              Démarrer
                            </Button>
                          </Link>
                          {exercice.est_valide && (
                            <Award className="w-4 h-4 text-yellow-500" />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-3">
                    <EmptyState
                      title="Aucun exercice disponible"
                      description="La bibliothèque d'exercices est en cours de chargement"
                      icon={<Activity className="w-12 h-12" />}
                    />
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  if (isTherapeute()) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Espace thérapeute
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Gérez vos programmes et suivez vos patients
            </p>
          </div>
          {canCreateProgramme() && (
            <Link to="/reeducation/programmes/create">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Créer un programme
              </Button>
            </Link>
          )}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link to="/reeducation/programmes">
            <Card hoverable className="h-full">
              <CardContent className="flex flex-col items-center text-center p-6 h-full">
                <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg mb-4">
                  <Activity className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Programmes
                </h3>
                <p className="text-gray-600 dark:text-gray-400 flex-1">
                  Créez et gérez vos programmes de rééducation
                </p>
                <div className="mt-4 text-sm text-primary-600 dark:text-primary-400">
                  {statistiques?.programmes_actifs || 0} programmes actifs
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/patients">
            <Card hoverable className="h-full">
              <CardContent className="flex flex-col items-center text-center p-6 h-full">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg mb-4">
                  <Users className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Patients
                </h3>
                <p className="text-gray-600 dark:text-gray-400 flex-1">
                  Suivez la progression de vos patients
                </p>
                <div className="mt-4 text-sm text-green-600 dark:text-green-400">
                  {statistiques?.patients_actifs || 0} patients actifs
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/reeducation/exercices">
            <Card hoverable className="h-full">
              <CardContent className="flex flex-col items-center text-center p-6 h-full">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg mb-4">
                  <Video className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Exercices
                </h3>
                <p className="text-gray-600 dark:text-gray-400 flex-1">
                  Bibliothèque d'exercices thérapeutiques
                </p>
                <div className="mt-4 text-sm text-purple-600 dark:text-purple-400">
                  +50 exercices disponibles
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Stats */}
        <Card>
          <CardHeader title="Statistiques thérapeute" />
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center p-4">
                <div className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                  {statistiques?.patients_actifs || 0}
                </div>
                <p className="text-gray-600 dark:text-gray-400">Patients actifs</p>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                  {statistiques?.programmes_actifs || 0}
                </div>
                <p className="text-gray-600 dark:text-gray-400">Programmes actifs</p>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">
                  {statistiques?.progression_moyenne || 0}%
                </div>
                <p className="text-gray-600 dark:text-gray-400">Progression moyenne</p>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                  {statistiques?.realisations_7_jours || 0}
                </div>
                <p className="text-gray-600 dark:text-gray-400">Réalisations (7j)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent programmes */}
        {programmesPublics && programmesPublics.length > 0 && (
          <Card>
            <CardHeader
              title="Programmes publics récents"
              action={
                <Link to="/reeducation/programmes">
                  <Button variant="outline" size="sm">
                    Voir tous
                  </Button>
                </Link>
              }
            />
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {programmesPublics.slice(0, 3).map((programme) => (
                  <Card key={programme.id}>
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                        {programme.titre}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                        {programme.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded">
                            {programme.niveau_difficulte_display}
                          </span>
                          <span className="text-xs text-gray-500">
                            {programme.exercices_count} ex.
                          </span>
                        </div>
                        <Link to={`/reeducation/programmes/${programme.id}`}>
                          <Button size="sm" variant="ghost">
                            Voir
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // For other roles or non-authenticated users
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Rééducation
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Accédez aux programmes de rééducation adaptés
        </p>
      </div>

      <Card>
        <CardContent className="p-8">
          <div className="text-center">
            <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Espace rééducation
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
              Connectez-vous avec un compte patient ou thérapeute pour accéder aux fonctionnalités de rééducation.
            </p>
            <div className="flex justify-center space-x-4">
              <Link to="/login">
                <Button>
                  Se connecter
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="outline">
                  S'inscrire
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Reeducation