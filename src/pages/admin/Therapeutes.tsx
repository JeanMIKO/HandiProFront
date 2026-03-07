import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Stethoscope, CheckCircle, XCircle, Mail, Phone, Eye, Filter, AlertTriangle } from 'lucide-react'
import { userService } from '@/services/api/userService'
import { User, UserRole } from '@/types/user.types'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import Table from '@/components/common/Table'
import Badge from '@/components/common/Badge'
import Modal from '@/components/common/Modal'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { toast } from 'react-hot-toast'
import { formatDate } from '@/utils/helpers'

interface TherapeuteComplet extends User {
  profile?: any
}

interface TherapeutesResponse {
  results: TherapeuteComplet[]
  count: number
}

const Therapeutes: React.FC = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [selectedTherapeute, setSelectedTherapeute] = useState<TherapeuteComplet | null>(null)
  const [showModal, setShowModal] = useState(false)
  const pageSize = 10

  const { data, isLoading, error, refetch } = useQuery<TherapeutesResponse>({
    queryKey: ['admin-therapeutes', search, page, statusFilter],
    queryFn: async () => {
      // Construction des paramètres — alignés sur les champs Django réels
      const params: Record<string, any> = {
        role: UserRole.THERAPEUTE, // ex: 'therapeute'
        page,
        page_size: pageSize,
      }

      if (search.trim()) params.search = search.trim()

      // Le filtre est_valide est un booléen Django → envoyé en string 'true'/'false'
      if (statusFilter === 'valide') params.est_valide = true
      if (statusFilter === 'non_valide') params.est_valide = false

      // Log en développement pour vérifier les params envoyés
      if (process.env.NODE_ENV === 'development') {
        console.log('[Therapeutes] queryFn params:', params)
      }

      const response = await userService.searchUsers(params)

      if (process.env.NODE_ENV === 'development') {
        console.log('[Therapeutes] réponse API:', response)
      }

      // Normalisation de la réponse (tableau brut ou objet paginé DRF)
      const results: User[] = Array.isArray(response)
        ? response
        : Array.isArray(response?.results)
        ? response.results
        : []

      const count: number = response?.count ?? results.length

      return {
        results: results.map((user: User) => ({
          ...user,
          nom_complet: [user.prenom, user.nom].filter(Boolean).join(' ') || user.username,
        })),
        count,
      }
    },
    retry: 1,
    // Ré-initialise la page si search ou filtre changent
  })

  // Réinitialise la page quand les filtres changent
  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }
  const handleStatusChange = (value: string) => {
    setStatusFilter(value)
    setPage(1)
  }

  // ── Mutations ─────────────────────────────────────────────────────────────
  const validateMutation = useMutation({
    mutationFn: ({ id, est_valide }: { id: string; est_valide: boolean }) =>
      userService.validateUser(id, est_valide),
    onSuccess: (_, { est_valide }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-therapeutes'] })
      toast.success(est_valide ? 'Thérapeute validé avec succès' : 'Thérapeute invalidé')
    },
    onError: (error: any) => {
      console.error('[Therapeutes] validateMutation error:', error.response?.data || error)
      toast.error(error.response?.data?.message || error.response?.data?.detail || 'Erreur lors de la validation')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => userService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-therapeutes'] })
      toast.success('Thérapeute supprimé avec succès')
      setShowModal(false)
      setSelectedTherapeute(null)
    },
    onError: (error: any) => {
      console.error('[Therapeutes] deleteMutation error:', error.response?.data || error)
      toast.error(error.response?.data?.message || error.response?.data?.detail || 'Erreur lors de la suppression')
    },
  })

  const handleValidate = (userId: string, est_valide: boolean) => {
    const action = est_valide ? 'valider' : 'invalider'
    if (window.confirm(`Voulez-vous ${action} ce thérapeute ?`)) {
      validateMutation.mutate({ id: userId, est_valide })
    }
  }

  const handleDelete = (userId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce thérapeute ? Cette action est irréversible.')) {
      deleteMutation.mutate(userId)
    }
  }

  // ── Options filtres ───────────────────────────────────────────────────────
  const statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'valide', label: 'Validés' },
    { value: 'non_valide', label: 'À valider' },
  ]

  // ── Colonnes du tableau ───────────────────────────────────────────────────
  const columns = [
    {
      key: 'therapeute',
      header: 'Thérapeute',
      render: (item: TherapeuteComplet) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{item.nom_complet}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{item.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (item: TherapeuteComplet) => (
        <div className="space-y-1">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
            {item.telephone || 'Non renseigné'}
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Mail className="w-4 h-4 mr-2 flex-shrink-0" />
            {item.email}
          </div>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date inscription',
      render: (item: TherapeuteComplet) => (
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {item.date_inscription ? formatDate(item.date_inscription) : '—'}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      render: (item: TherapeuteComplet) => (
        <div className="space-y-1.5">
          <Badge variant={item.est_valide ? 'success' : 'warning'}>
            {item.est_valide ? 'Validé' : 'À valider'}
          </Badge>
          <Badge variant={item.est_actif ? 'success' : 'danger'}>
            {item.est_actif ? 'Actif' : 'Inactif'}
          </Badge>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right' as const,
      render: (item: TherapeuteComplet) => (
        <div className="flex items-center justify-end space-x-2">
          <Button
            variant="ghost"
            size="sm"
            title="Voir les détails"
            onClick={() => {
              setSelectedTherapeute(item)
              setShowModal(true)
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {!item.est_valide && (
            <Button
              variant="outline"
              size="sm"
              title="Valider ce thérapeute"
              onClick={() => handleValidate(item.id, true)}
              disabled={validateMutation.isPending}
            >
              <CheckCircle className="w-4 h-4 text-green-600" />
            </Button>
          )}
          {item.est_valide && (
            <Button
              variant="ghost"
              size="sm"
              title="Invalider ce thérapeute"
              onClick={() => handleValidate(item.id, false)}
              disabled={validateMutation.isPending}
            >
              <XCircle className="w-4 h-4 text-yellow-500" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  // ── Gardes ────────────────────────────────────────────────────────────────
  if (isLoading) return <LoadingSpinner fullScreen />

  if (error) {
    // Extraction du message d'erreur pour faciliter le diagnostic
    const err = error as any
    const status = err?.response?.status
    const detail =
      err?.response?.data?.detail ||
      err?.response?.data?.message ||
      err?.message ||
      'Erreur inconnue'

    return (
      <div className="max-w-lg mx-auto mt-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Erreur de chargement</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Impossible de charger la liste des thérapeutes.
        </p>

        {/* Détail technique visible en développement ou pour l'admin */}
        <div className="text-left bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-sm font-mono text-red-700 dark:text-red-300">
          {status && <div>HTTP {status}</div>}
          <div>{detail}</div>
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-2 text-xs opacity-70">
              Vérifiez : URL /api/auth/users/ · paramètre `role` · permissions admin
            </div>
          )}
        </div>

        <Button onClick={() => refetch()} className="mx-auto">
          Réessayer
        </Button>
      </div>
    )
  }

  const totalPages = Math.ceil((data?.count ?? 0) / pageSize)

  // ── Rendu principal ───────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Gestion des Thérapeutes
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Validez et gérez les thérapeutes partenaires
        </p>
      </div>

      {/* Table card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow">
        {/* Barre d'outils */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Liste des thérapeutes
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {data?.count ?? 0} thérapeute{(data?.count ?? 0) !== 1 ? 's' : ''} enregistré{(data?.count ?? 0) !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Select
                options={statusOptions}
                value={statusFilter}
                onChange={handleStatusChange}
                leftIcon={<Filter className="w-4 h-4" />}
                className="w-full sm:w-48"
              />
              <Input
                placeholder="Rechercher..."
                leftIcon={<Search className="w-4 h-4" />}
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full sm:w-64"
              />
            </div>
          </div>
        </div>

        {/* Contenu */}
        <div className="p-6">
          {data && data.results.length > 0 ? (
            <>
              <Table
                data={data.results}
                columns={columns}
                keyExtractor={(item) => item.id}
                striped
                hoverable
              />

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Précédent
                  </Button>
                  <span className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400">
                    Page {page} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= totalPages}
                  >
                    Suivant
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              title="Aucun thérapeute trouvé"
              description={
                search || statusFilter
                  ? 'Aucun thérapeute ne correspond à vos critères de recherche.'
                  : 'Aucun thérapeute enregistré pour le moment.'
              }
              icon={<Stethoscope className="w-12 h-12" />}
              action={
                (search || statusFilter)
                  ? {
                      label: 'Réinitialiser les filtres',
                      onClick: () => { setSearch(''); setStatusFilter(''); setPage(1) },
                    }
                  : undefined
              }
            />
          )}
        </div>
      </div>

      {/* ── Modal de détails ───────────────────────────────────────────────── */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedTherapeute(null) }}
        title="Détails du thérapeute"
        size="lg"
      >
        {selectedTherapeute && (
          <div className="space-y-6">
            {/* Avatar + nom */}
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
                <Stethoscope className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedTherapeute.nom_complet}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Thérapeute{selectedTherapeute.date_inscription ? ` • Inscrit le ${formatDate(selectedTherapeute.date_inscription)}` : ''}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Informations */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Informations personnelles
                  </h4>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-xs text-gray-500 dark:text-gray-400">Email</dt>
                      <dd className="flex items-center text-sm text-gray-900 dark:text-white mt-0.5">
                        <Mail className="w-4 h-4 mr-2 text-gray-400" />
                        {selectedTherapeute.email}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-gray-500 dark:text-gray-400">Téléphone</dt>
                      <dd className="flex items-center text-sm text-gray-900 dark:text-white mt-0.5">
                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                        {selectedTherapeute.telephone || 'Non renseigné'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-gray-500 dark:text-gray-400">Adresse</dt>
                      <dd className="text-sm text-gray-900 dark:text-white mt-0.5">
                        {selectedTherapeute.adresse || 'Non renseignée'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-gray-500 dark:text-gray-400">Ville / Pays</dt>
                      <dd className="text-sm text-gray-900 dark:text-white mt-0.5">
                        {[selectedTherapeute.ville, selectedTherapeute.pays].filter(Boolean).join(', ') || 'Non renseigné'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Statut du compte
                  </h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={selectedTherapeute.est_valide ? 'success' : 'warning'} dot>
                      {selectedTherapeute.est_valide ? 'Validé' : 'À valider'}
                    </Badge>
                    <Badge variant={selectedTherapeute.est_actif ? 'success' : 'danger'} dot>
                      {selectedTherapeute.est_actif ? 'Actif' : 'Inactif'}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Actions administratives
                </h4>
                <div className="space-y-2">
                  {!selectedTherapeute.est_valide ? (
                    <Button
                      onClick={() => { handleValidate(selectedTherapeute.id, true); setShowModal(false) }}
                      disabled={validateMutation.isPending}
                      className="w-full"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Valider le compte
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => { handleValidate(selectedTherapeute.id, false); setShowModal(false) }}
                      disabled={validateMutation.isPending}
                      className="w-full"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Invalider le compte
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    onClick={() => handleDelete(selectedTherapeute.id)}
                    disabled={deleteMutation.isPending}
                    className="w-full"
                  >
                    Supprimer le compte
                  </Button>
                </div>
              </div>
            </div>

            {/* Infos techniques */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Informations techniques
              </h4>
              <div className="text-sm text-gray-500 dark:text-gray-400 grid grid-cols-2 gap-x-4 gap-y-1">
                <span>ID :</span><span className="font-mono text-xs">{selectedTherapeute.id}</span>
                <span>Username :</span><span>{selectedTherapeute.username}</span>
                <span>Naissance :</span><span>{selectedTherapeute.date_naissance || '—'}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Therapeutes