import React, { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { 
  Building,
  Clock,
  DollarSign,
  CheckCircle,
  XCircle,
  Upload
} from 'lucide-react'
import { userService } from '@/services/api/userService'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { toast } from 'react-hot-toast'
import { ProfilTherapeute } from '@/types/user.types'

const therapeuteSchema = z.object({
  specialite: z.string().min(1, 'Spécialité requise'),
  numero_licence: z.string().min(1, 'Numéro de licence requis'),
  etablissement_attache: z.string().min(1, 'Établissement requis'),
  annees_experience: z.number().min(0, 'Années d\'expérience requises'),
  disponible_teleconsultation: z.boolean().default(false),
  tarif_consultation: z.string().optional(),
})

type TherapeuteFormData = z.infer<typeof therapeuteSchema>

const specialiteOptions = [
  { value: 'kinesitherapeute', label: 'Kinésithérapeute' },
  { value: 'ergotherapeute', label: 'Ergothérapeute' },
  { value: 'psychomotricien', label: 'Psychomotricien' },
  { value: 'orthophoniste', label: 'Orthophoniste' },
  { value: 'medecin_mpr', label: 'Médecin MPR' },
  { value: 'infirmier', label: 'Infirmier spécialisé' },
  { value: 'autre', label: 'Autre spécialité' },
]

const joursOptions = [
  { value: 'lundi', label: 'Lundi' },
  { value: 'mardi', label: 'Mardi' },
  { value: 'mercredi', label: 'Mercredi' },
  { value: 'jeudi', label: 'Jeudi' },
  { value: 'vendredi', label: 'Vendredi' },
  { value: 'samedi', label: 'Samedi' },
  { value: 'dimanche', label: 'Dimanche' },
]

const heuresOptions = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, '0')
  return { value: `${hour}:00`, label: `${hour}h00` }
})

const TherapeuteProfile: React.FC = () => {
  const queryClient = useQueryClient()
  
  // CORRECTION: Utiliser la nouvelle syntaxe de useQuery
  const { data: profil, isLoading } = useQuery({
    queryKey: ['profilTherapeute'],
    queryFn: () => userService.getProfilTherapeute(),
    retry: 1,
  })

  // CORRECTION: Utiliser la nouvelle syntaxe de useMutation
  const updateMutation = useMutation({
    mutationFn: (data: Partial<ProfilTherapeute>) => userService.updateProfilTherapeute(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profilTherapeute'] })
      toast.success('Profil thérapeute mis à jour avec succès')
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
  } = useForm<TherapeuteFormData>({
    resolver: zodResolver(therapeuteSchema),
    defaultValues: {
      annees_experience: 0,
      disponible_teleconsultation: false,
      specialite: '',
      numero_licence: '',
      etablissement_attache: '',
      tarif_consultation: '',
    },
  })

  // CORRECTION: Utiliser useEffect au lieu de React.useEffect
  useEffect(() => {
    if (profil) {
      reset({
        specialite: profil.specialite || '',
        numero_licence: profil.numero_licence || '',
        etablissement_attache: profil.etablissement_attache || '',
        annees_experience: profil.annees_experience || 0,
        disponible_teleconsultation: profil.disponible_teleconsultation || false,
        tarif_consultation: profil.tarif_consultation || '',
      })
    }
  }, [profil, reset])


  const onSubmit = async (data: TherapeuteFormData) => {
    // CORRECTION: Utiliser type safe pour récupérer les valeurs
    const domaines_expertise = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`expertise-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const certifications = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`certification-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const pieces_justificatives = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`piece-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    // Récupérer les horaires
    const heures_travail: Record<string, { start: string; end: string }> = {}
    joursOptions.forEach(jour => {
      const startElement = document.getElementById(`horaire-${jour.value}-start`) as HTMLSelectElement
      const endElement = document.getElementById(`horaire-${jour.value}-end`) as HTMLSelectElement
      const start = startElement?.value
      const end = endElement?.value
      if (start && end) {
        heures_travail[jour.value] = { start, end }
      }
    })

    const updateData: Partial<ProfilTherapeute> = {
      ...data,
      domaines_expertise: domaines_expertise.length > 0 ? domaines_expertise : undefined,
      certifications: certifications.length > 0 ? certifications : undefined,
      pieces_justificatives: pieces_justificatives.length > 0 ? pieces_justificatives : undefined,
      heures_travail: Object.keys(heures_travail).length > 0 ? heures_travail : undefined,
    }

    updateMutation.mutate(updateData)
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-6">
        {/* Statut validation */}
        {profil && (
          <Card>
            <CardContent>
              <div className={`p-4 rounded-lg ${
                profil.est_valide
                  ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                  : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
              }`}>
                <div className="flex items-center">
                  {profil.est_valide ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-3" />
                      <div>
                        <h3 className="font-medium text-green-800 dark:text-green-300">
                          Profil validé
                        </h3>
                        <p className="text-sm text-green-700 dark:text-green-400">
                          Votre profil a été validé le {profil.date_validation ? new Date(profil.date_validation).toLocaleDateString('fr-FR') : ''}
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
                          Votre profil est en cours de validation par notre équipe
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          {/* CORRECTION: Utiliser children pour la description */}
          <CardHeader title="Informations professionnelles">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Ces informations sont visibles par les patients
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Spécialité"
                options={specialiteOptions}
                placeholder="Sélectionnez votre spécialité"
                error={errors.specialite?.message}
                value={watch('specialite')}
                onChange={(value) => setValue('specialite', value)}
                disabled={isSubmitting}
              />

              <Input
                label="Numéro de licence/ordre"
                placeholder="Votre numéro professionnel"
                error={errors.numero_licence?.message}
                {...register('numero_licence')}
                disabled={isSubmitting}
              />
            </div>

            <Input
              label="Établissement d'attache"
              placeholder="Hôpital, clinique, cabinet..."
              leftIcon={<Building className="w-5 h-5" />}
              error={errors.etablissement_attache?.message}
              {...register('etablissement_attache')}
              disabled={isSubmitting}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Années d'expérience"
                type="number"
                min="0"
                placeholder="0"
                error={errors.annees_experience?.message}
                {...register('annees_experience', { 
                  valueAsNumber: true,
                  setValueAs: (v) => v === '' ? 0 : parseInt(v, 10)
                })}
                disabled={isSubmitting}
              />

              <Input
                label="Tarif consultation (FCFA)"
                type="number"
                min="0"
                placeholder="5000"
                leftIcon={<DollarSign className="w-5 h-5" />}
                error={errors.tarif_consultation?.message}
                {...register('tarif_consultation')}
                disabled={isSubmitting}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="disponible_teleconsultation"
                {...register('disponible_teleconsultation')}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                disabled={isSubmitting}
              />
              <label
                htmlFor="disponible_teleconsultation"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Disponible pour téléconsultation
              </label>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Domaines d'expertise
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Input
                    key={index}
                    id={`expertise-${index}`}
                    placeholder={`Domaine d'expertise ${index + 1}`}
                    defaultValue={profil?.domaines_expertise?.[index] || ''}
                    disabled={isSubmitting}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Certifications
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Input
                    key={index}
                    id={`certification-${index}`}
                    placeholder={`Certification ${index + 1}`}
                    defaultValue={profil?.certifications?.[index] || ''}
                    disabled={isSubmitting}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          {/* CORRECTION: Utiliser children pour la description et icon */}
          <CardHeader title="Horaires de travail">
            <div className="flex items-center space-x-2 mt-1">
              <Clock className="w-5 h-5 text-gray-400" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Définissez vos disponibilités pour les consultations
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {joursOptions.map((jour) => (
                <div key={jour.value} className="flex items-center space-x-4">
                  <div className="w-32">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {jour.label}
                    </label>
                  </div>
                  <div className="flex-1 flex items-center space-x-2">
                    <Select
                      id={`horaire-${jour.value}-start`}
                      options={heuresOptions}
                      placeholder="Début"
                      defaultValue={profil?.heures_travail?.[jour.value]?.start || ''}
                      disabled={isSubmitting}
                      className="w-32"
                    />
                    <span className="text-gray-500">à</span>
                    <Select
                      id={`horaire-${jour.value}-end`}
                      options={heuresOptions}
                      placeholder="Fin"
                      defaultValue={profil?.heures_travail?.[jour.value]?.end || ''}
                      disabled={isSubmitting}
                      className="w-32"
                    />
                    <span className="text-sm text-gray-500 ml-2">
                      (Optionnel)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          {/* CORRECTION: Utiliser children pour la description */}
          <CardHeader title="Pièces justificatives">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Documents nécessaires pour la validation de votre profil
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <Input
                  key={index}
                  id={`piece-${index}`}
                  placeholder={`Pièce justificative ${index + 1} (diplôme, certificat, etc.)`}
                  defaultValue={profil?.pieces_justificatives?.[index] || ''}
                  disabled={isSubmitting}
                />
              ))}
            </div>
            
            <div className="mt-6">
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  Téléchargez vos documents justificatifs
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                  Formats acceptés : PDF, JPG, PNG (max 10MB par fichier)
                </p>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    // Gérer le click pour upload de fichiers
                    const fileInput = document.createElement('input')
                    fileInput.type = 'file'
                    fileInput.multiple = true
                    fileInput.accept = '.pdf,.jpg,.jpeg,.png'
                    fileInput.onchange = (e) => {
                      const files = (e.target as HTMLInputElement).files
                      if (files) {
                        toast.success(`${files.length} fichier(s) sélectionné(s)`)
                      }
                    }
                    fileInput.click()
                  }}
                >
                  Parcourir les fichiers
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-4">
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
          >
            Enregistrer les modifications
          </Button>
        </div>
      </div>
    </form>
  )
}

export default TherapeuteProfile