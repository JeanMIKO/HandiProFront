import React, { useState} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Save,
  X
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { reeducationService } from '@/services/api/reeducationService';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/common/Button';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { toast } from 'react-hot-toast';

const validationSchema = z.object({
  duree_minutes: z.number().min(1, 'Durée minimale: 1 minute').max(180, 'Durée maximale: 3 heures'),
  repetitions: z.number().min(1, 'Minimum 1 répétition').optional(),
  niveau_douleur: z.number().min(0, '0 = pas de douleur').max(10, '10 = douleur maximale').optional(),
  niveau_difficulte: z.number().min(1, '1 = très facile').max(10, '10 = très difficile').optional(),
  qualite_execution: z.number().min(1, '1 = mauvaise').max(10, '10 = excellente').optional(),
  effort_percu: z.number().min(1, '1 = faible effort').max(10, '10 = effort maximal').optional(),
  commentaires_patient: z.string().max(500, 'Maximum 500 caractères').optional(),
  observations: z.string().max(500, 'Maximum 500 caractères').optional(),
});

type FormData = z.infer<typeof validationSchema>;

const CompleteExercice: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Récupérer les détails de l'exercice
  const { data: exercice, isLoading } = useQuery({
    queryKey: ['exercice', id],
    queryFn: () => reeducationService.getExercice(id!),
    enabled: !!id,
  });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(validationSchema),
    defaultValues: {
      duree_minutes: 15,
      repetitions: 10,
      niveau_douleur: 0,
      niveau_difficulte: 5,
      qualite_execution: 7,
      effort_percu: 5,
    },
  });

  // Mutation pour créer la réalisation
  const createRealisationMutation = useMutation({
    mutationFn: (data: FormData) =>
      reeducationService.createRealisation({
        exercice: id!,
        patient: user?.id!,
        ...data,
        est_complete: true,
        date_realisation: new Date().toISOString(),
      }),
    onSuccess: () => {
      toast.success('Exercice marqué comme terminé !');
      queryClient.invalidateQueries({ queryKey: ['realisations'] });
      queryClient.invalidateQueries({ queryKey: ['progression', user?.id] });
      navigate('/reeducation/mes-programmes');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      await createRealisationMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!exercice) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Exercice non trouvé
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          L'exercice que vous cherchez n'existe pas ou a été supprimé.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Marquer l'exercice comme terminé
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Remplissez les informations sur votre réalisation de l'exercice
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Informations de l'exercice */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader title={exercice.titre} />
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Description
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {exercice.description}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Instructions
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {exercice.instructions}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Durée estimée
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {exercice.duree_estimee_minutes} min
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Type
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {exercice.type_exercice_display}
                    </p>
                  </div>
                </div>

                {exercice.precautions && (
                  <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-300 mb-1">
                      Précautions
                    </h3>
                    <p className="text-sm text-yellow-700 dark:text-yellow-400">
                      {exercice.precautions}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Formulaire de réalisation */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Informations de réalisation"
              description="Renseignez les détails de votre session"
            />
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Durée réelle */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Durée réelle (minutes)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="180"
                      {...register('duree_minutes', { valueAsNumber: true })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                    />
                    {errors.duree_minutes && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.duree_minutes.message}
                      </p>
                    )}
                  </div>

                  {/* Répétitions */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nombre de répétitions
                    </label>
                    <input
                      type="number"
                      min="1"
                      {...register('repetitions', { valueAsNumber: true })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                    />
                    {errors.repetitions && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                        {errors.repetitions.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Niveaux de perception */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Douleur */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Niveau de douleur (0-10)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="1"
                      {...register('niveau_douleur', { valueAsNumber: true })}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>0</span>
                      <span>5</span>
                      <span>10</span>
                    </div>
                  </div>

                  {/* Difficulté */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Difficulté perçue (1-10)
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      {...register('niveau_difficulte', { valueAsNumber: true })}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>1</span>
                      <span>5.5</span>
                      <span>10</span>
                    </div>
                  </div>

                  {/* Qualité d'exécution */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Qualité d'exécution (1-10)
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      {...register('qualite_execution', { valueAsNumber: true })}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>1</span>
                      <span>5.5</span>
                      <span>10</span>
                    </div>
                  </div>

                  {/* Effort perçu */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Effort perçu (1-10)
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      {...register('effort_percu', { valueAsNumber: true })}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>1</span>
                      <span>5.5</span>
                      <span>10</span>
                    </div>
                  </div>
                </div>

                {/* Commentaires */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Commentaires (facultatif)
                  </label>
                  <textarea
                    {...register('commentaires_patient')}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                    placeholder="Comment s'est passé l'exercice ? Des difficultés particulières ?"
                  />
                  {errors.commentaires_patient && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.commentaires_patient.message}
                    </p>
                  )}
                </div>

                {/* Observations */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Observations médicales (facultatif)
                  </label>
                  <textarea
                    {...register('observations')}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                    placeholder="Douleurs, raideurs, améliorations constatées..."
                  />
                  {errors.observations && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.observations.message}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate(-1)}
                    disabled={isSubmitting}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                   
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Marquer comme terminé
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CompleteExercice;