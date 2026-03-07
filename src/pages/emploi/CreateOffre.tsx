import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import {
  Briefcase, MapPin, Calendar, DollarSign,
  Users, Plus, Trash2, Upload,
  AlertCircle, Save
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { emploiService } from '@/services/api/emploiService';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Textarea from '@/components/common/Textarea';
import { toast } from 'react-hot-toast';

const offreSchema = z.object({
  titre_poste: z.string().min(3, 'Titre requis (min 3 caractères)'),
  description: z.string().min(10, 'Description requise'),
  responsabilites: z.string().min(10, 'Responsabilités requises'),
  localisation: z.string().min(2, 'Localisation requise'),
  tele_travail_possible: z.boolean().default(false),
  pourcentage_teletravail: z.number().min(0).max(100).optional(),
  type_contrat: z.enum(['cdi', 'cdd', 'interim', 'freelance', 'stage', 'alternance', 'apprentissage'], {
    required_error: 'Type de contrat requis',
  }),
  salaire_estime: z.string().optional(),
  niveau_adaptation: z.enum(['faible', 'moyen', 'eleve', 'tres_eleve'], {
    required_error: 'Niveau d\'adaptation requis',
  }),
  competences_requises: z.array(z.string()).min(1, 'Au moins une compétence requise'),
  competences_souhaitees: z.array(z.string()).optional(),
  niveau_etude: z.string().optional(),
  experience_requise: z.string().optional(),
  date_limite: z.string().optional(),
  date_debut: z.string().optional(),
  avantages: z.array(z.string()).default([]),
});

type OffreFormData = z.infer<typeof offreSchema>;

const CreateOffre: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isEntreprise } = usePermissions();

  const [newCompetence, setNewCompetence] = useState('');
  const [newCompetenceSouhaitee, setNewCompetenceSouhaitee] = useState('');
  const [newAvantage, setNewAvantage] = useState('');
  const [amenagements, setAmenagements] = useState<any[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
    setValue,
    watch,
    trigger,
  } = useForm<OffreFormData>({
    resolver: zodResolver(offreSchema),
    mode: 'onChange',
    defaultValues: {
      tele_travail_possible: false,
      niveau_adaptation: 'moyen',
      competences_requises: [],
      competences_souhaitees: [],
      avantages: [],
    }
  });

  const createMutation = useMutation({
    mutationFn: (data: OffreFormData) => emploiService.createOffre(data),
    onSuccess: (response) => {
      if (amenagements.length > 0) {
        amenagements.forEach(async (amenagement) => {
          await emploiService.createAmenagement({
            ...amenagement,
            offre: response.id
          });
        });
      }

      setTimeout(() => {
        toast.success('Offre créée avec succès !');
        navigate(`/emploi/offres/${response.id}`);
      }, 100);
    },
    onError: (error: any) => {
      console.error('Erreur création offre:', error.response?.data || error);
      const message = error.response?.data?.detail
        || error.response?.data?.message
        || error.response?.data?.non_field_errors?.[0]
        || 'Erreur lors de la création';
      toast.error(message);
    }
  });

  const onSubmit = async (data: OffreFormData) => {
    createMutation.mutate(data);
  };

  const addCompetenceRequise = () => {
    if (newCompetence.trim()) {
      const current = watch('competences_requises') || [];
      if (!current.includes(newCompetence.trim())) {
        setValue('competences_requises', [...current, newCompetence.trim()], { shouldValidate: true });
        setNewCompetence('');
        trigger('competences_requises');
      }
    }
  };

  const removeCompetenceRequise = (index: number) => {
    const current = watch('competences_requises') || [];
    const newCompetences = current.filter((_, i) => i !== index);
    setValue('competences_requises', newCompetences, { shouldValidate: true });
    trigger('competences_requises');
  };

  const addCompetenceSouhaitee = () => {
    if (newCompetenceSouhaitee.trim()) {
      const current = watch('competences_souhaitees') || [];
      if (!current.includes(newCompetenceSouhaitee.trim())) {
        setValue('competences_souhaitees', [...current, newCompetenceSouhaitee.trim()]);
        setNewCompetenceSouhaitee('');
      }
    }
  };

  const removeCompetenceSouhaitee = (index: number) => {
    const current = watch('competences_souhaitees') || [];
    const newCompetences = current.filter((_, i) => i !== index);
    setValue('competences_souhaitees', newCompetences);
  };

  const addAvantage = () => {
    if (newAvantage.trim()) {
      const current = watch('avantages') || [];
      setValue('avantages', [...current, newAvantage.trim()]);
      setNewAvantage('');
    }
  };

  const removeAvantage = (index: number) => {
    const current = watch('avantages') || [];
    const newAvantages = current.filter((_, i) => i !== index);
    setValue('avantages', newAvantages);
  };

  const addAmenagement = () => {
    setAmenagements([
      ...amenagements,
      {
        id: Date.now().toString(),
        categorie: '',
        type_amenagement: '',
        description: '',
        statut_disponibilite: 'disponible'
      }
    ]);
  };

  const updateAmenagement = (index: number, field: string, value: string) => {
    const updated = [...amenagements];
    updated[index] = { ...updated[index], [field]: value };
    setAmenagements(updated);
  };

  const removeAmenagement = (index: number) => {
    const updated = [...amenagements];
    updated.splice(index, 1);
    setAmenagements(updated);
  };

  if (!isEntreprise()) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Accès réservé
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Cette fonctionnalité est réservée aux entreprises.
        </p>
      </div>
    );
  }

  const competencesRequises = watch('competences_requises') || [];
  const competencesSouhaitees = watch('competences_souhaitees') || [];
  const avantages = watch('avantages') || [];
  const teleTravailPossible = watch('tele_travail_possible');
  const pourcentageTeletravail = watch('pourcentage_teletravail');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Publier une offre d'emploi
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Remplissez les informations pour créer une nouvelle offre
        </p>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          <span className="font-semibold">Entreprise :</span> L'offre sera automatiquement associée à votre entreprise.
        </p>
      </div>

      {Object.keys(errors).length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-700 dark:text-red-300 font-medium mb-2">
            Veuillez corriger les erreurs suivantes :
          </p>
          <ul className="list-disc list-inside text-sm text-red-600 dark:text-red-400">
            {Object.entries(errors).map(([field, error]) => (
              <li key={field}>
                {field} : {error?.message as string}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <Briefcase className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Informations du poste
                </h3>
              </div>

              <Input
                label="Titre du poste"
                placeholder="Ex: Développeur Frontend React"
                error={errors.titre_poste?.message}
                {...register('titre_poste')}
                required
              />

              <Textarea
                label="Description"
                placeholder="Décrivez le poste en détail..."
                rows={4}
                error={errors.description?.message}
                {...register('description')}
                required
              />

              <Textarea
                label="Responsabilités"
                placeholder="Listez les principales responsabilités..."
                rows={4}
                error={errors.responsabilites?.message}
                {...register('responsabilites')}
                required
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Localisation"
                  placeholder="Ex: Cotonou, Bénin"
                  error={errors.localisation?.message}
                  {...register('localisation')}
                  required
                />

                <Select
                  label="Type de contrat"
                  options={[
                    { value: 'cdi', label: 'CDI' },
                    { value: 'cdd', label: 'CDD' },
                    { value: 'interim', label: 'Intérim' },
                    { value: 'freelance', label: 'Freelance' },
                    { value: 'stage', label: 'Stage' },
                    { value: 'alternance', label: 'Alternance' },
                    { value: 'apprentissage', label: 'Apprentissage' },
                  ]}
                  error={errors.type_contrat?.message}
                  value={watch('type_contrat')}
                  onChange={(value) => setValue('type_contrat', value as any, { shouldValidate: true })}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <DollarSign className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Conditions et avantages
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Salaire estimé (optionnel)"
                  placeholder="Ex: 400 000 - 600 000 FCFA"
                  {...register('salaire_estime')}
                />

                <Input
                  label="Niveau d'étude (optionnel)"
                  placeholder="Ex: BAC+3 minimum"
                  {...register('niveau_etude')}
                />
              </div>

              <Input
                label="Expérience requise (optionnel)"
                placeholder="Ex: 2 ans minimum en développement web"
                {...register('experience_requise')}
              />

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Avantages
                </h4>
                <div className="space-y-3">
                  {avantages.map((avantage, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      <span className="text-gray-700 dark:text-gray-300">{avantage}</span>
                      <button
                        type="button"
                        onClick={() => removeAvantage(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <div className="flex space-x-2">
                    <Input
                      value={newAvantage}
                      onChange={(e) => setNewAvantage(e.target.value)}
                      placeholder="Ajouter un avantage"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAvantage())}
                    />
                    <Button type="button" onClick={addAvantage}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <MapPin className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Modalités de travail
                </h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="tele_travail_possible"
                    checked={teleTravailPossible}
                    onChange={(e) => setValue('tele_travail_possible', e.target.checked)}
                    className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                  />
                  <label htmlFor="tele_travail_possible" className="text-gray-700 dark:text-gray-300">
                    Télétravail possible
                  </label>
                </div>

                {teleTravailPossible && (
                  <div className="ml-7">
                    <Select
                      label="Pourcentage de télétravail"
                      options={[
                        { value: '20', label: '20% (1 jour/semaine)' },
                        { value: '40', label: '40% (2 jours/semaine)' },
                        { value: '60', label: '60% (3 jours/semaine)' },
                        { value: '80', label: '80% (4 jours/semaine)' },
                        { value: '100', label: '100% (télétravail complet)' },
                      ]}
                      value={pourcentageTeletravail?.toString() || ''}
                      onChange={(value) => setValue('pourcentage_teletravail', parseInt(value) || 0)}
                    />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <Users className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Niveau d'adaptation nécessaire *
                </h3>
              </div>

              <Select
                label="Sélectionnez le niveau d'adaptation nécessaire pour ce poste"
                options={[
                  { value: 'faible', label: 'Faible (peu d\'adaptation nécessaire)' },
                  { value: 'moyen', label: 'Moyen (adaptations modérées)' },
                  { value: 'eleve', label: 'Élevé (adaptations importantes)' },
                  { value: 'tres_eleve', label: 'Très élevé (poste spécialement adapté)' },
                ]}
                error={errors.niveau_adaptation?.message}
                value={watch('niveau_adaptation')}
                onChange={(value) => setValue('niveau_adaptation', value as any, { shouldValidate: true })}
                required
                helperText="Cette information est obligatoire pour garantir l'accessibilité du poste"
              />

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  <strong>Important :</strong> Le niveau d'adaptation doit correspondre aux 
                  aménagements que votre entreprise peut fournir. Les candidats handicapés 
                  utiliseront cette information pour évaluer leur compatibilité avec le poste.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardContent>
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  Compétences requises *
                </h4>
                <div className="space-y-3">
                  {competencesRequises.map((competence, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      <span className="text-gray-700 dark:text-gray-300">{competence}</span>
                      <button
                        type="button"
                        onClick={() => removeCompetenceRequise(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <div className="flex space-x-2">
                    <Input
                      value={newCompetence}
                      onChange={(e) => setNewCompetence(e.target.value)}
                      placeholder="Ajouter une compétence"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCompetenceRequise())}
                    />
                    <Button type="button" onClick={addCompetenceRequise}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {errors.competences_requises && (
                    <p className="text-sm text-red-600">{errors.competences_requises.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  Compétences souhaitées (optionnel)
                </h4>
                <div className="space-y-3">
                  {competencesSouhaitees.map((competence, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      <span className="text-gray-700 dark:text-gray-300">{competence}</span>
                      <button
                        type="button"
                        onClick={() => removeCompetenceSouhaitee(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <div className="flex space-x-2">
                    <Input
                      value={newCompetenceSouhaitee}
                      onChange={(e) => setNewCompetenceSouhaitee(e.target.value)}
                      placeholder="Ajouter une compétence"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCompetenceSouhaitee())}
                    />
                    <Button type="button" onClick={addCompetenceSouhaitee}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Upload className="w-6 h-6 text-primary-600" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Aménagements disponibles
                  </h3>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={addAmenagement}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Ajouter un aménagement
                </Button>
              </div>

              {amenagements.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    Aucun aménagement spécifié. Ajoutez les aménagements que votre entreprise peut fournir.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {amenagements.map((amenagement, index) => (
                    <Card key={amenagement.id}>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              Aménagement #{index + 1}
                            </h4>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAmenagement(index)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                              label="Catégorie"
                              options={[
                                { value: 'accessibilite', label: 'Accessibilité' },
                                { value: 'equipement', label: 'Équipement' },
                                { value: 'logiciel', label: 'Logiciel' },
                                { value: 'organisation', label: 'Organisation du travail' },
                                { value: 'formation', label: 'Formation' },
                                { value: 'autre', label: 'Autre' },
                              ]}
                              value={amenagement.categorie}
                              onChange={(value) => updateAmenagement(index, 'categorie', value)}
                            />

                            <Select
                              label="Statut de disponibilité"
                              options={[
                                { value: 'disponible', label: 'Disponible' },
                                { value: 'a_prevoir', label: 'À prévoir' },
                                { value: 'en_cours', label: 'En cours d\'acquisition' },
                                { value: 'non_disponible', label: 'Non disponible' },
                              ]}
                              value={amenagement.statut_disponibilite}
                              onChange={(value) => updateAmenagement(index, 'statut_disponibilite', value)}
                            />
                          </div>

                          <Input
                            label="Type d'aménagement"
                            placeholder="Ex: Rampes d'accès, logiciel de synthèse vocale..."
                            value={amenagement.type_amenagement}
                            onChange={(e) => updateAmenagement(index, 'type_amenagement', e.target.value)}
                          />

                          <Textarea
                            label="Description"
                            placeholder="Décrivez l'aménagement en détail..."
                            rows={2}
                            value={amenagement.description}
                            onChange={(e) => updateAmenagement(index, 'description', e.target.value)}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <Calendar className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Dates importantes
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Date limite de candidature (optionnel)"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  {...register('date_limite')}
                />

                <Input
                  label="Date de début (optionnel)"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  {...register('date_debut')}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/emploi/offres')}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            
            leftIcon={<Save className="w-4 h-4" />}
          >
            Publier l'offre
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateOffre;