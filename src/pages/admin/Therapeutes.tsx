import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Search, Filter, UserCheck, UserX, Eye, 
  Mail, Phone, Calendar, Shield, CheckCircle, 
  XCircle, MoreVertical, AlertCircle
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { userService } from '@/services/api/userService'
import { User, UserRole } from '@/types/user.types'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Table from '@/components/common/Table'
import Modal from '@/components/common/Modal'
import Badge from '@/components/common/Badge'
import Card from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { toast } from 'react-hot-toast'
import { formatDate } from '@/utils/helpers'

interface TherapeuteFilters {
  search: string
  est_valide: string
  specialite: string
  page: number
}

const Therapeutes: React.FC = () => {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [filters, setFilters] = useState<TherapeuteFilters>({
    search: '',
    est_valide: '',
    specialite: '',
    page: 1,
  })
  const [selectedTherapeute, setSelectedTherapeute] = useState<User | null>(null)
  const [showValidationModal, setShowValidationModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  // Fetch thérapeutes
  const { data: therapeutesData, isLoading } = useQuery({
    queryKey: ['admin-therapeutes', filters],
    queryFn: () => userService.searchUsers({
      search: filters.search || undefined,
      role: UserRole.THERAPEUTE,
      page: filters.page,
    }),
  })

  // Validation mutation
  const validationMutation = useMutation({
    mutationFn: ({ id, est_valide }: { id: string; est_valide: boolean }) =>
      userService.validateUser(id, est_valide),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-therapeutes'])
      toast.success('Statut mis à jour avec succès')
      setShowValidationModal(false)
      setSelectedTherapeute(null)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la validation')
    },
  })

  // Activate/deactivate mutation
  const statusMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      userService.updateUserStatus(id, is_active),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-therapeutes'])
      toast.success('Statut modifié avec succès')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la modification')
    },
  })

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))
  }

  const handleFilterChange = (key: keyof TherapeutesFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }))
  }

  const handleValidate = (therapeute: User, est_valide: boolean) => {
    setSelectedTherapeute(therapeute)
    validationMutation.mutate({ id: therapeute.id, est_valide })
  }

  const handleToggleStatus = (therapeute: User) => {
    statusMutation.mutate({ 
      id: therapeute.id, 
      is_active: !therapeute.est_actif 
    })
  }

  const columns = [
    {
      key: 'nom_complet',
      header: 'Thérapeute',
      render: (item: User) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
            <span className="text-white font-bold">
              {item.nom_complet?.[0] || item.username?.[0] || 'T'}
            </span>
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">
              {item.nom_complet || item.username}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {item.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'telephone',
      header: 'Contact',
      render: (item: User) => (
        <div>
          <div className="flex items-center space-x-2 text-sm">
            <Phone className="w-4 h-4" />
            <span>{item.telephone || 'Non renseigné'}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <Mail className="w-4 h-4" />
            <span>{item.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'date_inscription',
      header: 'Inscription',
      render: (item: User) => (
        <div className="text-sm">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(item.date_inscription)}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      render: (item: User) => (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Badge 
              variant={item.est_valide ? 'success' : 'warning'} 
              dot
            >
              {item.est_valide ? 'Validé' : 'En attente'}
            </Badge>
            <Badge 
              variant={item.est_actif ? 'success' : 'danger'} 
              dot
            >
              {item.est_actif ? 'Actif' : 'Inactif'}
            </Badge>
          </div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right' as const,
      render: (item: User) => (
        <div className="flex items-center justify-end space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedTherapeute(item)
              setShowDetailsModal(true)
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {!item.est_valide && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleValidate(item, true)}
              loading={validationMutation.isLoading}
            >
              <UserCheck className="w-4 h-4" />
              Valider
            </Button>
          )}
          <Button
            variant={item.est_actif ? 'danger' : 'success'}
            size="sm"
            onClick={() => handleToggleStatus(item)}
            loading={statusMutation.isLoading}
          >
            {item.est_actif ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
            {item.est_actif ? 'Désactiver' : 'Activer'}
          </Button>
        </div>
      ),
    },
  ]

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  const therapeutes = therapeutesData?.results || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Gestion des Thérapeutes
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez les comptes thérapeutes et leurs validations
        </p>
      </div>

      {/* Filtres */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Input
              placeholder="Rechercher un thérapeute..."
              leftIcon={<Search className="w-5 h-5" />}
              value={filters.search}
              onChange={handleSearch}
            />
          </div>
          <div>
            <select
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
              value={filters.est_valide}
              onChange={(e) => handleFilterChange('est_valide', e.target.value)}
            >
              <option value="">Tous les statuts</option>
              <option value="true">Validés</option>
              <option value="false">En attente</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" leftIcon={<Filter className="w-4 h-4" />}>
              Plus de filtres
            </Button>
          </div>
        </div>
      </Card>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {therapeutesData?.count || 0}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <UserCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Validés</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {therapeutes.filter(t => t.est_valide).length}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">En attente</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {therapeutes.filter(t => !t.est_valide).length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Tableau */}
      <Card className="overflow-hidden">
        {therapeutes.length > 0 ? (
          <Table
            data={therapeutes}
            columns={columns}
            keyExtractor={(item) => item.id}
            pagination={
              therapeutesData?.count
                ? {
                    currentPage: filters.page,
                    totalPages: Math.ceil((therapeutesData.count || 0) / 10),
                    onPageChange: (page) => setFilters(prev => ({ ...prev, page })),
                    totalItems: therapeutesData.count,
                  }
                : undefined
            }
          />
        ) : (
          <EmptyState
            title="Aucun thérapeute trouvé"
            description="Aucun thérapeute ne correspond à vos critères de recherche."
            icon={<UserCheck className="w-12 h-12" />}
          />
        )}
      </Card>

      {/* Modal de validation */}
      <Modal
        isOpen={showValidationModal}
        onClose={() => setShowValidationModal(false)}
        title="Confirmer la validation"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Êtes-vous sûr de vouloir valider ce thérapeute ? Cette action permettra au thérapeute d'accéder à toutes les fonctionnalités de la plateforme.
          </p>
          {selectedTherapeute && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">
                    {selectedTherapeute.nom_complet?.[0] || selectedTherapeute.username?.[0] || 'T'}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {selectedTherapeute.nom_complet || selectedTherapeute.username}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedTherapeute.email}
                  </p>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowValidationModal(false)}
            >
              Annuler
            </Button>
            <Button
              variant="primary"
              onClick={() => selectedTherapeute && handleValidate(selectedTherapeute, true)}
              loading={validationMutation.isLoading}
            >
              Confirmer la validation
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de détails */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Détails du thérapeute"
        size="lg"
      >
        {selectedTherapeute && (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <span className="text-white font-bold text-xl">
                  {selectedTherapeute.nom_complet?.[0] || selectedTherapeute.username?.[0] || 'T'}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {selectedTherapeute.nom_complet || selectedTherapeute.username}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {selectedTherapeute.email}
                </p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge variant="primary" dot>
                    {selectedTherapeute.role_display}
                  </Badge>
                  <Badge variant={selectedTherapeute.est_valide ? 'success' : 'warning'} dot>
                    {selectedTherapeute.est_valide ? 'Validé' : 'En attente'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Informations de contact
                </h4>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Email</dt>
                    <dd className="text-sm">{selectedTherapeute.email}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Téléphone</dt>
                    <dd className="text-sm">{selectedTherapeute.telephone || 'Non renseigné'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Date d'inscription</dt>
                    <dd className="text-sm">{formatDate(selectedTherapeute.date_inscription)}</dd>
                  </div>
                </dl>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Informations complémentaires
                </h4>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Adresse</dt>
                    <dd className="text-sm">{selectedTherapeute.adresse || 'Non renseignée'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Ville/Pays</dt>
                    <dd className="text-sm">
                      {selectedTherapeute.ville ? `${selectedTherapeute.ville}, ${selectedTherapeute.pays}` : selectedTherapeute.pays}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Date de naissance</dt>
                    <dd className="text-sm">
                      {selectedTherapeute.date_naissance ? formatDate(selectedTherapeute.date_naissance) : 'Non renseignée'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Actions
              </h4>
              <div className="flex space-x-2">
                {!selectedTherapeute.est_valide && (
                  <Button
                    variant="primary"
                    onClick={() => handleValidate(selectedTherapeute, true)}
                    loading={validationMutation.isLoading}
                  >
                    <UserCheck className="w-4 h-4 mr-2" />
                    Valider le compte
                  </Button>
                )}
                <Button
                  variant={selectedTherapeute.est_actif ? 'danger' : 'success'}
                  onClick={() => handleToggleStatus(selectedTherapeute)}
                  loading={statusMutation.isLoading}
                >
                  {selectedTherapeute.est_actif ? (
                    <>
                      <UserX className="w-4 h-4 mr-2" />
                      Désactiver le compte
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-4 h-4 mr-2" />
                      Activer le compte
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Therapeutes