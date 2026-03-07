import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Play, CheckCircle, Clock, AlertCircle, Calendar, Target 
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { reeducationService } from '@/services/api/reeducationService';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import VideoPlayer from '@/components/video/VideoPlayer';
import ProgressBar from '@/components/common/ProgressBar';
import { toast } from 'react-hot-toast';

const ExercicesAujourdhui: React.FC = () => {
  const { user } = useAuth();
  const { isPatient } = usePermissions();
  const queryClient = useQueryClient();
  const [selectedExercice, setSelectedExercice] = useState<any>(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [feedback, setFeedback] = useState({
    niveauDouleur: 0,
    niveauDifficulte: 0,
    dureeMinutes: 0,
    repetitions: 0,
    commentaires: ''
  });

  // Récupérer les programmes attribués
  const { data: attributions, isLoading: isLoadingAttributions } = useQuery({
    queryKey: ['attributions', user?.id],
    queryFn: () => reeducationService.getAttributions(),
    enabled: !!user && isPatient()
  });

  // Récupérer les exercices d'aujourd'hui
  const { data: exercicesAujourdhui, isLoading: isLoadingExercices } = useQuery({
    queryKey: ['exercices-aujourdhui', user?.id],
    queryFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // Dans un cas réel, on aurait un endpoint spécifique
      // Pour l'instant, on simule avec les réalisations
      const realisations = await reeducationService.getRealisations();
      
      // Filtrer les exercices non complétés aujourd'hui
      const exercicesNonCompletes = realisations.filter(
        (r: any) => !r.est_complete && r.date_realisation.startsWith(today)
      );
      
      return exercicesNonCompletes;
    },
    enabled: !!user && isPatient()
  });

  // Mutation pour marquer comme complété
  const markAsCompleteMutation = useMutation({
    mutationFn: (realisationId: string) =>
      reeducationService.updateRealisation(realisationId, {
        est_complete: true,
        ...feedback
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercices-aujourdhui'] });
      queryClient.invalidateQueries({ queryKey: ['attributions'] });
      toast.success('Exercice marqué comme complété !');
      setShowVideoModal(false);
      setFeedback({
        niveauDouleur: 0,
        niveauDifficulte: 0,
        dureeMinutes: 0,
        repetitions: 0,
        commentaires: ''
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  });

  const handleWatchVideo = (exercice: any) => {
    setSelectedExercice(exercice);
    setShowVideoModal(true);
  };

  const handleMarkAsComplete = () => {
    if (!selectedExercice) return;
    markAsCompleteMutation.mutate(selectedExercice.id);
  };

  const isLoading = isLoadingAttributions || isLoadingExercices;

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isPatient()) {
    return (
      <EmptyState
        title="Accès réservé"
        description="Cette page est réservée aux patients."
        icon={<AlertCircle className="w-12 h-12" />}
      />
    );
  }

  const today = format(new Date(), 'EEEE d MMMM yyyy', { locale: fr });
  const exercicesCount = exercicesAujourdhui?.length || 0;
  const completedCount = exercicesAujourdhui?.filter((e: any) => e.est_complete)?.length || 0;
  const progress = exercicesCount > 0 ? (completedCount / exercicesCount) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Exercices du jour
            </h1>
            <div className="flex items-center space-x-4 text-gray-600 dark:text-gray-300">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                <span>{today}</span>
              </div>
              <div className="flex items-center">
                <Target className="w-4 h-4 mr-2" />
                <span>{completedCount}/{exercicesCount} exercices complétés</span>
              </div>
            </div>
          </div>
          <ProgressBar
            value={progress}
            label="Progression du jour"
            showValue
            size="lg"
            color="success"
          />
        </div>
      </div>

      {/* Liste des exercices */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exercicesAujourdhui?.map((exercice: any) => (
          <Card key={exercice.id} hoverable>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {exercice.exercice_titre}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Programme : {exercice.attribution_details?.programme_titre}
                  </p>
                </div>
                {exercice.est_complete ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Clock className="w-5 h-5 text-yellow-500" />
                )}
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Durée estimée :</span>
                  <span className="font-medium">{exercice.exercice_details?.duree_estimee_minutes} min</span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Type :</span>
                  <span className="font-medium">{exercice.exercice_details?.type_exercice_display}</span>
                </div>

                {exercice.exercice_details?.url_video && (
                  <Button
                    onClick={() => handleWatchVideo(exercice)}
                    leftIcon={<Play className="w-4 h-4" />}
                    className="w-full"
                    disabled={exercice.est_complete}
                  >
                    {exercice.est_complete ? 'Déjà complété' : 'Voir la vidéo'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal vidéo et feedback */}
      <Modal
        isOpen={showVideoModal}
        onClose={() => setShowVideoModal(false)}
        title={selectedExercice?.exercice_titre}
        size="xl"
      >
        {selectedExercice?.exercice_details?.url_video && (
          <div className="space-y-6">
            {/* Player vidéo */}
            <VideoPlayer
              src={selectedExercice.exercice_details.url_video}
              title={selectedExercice.exercice_titre}
              description={selectedExercice.exercice_details.description}
              className="h-[400px]"
            />

            {/* Instructions */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                Instructions
              </h4>
              <p className="text-gray-600 dark:text-gray-300 whitespace-pre-line">
                {selectedExercice.exercice_details.instructions}
              </p>
            </div>

            {/* Feedback form */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 dark:text-white">
                Feedback après l'exercice
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Niveau de douleur */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Niveau de douleur (0-10)
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={feedback.niveauDouleur}
                      onChange={(e) => setFeedback({
                        ...feedback,
                        niveauDouleur: parseInt(e.target.value)
                      })}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium">{feedback.niveauDouleur}</span>
                  </div>
                </div>

                {/* Niveau de difficulté */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Difficulté perçue (0-10)
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={feedback.niveauDifficulte}
                      onChange={(e) => setFeedback({
                        ...feedback,
                        niveauDifficulte: parseInt(e.target.value)
                      })}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium">{feedback.niveauDifficulte}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Durée réelle (minutes)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={feedback.dureeMinutes}
                    onChange={(e) => setFeedback({
                      ...feedback,
                      dureeMinutes: parseInt(e.target.value) || 0
                    })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Répétitions effectuées
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={feedback.repetitions}
                    onChange={(e) => setFeedback({
                      ...feedback,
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
                  value={feedback.commentaires}
                  onChange={(e) => setFeedback({
                    ...feedback,
                    commentaires: e.target.value
                  })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
                  placeholder="Comment vous êtes-vous senti pendant l'exercice ?"
                />
              </div>

              {/* Boutons d'action */}
              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowVideoModal(false)}
                >
                  Fermer
                </Button>
                <Button
                  onClick={handleMarkAsComplete}
                  loading={markAsCompleteMutation.isPending}
                >
                  Marquer comme complété
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* État vide */}
      {exercicesAujourdhui?.length === 0 && (
        <EmptyState
          title="Aucun exercice aujourd'hui"
          description="Vous n'avez pas d'exercice prévu pour aujourd'hui. Reposez-vous bien !"
          icon={<CheckCircle className="w-12 h-12" />}
          action={{
            label: "Voir mes programmes",
            onClick: () => window.location.href = '/reeducation/mes-programmes'
          }}
        />
      )}
    </div>
  );
};

export default ExercicesAujourdhui;