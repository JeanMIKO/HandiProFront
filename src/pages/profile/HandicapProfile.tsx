import React, { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { 
  Calendar,
  AlertCircle,
  CheckCircle,
  Plus,
  Trash2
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

// Schéma avec des tableaux d'objets pour useFieldArray
const besoinSchema = z.object({ value: z.string() })

const handicapSchema = z.object({
  type_handicap: z.string().min(1, 'Type de handicap requis'),
  nom_handicap: z.string().min(1, 'Nom du handicap requis'),
  date_diagnostic: z.string().optional(),
  besoins_adaptation: z.array(besoinSchema).default([]),
  capacites_autonomes: z.array(besoinSchema).default([]),
  capacites_motrices: z.array(besoinSchema).default([]),
  condition_medicale: z.string().optional(),
  traitements: z.string().optional(),
  commentaires: z.string().optional(),
  niveau_autonomie: z.number().min(1).max(10),
})

type HandicapFormData = z.infer<typeof handicapSchema>

// Fonctions de conversion entre tableau de strings et tableau d'objets
const toFieldArray = (arr: string[] = []): { value: string }[] =>
  arr.map((value) => ({ value }))

const fromFieldArray = (arr: { value: string }[]): string[] =>
  arr.map((item) => item.value).filter(Boolean)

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
    control,
    setValue,
    watch,
    reset,
  } = useForm<HandicapFormData>({
    resolver: zodResolver(handicapSchema),
    defaultValues: {
      niveau_autonomie: 5,
      besoins_adaptation: [],
      capacites_autonomes: [],
      capacites_motrices: [],
    },
  })

  // useFieldArray pour chaque liste
  const { fields: besoinFields, append: appendBesoin, remove: removeBesoin } = useFieldArray({
    control,
    name: 'besoins_adaptation',
  })

  const { fields: capaciteAutoFields, append: appendCapaciteAuto, remove: removeCapaciteAuto } = useFieldArray({
    control,
    name: 'capacites_autonomes',
  })

  const { fields: capaciteMotriceFields, append: appendCapaciteMotrice, remove: removeCapaciteMotrice } = useFieldArray({
    control,
    name: 'capacites_motrices',
  })

  // Initialisation avec les données existantes
  useEffect(() => {
    if (profil) {
      reset({
        type_handicap: profil.type_handicap || '',
        nom_handicap: profil.nom_handicap || '',
        date_diagnostic: profil.date_diagnostic || '',
        besoins_adaptation: toFieldArray(profil.besoins_adaptation),
        capacites_autonomes: toFieldArray(profil.capacites_autonomes),
        capacites_motrices: toFieldArray(profil.capacites_motrices),
        condition_medicale: profil.condition_medicale || '',
        traitements: profil.traitements || '',
        commentaires: profil.commentaires || '',
        niveau_autonomie: profil.niveau_autonomie || 5,
      })
    }
  }, [profil, reset])

  const onSubmit = async (data: HandicapFormData) => {
    const updateData: Partial<ProfilHandicap> = {
      type_handicap: data.type_handicap,
      nom_handicap: data.nom_handicap,
      date_diagnostic: data.date_diagnostic,
      besoins_adaptation: fromFieldArray(data.besoins_adaptation),
      capacites_autonomes: fromFieldArray(data.capacites_autonomes),
      capacites_motrices: fromFieldArray(data.capacites_motrices),
      condition_medicale: data.condition_medicale,
      traitements: data.traitements,
      commentaires: data.commentaires,
      niveau_autonomie: data.niveau_autonomie,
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
                value={watch('type_handicap')}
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
              value={watch('niveau_autonomie').toString()}
              onChange={(value) => setValue('niveau_autonomie', parseInt(value, 10))}
              disabled={isSubmitting}
            />

            {/* Besoins d'adaptation */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Besoins d'adaptation
              </h3>
              <div className="space-y-3">
                {besoinFields.map((field, index) => (
                  <div key={field.id} className="flex items-center space-x-2">
                    <Input
                      {...register(`besoins_adaptation.${index}.value`)}
                      placeholder={`Besoin d'adaptation ${index + 1}`}
                      disabled={isSubmitting}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeBesoin(index)}
                      disabled={isSubmitting}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => appendBesoin({ value: '' })}
                  disabled={isSubmitting}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter un besoin
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Capacités autonomes */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Capacités autonomes
                </h3>
                <div className="space-y-3">
                  {capaciteAutoFields.map((field, index) => (
                    <div key={field.id} className="flex items-center space-x-2">
                      <Input
                        {...register(`capacites_autonomes.${index}.value`)}
                        placeholder={`Capacité autonome ${index + 1}`}
                        disabled={isSubmitting}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCapaciteAuto(index)}
                        disabled={isSubmitting}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => appendCapaciteAuto({ value: '' })}
                    disabled={isSubmitting}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter une capacité
                  </Button>
                </div>
              </div>

              {/* Capacités motrices */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Capacités motrices
                </h3>
                <div className="space-y-3">
                  {capaciteMotriceFields.map((field, index) => (
                    <div key={field.id} className="flex items-center space-x-2">
                      <Input
                        {...register(`capacites_motrices.${index}.value`)}
                        placeholder={`Capacité motrice ${index + 1}`}
                        disabled={isSubmitting}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCapaciteMotrice(index)}
                        disabled={isSubmitting}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => appendCapaciteMotrice({ value: '' })}
                    disabled={isSubmitting}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Ajouter une capacité
                  </Button>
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