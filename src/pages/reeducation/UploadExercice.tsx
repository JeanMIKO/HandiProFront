import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Upload, Video, FileText, AlertCircle, Plus, Trash2 } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { reeducationService } from '@/services/api/reeducationService';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Textarea from '@/components/common/Textarea';
import FileUpload from '@/components/common/FileUpload';
import { Card, CardContent } from '@/components/common/Card';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/services/api/apiClient';

const exerciceSchema = z.object({
  titre: z.string().min(3, 'Titre requis (min 3 caractères)'),
  description: z.string().min(10, 'Description requise'),
  instructions: z.string().min(10, 'Instructions requises'),
  type_exercice: z.string().min(1, "Type d'exercice requis"),
  duree_estimee_minutes: z.number().min(1, 'Durée minimale: 1 minute'),
  frequence_recommandee: z.string().min(1, 'Fréquence requise'),
  programme_id: z.string().optional(),
  materiel_requis: z.array(z.string()).default([]),
  precautions: z.string().optional(),
  variantes_adaptees: z.array(z.string()).default([]),
});

type ExerciceFormData = z.infer<typeof exerciceSchema>;

const UploadExercice: React.FC = () => {
  const { user } = useAuth();
  const { isTherapeute } = usePermissions();
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [newMaterial, setNewMaterial] = useState('');
  const [newVariante, setNewVariante] = useState('');

  // Récupération des programmes du thérapeute
  const {
    data: programmes,
    isLoading: isLoadingProgrammes,
    error: programmesError,
  } = useQuery({
    queryKey: ['my-programmes', user?.id],
    queryFn: async () => {
      const response = await reeducationService.getProgrammes({});
      console.log(' Réponse API programmes :', response);

      const results = response.results || response;
      if (!Array.isArray(results)) {
        console.warn('Format de réponse inattendu pour les programmes', results);
        return [];
      }

      // Filtrer pour ne garder que les programmes créés par l'utilisateur
      return results.filter(
        (programme: any) =>
          programme.createur_id === user?.id || programme.createur === user?.id
      );
    },
    enabled: !!user && isTherapeute(),
  });

  const { data: typesExercices } = useQuery({
    queryKey: ['types-exercices'],
    queryFn: () => reeducationService.getTypesExercices(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<ExerciceFormData>({
    resolver: zodResolver(exerciceSchema),
    defaultValues: {
      duree_estimee_minutes: 10,
      frequence_recommandee: 'quotidien',
      materiel_requis: [],
      variantes_adaptees: [],
    },
  });

  const typeExercice = watch('type_exercice');
  const frequenceRecommandee = watch('frequence_recommandee');
  const programmeId = watch('programme_id');
  const materielRequis = watch('materiel_requis');
  const variantesAdaptees = watch('variantes_adaptees');

  const uploadMutation = useMutation({
    mutationFn: async (data: ExerciceFormData) => {
      const formData = new FormData();

      // Champs scalaires
      formData.append('titre', data.titre);
      formData.append('description', data.description);
      formData.append('instructions', data.instructions);
      formData.append('type_exercice', data.type_exercice);
      formData.append('duree_estimee_minutes', String(data.duree_estimee_minutes));
      formData.append('frequence_recommandee', data.frequence_recommandee);
      if (data.precautions) formData.append('precautions', data.precautions);
      if (data.programme_id) formData.append('programme', data.programme_id);

      // Champs JSON : envoi sous forme de chaîne JSON
      formData.append('materiel_requis', JSON.stringify(data.materiel_requis));
      formData.append('variantes_adaptees', JSON.stringify(data.variantes_adaptees));

      // Fichier vidéo
      if (videoFile) formData.append('video_file', videoFile);

      return apiClient.post('/api/reeducation/exercices/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      toast.success('Exercice créé avec succès !');
      reset();
      setVideoFile(null);
      setNewMaterial('');
      setNewVariante('');
    },
    onError: (error: any) => {
      const data = error.response?.data;
      console.error('Erreur création exercice:', data);
      if (data && typeof data === 'object') {
        const firstKey = Object.keys(data)[0];
        const firstError = data[firstKey];
        const message = Array.isArray(firstError) ? firstError[0] : String(firstError);
        toast.error(`${firstKey} : ${message}`);
      } else {
        toast.error("Erreur lors de la création de l'exercice");
      }
    },
  });

  const onSubmitError = () => {
    toast.error('Veuillez remplir tous les champs obligatoires');
  };

  const onSubmit = (data: ExerciceFormData) => {
    uploadMutation.mutate(data);
  };

  const addMaterial = () => {
    if (newMaterial.trim()) {
      setValue('materiel_requis', [...materielRequis, newMaterial.trim()]);
      setNewMaterial('');
    }
  };

  const removeMaterial = (index: number) => {
    setValue('materiel_requis', materielRequis.filter((_, i) => i !== index));
  };

  const addVariante = () => {
    if (newVariante.trim()) {
      setValue('variantes_adaptees', [...variantesAdaptees, newVariante.trim()]);
      setNewVariante('');
    }
  };

  const removeVariante = (index: number) => {
    setValue('variantes_adaptees', variantesAdaptees.filter((_, i) => i !== index));
  };

  if (!isTherapeute()) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Accès réservé
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Cette fonctionnalité est réservée aux thérapeutes.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Créer un exercice
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Uploader une vidéo d'exercice avec description et catégorisation
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit, onSubmitError)} className="space-y-8">
        {/* Vidéo */}
        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <Video className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Vidéo de l'exercice
                </h3>
              </div>

              <FileUpload
                label="Vidéo démonstrative"
                accept="video/*"
                maxSize={100}
                onFilesChange={(files) => setVideoFile(files[0] || null)}
                helperText="Formats acceptés : MP4, AVI, MOV (max 100 MB)"
              />

              {videoFile && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Video className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {videoFile.name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVideoFile(null)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Informations de l'exercice */}
        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <FileText className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Informations de l'exercice
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Titre de l'exercice *"
                  placeholder="Ex: Étirement des épaules"
                  error={errors.titre?.message}
                  {...register('titre')}
                />

                {typesExercices && (
                  <Select
                    label="Type d'exercice *"
                    options={typesExercices}
                    placeholder="Sélectionnez un type"
                    error={errors.type_exercice?.message}
                    value={typeExercice}
                    onChange={(value) =>
                      setValue('type_exercice', value, { shouldValidate: true })
                    }
                  />
                )}

                <Input
                  label="Durée estimée (minutes) *"
                  type="number"
                  min="1"
                  error={errors.duree_estimee_minutes?.message}
                  {...register('duree_estimee_minutes', { valueAsNumber: true })}
                />

                <Select
                  label="Fréquence recommandée *"
                  options={[
                    { value: 'quotidien', label: 'Quotidien' },
                    { value: 'tous_2_jours', label: 'Tous les 2 jours' },
                    { value: 'hebdomadaire', label: 'Hebdomadaire' },
                    { value: 'bimensuel', label: 'Bimensuel' },
                  ]}
                  error={errors.frequence_recommandee?.message}
                  value={frequenceRecommandee}
                  onChange={(value) =>
                    setValue('frequence_recommandee', value, { shouldValidate: true })
                  }
                />
              </div>

              <Textarea
                label="Description *"
                placeholder="Décrivez l'exercice en détail..."
                rows={3}
                error={errors.description?.message}
                {...register('description')}
              />

              <Textarea
                label="Instructions détaillées *"
                placeholder="Étapes à suivre, posture, respiration..."
                rows={4}
                error={errors.instructions?.message}
                {...register('instructions')}
              />

              <Textarea
                label="Précautions (optionnel)"
                placeholder="Contre-indications, signes d'alerte..."
                rows={2}
                {...register('precautions')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Matériel et variantes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardContent>
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">
                Matériel requis
              </h4>
              <div className="space-y-3">
                {materielRequis.map((material, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded"
                  >
                    <span className="text-gray-700 dark:text-gray-300">{material}</span>
                    <button
                      type="button"
                      onClick={() => removeMaterial(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <div className="flex space-x-2">
                  <Input
                    value={newMaterial}
                    onChange={(e) => setNewMaterial(e.target.value)}
                    placeholder="Ajouter un matériel"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addMaterial();
                      }
                    }}
                  />
                  <Button type="button" onClick={addMaterial} disabled={!newMaterial.trim()}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h4 className="font-medium text-gray-900 dark:text-white mb-4">
                Variantes adaptées
              </h4>
              <div className="space-y-3">
                {variantesAdaptees.map((variante, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded"
                  >
                    <span className="text-gray-700 dark:text-gray-300">{variante}</span>
                    <button
                      type="button"
                      onClick={() => removeVariante(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <div className="flex space-x-2">
                  <Input
                    value={newVariante}
                    onChange={(e) => setNewVariante(e.target.value)}
                    placeholder="Ajouter une variante"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addVariante();
                      }
                    }}
                  />
                  <Button type="button" onClick={addVariante} disabled={!newVariante.trim()}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Programme associé */}
        <Card>
          <CardContent>
            <h4 className="font-medium text-gray-900 dark:text-white mb-4">
              Associer à un programme
            </h4>
            {isLoadingProgrammes ? (
              <div className="text-sm text-gray-500">Chargement des programmes…</div>
            ) : programmesError ? (
              <div className="text-sm text-red-500">
                Erreur lors du chargement des programmes.
              </div>
            ) : programmes && programmes.length > 0 ? (
              <Select
                label="Programme (optionnel)"
                options={programmes.map((p: any) => ({
                  value: p.id,
                  label: p.titre,
                }))}
                placeholder="Sélectionnez un programme"
                value={programmeId ?? ''}
                onChange={(value) => setValue('programme_id', value || undefined)}
              />
            ) : (
              <p className="text-sm text-gray-500">
                Vous n’avez pas encore créé de programme.
                <a href="/programmes/nouveau" className="text-primary-600 underline ml-1">
                  Créer un programme
                </a>
              </p>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end space-x-4">
          <Button type="button" variant="outline" onClick={() => window.history.back()}>
            Annuler
          </Button>
          <Button
            type="submit"
            loading={uploadMutation.isPending}
            leftIcon={<Upload className="w-4 h-4" />}
          >
            Créer l'exercice
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UploadExercice;