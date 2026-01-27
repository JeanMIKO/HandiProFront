import React, { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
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
} from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import Textarea from '@/components/common/Textarea'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Badge from '@/components/common/Badge'
import ProgressBar from '@/components/common/ProgressBar'
import { toast } from 'react-hot-toast'
import { PointEntreprise } from '@/types/emploi.types'

const entrepriseSchema = z.object({
  nom_entreprise: z.string().min(1, 'Nom d\'entreprise requis'),
  secteur_activite: z.string().min(1, 'Secteur d\'activité requis'),
  taille_entreprise: z.string().min(1, 'Taille d\'entreprise requise'),
  description: z.string().optional(),
  localisation_siege: z.string().min(1, 'Localisation requise'),
  contact_rh: z.string().min(1, 'Contact RH requis'),
  email_contact: z.string().email('Email invalide'),
  telephone_contact: z.string().min(1, 'Téléphone requis'),
  site_web: z.string().url('URL invalide').optional().or(z.literal('')),
  nb_embauches_ph: z.number().min(0, 'Nombre invalide'),
})

type EntrepriseFormData = z.infer<typeof entrepriseSchema>

const secteurOptions = [
  { value: 'technologie', label: 'Technologie & IT' },
  { value: 'sante', label: 'Santé & Social' },
  { value: 'education', label: 'Éducation & Formation' },
  { value: 'finance', label: 'Finance & Assurance' },
  { value: 'commerce', label: 'Commerce & Distribution' },
  { value: 'industrie', label: 'Industrie & Manufacturing' },
  { value: 'services', label: 'Services aux entreprises' },
  { value: 'administration', label: 'Administration publique' },
  { value: 'autre', label: 'Autre secteur' },
]

const tailleOptions = [
  { value: 'tpe', label: 'TPE (1-10 employés)' },
  { value: 'pme', label: 'PME (11-250 employés)' },
  { value: 'eti', label: 'ETI (251-5000 employés)' },
  { value: 'ge', label: 'Grande entreprise (5000+)' },
]

const EntrepriseProfile: React.FC = () => {
  const queryClient = useQueryClient()
  const [logoPreview, setLogoPreview] = useState<string | null>(null)

  const { data: entreprise, isLoading } = useQuery({
    queryKey: ['entrepriseProfile'],
    queryFn: async () => {
      // Récupérer l'entreprise de l'utilisateur connecté
      const response = await emploiService.getEntreprises({ page: 1 })
      return response.results[0] 
    },
    retry: 1,
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<PointEntreprise>) => {
      if (entreprise?.id) {
        return emploiService.updateEntreprise(entreprise.id, data)
      }
      return emploiService.createEntreprise(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entrepriseProfile'] })
      toast.success('Profil entreprise mis à jour avec succès')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm<EntrepriseFormData>({
    resolver: zodResolver(entrepriseSchema),
    defaultValues: {
      nb_embauches_ph: 0,
    },
  })

  useEffect(() => {
    if (entreprise) {
      reset({
        nom_entreprise: entreprise.nom_entreprise || '',
        secteur_activite: entreprise.secteur_activite || '',
        taille_entreprise: entreprise.taille_entreprise || '',
        description: entreprise.description || '',
        localisation_siege: entreprise.localisation_siege || '',
        contact_rh: entreprise.contact_rh || '',
        email_contact: entreprise.email_contact || '',
        telephone_contact: entreprise.telephone_contact || '',
        site_web: entreprise.site_web || '',
        nb_embauches_ph: entreprise.nb_embauches_ph || 0,
      })
      if (entreprise.logo) {
        setLogoPreview(entreprise.logo)
      }
    }
  }, [entreprise, reset])

  const onSubmit = async (data: EntrepriseFormData) => {
    const regions_operation = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`region-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const politiques_inclusion = Array.from({ length: 5 }, (_, i) => {
      const element = document.getElementById(`politique-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const amenagements_disponibles = Array.from({ length: 5 }, (_, i) => {
      const element = document.getElementById(`amenagement-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const partenariats = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`partenariat-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const updateData: Partial<PointEntreprise> = {
      ...data,
      regions_operation: regions_operation.length > 0 ? regions_operation : undefined,
      politiques_inclusion: politiques_inclusion.length > 0 ? politiques_inclusion : undefined,
      amenagements_disponibles: amenagements_disponibles.length > 0 ? amenagements_disponibles : undefined,
      partenariats: partenariats.length > 0 ? partenariats : undefined,
    }

    updateMutation.mutate(updateData)
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
        toast.success('Logo téléchargé avec succès')
      }
      reader.readAsDataURL(file)
    }
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  const scoreInclusivite = entreprise?.score_inclusivite || 0

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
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
                            Votre entreprise a été validée le {entreprise.date_validation ? new Date(entreprise.date_validation).toLocaleDateString('fr-FR') : ''}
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
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Score d'inclusivité
                </div>
              </div>

              <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">
                  {entreprise?.nb_embauches_ph || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Embauches PH
                </div>
              </div>

              <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl">
                <div className="text-4xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                  {entreprise?.politiques_inclusion?.length || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Politiques inclusives
                </div>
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
                    onClick={() => document.getElementById('logo-upload')?.click()}
                    leftIcon={<Upload className="w-4 h-4" />}
                  >
                    Télécharger le logo
                  </Button>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    PNG, JPG jusqu'à 2MB
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Nom de l'entreprise"
                placeholder="Ex: TechCorp SA"
                leftIcon={<Building className="w-5 h-5" />}
                error={errors.nom_entreprise?.message}
                {...register('nom_entreprise')}
                disabled={isSubmitting}
              />

              <Select
                label="Secteur d'activité"
                options={secteurOptions}
                placeholder="Sélectionnez un secteur"
                error={errors.secteur_activite?.message}
                value={watch('secteur_activite')}
                onChange={(value) => setValue('secteur_activite', value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Taille de l'entreprise"
                options={tailleOptions}
                placeholder="Sélectionnez la taille"
                error={errors.taille_entreprise?.message}
                value={watch('taille_entreprise')}
                onChange={(value) => setValue('taille_entreprise', value)}
                disabled={isSubmitting}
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
                  setValueAs: (v) => v === '' ? 0 : parseInt(v, 10)
                })}
                disabled={isSubmitting}
              />
            </div>

            <Textarea
              label="Description de l'entreprise"
              placeholder="Présentez votre entreprise, votre mission et vos valeurs..."
              rows={5}
              error={errors.description?.message}
              {...register('description')}
              disabled={isSubmitting}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Localisation du siège"
                placeholder="Ex: Cotonou, Bénin"
                leftIcon={<MapPin className="w-5 h-5" />}
                error={errors.localisation_siege?.message}
                {...register('localisation_siege')}
                disabled={isSubmitting}
              />

              <Input
                label="Site web"
                type="url"
                placeholder="https://www.exemple.com"
                leftIcon={<Globe className="w-5 h-5" />}
                error={errors.site_web?.message}
                {...register('site_web')}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Régions d'opération
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Input
                    key={index}
                    id={`region-${index}`}
                    placeholder={`Région ${index + 1}`}
                    defaultValue={entreprise?.regions_operation?.[index] || ''}
                    disabled={isSubmitting}
                  />
                ))}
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
              label="Nom du contact RH"
              placeholder="Ex: Jean Dupont"
              leftIcon={<Users className="w-5 h-5" />}
              error={errors.contact_rh?.message}
              {...register('contact_rh')}
              disabled={isSubmitting}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Email de contact"
                type="email"
                placeholder="rh@entreprise.com"
                leftIcon={<Mail className="w-5 h-5" />}
                error={errors.email_contact?.message}
                {...register('email_contact')}
                disabled={isSubmitting}
              />

              <Input
                label="Téléphone de contact"
                type="tel"
                placeholder="+229 XX XX XX XX"
                leftIcon={<Phone className="w-5 h-5" />}
                error={errors.telephone_contact?.message}
                {...register('telephone_contact')}
                disabled={isSubmitting}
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
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Vos politiques inclusives
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Input
                    key={index}
                    id={`politique-${index}`}
                    placeholder={`Politique inclusive ${index + 1}`}
                    defaultValue={entreprise?.politiques_inclusion?.[index] || ''}
                    disabled={isSubmitting}
                    helperText={index === 0 ? "Ex: Politique de non-discrimination, Formation du personnel, etc." : undefined}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Aménagements disponibles
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Input
                    key={index}
                    id={`amenagement-${index}`}
                    placeholder={`Aménagement ${index + 1}`}
                    defaultValue={entreprise?.amenagements_disponibles?.[index] || ''}
                    disabled={isSubmitting}
                    helperText={index === 0 ? "Ex: Bureaux accessibles PMR, Interprète LSF, Horaires flexibles, etc." : undefined}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Partenariats & Certifications
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Input
                    key={index}
                    id={`partenariat-${index}`}
                    placeholder={`Partenariat ou certification ${index + 1}`}
                    defaultValue={entreprise?.partenariats?.[index] || ''}
                    disabled={isSubmitting}
                    helperText={index === 0 ? "Ex: Label Diversité, Partenariat AGEFIPH, etc." : undefined}
                  />
                ))}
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
              onClick={() => window.history.back()}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting}
              leftIcon={<CheckCircle className="w-4 h-4" />}
            >
              Enregistrer les modifications
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}

export default EntrepriseProfile