import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, UserX, UserCheck, Eye, Mail, Phone, Calendar } from 'lucide-react'
import { userService } from '@/services/api/userService'
import { User, UserRole } from '@/types/user.types'
import { Card, CardContent } from '@/components/common/Card'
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

const Users: React.FC = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [page, setPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showModal, setShowModal] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['users', search, roleFilter, statusFilter, page],
    queryFn: () => userService.searchUsers({
      search,
      role: roleFilter || undefined,
      is_active: statusFilter === 'active' ? true : statusFilter === 'inactive' ? false : undefined,
      page
    })
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) => 
      userService.updateUserStatus(id, is_active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('Statut utilisateur mis à jour')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
    }
  })

  const validateUserMutation = useMutation({
    mutationFn: ({ id, est_valide }: { id: string; est_valide: boolean }) => 
      userService.validateUser(id, est_valide),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('Validation mise à jour')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la validation')
    }
  })

  const handleUpdateStatus = (id: string, is_active: boolean) => {
    if (window.confirm(`Voulez-vous ${is_active ? 'activer' : 'désactiver'} cet utilisateur ?`)) {
      updateStatusMutation.mutate({ id, is_active })
    }
  }

  const handleValidateUser = (id: string, est_valide: boolean) => {
    if (window.confirm(`Voulez-vous ${est_valide ? 'valider' : 'invalider'} cet utilisateur ?`)) {
      validateUserMutation.mutate({ id, est_valide })
    }
  }

  const columns = [
    {
      key: 'nom_complet',
      header: 'Utilisateur',
      render: (user: User) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
            <span className="text-white font-bold">
              {user.prenom?.[0] || user.username?.[0] || 'U'}
            </span>
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">
              {user.nom_complet || user.username}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {user.email}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      header: 'Rôle',
      render: (user: User) => {
        const roleColors: Record<UserRole, string> = {
          [UserRole.ADMIN]: 'danger',
          [UserRole.PATIENT]: 'primary',
          [UserRole.THERAPEUTE]: 'success',
          [UserRole.ENTREPRISE]: 'warning'
        }
        return (
          <Badge variant={roleColors[user.role] as any} dot>
            {user.role_display}
          </Badge>
        )
      }
    },
    {
      key: 'status',
      header: 'Statut',
      render: (user: User) => (
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Badge variant={user.est_valide ? 'success' : 'warning'} dot>
              {user.est_valide ? 'Validé' : 'À valider'}
            </Badge>
            <Badge variant={user.est_actif ? 'success' : 'danger'} dot>
              {user.est_actif ? 'Actif' : 'Inactif'}
            </Badge>
          </div>
          {user.date_inscription && (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Inscrit le {formatDate(user.date_inscription)}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right' as const,
      render: (user: User) => (
        <div className="flex items-center justify-end space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedUser(user)
              setShowModal(true)
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {!user.est_valide && user.role !== UserRole.PATIENT && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleValidateUser(user.id, true)}
            >
              <UserCheck className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleUpdateStatus(user.id, !user.est_actif)}
          >
            {user.est_actif ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
          </Button>
        </div>
      )
    }
  ]

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <EmptyState
        title="Erreur de chargement"
        description="Impossible de charger la liste des utilisateurs"
        icon={<UserX className="w-12 h-12" />}
        action={{
          label: 'Réessayer',
          onClick: () => window.location.reload()
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Gestion des Utilisateurs
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez tous les utilisateurs de la plateforme HandiPro
        </p>
      </div>

      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
              <Input
                placeholder="Rechercher par nom, email..."
                leftIcon={<Search className="w-5 h-5" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select
              placeholder="Filtrer par rôle"
              options={[
                { value: '', label: 'Tous les rôles' },
                { value: UserRole.PATIENT, label: 'Patients' },
                { value: UserRole.THERAPEUTE, label: 'Thérapeutes' },
                { value: UserRole.ENTREPRISE, label: 'Entreprises' },
                { value: UserRole.ADMIN, label: 'Administrateurs' }
              ]}
              value={roleFilter}
              onChange={setRoleFilter}
            />
            <Select
              placeholder="Statut"
              options={[
                { value: '', label: 'Tous les statuts' },
                { value: 'active', label: 'Actifs' },
                { value: 'inactive', label: 'Inactifs' }
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>

          {data && data.results && data.results.length > 0 ? (
            <Table
              data={data.results}
              columns={columns}
              keyExtractor={(user) => user.id}
              pagination={{
                currentPage: page,
                totalPages: Math.ceil(data.count / 20),
                onPageChange: setPage,
                totalItems: data.count
              }}
              striped
              hoverable
            />
          ) : (
            <EmptyState
              title="Aucun utilisateur trouvé"
              description="Aucun utilisateur ne correspond à vos critères de recherche"
              icon={<UserX className="w-12 h-12" />}
            />
          )}
        </CardContent>
      </Card>

      {/* Modal de détails */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Détails de l'utilisateur"
        size="lg"
      >
        {selectedUser && (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <span className="text-white text-2xl font-bold">
                  {selectedUser.prenom?.[0] || selectedUser.username?.[0] || 'U'}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {selectedUser.nom_complet || selectedUser.username}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{selectedUser.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Informations personnelles
                </h4>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Email</dt>
                    <dd className="flex items-center text-sm text-gray-900 dark:text-white">
                      <Mail className="w-4 h-4 mr-2" />
                      {selectedUser.email}
                    </dd>
                  </div>
                  {selectedUser.telephone && (
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Téléphone</dt>
                      <dd className="flex items-center text-sm text-gray-900 dark:text-white">
                        <Phone className="w-4 h-4 mr-2" />
                        {selectedUser.telephone}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">Date d'inscription</dt>
                    <dd className="flex items-center text-sm text-gray-900 dark:text-white">
                      <Calendar className="w-4 h-4 mr-2" />
                      {formatDate(selectedUser.date_inscription)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Statut du compte
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Rôle</span>
                    <Badge variant={
                      selectedUser.role === UserRole.ADMIN ? 'danger' :
                      selectedUser.role === UserRole.THERAPEUTE ? 'success' :
                      selectedUser.role === UserRole.ENTREPRISE ? 'warning' : 'primary'
                    }>
                      {selectedUser.role_display}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Validation</span>
                    <Badge variant={selectedUser.est_valide ? 'success' : 'warning'}>
                      {selectedUser.est_valide ? 'Validé' : 'À valider'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Activité</span>
                    <Badge variant={selectedUser.est_actif ? 'success' : 'danger'}>
                      {selectedUser.est_actif ? 'Actif' : 'Inactif'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => handleUpdateStatus(selectedUser.id, !selectedUser.est_actif)}
              >
                {selectedUser.est_actif ? 'Désactiver' : 'Activer'}
              </Button>
              {!selectedUser.est_valide && selectedUser.role !== UserRole.PATIENT && (
                <Button
                  onClick={() => {
                    handleValidateUser(selectedUser.id, true)
                    setShowModal(false)
                  }}
                >
                  <UserCheck className="w-4 h-4 mr-2" />
                  Valider le compte
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Users