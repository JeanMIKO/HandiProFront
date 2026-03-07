import React, { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  PlayCircle,
  Clock,
  Activity,
  AlertCircle,
  CheckCircle,
  Star,
  Share2,
  Bookmark
} from 'lucide-react'
import { reeducationService } from '@/services/api/reeducationService'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Modal from '@/components/common/Modal'
import { toast } from 'react-hot-toast'

const ExerciceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { isPatient } = usePermissions()
  const queryClient = useQueryClient()
  const [showStartModal, setShowStartModal] = useState(false)
  const [showCompletionModal, setShowCompletionModal] = useState(false)
  const [completionData, setCompletionData] = useState({
    niveau_douleur: 0,
    niveau_difficulte: 0,
    duree_minutes: 0,
    repetitions: 0,
    commentaires: ''
  })

  // Récupération de l'exercice
  const { data: exercice, isLoading } = useQuery({
    queryKey: ['exercice', id],
    queryFn: () => reeducationService.getExercice(id!),
    enabled: !!id,
  })

  // Récupération des réalisations de l'exercice pour le patient
  const { data: realisations } = useQuery({
    queryKey: ['realisationsExercice', id],
    queryFn: () => reeducationService.getRealisations(),
    enabled: !!id && isPatient(),
  })

  // Récupération des attributions actives du patient
  const { data: attributions, isLoading: isLoadingAttributions } = useQuery({
    queryKey: ['attributions', user?.id],
    queryFn: () => reeducationService.getAttributions(),
    enabled: !!user && isPatient(),
  })

  // Mutation pour créer une réalisation
  const createRealisationMutation = useMutation({
    mutationFn: () => {
      // Vérifier qu'une attribution existe
      if (!attributions || attributions.length === 0) {
        throw new Error('Aucune attribution en cours pour cet exercice')
      }
      // Prendre la première attribution (à améliorer si nécessaire)
      const attribution = attributions[0]
      return reeducationService.createRealisation({
        exercice: id!,
        patient: user!.id,
        attribution: attribution.id,
        ...completionData,
        est_complete: true,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['realisationsExercice', id] })
      queryClient.invalidateQueries({ queryKey: ['exercicesAujourdhui'] })
      toast.success('Exercice marqué comme terminé !')
      setShowCompletionModal(false)
    },
    onError: (error: any) => {
      const message = error?.message || "Erreur lors de l'enregistrement"
      toast.error(message)
    },
  })

  const handleStartExercise = () => {
    if (!user) {
      navigate('/login')
      return
    }
    setShowStartModal(true)
  }

  const handleCompleteExercise = () => {
    setShowCompletionModal(true)
  }

  const handleCompletionSubmit = () => {
    createRealisationMutation.mutate()
  }

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (!exercice) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Exercice non trouvé
        </h2>
        <Link to="/reeducation/exercices">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux exercices
          </Button>
        </Link>
      </div>
    )
  }

  const userRealisation = realisations?.find(r => r.exercice === id)
  const isCompleted = userRealisation?.est_complete

  // Vérifie si le patient peut commencer (a une attribution)
  const canStart = !isPatient() || (attributions && attributions.length > 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/reeducation/exercices">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {exercice.titre}
            </h1>
            <div className="flex items-center space-x-4 mt-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-300">
                <Activity className="w-3 h-3 mr-1" />
                {exercice.type_exercice_display}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">
                <Clock className="w-3 h-3 mr-1" />
                {exercice.duree_estimee_minutes} min
              </span>
              {exercice.est_valide && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Validé
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Bookmark className="w-4 h-4 mr-2" />
            Sauvegarder
          </Button>
          <Button variant="outline" size="sm">
            <Share2 className="w-4 h-4 mr-2" />
            Partager
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video/Media section */}
          {exercice.url_video && (
            <Card>
              <CardContent className="p-0">
                <div className="aspect-video bg-black rounded-t-lg overflow-hidden">
                  <iframe
                    src={exercice.url_video}
                    className="w-full h-full"
                    allowFullScreen
                    title={`Video de ${exercice.titre}`}
                  />
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Vidéo de démonstration
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Regardez la démonstration avant de commencer
                      </p>
                    </div>
                    <Button 
                      onClick={handleStartExercise}
                      disabled={!canStart || isLoadingAttributions}
                    >
                      <PlayCircle className="w-4 h-4 mr-2" />
                      {isCompleted ? 'Refaire l\'exercice' : 'Commencer'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          <Card>
            <CardHeader title="Instructions détaillées" />
            <CardContent>
              <div className="prose dark:prose-invert max-w-none">
                <p className="whitespace-pre-line">{exercice.instructions}</p>
              </div>
            </CardContent>
          </Card>

          {/* Précautions */}
          {exercice.precautions && (
            <Card className="border-yellow-200 dark:border-yellow-800">
              <CardContent>
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-3 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2">
                      Précautions importantes
                    </h3>
                    <p className="text-yellow-700 dark:text-yellow-400">
                      {exercice.precautions}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Action card */}
          <Card>
            <CardContent className="p-6">
              <div className="text-center mb-6">
                {isCompleted ? (
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                ) : (
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4">
                    <PlayCircle className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                  </div>
                )}
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {isCompleted ? 'Exercice terminé' : 'Prêt à commencer ?'}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {isCompleted 
                    ? 'Vous avez déjà complété cet exercice. Vous pouvez le refaire pour améliorer votre technique.'
                    : 'Assurez-vous d\'avoir tout le matériel nécessaire avant de commencer.'
                  }
                </p>
              </div>
              <div className="space-y-3">
                <Button 
                  className="w-full" 
                  onClick={handleStartExercise}
                  disabled={!canStart || isLoadingAttributions || createRealisationMutation.isPending}
                >
                  <PlayCircle className="w-4 h-4 mr-2" />
                  {isCompleted ? 'Refaire l\'exercice' : 'Commencer l\'exercice'}
                </Button>
                {isCompleted && (
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setShowCompletionModal(true)}
                    disabled={!canStart || isLoadingAttributions}
                  >
                    <Star className="w-4 h-4 mr-2" />
                    Modifier mon évaluation
                  </Button>
                )}
              </div>
              {/* Message si pas d'attribution */}
              {isPatient() && !isLoadingAttributions && (!attributions || attributions.length === 0) && (
                <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-4 text-center">
                  Vous n'avez aucun programme en cours. Commencez par obtenir une attribution.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Informations */}
          <Card>
            <CardHeader title="Informations" />
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Fréquence recommandée
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {exercice.frequence_recommandee}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Créateur
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {exercice.createur_nom}
                </p>
              </div>
              {exercice.programme_titre && (
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Programme
                  </p>
                  <Link 
                    to={`/reeducation/programmes/${exercice.programme}`}
                    className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400"
                  >
                    {exercice.programme_titre}
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Matériel */}
          {exercice.materiel_requis && exercice.materiel_requis.length > 0 && (
            <Card>
              <CardHeader title="Matériel nécessaire" />
              <CardContent>
                <ul className="space-y-2">
                  {exercice.materiel_requis.map((item, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-3" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Start Exercise Modal */}
      <Modal
        isOpen={showStartModal}
        onClose={() => setShowStartModal(false)}
        title="Prêt à commencer ?"
        size="md"
      >
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start">
              <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Vérifiez votre espace</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Assurez-vous d'avoir assez d'espace pour effectuer l'exercice en toute sécurité.
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Matériel nécessaire</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Ayez à portée de main : {exercice.materiel_requis?.join(', ')}
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-yellow-500 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Écoutez votre corps</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Arrêtez immédiatement si vous ressentez une douleur inhabituelle.
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowStartModal(false)}
            >
              Annuler
            </Button>
            <Button
              onClick={() => {
                setShowStartModal(false)
                if (exercice.url_video) {
                  // Lancer la vidéo ou commencer le suivi
                }
                // Ici, vous pourriez démarrer un timer ou un suivi
              }}
              disabled={!canStart || isLoadingAttributions}
            >
              <PlayCircle className="w-4 h-4 mr-2" />
              Commencer maintenant
            </Button>
          </div>
        </div>
      </Modal>

      {/* Completion Modal */}
      <Modal
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        title="Évaluer l'exercice"
        size="lg"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Niveau de douleur (0-10)
              </label>
              <input
                type="range"
                min="0"
                max="10"
                value={completionData.niveau_douleur}
                onChange={(e) => setCompletionData({
                  ...completionData,
                  niveau_douleur: parseInt(e.target.value)
                })}
                className="w-full"
              />
              <div className="text-center mt-2">
                <span className="text-sm font-medium">{completionData.niveau_douleur}/10</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Niveau de difficulté (0-10)
              </label>
              <input
                type="range"
                min="0"
                max="10"
                value={completionData.niveau_difficulte}
                onChange={(e) => setCompletionData({
                  ...completionData,
                  niveau_difficulte: parseInt(e.target.value)
                })}
                className="w-full"
              />
              <div className="text-center mt-2">
                <span className="text-sm font-medium">{completionData.niveau_difficulte}/10</span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Durée (minutes)
              </label>
              <input
                type="number"
                min="0"
                value={completionData.duree_minutes}
                onChange={(e) => setCompletionData({
                  ...completionData,
                  duree_minutes: parseInt(e.target.value) || 0
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Répétitions
              </label>
              <input
                type="number"
                min="0"
                value={completionData.repetitions}
                onChange={(e) => setCompletionData({
                  ...completionData,
                  repetitions: parseInt(e.target.value) || 0
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Commentaires
            </label>
            <textarea
              value={completionData.commentaires}
              onChange={(e) => setCompletionData({
                ...completionData,
                commentaires: e.target.value
              })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
              placeholder="Comment s'est passé l'exercice ?"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowCompletionModal(false)}
              disabled={createRealisationMutation.isPending}
            >
              Annuler
            </Button>
            <Button
              onClick={handleCompletionSubmit}
              loading={createRealisationMutation.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Valider l'exercice
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default ExerciceDetail