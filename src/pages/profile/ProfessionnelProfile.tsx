import React, { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  FileText,
  MapPin,
  Car,
  Calendar,
  Briefcase,
  Plus,
  Trash2,
} from 'lucide-react'
import { userService } from '@/services/api/userService'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import Textarea from '@/components/common/Textarea'
import FileUpload from '@/components/common/FileUpload'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Checkbox from '@/components/common/Checkbox'
import { toast } from 'react-hot-toast'
import { ProfilProfessionnel } from '@/types/user.types'
import { apiClient } from '@/services/api/apiClient'


const professionnelSchema = z.object({
  type_contrat_prefere:  z.string().min(1, 'Type de contrat requis'),
  mobilite_geographique: z.boolean().default(false),
  permis_conduire:       z.boolean().default(false),
  en_recherche:          z.boolean().default(true),
  date_disponibilite:    z.string().optional(),
  lettre_motivation:     z.string().optional(),
  niveau_autonomie_pro:  z.number().min(1).max(10),
})

type ProfessionnelFormData = z.infer<typeof professionnelSchema>


interface Experience {
  entreprise:  string
  poste:       string
  duree:       string
  description: string
}

interface Formation {
  ecole:   string
  diplome: string
  annee:   string
}

interface PreferencesTravail {
  teletravail:  string
  horaire:      string
  environnement: string
}


const typeContratOptions = [
  { value: 'cdi',        label: 'CDI' },
  { value: 'cdd',        label: 'CDD' },
  { value: 'interim',    label: 'Intérim' },
  { value: 'freelance',  label: 'Freelance' },
  { value: 'stage',      label: 'Stage' },
  { value: 'alternance', label: 'Alternance' },
]

const niveauAutonomieOptions = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Niveau ${i + 1}`,
}))

const teletravailOptions = [
  { value: 'presentiel',  label: 'Présentiel uniquement' },
  { value: 'hybride',     label: 'Hybride' },
  { value: 'teletravail', label: 'Télétravail complet' },
]

const horaireOptions = [
  { value: 'classique',    label: 'Horaires classiques' },
  { value: 'flexible',     label: 'Horaires flexibles' },
  { value: 'temps-partiel', label: 'Temps partiel' },
]

const environnementOptions = [
  { value: 'bureau',      label: 'Environnement de bureau' },
  { value: 'terrain',     label: 'Travail sur le terrain' },
  { value: 'usine',       label: 'Environnement industriel' },
  { value: 'distanciel',  label: '100% distanciel' },
]


const makeEmptyExperiences = (): Experience[] =>
  Array.from({ length: 3 }, () => ({ entreprise: '', poste: '', duree: '', description: '' }))

const makeEmptyFormations = (): Formation[] =>
  Array.from({ length: 3 }, () => ({ ecole: '', diplome: '', annee: '' }))

const makeEmptyStrings = (n: number): string[] =>
  Array.from({ length: n }, () => '')


const ProfessionnelProfile: React.FC = () => {
  const queryClient = useQueryClient()

  const [competences,   setCompetences]   = useState<string[]>(makeEmptyStrings(5))
  const [experiences,   setExperiences]   = useState<Experience[]>(makeEmptyExperiences())
  const [formations,    setFormations]    = useState<Formation[]>(makeEmptyFormations())
  const [certifications, setCertifications] = useState<string[]>(makeEmptyStrings(3))
  const [langues,       setLangues]       = useState<string[]>(makeEmptyStrings(3))
  const [zonesMobilite, setZonesMobilite] = useState<string[]>(makeEmptyStrings(3))
  const [preferencesTravail, setPreferencesTravail] = useState<PreferencesTravail>({
    teletravail:   'hybride',
    horaire:       'classique',
    environnement: 'bureau',
  })
  const [cvFile, setCvFile] = useState<File | null>(null)

  const { data: profil, isLoading } = useQuery({
    queryKey: ['profilProfessionnel'],
    queryFn:  () => userService.getProfilProfessionnel(),
    retry: 1,
  })

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProfessionnelFormData>({
    resolver: zodResolver(professionnelSchema),
    defaultValues: {
      type_contrat_prefere:  'cdi',
      mobilite_geographique: false,
      permis_conduire:       false,
      en_recherche:          true,
      date_disponibilite:    '',
      lettre_motivation:     '',
      niveau_autonomie_pro:  5,
    },
  })

  const mobiliteGeographique = watch('mobilite_geographique')

  useEffect(() => {
    if (!profil) return

    // Champs scalaires → react-hook-form
    reset({
      type_contrat_prefere:  profil.type_contrat_prefere  || 'cdi',
      mobilite_geographique: profil.mobilite_geographique ?? false,
      permis_conduire:       profil.permis_conduire       ?? false,
      en_recherche:          profil.en_recherche          ?? true,
      date_disponibilite:    profil.date_disponibilite    || '',
      lettre_motivation:     profil.lettre_motivation     || '',
      niveau_autonomie_pro:  profil.niveau_autonomie_pro  || 5,
    })

   
    // On complète toujours jusqu'au nombre minimum de lignes affichées
    const competencesData = Array.isArray(profil.competences) ? profil.competences : []
    setCompetences([...competencesData, ...makeEmptyStrings(5)].slice(0, 5))

    const experiencesData = Array.isArray(profil.experiences) ? profil.experiences : []
    const experiencesFilled = [...experiencesData, ...makeEmptyExperiences()].slice(0, 3)
    setExperiences(experiencesFilled)

    const formationsData = Array.isArray(profil.formations) ? profil.formations : []
    const formationsFilled = [...formationsData, ...makeEmptyFormations()].slice(0, 3)
    setFormations(formationsFilled)

    const certificationsData = Array.isArray(profil.certifications) ? profil.certifications : []
    setCertifications([...certificationsData, ...makeEmptyStrings(3)].slice(0, 3))

    const languesData = Array.isArray(profil.langues) ? profil.langues : []
    setLangues([...languesData, ...makeEmptyStrings(3)].slice(0, 3))

    const zonesData = Array.isArray(profil.zones_mobilite) ? profil.zones_mobilite : []
    setZonesMobilite([...zonesData, ...makeEmptyStrings(3)].slice(0, 3))

    if (profil.preferences_travail && typeof profil.preferences_travail === 'object') {
      setPreferencesTravail({
        teletravail:   profil.preferences_travail.teletravail   || 'hybride',
        horaire:       profil.preferences_travail.horaire       || 'classique',
        environnement: profil.preferences_travail.environnement || 'bureau',
      })
    }
  }, [profil, reset])

  // ─── Mutation ─────────────────────────────────────────────────────────
  const updateMutation = useMutation({
    mutationFn: async (data: ProfessionnelFormData) => {
      
      const competencesFiltrees  = competences.filter(c => c.trim())
      const certificationsFiltrees = certifications.filter(c => c.trim())
      const languesFiltrees      = langues.filter(l => l.trim())
      const zonesFiltrees        = zonesMobilite.filter(z => z.trim())

      // Expériences : on ne garde que les entrées avec au moins entreprise + poste
      const experiencesFiltrees = experiences
        .filter(e => e.entreprise.trim() && e.poste.trim())
        .map(e => ({
          entreprise:  e.entreprise.trim(),
          poste:       e.poste.trim(),
          duree:       e.duree.trim(),
          description: e.description.trim(),
        }))

      // Formations : on ne garde que les entrées avec au moins école + diplôme
      const formationsFiltrees = formations
        .filter(f => f.ecole.trim() && f.diplome.trim())
        .map(f => ({
          ecole:   f.ecole.trim(),
          diplome: f.diplome.trim(),
          annee:   f.annee.trim(),
        }))

      const payload: Partial<ProfilProfessionnel> = {
        // Champs scalaires du formulaire
        type_contrat_prefere:  data.type_contrat_prefere,
        mobilite_geographique: data.mobilite_geographique,
        permis_conduire:       data.permis_conduire,
        en_recherche:          data.en_recherche,
        niveau_autonomie_pro:  data.niveau_autonomie_pro,
        lettre_motivation:     data.lettre_motivation?.trim() || '',
        // date_disponibilite : DateField null=True blank=True
        date_disponibilite:    data.date_disponibilite?.trim() || null as any,
        // JSONFields
        competences:           competencesFiltrees,
        experiences:           experiencesFiltrees,
        formations:            formationsFiltrees,
        certifications:        certificationsFiltrees,
        langues:               languesFiltrees,
        zones_mobilite:        zonesFiltrees,
        preferences_travail:   preferencesTravail,
      }

      
      const response = await userService.updateProfilProfessionnel(payload)

     
      if (cvFile) {
        const formData = new FormData()
        formData.append('cv', cvFile)
        await apiClient.patch('/api/auth/profil-professionnel/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      }

      return response
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profilProfessionnel'] })
      toast.success('Profil professionnel mis à jour avec succès')
    },
    onError: (error: any) => {
      // Lecture correcte des erreurs DRF : { field: ["message"] }
      const data = error.response?.data
      if (data && typeof data === 'object') {
        const firstValue = Object.values(data)[0]
        if (Array.isArray(firstValue)) {
          toast.error(firstValue[0] as string)
        } else if (typeof firstValue === 'string') {
          toast.error(firstValue)
        } else {
          toast.error('Erreur lors de la mise à jour du profil')
        }
      } else {
        toast.error('Erreur lors de la mise à jour du profil')
      }
      console.error('Erreur mise à jour profil professionnel:', error.response?.data || error)
    },
  })

  const onSubmit = (data: ProfessionnelFormData) => {
    updateMutation.mutate(data)
  }

  // Rend visible toute erreur Zod silencieuse
  const onSubmitError = (formErrors: any) => {
    console.error('Erreurs Zod:', formErrors)
    const firstError = Object.values(formErrors)[0] as any
    toast.error(firstError?.message || 'Veuillez corriger les erreurs du formulaire')
  }


  const updateCompetence = (index: number, value: string) => {
    setCompetences(prev => { const u = [...prev]; u[index] = value; return u })
  }

  const updateExperience = (index: number, field: keyof Experience, value: string) => {
    setExperiences(prev => {
      const u = [...prev]
      u[index] = { ...u[index], [field]: value }
      return u
    })
  }

  const updateFormation = (index: number, field: keyof Formation, value: string) => {
    setFormations(prev => {
      const u = [...prev]
      u[index] = { ...u[index], [field]: value }
      return u
    })
  }

  const updateCertification = (index: number, value: string) => {
    setCertifications(prev => { const u = [...prev]; u[index] = value; return u })
  }

  const updateLangue = (index: number, value: string) => {
    setLangues(prev => { const u = [...prev]; u[index] = value; return u })
  }

  const updateZone = (index: number, value: string) => {
    setZonesMobilite(prev => { const u = [...prev]; u[index] = value; return u })
  }

  // ─── Rendu ────────────────────────────────────────────────────────────

  if (isLoading) return <LoadingSpinner />

  // isPending de la mutation — PAS isSubmitting du form
  const isPending = updateMutation.isPending

  return (
    <form onSubmit={handleSubmit(onSubmit, onSubmitError)}>
      <div className="space-y-6">

        {/* ── CV & Lettre de motivation ────────────────────────────────── */}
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
              onFilesChange={(files) => setCvFile(files[0] || null)}
              helperText="Format PDF ou Word, max 10 MB"
            />

            {profil?.cv && !cvFile && (
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center">
                <FileText className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" />
                <span className="text-sm text-green-700 dark:text-green-300">
                  CV déjà téléchargé — sélectionnez un nouveau fichier pour le remplacer
                </span>
              </div>
            )}

            <Textarea
              label="Lettre de motivation générique"
              placeholder="Rédigez une lettre de motivation qui pourra être adaptée à différentes offres..."
              rows={6}
              error={errors.lettre_motivation?.message}
              {...register('lettre_motivation')}
              disabled={isPending}
            />
          </CardContent>
        </Card>

        {/* ── Compétences & Expériences ────────────────────────────────── */}
        <Card>
          <CardHeader title="Compétences et expériences">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Mettez en avant vos compétences et expériences professionnelles
            </p>
          </CardHeader>
          <CardContent className="space-y-6">

            {/* Compétences — useState, PAS document.getElementById */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Compétences techniques et professionnelles
              </h3>
              <div className="space-y-3">
                {competences.map((val, index) => (
                  <Input
                    key={index}
                    value={val}
                    onChange={e => updateCompetence(index, e.target.value)}
                    placeholder={`Compétence ${index + 1} (ex: React, Python, Gestion de projet)`}
                    disabled={isPending}
                  />
                ))}
              </div>
            </div>

            {/* Expériences */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Expériences professionnelles
              </h3>
              <div className="space-y-6">
                {experiences.map((exp, index) => (
                  <div
                    key={index}
                    className="space-y-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input
                        value={exp.entreprise}
                        onChange={e => updateExperience(index, 'entreprise', e.target.value)}
                        placeholder="Nom de l'entreprise"
                        disabled={isPending}
                      />
                      <Input
                        value={exp.poste}
                        onChange={e => updateExperience(index, 'poste', e.target.value)}
                        placeholder="Poste occupé"
                        disabled={isPending}
                      />
                    </div>
                    <Input
                      value={exp.duree}
                      onChange={e => updateExperience(index, 'duree', e.target.value)}
                      placeholder="Durée (ex: 2 ans)"
                      disabled={isPending}
                    />
                    <Textarea
                      value={exp.description}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        updateExperience(index, 'description', e.target.value)
                      }
                      placeholder="Description des missions et responsabilités"
                      rows={2}
                      disabled={isPending}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Formations */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Formations
              </h3>
              <div className="space-y-3">
                {formations.map((formation, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input
                      value={formation.ecole}
                      onChange={e => updateFormation(index, 'ecole', e.target.value)}
                      placeholder="École / Université"
                      disabled={isPending}
                    />
                    <Input
                      value={formation.diplome}
                      onChange={e => updateFormation(index, 'diplome', e.target.value)}
                      placeholder="Diplôme obtenu"
                      disabled={isPending}
                    />
                    <Input
                      value={formation.annee}
                      onChange={e => updateFormation(index, 'annee', e.target.value)}
                      placeholder="Année d'obtention"
                      disabled={isPending}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications & Langues */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Certifications
                </h3>
                <div className="space-y-3">
                  {certifications.map((val, index) => (
                    <Input
                      key={index}
                      value={val}
                      onChange={e => updateCertification(index, e.target.value)}
                      placeholder={`Certification ${index + 1}`}
                      disabled={isPending}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Langues parlées
                </h3>
                <div className="space-y-3">
                  {langues.map((val, index) => (
                    <Input
                      key={index}
                      value={val}
                      onChange={e => updateLangue(index, e.target.value)}
                      placeholder={`Langue ${index + 1} (ex: Français, Anglais)`}
                      disabled={isPending}
                    />
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Préférences & Mobilité ───────────────────────────────────── */}
        <Card>
          <CardHeader title="Préférences et mobilité">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Définissez vos préférences de travail et votre mobilité
            </p>
          </CardHeader>
          <CardContent className="space-y-6">

            {/* type_contrat_prefere — Controller pour Zod */}
            <Controller
              name="type_contrat_prefere"
              control={control}
              render={({ field }) => (
                <Select
                  label="Type de contrat préféré *"
                  options={typeContratOptions}
                  error={errors.type_contrat_prefere?.message}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isPending}
                />
              )}
            />

            {/* niveau_autonomie_pro — Controller pour Zod + conversion string→number */}
            <Controller
              name="niveau_autonomie_pro"
              control={control}
              render={({ field }) => (
                <Select
                  label="Niveau d'autonomie professionnelle *"
                  options={niveauAutonomieOptions}
                  helperText="Évaluez votre niveau d'autonomie dans un environnement professionnel"
                  error={errors.niveau_autonomie_pro?.message}
                  value={String(field.value)}
                  onChange={value => field.onChange(parseInt(value, 10))}
                  disabled={isPending}
                />
              )}
            />

            {/* Préférences de travail — état local (JSONField) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Select
                label="Télétravail"
                options={teletravailOptions}
                value={preferencesTravail.teletravail}
                onChange={value =>
                  setPreferencesTravail(prev => ({ ...prev, teletravail: value }))
                }
                disabled={isPending}
              />
              <Select
                label="Horaire préféré"
                options={horaireOptions}
                value={preferencesTravail.horaire}
                onChange={value =>
                  setPreferencesTravail(prev => ({ ...prev, horaire: value }))
                }
                disabled={isPending}
              />
              <Select
                label="Environnement"
                options={environnementOptions}
                value={preferencesTravail.environnement}
                onChange={value =>
                  setPreferencesTravail(prev => ({ ...prev, environnement: value }))
                }
                disabled={isPending}
              />
            </div>

            {/* Mobilité géographique — Controller pour Zod */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Mobilité géographique
                  </span>
                </div>
                <Controller
                  name="mobilite_geographique"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={field.value}
                      onChange={e => field.onChange(e.target.checked)}
                      disabled={isPending}
                    />
                  )}
                />
              </div>

              {mobiliteGeographique && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Zones de mobilité
                  </h4>
                  <div className="space-y-2">
                    {zonesMobilite.map((val, index) => (
                      <Input
                        key={index}
                        value={val}
                        onChange={e => updateZone(index, e.target.value)}
                        placeholder={`Zone ${index + 1} (ex: Cotonou, Abomey-Calavi)`}
                        disabled={isPending}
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
                <Controller
                  name="permis_conduire"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={field.value}
                      onChange={e => field.onChange(e.target.checked)}
                      disabled={isPending}
                    />
                  )}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-5 h-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    En recherche active
                  </span>
                </div>
                <Controller
                  name="en_recherche"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      checked={field.value}
                      onChange={e => field.onChange(e.target.checked)}
                      disabled={isPending}
                    />
                  )}
                />
              </div>
            </div>

            {/* date_disponibilite : DateField null=True blank=True */}
            <Input
              label="Date de disponibilité (optionnel)"
              type="date"
              leftIcon={<Calendar className="w-5 h-5" />}
              error={errors.date_disponibilite?.message}
              helperText="Si vous n'êtes pas immédiatement disponible"
              {...register('date_disponibilite')}
              disabled={isPending}
            />
          </CardContent>
        </Card>

        {/* ── Actions ──────────────────────────────────────────────────── */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.history.back()}
            disabled={isPending}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            loading={isPending}
            disabled={isPending}
          >
            Enregistrer les modifications
          </Button>
        </div>

      </div>
    </form>
  )
}

export default ProfessionnelProfile