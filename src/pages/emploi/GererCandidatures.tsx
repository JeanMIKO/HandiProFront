import React, { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Search, Download, Mail, Phone,
  Calendar, CheckCircle, XCircle, Clock, Eye,
  MessageSquare, User, AlertCircle,
} from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

import { useAuth } from '@/hooks/useAuth'
import { usePermissions } from '@/hooks/usePermissions'
import { emploiService } from '@/services/api/emploiService'
import { apiClient } from '@/services/api/apiClient'
import { Card, CardContent } from '@/components/common/Card'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import Table from '@/components/common/Table'
import Modal from '@/components/common/Modal'
import Textarea from '@/components/common/Textarea'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import Badge from '@/components/common/Badge'
import { toast } from 'react-hot-toast'


type StatutCandidature = 'soumise' | 'examinee' | 'entretien' | 'acceptee' | 'refusee' | 'retiree'

interface CandidatureEntreprise {
  id:                   string
  offre:                string | { id: string; titre_poste: string; [key: string]: any }
  offre_titre?:         string
  professionnel:        string  
  professionnel_nom?:   string
  professionnel_details?: {
    email?:     string
    telephone?: string
  }
  date_candidature:     string
  lettre_motivation:    string
  cv_joint:             string | null
  autres_documents:     any[]
  statut:               StatutCandidature
  statut_display?:      string
  score_matching:       number | null
  feedback_recruteur:   string
  date_feedback:        string | null
  date_entretien:       string | null
  date_decision:        string | null
}


const normaliserReponse = (data: any): any[] => {
  if (Array.isArray(data))                          return data
  if (data && Array.isArray(data.results))          return data.results
  if (data && Array.isArray(data.candidatures))     return data.candidatures
  return []
}

const getOffreTitre = (c: CandidatureEntreprise): string => {
  if (c.offre_titre) return c.offre_titre
  if (typeof c.offre === 'object' && c.offre) return c.offre.titre_poste ?? '—'
  return '—'
}

const getOffreId = (c: CandidatureEntreprise): string =>
  typeof c.offre === 'object' && c.offre ? c.offre.id : String(c.offre)


const statutLabel: Record<string, string> = {
  soumise:   'Soumise',
  examinee:  'Examinée',
  entretien: 'Entretien',
  acceptee:  'Acceptée',
  refusee:   'Refusée',
  retiree:   'Retirée',
}

const statutBadge: Record<string, 'default' | 'warning' | 'info' | 'success' | 'danger'> = {
  soumise:   'default',
  examinee:  'warning',
  entretien: 'info',
  acceptee:  'success',
  refusee:   'danger',
  retiree:   'default',
}

const statutIcon: Record<string, React.ReactNode> = {
  soumise:   <Clock className="w-4 h-4" />,
  examinee:  <Clock className="w-4 h-4" />,
  entretien: <Calendar className="w-4 h-4" />,
  acceptee:  <CheckCircle className="w-4 h-4" />,
  refusee:   <XCircle className="w-4 h-4" />,
  retiree:   <XCircle className="w-4 h-4" />,
}

const StatutBadge: React.FC<{ statut: string; display?: string }> = ({ statut, display }) => (
  <Badge variant={statutBadge[statut] ?? 'default'} className="inline-flex items-center gap-1.5">
    {statutIcon[statut] ?? <Clock className="w-4 h-4" />}
    {display ?? statutLabel[statut] ?? statut}
  </Badge>
)


const GererCandidatures: React.FC = () => {
  const { user }        = useAuth()
  const { isEntreprise } = usePermissions()
  const queryClient     = useQueryClient()

  const [selectedCandidature, setSelectedCandidature] = useState<CandidatureEntreprise | null>(null)
  const [showDetailModal,   setShowDetailModal]   = useState(false)
  const [showFeedbackModal, setShowFeedbackModal] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [nouveauStatut, setNouveauStatut] = useState('')

  const [filters, setFilters] = useState({ search: '', statut: '', offreId: '' })

  
  const { data: rawOffres } = useQuery({
    queryKey: ['mes-offres-entreprise', user?.id],
    queryFn:  () => apiClient.get('/api/emploi/offres/'),
    enabled:  !!user && isEntreprise(),
    select:   normaliserReponse,
  })
  const offres: any[] = Array.isArray(rawOffres) ? rawOffres : []

  
  const {
    data: rawCandidatures,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['candidatures-entreprise', user?.id],
    queryFn:  () => apiClient.get('/api/emploi/candidatures/'),
    enabled:  !!user && isEntreprise(),
    select: (data) => {
      console.log('[GererCandidatures] réponse brute:', data)
      return normaliserReponse(data)
    },
  })

  const candidatures: CandidatureEntreprise[] = Array.isArray(rawCandidatures) ? rawCandidatures : []

  console.log('[GererCandidatures] candidatures normalisées:', candidatures.length)

  
  const filteredCandidatures = useMemo(() => {
    return candidatures.filter(c => {
      // Filtre statut
      if (filters.statut && c.statut !== filters.statut) return false

      // Filtre offre spécifique
      if (filters.offreId && getOffreId(c) !== filters.offreId) return false

      // Filtre recherche texte
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const matchNom   = (c.professionnel_nom ?? '').toLowerCase().includes(q)
        const matchOffre = getOffreTitre(c).toLowerCase().includes(q)
        if (!matchNom && !matchOffre) return false
      }

      return true
    })
  }, [candidatures, filters])

  
  const updateStatutMutation = useMutation({
    mutationFn: ({ id, statut, feedback }: { id: string; statut: string; feedback?: string }) =>
      apiClient.post(`/api/emploi/candidatures/${id}/changer_statut/`, {
        statut,
        feedback: feedback ?? '',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidatures-entreprise'] })
      toast.success('Statut mis à jour avec succès')
      setShowFeedbackModal(false)
      setShowDetailModal(false)
      setFeedback('')
      setNouveauStatut('')
    },
    onError: (error: any) => {
      const data = error.response?.data
      if (data && typeof data === 'object') {
        const firstValue = Object.values(data)[0]
        if (Array.isArray(firstValue)) toast.error(firstValue[0] as string)
        else if (typeof firstValue === 'string') toast.error(firstValue)
        else toast.error('Erreur lors de la mise à jour')
      } else {
        toast.error('Erreur lors de la mise à jour')
      }
      console.error('Erreur update statut:', error.response?.data || error)
    },
  })

  const handleUpdateStatut = () => {
    if (!selectedCandidature || !nouveauStatut) {
      toast.error('Veuillez sélectionner un statut')
      return
    }
    updateStatutMutation.mutate({
      id:       selectedCandidature.id,
      statut:   nouveauStatut,
      feedback: feedback || undefined,
    })
  }


  const columns = [
    {
      key: 'candidat',
      header: 'Candidat',
      render: (item: CandidatureEntreprise) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500
            flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-medium">
              {(item.professionnel_nom ?? '?').charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">
              {item.professionnel_nom || 'Candidat inconnu'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {item.score_matching !== null && item.score_matching !== undefined
                ? `Matching : ${item.score_matching}%`
                : 'Score N/A'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'offre',
      header: 'Offre',
      render: (item: CandidatureEntreprise) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">
            {getOffreTitre(item)}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {item.date_candidature
              ? format(new Date(item.date_candidature), 'dd/MM/yyyy', { locale: fr })
              : '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'statut',
      header: 'Statut',
      render: (item: CandidatureEntreprise) => (
        <StatutBadge statut={item.statut} display={item.statut_display} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item: CandidatureEntreprise) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => { setSelectedCandidature(item); setShowDetailModal(true) }}
            leftIcon={<Eye className="w-4 h-4" />}
          >
            Voir
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSelectedCandidature(item)
              setNouveauStatut(item.statut)
              setFeedback(item.feedback_recruteur || '')
              setShowFeedbackModal(true)
            }}
            leftIcon={<MessageSquare className="w-4 h-4" />}
            disabled={item.statut === 'retiree'}
          >
            Répondre
          </Button>
        </div>
      ),
    },
  ]

  // ─── Guards ───────────────────────────────────────────────────────────────

  if (!isEntreprise()) {
    return (
      <EmptyState
        title="Accès réservé"
        description="Cette fonctionnalité est réservée aux entreprises."
        icon={<XCircle className="w-12 h-12" />}
      />
    )
  }

  if (isLoading) return <LoadingSpinner />

  if (isError) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Impossible de charger les candidatures.
        </p>
        <Button
          onClick={() => queryClient.invalidateQueries({ queryKey: ['candidatures-entreprise'] })}
        >
          Réessayer
        </Button>
      </div>
    )
  }

  // ─── Rendu ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            Gestion des candidatures
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            {candidatures.length > 0
              ? `${candidatures.length} candidature${candidatures.length > 1 ? 's' : ''} reçue${candidatures.length > 1 ? 's' : ''}`
              : 'Consultez et gérez les candidatures pour vos offres'}
          </p>
        </div>
        <Button
          onClick={() => window.location.href = '/emploi/offres'}
          leftIcon={<Eye className="w-4 h-4" />}
        >
          Voir mes offres
        </Button>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              placeholder="Rechercher un candidat ou une offre..."
              leftIcon={<Search className="w-5 h-5" />}
              value={filters.search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFilters(prev => ({ ...prev, search: e.target.value }))
              }
            />

            <Select
              placeholder="Tous les statuts"
              options={[
                { value: '',          label: 'Tous les statuts' },
                { value: 'soumise',   label: 'Soumise' },
                { value: 'examinee',  label: 'Examinée' },
                { value: 'entretien', label: 'Entretien' },
                { value: 'acceptee',  label: 'Acceptée' },
                { value: 'refusee',   label: 'Refusée' },
              ]}
              value={filters.statut}
              onChange={value => setFilters(prev => ({ ...prev, statut: value }))}
            />

            <Select
              placeholder="Toutes les offres"
              options={[
                { value: '', label: 'Toutes les offres' },
                ...offres.map((o: any) => ({
                  value: o.id,
                  label: o.titre_poste,
                })),
              ]}
              value={filters.offreId}
              onChange={value => setFilters(prev => ({ ...prev, offreId: value }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Statistiques rapides */}
      {candidatures.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total',      value: candidatures.length,                                          color: 'text-gray-900 dark:text-white' },
            { label: 'Nouvelles',  value: candidatures.filter(c => c.statut === 'soumise').length,      color: 'text-blue-600 dark:text-blue-400' },
            { label: 'Entretien', value: candidatures.filter(c => c.statut === 'entretien').length,     color: 'text-primary-600 dark:text-primary-400' },
            { label: 'Acceptées', value: candidatures.filter(c => c.statut === 'acceptee').length,      color: 'text-green-600 dark:text-green-400' },
          ].map(({ label, value, color }) => (
            <div key={label}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200
                dark:border-gray-700 p-4 text-center">
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tableau */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow">
        <Table
          data={filteredCandidatures}
          columns={columns}
          keyExtractor={(item) => item.id}
          emptyMessage={
            filters.search || filters.statut || filters.offreId
              ? 'Aucune candidature ne correspond aux filtres'
              : 'Aucune candidature reçue pour le moment'
          }
          hoverable
          striped
        />
      </div>

      {/* ── Modal détail ──────────────────────────────────────────────────── */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Détail de la candidature"
        size="xl"
      >
        {selectedCandidature && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Candidat */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  Informations du candidat
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Nom complet</p>
                      <p className="font-medium">
                        {selectedCandidature.professionnel_nom || 'Non renseigné'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Email</p>
                      <p className="font-medium">
                        {selectedCandidature.professionnel_details?.email || 'Non disponible'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-gray-500 dark:text-gray-400">Téléphone</p>
                      <p className="font-medium">
                        {selectedCandidature.professionnel_details?.telephone || 'Non disponible'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Candidature */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">
                  Informations de la candidature
                </h4>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Poste</p>
                    <p className="font-medium">{getOffreTitre(selectedCandidature)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Date de candidature</p>
                    <p className="font-medium">
                      {selectedCandidature.date_candidature
                        ? format(new Date(selectedCandidature.date_candidature), 'dd MMMM yyyy HH:mm', { locale: fr })
                        : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400 mb-1">Score de matching</p>
                    <p className="font-medium">
                      {selectedCandidature.score_matching !== null
                        ? `${selectedCandidature.score_matching}%`
                        : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400 mb-1">Statut actuel</p>
                    <StatutBadge
                      statut={selectedCandidature.statut}
                      display={selectedCandidature.statut_display}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Lettre */}
            {selectedCandidature.lettre_motivation && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Lettre de motivation
                </h4>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-sm
                  text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                  {selectedCandidature.lettre_motivation}
                </div>
              </div>
            )}

            {/* Documents */}
            {(selectedCandidature.cv_joint || selectedCandidature.autres_documents?.length > 0) && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Documents joints
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedCandidature.cv_joint && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Download className="w-4 h-4" />}
                      onClick={() => window.open(selectedCandidature.cv_joint!, '_blank')}
                    >
                      Télécharger le CV
                    </Button>
                  )}
                  {selectedCandidature.autres_documents?.map((doc: string, i: number) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      leftIcon={<Download className="w-4 h-4" />}
                      onClick={() => window.open(doc, '_blank')}
                    >
                      Document {i + 1}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Feedback existant */}
            {selectedCandidature.feedback_recruteur && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Feedback envoyé
                </h4>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-sm
                  text-blue-800 dark:text-blue-300">
                  {selectedCandidature.feedback_recruteur}
                  {selectedCandidature.date_feedback && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                      Le {format(new Date(selectedCandidature.date_feedback), 'dd/MM/yyyy', { locale: fr })}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Bouton répondre depuis le modal détail */}
            <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-gray-700">
              <Button
                onClick={() => {
                  setNouveauStatut(selectedCandidature.statut)
                  setFeedback(selectedCandidature.feedback_recruteur || '')
                  setShowDetailModal(false)
                  setShowFeedbackModal(true)
                }}
                leftIcon={<MessageSquare className="w-4 h-4" />}
                disabled={selectedCandidature.statut === 'retiree'}
              >
                Répondre
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Modal réponse ─────────────────────────────────────────────────── */}
      <Modal
        isOpen={showFeedbackModal}
        onClose={() => {
          setShowFeedbackModal(false)
          setFeedback('')
          setNouveauStatut('')
        }}
        title={`Répondre — ${selectedCandidature?.professionnel_nom ?? ''}`}
      >
        <div className="space-y-5">
          <Select
            label="Nouveau statut *"
            options={[
              { value: 'examinee',  label: 'Examinée — en cours de traitement' },
              { value: 'entretien', label: 'Convocation entretien' },
              { value: 'acceptee',  label: 'Acceptée ✓' },
              { value: 'refusee',   label: 'Refusée ✗' },
            ]}
            value={nouveauStatut}
            onChange={setNouveauStatut}
          />

          <Textarea
            label="Message au candidat (optionnel)"
            placeholder="Expliquez votre décision ou donnez des informations complémentaires..."
            rows={4}
            value={feedback}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFeedback(e.target.value)}
            helperText="Ce message sera visible par le candidat"
          />

          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowFeedbackModal(false)
                setFeedback('')
                setNouveauStatut('')
              }}
              disabled={updateStatutMutation.isPending}
            >
              Annuler
            </Button>
            <Button
              onClick={handleUpdateStatut}
              loading={updateStatutMutation.isPending}
              disabled={!nouveauStatut || updateStatutMutation.isPending}
            >
              Envoyer la réponse
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  )
}

export default GererCandidatures