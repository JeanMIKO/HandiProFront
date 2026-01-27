import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Calendar,
  Clock,
  Target,
  Award,
  CheckCircle,
  PlayCircle,
  ChevronRight,
  Bell
} from 'lucide-react'
import { reeducationService } from '@/services/api/reeducationService'
import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import ProgressBar from '@/components/common/ProgressBar'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { toast } from 'react-hot-toast'

const ExercicesAujourdhui: React.FC = () => {
  const { user } = useAuth()
  const [completedExercises, setCompletedExercises] = useState<string[]>([])

  const { data: exercicesAujourdhui, isLoading, refetch } = useQuery({
    queryKey: ['exercicesAujourdhui', user?.id],
    queryFn: () => reeducationService.getExercices({ page_size: 10 }),
    enabled: !!user
  })

  const { data: progression } = useQuery({
    queryKey: ['progressionAujourdhui', user?.id],
    queryFn: () => reeducationService.getProgression(),
    enabled: !!user
  })

  const handleCompleteExercise = (exerciseId: string) => {
    setCompletedExercises(prev => [...prev, exerciseId])
    toast.success('Exercice marqué comme terminé !')
    
    setTimeout(() => {
      refetch()
    }, 1000)
  }

  const handleStartAll = () => {
    toast.success('Session d\'exercices démarrée !')
    // Ici, vous pourriez démarrer une session complète
  }

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  const exercices = exercicesAujourdhui?.results || []
  const completedCount = completedExercises.length
  const totalExercises = exercices.length
  const completionPercentage = totalExercises > 0 ? Math.round((completedCount / totalExercises) * 100) : 0

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center mb-2">
            <Calendar className="w-6 h-6 text-primary-600 dark:text-primary-400 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Exercices du jour
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            {today} • Programmez votre séance quotidienne
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Bell className="w-4 h-4 mr-2" />
            Rappel
          </Button>
          <Button onClick={handleStartAll}>
            <PlayCircle className="w-4 h-4 mr-2" />
            Démarrer la séance
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-4">
                <Target className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {totalExercises}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Exercices aujourd'hui
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg mr-4">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {completedCount}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Terminés
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg mr-4">
                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {exercices.reduce((acc, ex) => acc + (ex.duree_estimee_minutes || 0), 0)} min
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Durée totale
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg mr-4">
                <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {completionPercentage}%
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Complétion
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress bar */}
      <Card>
        <CardContent className="p-6">
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Progression de la journée
              </span>
              <span className="text-sm font-medium">{completionPercentage}%</span>
            </div>
            <ProgressBar
              value={completionPercentage}
              max={100}
              color={completionPercentage === 100 ? 'success' : 'primary'}
              animated={completionPercentage < 100}
            />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {completionPercentage === 100 
              ? '🎉 Félicitations ! Vous avez terminé tous vos exercices aujourd\'hui.'
              : `Continuez comme ça ! ${totalExercises - completedCount} exercice(s) restant(s).`
            }
          </p>
        </CardContent>
      </Card>

      {/* Exercises list */}
      {exercices.length > 0 ? (
        <div className="space-y-6">
          {exercices.map((exercice, index) => {
            const isCompleted = completedExercises.includes(exercice.id)
            
            return (
              <Card key={exercice.id} className={isCompleted ? 'border-green-200 dark:border-green-800' : ''}>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start">
                          <div className="flex-shrink-0 mr-4">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              isCompleted 
                                ? 'bg-green-100 dark:bg-green-900/30' 
                                : 'bg-primary-100 dark:bg-primary-900/30'
                            }`}>
                              <span className={`font-bold ${
                                isCompleted 
                                  ? 'text-green-600 dark:text-green-400' 
                                  : 'text-primary-600 dark:text-primary-400'
                              }`}>
                                {index + 1}
                              </span>
                            </div>
                          </div>
                          <div>
                            <div className="flex items-center mb-2">
                              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mr-3">
                                {exercice.titre}
                              </h3>
                              {isCompleted && (
                                <CheckCircle className="w-5 h-5 text-green-500" />
                              )}
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                              {exercice.description}
                            </p>
                            <div className="flex flex-wrap gap-4">
                              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                <Clock className="w-4 h-4 mr-1" />
                                {exercice.duree_estimee_minutes} minutes
                              </div>
                              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                <Target className="w-4 h-4 mr-1" />
                                {exercice.type_exercice_display}
                              </div>
                              {exercice.programme_titre && (
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                  Programme : {exercice.programme_titre}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {exercice.materiel_requis && exercice.materiel_requis.length > 0 && (
                        <div className="mb-6">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Matériel nécessaire :
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {exercice.materiel_requis.map((item, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {exercice.precautions && (
                        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                          <p className="text-sm text-yellow-700 dark:text-yellow-300">
                            ⚠️ {exercice.precautions}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col space-y-3 min-w-[200px]">
                      {isCompleted ? (
                        <>
                          <Button variant="outline" className="w-full" disabled>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Terminé
                          </Button>
                          <Link to={`/reeducation/exercices/${exercice.id}`}>
                            <Button variant="ghost" className="w-full">
                              Revoir l'exercice
                            </Button>
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link to={`/reeducation/exercices/${exercice.id}`}>
                            <Button className="w-full">
                              <PlayCircle className="w-4 h-4 mr-2" />
                              Démarrer
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => handleCompleteExercise(exercice.id)}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Marquer comme terminé
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <EmptyState
          title="Aucun exercice programmé pour aujourd'hui"
          description="Consultez vos programmes actifs ou explorez de nouveaux exercices"
          icon={<Target className="w-12 h-12" />}
          action={{
            label: "Voir mes programmes",
            onClick: () => window.location.href = '/reeducation/mes-programmes'
          }}
        />
      )}

      {/* Recommendations and tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader title="Conseils du jour" />
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg mr-3">
                  <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white mb-1">
                    Répartition idéale
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Répartissez vos exercices sur la journée pour éviter la fatigue.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg mr-3">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white mb-1">
                    Hydratation
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Buvez régulièrement de l'eau pendant vos séances d'exercices.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg mr-3">
                  <Bell className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white mb-1">
                    Écoutez votre corps
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Arrêtez immédiatement si vous ressentez une douleur inhabituelle.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Prochaines étapes"
            action={
              <Link to="/reeducation/progression">
                <Button variant="outline" size="sm">
                  Voir plus
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            }
          />
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                  Série en cours
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {progression?.serie_jours || 0} jours consécutifs
                </p>
                <ProgressBar
                  value={progression?.serie_jours || 0}
                  max={30}
                  showValue
                  className="mt-2"
                />
              </div>
              <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <p className="text-sm font-medium text-primary-900 dark:text-primary-300 mb-1">
                  Objectif hebdomadaire
                </p>
                <p className="text-sm text-primary-700 dark:text-primary-400">
                  {completedCount}/5 séances complétées cette semaine
                </p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-sm font-medium text-green-900 dark:text-green-300 mb-1">
                  Progression mensuelle
                </p>
                <p className="text-sm text-green-700 dark:text-green-400">
                  Vous êtes à {progression?.progression_moyenne || 0}% de votre objectif mensuel
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ExercicesAujourdhui