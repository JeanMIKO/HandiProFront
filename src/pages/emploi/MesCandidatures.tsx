import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Briefcase,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Trash2,
  ChevronRight,
  FileText,
  Building2,
  MapPin,
  MessageSquare,
  RefreshCw,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { usePermissions } from '@/hooks/usePermissions'
import { apiClient } from '@/services/api/apiClient'
import { Card, CardContent } from '@/components/common/Card'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { toast } from 'react-hot-toast'

// ─── Types ───────────────────────────────────────────────────────────────────

type StatutCandidature =
  | 'soumise'
  | 'examinee'
  | 'entretien'
  | 'acceptee'
  | 'refusee'
  | 'retiree'

interface OffreDetail {
  id:             string
  titre_poste:    string
  entreprise_nom: string   
  localisation:   string
  type_contrat:   string
  est_active:     boolean
}

interface Candidature {
  id:                 string

  offre:              string | OffreDetail
  date_candidature:   string
  lettre_motivation:  string
  cv_joint:           string | null
  statut:             StatutCandidature
  score_matching:     number | null
  feedback_recruteur: string
  date_feedback:      string | null
  date_examen:        string | null
  date_entretien:     string | null
  date_decision:      string | null
}


const getOffreId = (offre: string | OffreDetail): string =>
  typeof offre === 'string' ? offre : offre.id

const getOffreDetail = (offre: string | OffreDetail): OffreDetail | null =>
  typeof offre === 'object' && offre !== null ? offre : null

// ─── Config statuts ──────────────────────────────────────────────────────────

const statutConfig: Record<
  StatutCandidature,
  { label: string; variant: 'default' | 'warning' | 'success' | 'danger' | 'info'; icon: React.ReactNode }
> = {
  soumise:   { label: 'Soumise',            variant: 'default', icon: <Clock className="w-4 h-4" /> },
  examinee:  { label: "En cours d'examen",  variant: 'warning', icon: <Eye className="w-4 h-4" /> },
  entretien: { label: 'Entretien prévu',    variant: 'info',    icon: <Calendar className="w-4 h-4" /> },
  acceptee:  { label: 'Acceptée',           variant: 'success', icon: <CheckCircle className="w-4 h-4" /> },
  refusee:   { label: 'Refusée',            variant: 'danger',  icon: <XCircle className="w-4 h-4" /> },
  retiree:   { label: 'Retirée',            variant: 'default', icon: <Trash2 className="w-4 h-4" /> },
}

const PEUT_RETIRER: StatutCandidature[] = ['soumise']

const filtreOptions = [
  { value: 'tous',      label: 'Toutes' },
  { value: 'soumise',   label: 'Soumises' },
  { value: 'examinee',  label: 'En examen' },
  { value: 'entretien', label: 'Entretien' },
  { value: 'acceptee',  label: 'Acceptées' },
  { value: 'refusee',   label: 'Refusées' },
]

const formatDate = (iso: string | null | undefined): string => {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
  })
}

const scoreColor = (score: number) =>
  score >= 70 ? 'text-green-600 dark:text-green-400'
  : score >= 40 ? 'text-yellow-600 dark:text-yellow-400'
  : 'text-red-600 dark:text-red-400'



const normaliserReponse = (data: any): Candidature[] => {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.results)) return data.results
  return []
}

// ─── Carte candidature ────────────────────────────────────────────────────────

interface CandidatureCardProps {
  candidature: Candidature
  onVoirOffre: (offreId: string) => void
  onRetirer:   (id: string) => void
  isRetirant:  boolean
}

const CandidatureCard: React.FC<CandidatureCardProps> = ({
  candidature,
  onVoirOffre,
  onRetirer,
  isRetirant,
}) => {
  const [expanded, setExpanded] = useState(false)
  const statut = statutConfig[candidature.statut]
  const offre  = getOffreDetail(candidature.offre)
  const offreId = getOffreId(candidature.offre)

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent>
        <div className="space-y-4">

          {/* En-tête */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Briefcase className="w-5 h-5 text-primary-600 shrink-0" />
                <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                  {offre?.titre_poste || `Offre #${offreId.slice(0, 8)}`}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                {offre?.entreprise_nom && (
                  <span className="flex items-center gap-1">
                    <Building2 className="w-4 h-4" />
                    {offre.entreprise_nom}
                  </span>
                )}
                {offre?.localisation && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {offre.localisation}
                  </span>
                )}
                {offre?.type_contrat && (
                  <span className="uppercase text-xs font-medium bg-gray-100
                    dark:bg-gray-700 px-2 py-0.5 rounded">
                    {offre.type_contrat}
                  </span>
                )}
              </div>
            </div>

            <Badge variant={statut.variant} className="shrink-0 flex items-center gap-1.5">
              {statut.icon}
              {statut.label}
            </Badge>
          </div>

          {/* Méta */}
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              Postulé le {formatDate(candidature.date_candidature)}
            </span>

            {candidature.score_matching !== null && candidature.score_matching !== undefined && (
              <span className={`flex items-center gap-1 font-medium
                ${scoreColor(candidature.score_matching)}`}>
                Matching : {candidature.score_matching}%
              </span>
            )}

            {candidature.date_entretien && (
              <span className="flex items-center gap-1
                text-primary-600 dark:text-primary-400 font-medium">
                <Calendar className="w-4 h-4" />
                Entretien : {formatDate(candidature.date_entretien)}
              </span>
            )}
          </div>

          {/* Feedback recruteur */}
          {candidature.feedback_recruteur && (
            <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800
              border border-gray-200 dark:border-gray-700">
              <div className="flex items-start gap-2">
                <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Retour du recruteur
                    {candidature.date_feedback && ` — ${formatDate(candidature.date_feedback)}`}
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {candidature.feedback_recruteur}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Lettre de motivation (dépliable) */}
          <div>
            <button
              type="button"
              onClick={() => setExpanded(prev => !prev)}
              className="flex items-center gap-1.5 text-sm
                text-primary-600 dark:text-primary-400 hover:underline"
            >
              <FileText className="w-4 h-4" />
              {expanded ? 'Masquer la lettre' : 'Voir la lettre de motivation'}
              <ChevronRight
                className={`w-4 h-4 transition-transform ${expanded ? 'rotate-90' : ''}`}
              />
            </button>

            {expanded && (
              <div className="mt-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-800
                border border-gray-200 dark:border-gray-700
                text-sm text-gray-700 dark:text-gray-300
                whitespace-pre-line leading-relaxed">
                {candidature.lettre_motivation}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-between items-center pt-2
            border-t border-gray-100 dark:border-gray-700">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onVoirOffre(offreId)}
              leftIcon={<Eye className="w-4 h-4" />}
            >
              Voir l'offre
            </Button>

            {PEUT_RETIRER.includes(candidature.statut) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onRetirer(candidature.id)}
                loading={isRetirant}
                disabled={isRetirant}
                className="text-red-600 hover:text-red-700
                  hover:bg-red-50 dark:hover:bg-red-900/20"
                leftIcon={<Trash2 className="w-4 h-4" />}
              >
                Retirer
              </Button>
            )}
          </div>

        </div>
      </CardContent>
    </Card>
  )
}

// ─── Page principale ──────────────────────────────────────────────────────────

const MesCandidatures: React.FC = () => {
  const navigate      = useNavigate()
  const { user }      = useAuth()
  const { isPatient } = usePermissions()
  const queryClient   = useQueryClient()

  const [filtreStatut, setFiltreStatut] = useState<string>('tous')

  // ─── Fetch ───────────────────────────────────────────────────────────────
  // CandidatureViewSet.get_queryset() filtre par professionnel=user (patient)
  // La réponse peut être paginée ({ count, results }) ou un tableau direct.
  const {
    data: rawData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['mes-candidatures', user?.id],
    queryFn:  () => apiClient.get('/api/emploi/candidatures/'),
    enabled:  !!user && isPatient(),
    retry: 1,
    // Debug : log la réponse brute pour comprendre la structure
    select: (data) => {
      console.log('[MesCandidatures] réponse brute API:', data)
      return data
    },
  })

  
  const retirerMutation = useMutation({
    mutationFn: async (id: string) => {
      try {
        return await apiClient.post(
          `/api/emploi/candidatures/${id}/changer_statut/`,
          { statut: 'retiree', feedback: '' }
        )
      } catch (err: any) {
        if (err.response?.status === 403) {
          return apiClient.delete(`/api/emploi/candidatures/${id}/`)
        }
        throw err
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mes-candidatures'] })
      toast.success('Candidature retirée avec succès')
    },
    onError: (error: any) => {
      const data = error.response?.data
      if (data && typeof data === 'object') {
        const firstValue = Object.values(data)[0]
        if (Array.isArray(firstValue)) toast.error(firstValue[0] as string)
        else if (typeof firstValue === 'string') toast.error(firstValue)
        else toast.error('Impossible de retirer cette candidature')
      } else {
        toast.error('Impossible de retirer cette candidature')
      }
      console.error('Erreur retrait:', error.response?.data || error)
    },
  })

  // ─── Guard ────────────────────────────────────────────────────────────────
  if (!isPatient()) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Accès réservé
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Cette page est réservée aux patients.
        </p>
      </div>
    )
  }

  if (isLoading) return <LoadingSpinner />

  if (isError) {
    console.error('[MesCandidatures] erreur fetch:', error)
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Impossible de charger vos candidatures.
        </p>
        <Button
          type="button"
          leftIcon={<RefreshCw className="w-4 h-4" />}
          onClick={() =>
            queryClient.invalidateQueries({ queryKey: ['mes-candidatures'] })
          }
        >
          Réessayer
        </Button>
      </div>
    )
  }

  // Normalise peu importe si paginé ou tableau direct
  const liste = normaliserReponse(rawData)

  console.log('[MesCandidatures] liste normalisée:', liste.length, 'candidatures')

  const listeFiltree =
    filtreStatut === 'tous'
      ? liste
      : liste.filter(c => c.statut === filtreStatut)

  const stats = {
    total:     liste.length,
    soumises:  liste.filter(c => c.statut === 'soumise').length,
    entretien: liste.filter(c => c.statut === 'entretien').length,
    acceptees: liste.filter(c => c.statut === 'acceptee').length,
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            Mes candidatures
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {liste.length > 0
              ? `${liste.length} candidature${liste.length > 1 ? 's' : ''} au total`
              : 'Suivez l\'avancement de vos candidatures'}
          </p>
        </div>

        <Button
          type="button"
          onClick={() => navigate('/emploi/offres')}
          leftIcon={<Briefcase className="w-4 h-4" />}
        >
          Voir les offres
        </Button>
      </div>

      {/* Statistiques */}
      {liste.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total',      value: stats.total,     color: 'text-gray-900 dark:text-white' },
            { label: 'En attente', value: stats.soumises,  color: 'text-blue-600 dark:text-blue-400' },
            { label: 'Entretien',  value: stats.entretien, color: 'text-primary-600 dark:text-primary-400' },
            { label: 'Acceptées',  value: stats.acceptees, color: 'text-green-600 dark:text-green-400' },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="bg-white dark:bg-gray-800 rounded-xl
                border border-gray-200 dark:border-gray-700 p-4 text-center"
            >
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filtres */}
      {liste.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filtreOptions.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFiltreStatut(opt.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors
                ${filtreStatut === opt.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-300'
                }`}
            >
              {opt.label}
              {opt.value !== 'tous' && (
                <span className="ml-1.5 opacity-70">
                  ({liste.filter(c => c.statut === opt.value).length})
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Liste */}
      {listeFiltree.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="w-12 h-12" />}
          title={
            filtreStatut === 'tous'
              ? 'Aucune candidature'
              : `Aucune candidature "${filtreOptions.find(f => f.value === filtreStatut)?.label}"`
          }
          description={
            filtreStatut === 'tous'
              ? "Vous n'avez pas encore postulé à une offre."
              : 'Aucune candidature ne correspond à ce filtre.'
          }
          action={
            filtreStatut === 'tous'
              ? { label: 'Explorer les offres', onClick: () => navigate('/emploi/offres') }
              : { label: 'Voir toutes',          onClick: () => setFiltreStatut('tous') }
          }
        />
      ) : (
        <div className="space-y-4">
          {listeFiltree.map(candidature => (
            <CandidatureCard
              key={candidature.id}
              candidature={candidature}
              onVoirOffre={offreId => navigate(`/emploi/offres/${offreId}`)}
              onRetirer={id => retirerMutation.mutate(id)}
              isRetirant={
                retirerMutation.isPending &&
                retirerMutation.variables === candidature.id
              }
            />
          ))}

          <p className="text-center text-sm text-gray-400 dark:text-gray-500 pt-2">
            {listeFiltree.length} candidature{listeFiltree.length > 1 ? 's' : ''}
            {' '}affichée{listeFiltree.length > 1 ? 's' : ''}
          </p>
        </div>
      )}

    </div>
  )
}

export default MesCandidatures