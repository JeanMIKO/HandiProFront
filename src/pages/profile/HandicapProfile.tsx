import React, { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { 
  Calendar,
  AlertCircle,
  CheckCircle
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
import { ProfilHandicap } from '@/types/user.types'

const handicapSchema = z.object({
  type_handicap: z.string().min(1, 'Type de handicap requis'),
  nom_handicap: z.string().min(1, 'Nom du handicap requis'),
  date_diagnostic: z.string().optional(),
  condition_medicale: z.string().optional(),
  traitements: z.string().optional(),
  commentaires: z.string().optional(),
  niveau_autonomie: z.number().min(1).max(10),
})

type HandicapFormData = z.infer<typeof handicapSchema>

const typeHandicapOptions = [
  { value: 'moteur', label: 'Handicap moteur' },
  { value: 'visuel', label: 'Handicap visuel' },
  { value: 'auditif', label: 'Handicap auditif' },
  { value: 'mental', label: 'Handicap mental/intellectuel' },
  { value: 'psychique', label: 'Handicap psychique' },
  { value: 'multiple', label: 'Handicap multiple' },
  { value: 'autre', label: 'Autre handicap' },
]

const niveauAutonomieOptions = Array.from({ length: 10 }, (_, i) => ({
  value: (i + 1).toString(),
  label: `Niveau ${i + 1}`,
}))

const HandicapProfile: React.FC = () => {
  const queryClient = useQueryClient()
  
  const { data: profil, isLoading, error } = useQuery({
    queryKey: ['profilHandicap'],
    queryFn: () => userService.getProfilHandicap(),
    retry: 1,
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<ProfilHandicap>) => userService.updateProfilHandicap(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profilHandicap'] })
      toast.success('Profil handicap mis à jour avec succès')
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
    reset,
  } = useForm<HandicapFormData>({
    resolver: zodResolver(handicapSchema),
    defaultValues: {
      niveau_autonomie: 5,
    },
  })

  useEffect(() => {
    if (profil) {
      reset({
        type_handicap: profil.type_handicap || '',
        nom_handicap: profil.nom_handicap || '',
        date_diagnostic: profil.date_diagnostic || '',
        condition_medicale: profil.condition_medicale || '',
        traitements: profil.traitements || '',
        commentaires: profil.commentaires || '',
        niveau_autonomie: profil.niveau_autonomie || 5,
      })
    }
  }, [profil, reset])

  const onSubmit = async (data: HandicapFormData) => {
    const besoins_adaptation = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`besoin-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const capacites_autonomes = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`capacite-auto-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const capacites_motrices = Array.from({ length: 3 }, (_, i) => {
      const element = document.getElementById(`capacite-motrice-${i}`) as HTMLInputElement
      return element?.value || ''
    }).filter(Boolean)

    const updateData: Partial<ProfilHandicap> = {
      ...data,
      besoins_adaptation: besoins_adaptation.length > 0 ? besoins_adaptation : undefined,
      capacites_autonomes: capacites_autonomes.length > 0 ? capacites_autonomes : undefined,
      capacites_motrices: capacites_motrices.length > 0 ? capacites_motrices : undefined,
    }

    updateMutation.mutate(updateData)
  }

  const handleFilesUpload = (files: File[]) => {
    // Gérer l'upload du certificat médical
    console.log('Fichiers uploadés:', files)
    toast.success('Certificat médical téléchargé avec succès')
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <Card>
        <CardContent>
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Erreur de chargement
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Impossible de charger votre profil handicap
            </p>
            <Button onClick={() => window.location.reload()}>
              Réessayer
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-6">
        <Card>
            <CardHeader title="Informations sur le handicap">
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Ces informations nous aident à adapter nos services à vos besoins spécifiques
                </p>
            </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Type de handicap"
                options={typeHandicapOptions}
                placeholder="Sélectionnez un type"
                error={errors.type_handicap?.message}
                value={profil?.type_handicap || ''}
                onChange={(value) => setValue('type_handicap', value)}
                disabled={isSubmitting}
              />

              <Input
                label="Nom du handicap"
                placeholder="Ex: Paraplégie, Malvoyance..."
                error={errors.nom_handicap?.message}
                {...register('nom_handicap')}
                disabled={isSubmitting}
              />
            </div>

            <Input
              label="Date du diagnostic"
              type="date"
              leftIcon={<Calendar className="w-5 h-5" />}
              error={errors.date_diagnostic?.message}
              {...register('date_diagnostic')}
              disabled={isSubmitting}
            />

            <Select
              label="Niveau d'autonomie"
              options={niveauAutonomieOptions}
              placeholder="Sélectionnez un niveau"
              helperText="Évaluez votre niveau d'autonomie de 1 (faible) à 10 (élevé)"
              error={errors.niveau_autonomie?.message}
              value={profil?.niveau_autonomie?.toString() || '5'}
              onChange={(value) => setValue('niveau_autonomie', parseInt(value, 10))}
              disabled={isSubmitting}
            />

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Besoins d'adaptation
              </h3>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Input
                    key={index}
                    id={`besoin-${index}`}
                    placeholder={`Besoin d'adaptation ${index + 1}`}
                    defaultValue={profil?.besoins_adaptation?.[index] || ''}
                    disabled={isSubmitting}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Capacités autonomes
                </h3>
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Input
                      key={index}
                      id={`capacite-auto-${index}`}
                      placeholder={`Capacité autonome ${index + 1}`}
                      defaultValue={profil?.capacites_autonomes?.[index] || ''}
                      disabled={isSubmitting}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Capacités motrices
                </h3>
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <Input
                      key={index}
                      id={`capacite-motrice-${index}`}
                      placeholder={`Capacité motrice ${index + 1}`}
                      defaultValue={profil?.capacites_motrices?.[index] || ''}
                      disabled={isSubmitting}
                    />
                  ))}
                </div>
              </div>
            </div>

            <Textarea
              label="Condition médicale"
              placeholder="Décrivez votre condition médicale actuelle..."
              rows={4}
              error={errors.condition_medicale?.message}
              {...register('condition_medicale')}
              disabled={isSubmitting}
            />

            <Textarea
              label="Traitements en cours"
              placeholder="Listez vos traitements actuels..."
              rows={3}
              error={errors.traitements?.message}
              {...register('traitements')}
              disabled={isSubmitting}
            />

            <Textarea
              label="Commentaires"
              placeholder="Toute autre information utile..."
              rows={3}
              error={errors.commentaires?.message}
              {...register('commentaires')}
              disabled={isSubmitting}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Certificat médical">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Téléchargez votre certificat médical (optionnel mais recommandé)
            </p>
          </CardHeader>
          <CardContent>
            <FileUpload
              label="Certificat médical"
              accept=".pdf,.jpg,.jpeg,.png"
              maxSize={5}
              onFilesChange={handleFilesUpload}
              helperText="Format PDF, JPG ou PNG, max 5MB"
            />
            
            {profil?.certificat_medical && (
              <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" />
                  <span className="text-sm text-green-700 dark:text-green-300">
                    Certificat médical déjà téléchargé
                  </span>
                </div>
              </div>
            )}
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

export default HandicapProfile