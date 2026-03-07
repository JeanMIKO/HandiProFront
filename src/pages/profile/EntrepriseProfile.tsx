import React, { useEffect, useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building,
  MapPin,
  Globe,
  Mail,
  Phone,
  Users,
  Award,
  CheckCircle,
  XCircle,
  Upload,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { emploiService } from '@/services/api/emploiService';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Textarea from '@/components/common/Textarea';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import Badge from '@/components/common/Badge';
import ProgressBar from '@/components/common/ProgressBar';
import { toast } from 'react-hot-toast';

// ─── Schéma Zod ─────────────────────────────────────────────────────────────
const stringItemSchema = z.object({ value: z.string() });

const entrepriseSchema = z.object({
  nom_entreprise: z.string().min(1, "Nom d'entreprise requis"),
  secteur_activite: z.string().min(1, "Secteur d'activité requis"),
  taille_entreprise: z.string().min(1, "Taille d'entreprise requise"),
  description: z.string().optional(),
  localisation_siege: z.string().min(1, 'Localisation requise'),
  regions_operation: z.array(stringItemSchema).default([]),
  contact_rh: z.string().min(1, 'Contact RH requis'),
  email_contact: z.string().email('Email invalide'),
  telephone_contact: z.string().min(1, 'Téléphone requis'),
  site_web: z.string().url('URL invalide').optional().or(z.literal('')),
  nb_embauches_ph: z.number().min(0, 'Nombre invalide').default(0),
  politiques_inclusion: z.array(stringItemSchema).default([]),
  amenagements_disponibles: z.array(stringItemSchema).default([]),
  partenariats: z.array(stringItemSchema).default([]),
});

type EntrepriseFormData = z.infer<typeof entrepriseSchema>;

const toFieldArray = (arr: string[] = []): { value: string }[] =>
  arr.map((value) => ({ value }));

const fromFieldArray = (arr: { value: string }[]): string[] =>
  arr.map((item) => item.value).filter(Boolean);

// Options alignées sur les choix Django
const secteurOptions = [
  { value: 'technologie', label: 'Technologie & IT' },
  { value: 'sante', label: 'Santé & Social' },
  { value: 'education', label: 'Éducation & Formation' },
  { value: 'finance', label: 'Finance & Assurance' },
  { value: 'commerce', label: 'Commerce & Distribution' },
  { value: 'industrie', label: 'Industrie & Manufacturing' },
  { value: 'transport', label: 'Transport' },
  { value: 'tourisme', label: 'Tourisme' },
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'autre', label: 'Autre secteur' },
];

const tailleOptions = [
  { value: 'micro', label: 'Micro-entreprise (1-9)' },
  { value: 'petite', label: 'Petite entreprise (10-49)' },
  { value: 'moyenne', label: 'Moyenne entreprise (50-249)' },
  { value: 'grande', label: 'Grande entreprise (250+)' },
];

const EntrepriseProfile: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Vérification du rôle
  useEffect(() => {
    if (user && user.role !== 'entreprise') {
      toast.error('Vous devez être une entreprise pour accéder à cette page');
      navigate('/');
    }
  }, [user, navigate]);

  // Récupération du profil entreprise
  const {
    data: entreprise,
    isLoading,
    error: fetchError,
  } = useQuery({
    queryKey: ['entrepriseProfile', user?.id],
    queryFn: async () => {
      const response = await emploiService.getEntreprises({ page: 1, page_size: 100 });
      return response.results?.find((e: any) => e.utilisateur?.id === user?.id) || null;
    },
    enabled: !!user && user.role === 'entreprise',
    retry: 1,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    watch,
    reset,
  } = useForm<EntrepriseFormData>({
    resolver: zodResolver(entrepriseSchema),
    defaultValues: {
      nb_embauches_ph: 0,
      regions_operation: [],
      politiques_inclusion: [],
      amenagements_disponibles: [],
      partenariats: [],
    },
  });

  // useFieldArray
  const { fields: regionFields, append: appendRegion, remove: removeRegion } =
    useFieldArray({ control, name: 'regions_operation' });

  const { fields: politiqueFields, append: appendPolitique, remove: removePolitique } =
    useFieldArray({ control, name: 'politiques_inclusion' });

  const { fields: amenagementFields, append: appendAmenagement, remove: removeAmenagement } =
    useFieldArray({ control, name: 'amenagements_disponibles' });

  const { fields: partenariatFields, append: appendPartenariat, remove: removePartenariat } =
    useFieldArray({ control, name: 'partenariats' });

  // Initialisation du formulaire
  useEffect(() => {
    if (entreprise) {
      reset({
        nom_entreprise:    entreprise.nom_entreprise    || '',
        secteur_activite:  entreprise.secteur_activite  || '',
        taille_entreprise: entreprise.taille_entreprise || '',
        description:       entreprise.description       || '',
        localisation_siege: entreprise.localisation_siege || '',
        regions_operation: toFieldArray(entreprise.regions_operation),
        contact_rh:        entreprise.contact_rh        || '',
        email_contact:     entreprise.email_contact     || '',
        telephone_contact: entreprise.telephone_contact || '',
        site_web:          entreprise.site_web          || '',
        nb_embauches_ph:   entreprise.nb_embauches_ph   || 0,
        politiques_inclusion:    toFieldArray(entreprise.politiques_inclusion),
        amenagements_disponibles: toFieldArray(entreprise.amenagements_disponibles),
        partenariats:            toFieldArray(entreprise.partenariats),
      });
      if (entreprise.logo) setLogoPreview(entreprise.logo);
    }
  }, [entreprise, reset]);

  // ─── Mutation ─────────────────────────────────────────────────────────────
  const mutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (entreprise?.id) {
        return emploiService.updateEntreprise(entreprise.id, formData);
      }
      return emploiService.createEntreprise(formData);
    },
    onSuccess: () => {
      // Invalider les requêtes pour rafraîchir les données
      queryClient.invalidateQueries({ queryKey: ['entrepriseProfile', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['entreprise', user?.id] });

      setTimeout(() => {
        toast.success('Profil entreprise enregistré avec succès');
      }, 100);
    },
    onError: (error: any) => {
      // Affichage détaillé des erreurs
      console.error('❌ Erreur complète:', error);
      console.error('📦 Réponse data:', error.response?.data);
      const data = error.response?.data;
      if (data && typeof data === 'object') {
        // Si le champ logo a une erreur spécifique
        if (data.logo) {
          const msg = Array.isArray(data.logo) ? data.logo[0] : data.logo;
          toast.error(`Logo : ${msg}`);
        } else {
          // Prendre la première erreur rencontrée
          const firstKey = Object.keys(data)[0];
          const firstError = data[firstKey];
          const message = Array.isArray(firstError) ? firstError[0] : String(firstError);
          toast.error(`${firstKey} : ${message}`);
        }
      } else {
        toast.error("Erreur lors de l'enregistrement");
      }
    },
  });

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Le logo ne doit pas dépasser 2 MB');
      return;
    }
    setLogoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setLogoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onSubmit = (data: EntrepriseFormData) => {
    // Conversion { value: string }[] → string[]
    const regions_operation      = fromFieldArray(data.regions_operation);
    const politiques_inclusion   = fromFieldArray(data.politiques_inclusion);
    const amenagements_disponibles = fromFieldArray(data.amenagements_disponibles);
    const partenariats           = fromFieldArray(data.partenariats);

    const formData = new FormData();

    // Champs scalaires
    formData.append('nom_entreprise',    data.nom_entreprise);
    formData.append('secteur_activite',  data.secteur_activite);
    formData.append('taille_entreprise', data.taille_entreprise);
    formData.append('localisation_siege', data.localisation_siege);
    formData.append('contact_rh',        data.contact_rh);
    formData.append('email_contact',     data.email_contact);
    formData.append('telephone_contact', data.telephone_contact);
    formData.append('nb_embauches_ph',   String(data.nb_embauches_ph ?? 0));

    if (data.description) formData.append('description', data.description);
    if (data.site_web)    formData.append('site_web',    data.site_web);

    // Tableaux (envoi sous forme de multiples entrées avec le même nom)
    regions_operation.forEach(r      => formData.append('regions_operation', r));
    politiques_inclusion.forEach(p   => formData.append('politiques_inclusion', p));
    amenagements_disponibles.forEach(a => formData.append('amenagements_disponibles', a));
    partenariats.forEach(p           => formData.append('partenariats', p));

    // Si tableaux vides, envoyer une valeur vide pour réinitialisation
    if (regions_operation.length === 0)       formData.append('regions_operation', '');
    if (politiques_inclusion.length === 0)    formData.append('politiques_inclusion', '');
    if (amenagements_disponibles.length === 0) formData.append('amenagements_disponibles', '');
    if (partenariats.length === 0)            formData.append('partenariats', '');

    // Logo
    if (logoFile) {
      formData.append('logo', logoFile);
    }

    mutation.mutate(formData);
  };

  const onSubmitError = () => {
    toast.error('Veuillez remplir tous les champs obligatoires');
  };

  if (isLoading) return <LoadingSpinner />;

  if (fetchError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Erreur lors du chargement du profil</p>
        <Button variant="outline" onClick={() => window.location.reload()} className="mt-4">
          Réessayer
        </Button>
      </div>
    );
  }

  const scoreInclusivite = entreprise?.score_inclusivite || 0;
  const isPending = mutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit, onSubmitError)} encType="multipart/form-data">
      <div className="space-y-6">
        {/* Statut validation */}
        {entreprise && (
          <Card>
            <CardContent>
              <div className={`p-4 rounded-lg ${
                entreprise.est_valide
                  ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                  : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {entreprise.est_valide ? (
                      <>
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-3" />
                        <div>
                          <h3 className="font-medium text-green-800 dark:text-green-300">
                            Entreprise validée
                          </h3>
                          <p className="text-sm text-green-700 dark:text-green-400">
                            Votre entreprise a été validée le{' '}
                            {entreprise.date_validation
                              ? new Date(entreprise.date_validation).toLocaleDateString('fr-FR')
                              : ''}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-3" />
                        <div>
                          <h3 className="font-medium text-yellow-800 dark:text-yellow-300">
                            En attente de validation
                          </h3>
                          <p className="text-sm text-yellow-700 dark:text-yellow-400">
                            Votre entreprise est en cours de validation par notre équipe
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                  <Badge variant={entreprise.est_valide ? 'success' : 'warning'} size="md">
                    {entreprise.est_valide ? 'Validée' : 'En attente'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Score d'inclusivité */}
        <Card>
          <CardHeader title="Score d'inclusivité">
            <div className="flex items-center space-x-2 mt-1">
              <Award className="w-5 h-5 text-primary-500" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Votre engagement pour l'inclusion
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-6 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl">
                <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                  {scoreInclusivite}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Score d'inclusivité</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">
                  {entreprise?.nb_embauches_ph || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Embauches PH</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl">
                <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                  {entreprise?.politiques_inclusion?.length || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Politiques inclusives</div>
              </div>
            </div>

            <ProgressBar
              value={scoreInclusivite}
              max={100}
              label="Progression vers le badge 'Employeur Inclusif'"
              showValue
              color={scoreInclusivite >= 75 ? 'success' : scoreInclusivite >= 50 ? 'warning' : 'primary'}
              animated
            />

            {scoreInclusivite >= 75 && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center">
                  <Award className="w-6 h-6 text-green-600 dark:text-green-400 mr-3" />
                  <div>
                    <h4 className="font-medium text-green-800 dark:text-green-300">
                      Félicitations ! Vous avez obtenu le badge "Employeur Inclusif"
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-400">
                      Ce badge sera affiché sur toutes vos offres d'emploi
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Informations entreprise */}
        <Card>
          <CardHeader title="Informations de l'entreprise">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Ces informations seront visibles publiquement
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Logo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Logo de l'entreprise
              </label>
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <Building className="w-12 h-12 text-gray-400" />
                  )}
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="logo-upload"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    leftIcon={<Upload className="w-4 h-4" />}
                  >
                    Télécharger le logo
                  </Button>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    PNG, JPG jusqu'à 2 MB
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Nom de l'entreprise *"
                placeholder="Ex: TechCorp SA"
                leftIcon={<Building className="w-5 h-5" />}
                error={errors.nom_entreprise?.message}
                {...register('nom_entreprise')}
                disabled={isPending}
              />
              <Select
                label="Secteur d'activité *"
                options={secteurOptions}
                placeholder="Sélectionnez un secteur"
                error={errors.secteur_activite?.message}
                value={watch('secteur_activite')}
                onChange={(value) => setValue('secteur_activite', value, { shouldValidate: true })}
                disabled={isPending}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Taille de l'entreprise *"
                options={tailleOptions}
                placeholder="Sélectionnez la taille"
                error={errors.taille_entreprise?.message}
                value={watch('taille_entreprise')}
                onChange={(value) => setValue('taille_entreprise', value, { shouldValidate: true })}
                disabled={isPending}
              />
              <Input
                label="Nombre d'embauches PH"
                type="number"
                min="0"
                placeholder="0"
                leftIcon={<Users className="w-5 h-5" />}
                error={errors.nb_embauches_ph?.message}
                {...register('nb_embauches_ph', {
                  valueAsNumber: true,
                  setValueAs: (v) => (v === '' ? 0 : parseInt(v, 10)),
                })}
                disabled={isPending}
              />
            </div>

            <Textarea
              label="Description de l'entreprise"
              placeholder="Présentez votre entreprise, votre mission et vos valeurs..."
              rows={5}
              error={errors.description?.message}
              {...register('description')}
              disabled={isPending}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Localisation du siège *"
                placeholder="Ex: Cotonou, Bénin"
                leftIcon={<MapPin className="w-5 h-5" />}
                error={errors.localisation_siege?.message}
                {...register('localisation_siege')}
                disabled={isPending}
              />
              <Input
                label="Site web"
                type="url"
                placeholder="https://www.exemple.com"
                leftIcon={<Globe className="w-5 h-5" />}
                error={errors.site_web?.message}
                {...register('site_web')}
                disabled={isPending}
              />
            </div>

            {/* Régions d'opération */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Régions d'opération
              </h3>
              <div className="space-y-3">
                {regionFields.map((field, index) => (
                  <div key={field.id} className="flex items-center space-x-2">
                    <Input
                      {...register(`regions_operation.${index}.value`)}
                      placeholder={`Région ${index + 1}`}
                      disabled={isPending}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeRegion(index)}
                      disabled={isPending}
                    >
                      Supprimer
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendRegion({ value: '' })}
                  disabled={isPending}
                >
                  + Ajouter une région
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact RH */}
        <Card>
          <CardHeader title="Contact Ressources Humaines">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Point de contact pour les candidatures
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <Input
              label="Nom du contact RH *"
              placeholder="Ex: Jean Dupont"
              leftIcon={<Users className="w-5 h-5" />}
              error={errors.contact_rh?.message}
              {...register('contact_rh')}
              disabled={isPending}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Email de contact *"
                type="email"
                placeholder="rh@entreprise.com"
                leftIcon={<Mail className="w-5 h-5" />}
                error={errors.email_contact?.message}
                {...register('email_contact')}
                disabled={isPending}
              />
              <Input
                label="Téléphone de contact *"
                type="tel"
                placeholder="+229 XX XX XX XX"
                leftIcon={<Phone className="w-5 h-5" />}
                error={errors.telephone_contact?.message}
                {...register('telephone_contact')}
                disabled={isPending}
              />
            </div>
          </CardContent>
        </Card>

        {/* Politiques d'inclusion */}
        <Card>
          <CardHeader title="Politiques d'inclusion">
            <div className="flex items-center space-x-2 mt-1">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Améliorez votre score d'inclusivité
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Politiques inclusives */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Vos politiques inclusives
              </h3>
              <div className="space-y-3">
                {politiqueFields.map((field, index) => (
                  <div key={field.id} className="flex items-center space-x-2">
                    <Input
                      {...register(`politiques_inclusion.${index}.value`)}
                      placeholder={`Politique inclusive ${index + 1}`}
                      disabled={isPending}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removePolitique(index)}
                      disabled={isPending}
                    >
                      Supprimer
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendPolitique({ value: '' })}
                  disabled={isPending}
                >
                  + Ajouter une politique
                </Button>
                <p className="text-xs text-gray-500 mt-1">
                  Ex: Politique de non-discrimination, Formation du personnel, etc.
                </p>
              </div>
            </div>

            {/* Aménagements */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Aménagements disponibles
              </h3>
              <div className="space-y-3">
                {amenagementFields.map((field, index) => (
                  <div key={field.id} className="flex items-center space-x-2">
                    <Input
                      {...register(`amenagements_disponibles.${index}.value`)}
                      placeholder={`Aménagement ${index + 1}`}
                      disabled={isPending}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAmenagement(index)}
                      disabled={isPending}
                    >
                      Supprimer
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendAmenagement({ value: '' })}
                  disabled={isPending}
                >
                  + Ajouter un aménagement
                </Button>
                <p className="text-xs text-gray-500 mt-1">
                  Ex: Bureaux accessibles PMR, Interprète LSF, Horaires flexibles, etc.
                </p>
              </div>
            </div>

            {/* Partenariats */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Partenariats & Certifications
              </h3>
              <div className="space-y-3">
                {partenariatFields.map((field, index) => (
                  <div key={field.id} className="flex items-center space-x-2">
                    <Input
                      {...register(`partenariats.${index}.value`)}
                      placeholder={`Partenariat ou certification ${index + 1}`}
                      disabled={isPending}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removePartenariat(index)}
                      disabled={isPending}
                    >
                      Supprimer
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendPartenariat({ value: '' })}
                  disabled={isPending}
                >
                  + Ajouter un partenariat
                </Button>
                <p className="text-xs text-gray-500 mt-1">
                  Ex: Label Diversité, Partenariat AGEFIPH, etc.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p className="font-medium mb-1">💡 Conseil :</p>
            <p>
              Un profil complet et détaillé améliore votre visibilité et votre score d'inclusivité
            </p>
          </div>
          <div className="flex space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
              disabled={isPending}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              loading={isPending}
              disabled={isPending}
              leftIcon={<CheckCircle className="w-4 h-4" />}
            >
              {entreprise ? 'Mettre à jour' : 'Créer le profil'}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default EntrepriseProfile;