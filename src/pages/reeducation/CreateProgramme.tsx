import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Plus, Trash2, Target, FileText,
  AlertCircle, Users,
  Upload, Save
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { reeducationService } from '@/services/api/reeducationService';
import { Card, CardContent } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Textarea from '@/components/common/Textarea';
import { toast } from 'react-hot-toast';

const programmeSchema = z.object({
  titre: z.string().min(3, 'Titre requis (min 3 caractères)'),
  description: z.string().min(10, 'Description requise'),
  objectifs: z.string().min(10, 'Objectifs requis'),
  duree_estimee_semaines: z.number().min(1, 'Durée minimale: 1 semaine'),
  niveau_difficulte: z.enum(['debutant', 'intermediaire', 'avance', 'expert']),
  handicaps_cibles: z.array(z.string()).min(1, 'Au moins un handicap cible requis'),
  categories_cibles: z.array(z.string()).optional().default([]),
  resultats_attendus: z.string().min(10, 'Résultats attendus requis'),
  prerequis: z.string().optional(),
  materiel_necessaire: z.array(z.string()).default([]),
  precautions: z.string().optional(),
  est_public: z.boolean().default(false),
});

type ProgrammeFormData = z.infer<typeof programmeSchema>;

const handicapsOptions = [
  { value: 'moteur', label: 'Handicap moteur' },
  { value: 'visuel', label: 'Handicap visuel' },
  { value: 'auditif', label: 'Handicap auditif' },
  { value: 'mental', label: 'Handicap mental/intellectuel' },
  { value: 'psychique', label: 'Handicap psychique' },
  { value: 'multiple', label: 'Handicap multiple' },
  { value: 'autre', label: 'Autre handicap' },
];

const categoriesOptions = [
  { value: 'mobilite', label: 'Mobilité' },
  { value: 'force', label: 'Force musculaire' },
  { value: 'equilibre', label: 'Équilibre' },
  { value: 'coordination', label: 'Coordination' },
  { value: 'souplesse', label: 'Souplesse' },
  { value: 'endurance', label: 'Endurance' },
  { value: 'respiratoire', label: 'Respiratoire' },
  { value: 'cognitif', label: 'Cognitif' },
];

const CreateProgramme: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isTherapeute } = usePermissions();

  const [newHandicap, setNewHandicap] = useState('');
  const [newCategorie, setNewCategorie] = useState('');
  const [newMaterial, setNewMaterial] = useState('');
  const [selectedExercices, setSelectedExercices] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ProgrammeFormData>({
    resolver: zodResolver(programmeSchema),
    defaultValues: {
      duree_estimee_semaines: 4,
      niveau_difficulte: 'debutant',
      handicaps_cibles: [],
      categories_cibles: [],
      materiel_necessaire: [],
      est_public: false,
    },
  });

  const { data: exercices } = useQuery({
    queryKey: ['exercices-therapeute', user?.id],
    queryFn: () =>
      reeducationService.getExercices({}).then((response) => ({
        ...response,
        results:
          response.results?.filter(
            (exercice: any) => exercice.createur_id === user?.id
          ) || [],
      })),
    enabled: !!user && isTherapeute(),
  });

  const niveauDifficulte  = watch('niveau_difficulte');
  const handicapsCibles   = watch('handicaps_cibles');
  const categoriesCibles  = watch('categories_cibles') ?? [];
  const materielNecessaire = watch('materiel_necessaire');
  const estPublic         = watch('est_public');

  const createMutation = useMutation({
    mutationFn: (data: ProgrammeFormData) =>
      reeducationService.createProgramme(data),
    onSuccess: async (response) => {
      toast.success('Programme créé avec succès !');

      // Association séquentielle des exercices (await dans forEach ne fonctionne pas)
      for (const exerciceId of selectedExercices) {
        try {
          await reeducationService.updateExercice(exerciceId, {
            programme: response.id,
          });
        } catch {
        }
      }

      navigate(`/reeducation/programmes/${response.id}`);
    },
    onError: (error: any) => {

      const data = error.response?.data;
      if (data && typeof data === 'object') {
        const firstValue = Object.values(data)[0];
        if (Array.isArray(firstValue)) {
          toast.error(firstValue[0] as string);
        } else if (typeof firstValue === 'string') {
          toast.error(firstValue);
        } else {
          toast.error('Erreur lors de la création du programme');
        }
      } else {
        toast.error('Erreur lors de la création du programme');
      }
      console.error('Erreur création programme:', error.response?.data || error);
    },
  });

  const onSubmit = (data: ProgrammeFormData) => {
    createMutation.mutate(data);
  };

  
  const onSubmitError = (formErrors: any) => {
    console.error('Erreurs de validation Zod:', formErrors);

    // Afficher la première erreur trouvée
    const firstError = Object.values(formErrors)[0] as any;
    const message =
      firstError?.message ||
      firstError?.[0]?.message ||
      'Veuillez remplir tous les champs obligatoires';

    toast.error(message);
  };


  const addHandicap = () => {
    if (newHandicap.trim() && !handicapsCibles.includes(newHandicap)) {
      
      setValue('handicaps_cibles', [...handicapsCibles, newHandicap], {
        shouldValidate: true,
      });
      setNewHandicap('');
    }
  };

  const removeHandicap = (index: number) => {
    const updated = [...handicapsCibles];
    updated.splice(index, 1);
    setValue('handicaps_cibles', updated, { shouldValidate: true });
  };

  const addCategorie = () => {
    if (newCategorie.trim() && !categoriesCibles.includes(newCategorie)) {
      setValue('categories_cibles', [...categoriesCibles, newCategorie]);
      setNewCategorie('');
    }
  };

  const removeCategorie = (index: number) => {
    const updated = [...categoriesCibles];
    updated.splice(index, 1);
    setValue('categories_cibles', updated);
  };

  const addMaterial = () => {
    if (newMaterial.trim()) {
      setValue('materiel_necessaire', [...materielNecessaire, newMaterial.trim()]);
      setNewMaterial('');
    }
  };

  const removeMaterial = (index: number) => {
    const updated = [...materielNecessaire];
    updated.splice(index, 1);
    setValue('materiel_necessaire', updated);
  };

  const toggleExercice = (exerciceId: string) => {
    setSelectedExercices((prev) =>
      prev.includes(exerciceId)
        ? prev.filter((id) => id !== exerciceId)
        : [...prev, exerciceId]
    );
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
          Créer un programme
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Concevez un programme de rééducation personnalisé
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit, onSubmitError)} className="space-y-6">

        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <FileText className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Informations générales
                </h3>
              </div>

              <Input
                label="Titre du programme *"
                placeholder="Ex: Programme de renforcement musculaire"
                error={errors.titre?.message}
                {...register('titre')}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Durée estimée (semaines) *"
                  type="number"
                  min="1"
                  error={errors.duree_estimee_semaines?.message}
                  {...register('duree_estimee_semaines', { valueAsNumber: true })}
                />

                
                <Select
                  label="Niveau de difficulté *"
                  options={[
                    { value: 'debutant', label: 'Débutant' },
                    { value: 'intermediaire', label: 'Intermédiaire' },
                    { value: 'avance', label: 'Avancé' },
                    { value: 'expert', label: 'Expert' },
                  ]}
                  error={errors.niveau_difficulte?.message}
                  value={niveauDifficulte}
                  onChange={(value) =>
                    setValue('niveau_difficulte', value as ProgrammeFormData['niveau_difficulte'], {
                      shouldValidate: true,
                    })
                  }
                />
              </div>

              <Textarea
                label="Description *"
                placeholder="Décrivez le programme en détail..."
                rows={4}
                error={errors.description?.message}
                {...register('description')}
              />

              <Textarea
                label="Objectifs *"
                placeholder="Quels sont les objectifs de ce programme ?"
                rows={3}
                error={errors.objectifs?.message}
                {...register('objectifs')}
              />

              <Textarea
                label="Résultats attendus *"
                placeholder="Quels résultats peut-on attendre de ce programme ?"
                rows={3}
                error={errors.resultats_attendus?.message}
                {...register('resultats_attendus')}
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Handicaps cibles */}
          <Card>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 mb-2">
                  <Users className="w-6 h-6 text-primary-600" />
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    Handicaps cibles *
                  </h4>
                </div>

                {/* Affichage de l'erreur Zod pour handicaps_cibles */}
                {errors.handicaps_cibles && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.handicaps_cibles.message}
                  </p>
                )}

                <div className="space-y-2">
                  {handicapsCibles.map((handicap, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded"
                    >
                      <span className="text-gray-700 dark:text-gray-300">{handicap}</span>
                      <button
                        type="button"
                        onClick={() => removeHandicap(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex space-x-2">
                  <Select
                    options={handicapsOptions}
                    value={newHandicap}
                    onChange={(value) => setNewHandicap(value)}
                    placeholder="Sélectionnez un handicap"
                  />
                  <Button type="button" onClick={addHandicap} disabled={!newHandicap}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Catégories cibles */}
          <Card>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 mb-2">
                  <Target className="w-6 h-6 text-primary-600" />
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    Catégories cibles
                  </h4>
                </div>

                <div className="space-y-2">
                  {categoriesCibles.map((categorie, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded"
                    >
                      <span className="text-gray-700 dark:text-gray-300">{categorie}</span>
                      <button
                        type="button"
                        onClick={() => removeCategorie(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex space-x-2">
                  <Select
                    options={categoriesOptions}
                    value={newCategorie}
                    onChange={(value) => setNewCategorie(value)}
                    placeholder="Sélectionnez une catégorie"
                  />
                  <Button type="button" onClick={addCategorie} disabled={!newCategorie}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Matériel nécessaire ────────────────────────────────────────── */}
        <Card>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 mb-4">
                <Upload className="w-6 h-6 text-primary-600" />
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  Matériel nécessaire
                </h4>
              </div>

              <div className="space-y-2">
                {materielNecessaire.map((material, index) => (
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
              </div>

              <div className="flex space-x-2">
                <Input
                  value={newMaterial}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewMaterial(e.target.value)
                  }
                  placeholder="Ajouter un matériel"
                  onKeyDown={(e: React.KeyboardEvent) => {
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

        {/* ── Exercices ─────────────────────────────────────────────────── */}
        {exercices && exercices.results && exercices.results.length > 0 && (
          <Card>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 mb-4">
                  <Target className="w-6 h-6 text-primary-600" />
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    Exercices à inclure
                  </h4>
                </div>

                <div className="space-y-2">
                  {exercices.results.map((exercice: any) => (
                    <div
                      key={exercice.id}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedExercices.includes(exercice.id)
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                          : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                      onClick={() => toggleExercice(exercice.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-5 h-5 rounded border flex items-center justify-center ${
                            selectedExercices.includes(exercice.id)
                              ? 'bg-primary-500 border-primary-500'
                              : 'border-gray-300 dark:border-gray-600'
                          }`}
                        >
                          {selectedExercices.includes(exercice.id) && (
                            <div className="w-2 h-2 bg-white rounded-sm" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {exercice.titre}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {exercice.type_exercice_display} • {exercice.duree_estimee_minutes} min
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`/reeducation/exercices/${exercice.id}`, '_blank');
                        }}
                      >
                        Voir
                      </Button>
                    </div>
                  ))}
                </div>

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedExercices.length} exercice(s) sélectionné(s)
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── Informations complémentaires ───────────────────────────────── */}
        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <AlertCircle className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Informations complémentaires
                </h3>
              </div>

              <Textarea
                label="Prérequis (optionnel)"
                placeholder="Quels sont les prérequis pour ce programme ?"
                rows={3}
                {...register('prerequis')}
              />

              <Textarea
                label="Précautions (optionnel)"
                placeholder="Y a-t-il des précautions particulières à prendre ?"
                rows={3}
                {...register('precautions')}
              />

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="est_public"
                  checked={estPublic}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setValue('est_public', e.target.checked)
                  }
                  className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                />
                <label htmlFor="est_public" className="text-gray-700 dark:text-gray-300">
                  Rendre ce programme public
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Actions ────────────────────────────────────────────────────── */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/reeducation/programmes')}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            loading={createMutation.isPending}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Créer le programme
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateProgramme;