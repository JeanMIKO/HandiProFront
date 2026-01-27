import React, { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { 
  FileText,
  MapPin,
  Car,
  Calendar,
  Briefcase
} from 'lucide-react'
import { userService } from '@/services/api/userService'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import Textarea from '@/components/common/Textarea'
import FileUpload from '@/components/common/FileUpload'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { toast } from 'react-hot-toast'
import { ProfilProfessionnel } from '@/types/user.types'
import Checkbox from '@/components/common/Checkbox'

const professionnelSchema = z.object({
  type_contrat_prefere: z.string().min(1, 'Type de contrat préféré requis'),
  mobilite_geographique: z.boolean().default(false),
  permis_conduire: z.boolean().default(false),
  en_recherche: z.boolean().default(true),
  date_disponibilite: z.string().optional(),
  lettre_motivation: z.string().optional(),
  niveau_autonomie_pro: z.number().min(1).max(10),
})

type ProfessionnelFormData = z.infer<typeof professionnelSchema>

const typeContratOptions = [
  { value: 'cdi', label: 'CDI' },
  { value: 'cdd', label: 'CDD' },
  { value: 'interim', label: 'Intérim' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'stage', label: 'Stage' },
  { value: 'alternance', label: 'Alternance' },
]

const niveauAutonomieOptions = Array.from({ length: 10 }, (_, i) => ({
  value: (i + 1).toString(),
  label: `Niveau ${i + 1}`,
}))

const ProfessionnelProfile: React.FC = () => {
  const queryClient = useQueryClient()
  const { data: profil, isLoading } = useQuery({
    queryKey: ['profilProfessionnel'],
    queryFn: () => userService.getProfilProfessionnel(),
    retry: 1,
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<ProfilProfessionnel>) => userService.updateProfilProfessionnel(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profilProfessionnel'] })
      toast.success('Profil professionnel mis à jour avec succès')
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
  } = useForm<ProfessionnelFormData>({
    resolver: zodResolver(professionnelSchema),
    defaultValues: {
      niveau_autonomie_pro: 5,
      type_contrat_prefere: 'cdi',
      mobilite_geographique: false,
      permis_conduire: false,
      en_recherche: true,
    },
  })

  useEffect(() => {
    if (profil) {
      reset({
        type_contrat_prefere: profil.type_contrat_prefere || 'cdi',
        mobilite_geographique: profil.mobilite_geographique || false,
        permis_conduire: profil.permis_conduire || false,
        en_recherche: profil.en_recherche !== undefined ? profil.en_recherche : true,
        date_disponibilite: profil.date_disponibilite || '',
        lettre_motivation: profil.lettre_motivation || '',
        niveau_autonomie_pro: profil.niveau_autonomie_pro || 5,
      })
    }
  }, [profil, reset])

  const onSubmit = async (data: ProfessionnelFormData) => {
    // Récupérer les données des champs JSON
    const competences = Array.from({ length: 5 }, (_, i) => {
      const element = document.getElementById(`competence-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const experiences = Array.from({ length: 3 }, (_, i) => {
      const entreprise = document.getElementById(`exp-entreprise-${i}`) as HTMLInputElement
      const poste = document.getElementById(`exp-poste-${i}`) as HTMLInputElement
      const duree = document.getElementById(`exp-duree-${i}`) as HTMLInputElement
      const description = document.getElementById(`exp-description-${i}`) as HTMLTextAreaElement
      
      if (entreprise?.value && poste?.value) {
        return {
          entreprise: entreprise.value,
          poste: poste.value,
          duree: duree?.value || '',
          description: description?.value || '',
        }
      }
      return null
    }).filter(Boolean)

    const formations = Array.from({ length: 3 }, (_, i) => {
      const ecole = document.getElementById(`formation-ecole-${i}`) as HTMLInputElement
      const diplome = document.getElementById(`formation-diplome-${i}`) as HTMLInputElement
      const annee = document.getElementById(`formation-annee-${i}`) as HTMLInputElement
      
      if (ecole?.value && diplome?.value) {
        return {
          ecole: ecole.value,
          diplome: diplome.value,
          annee: annee?.value || '',
        }
      }
      return null
    }).filter(Boolean)

    const certifications = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`certification-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const langues = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`langue-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const zones_mobilite = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`zone-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    // Récupérer les préférences de travail
    const teletravailElement = document.getElementById('teletravail-pref') as HTMLSelectElement
    const horaireElement = document.getElementById('horaire-pref') as HTMLSelectElement
    const environnementElement = document.getElementById('environnement-pref') as HTMLSelectElement

    const preferences_travail = {
      teletravail: teletravailElement?.value || '',
      horaire: horaireElement?.value || '',
      environnement: environnementElement?.value || '',
    }

    const updateData: Partial<ProfilProfessionnel> = {
      ...data,
      competences: competences.length > 0 ? competences : undefined,
      experiences: experiences.length > 0 ? experiences : undefined,
      formations: formations.length > 0 ? formations : undefined,
      certifications: certifications.length > 0 ? certifications : undefined,
      langues: langues.length > 0 ? langues : undefined,
      zones_mobilite: zones_mobilite.length > 0 ? zones_mobilite : undefined,
      preferences_travail: preferences_travail,
    }

    updateMutation.mutate(updateData)
  }

  const handleFileUpload = (files: File[]) => {
    // Simuler l'upload du CV
    toast.success('CV téléchargé avec succès')
    // En production, vous enverriez le fichier au backend
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-6">
        <Card>
          <CardHeader title="CV et lettre de motivation">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Téléchargez votre CV et rédigez une lettre de motivation générique
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <FileUpload
              label="CV (PDF, DOC, DOCX)"
              accept=".pdf,.doc,.docx"
              maxSize={10}
              onFilesChange={handleFileUpload}
              helperText="Format PDF ou Word, max 10MB"
            />
            
            {profil?.cv && (
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center">
                  <FileText className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" />
                  <span className="text-sm text-green-700 dark:text-green-300">
                    CV déjà téléchargé
                  </span>
                </div>
              </div>
            )}

            <Textarea
              label="Lettre de motivation générique"
              placeholder="Rédigez une lettre de motivation qui pourra être adaptée à différentes offres..."
              rows={6}
              error={errors.lettre_motivation?.message}
              {...register('lettre_motivation')}
              disabled={isSubmitting}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Compétences et expériences">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Mettez en avant vos compétences et expériences professionnelles
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Compétences techniques et professionnelles
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Input
                    key={index}
                    id={`competence-${index}`}
                    placeholder={`Compétence ${index + 1} (ex: React, Python, Gestion de projet)`}
                    defaultValue={profil?.competences?.[index] || ''}
                    disabled={isSubmitting}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Expériences professionnelles
              </h3>
              <div className="space-y-6">
                {Array.from({ length: 3 }).map((_, index) => {
                  const exp = profil?.experiences?.[index]
                  return (
                    <div key={index} className="space-y-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input
                          id={`exp-entreprise-${index}`}
                          placeholder="Nom de l'entreprise"
                          defaultValue={exp?.entreprise || ''}
                          disabled={isSubmitting}
                        />
                        <Input
                          id={`exp-poste-${index}`}
                          placeholder="Poste occupé"
                          defaultValue={exp?.poste || ''}
                          disabled={isSubmitting}
                        />
                      </div>
                      <Input
                        id={`exp-duree-${index}`}
                        placeholder="Durée (ex: 2 ans)"
                        defaultValue={exp?.duree || ''}
                        disabled={isSubmitting}
                      />
                      <Textarea
                        id={`exp-description-${index}`}
                        placeholder="Description des missions et responsabilités"
                        rows={2}
                        defaultValue={exp?.description || ''}
                        disabled={isSubmitting}
                      />
                    </div>
                  )
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Formations
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => {
                  const formation = profil?.formations?.[index]
                  return (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Input
                        id={`formation-ecole-${index}`}
                        placeholder="École/Université"
                        defaultValue={formation?.ecole || ''}
                        disabled={isSubmitting}
                      />
                      <Input
                        id={`formation-diplome-${index}`}
                        placeholder="Diplôme obtenu"
                        defaultValue={formation?.diplome || ''}
                        disabled={isSubmitting}
                      />
                      <Input
                        id={`formation-annee-${index}`}
                        placeholder="Année d'obtention"
                        defaultValue={formation?.annee || ''}
                        disabled={isSubmitting}
                      />
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Langues parlées
                </h3>
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Input
                      key={index}
                      id={`langue-${index}`}
                      placeholder={`Langue ${index + 1} (ex: Français, Anglais)`}
                      defaultValue={profil?.langues?.[index] || ''}
                      disabled={isSubmitting}
                    />
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Préférences et mobilité">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Définissez vos préférences de travail et votre mobilité
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <Select
              label="Type de contrat préféré"
              options={typeContratOptions}
              error={errors.type_contrat_prefere?.message}
              value={watch('type_contrat_prefere')}
              onChange={(value) => setValue('type_contrat_prefere', value)}
              disabled={isSubmitting}
            />

            <Select
              label="Niveau d'autonomie professionnelle"
              options={niveauAutonomieOptions}
              helperText="Évaluez votre niveau d'autonomie dans un environnement professionnel"
              error={errors.niveau_autonomie_pro?.message}
              value={watch('niveau_autonomie_pro').toString()}
              onChange={(value) => setValue('niveau_autonomie_pro', parseInt(value, 10))}
              disabled={isSubmitting}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                  Préférence télétravail
                </label>
                <Select
                  id="teletravail-pref"
                  options={[
                    { value: 'presentiel', label: 'Présentiel uniquement' },
                    { value: 'hybride', label: 'Hybride' },
                    { value: 'teletravail', label: 'Télétravail complet' },
                  ]}
                  defaultValue={profil?.preferences_travail?.teletravail || 'hybride'}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                  Horaire préféré
                </label>
                <Select
                  id="horaire-pref"
                  options={[
                    { value: 'classique', label: 'Horaires classiques' },
                    { value: 'flexible', label: 'Horaires flexibles' },
                    { value: 'temps-partiel', label: 'Temps partiel' },
                  ]}
                  defaultValue={profil?.preferences_travail?.horaire || 'classique'}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                  Environnement
                </label>
                <Select
                  id="environnement-pref"
                  options={[
                    { value: 'bureau', label: 'Environnement de bureau' },
                    { value: 'terrain', label: 'Travail sur le terrain' },
                    { value: 'usine', label: 'Environnement industriel' },
                    { value: 'distanciel', label: '100% distanciel' },
                  ]}
                  defaultValue={profil?.preferences_travail?.environnement || 'bureau'}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Mobilité géographique
                  </span>
                </div>
                <Checkbox
                  checked={watch('mobilite_geographique')}
                  onChange={(e) => setValue('mobilite_geographique', e.target.checked)}
                  disabled={isSubmitting}
                />
              </div>

              {watch('mobilite_geographique') && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Zones de mobilité
                  </h4>
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <Input
                        key={index}
                        id={`zone-${index}`}
                        placeholder={`Zone ${index + 1} (ex: Région Île-de-France, Bretagne)`}
                        defaultValue={profil?.zones_mobilite?.[index] || ''}
                        disabled={isSubmitting}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Car className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Permis de conduire
                  </span>
                </div>
                <Checkbox
                  checked={watch('permis_conduire')}
                  onChange={(e) => setValue('permis_conduire', e.target.checked)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    En recherche active
                  </span>
                </div>
                <Checkbox
                  checked={watch('en_recherche')}
                  onChange={(e) => setValue('en_recherche', e.target.checked)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <Input
              label="Date de disponibilité"
              type="date"
              leftIcon={<Calendar className="w-5 h-5" />}
              error={errors.date_disponibilite?.message}
              {...register('date_disponibilite')}
              disabled={isSubmitting}
              helperText="Si vous n'êtes pas immédiatement disponible"
            />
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

export default ProfessionnelProfile