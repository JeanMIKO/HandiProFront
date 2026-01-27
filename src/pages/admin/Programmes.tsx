import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Activity, Eye, Edit, Trash2, Users, Target} from 'lucide-react'
import { reeducationService } from '@/services/api/reeducationService'
import { ProgrammeReeducation } from '@/types/reeducation.types'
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

const Programmes: React.FC = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [niveauFilter, setNiveauFilter] = useState('')
  const [handicapFilter, setHandicapFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selectedProgramme, setSelectedProgramme] = useState<ProgrammeReeducation | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['programmes', search, niveauFilter, handicapFilter, page],
    queryFn: () => reeducationService.getProgrammes({
      search,
      niveau: niveauFilter || undefined,
      handicap: handicapFilter || undefined,
      page,
      page_size: 20
    })
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reeducationService.deleteProgramme(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programmes'] })
      toast.success('Programme supprimé avec succès')
      setShowDeleteModal(false)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression')
    }
  })

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce programme ? Cette action est irréversible.')) {
      deleteMutation.mutate(id)
    }
  }

  const niveauOptions = [
    { value: '', label: 'Tous les niveaux' },
    { value: 'debutant', label: 'Débutant' },
    { value: 'intermediaire', label: 'Intermédiaire' },
    { value: 'avance', label: 'Avancé' }
  ]

  const handicapOptions = [
    { value: '', label: 'Tous les handicaps' },
    { value: 'moteur', label: 'Handicap moteur' },
    { value: 'visuel', label: 'Handicap visuel' },
    { value: 'auditif', label: 'Handicap auditif' },
    { value: 'mental', label: 'Handicap mental' },
    { value: 'multiple', label: 'Handicap multiple' }
  ]

  const columns = [
    {
      key: 'programme',
      header: 'Programme',
      render: (programme: ProgrammeReeducation) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">
              {programme.titre}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Créé par {programme.createur_nom}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'details',
      header: 'Détails',
      render: (programme: ProgrammeReeducation) => (
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Badge variant={
              programme.niveau_difficulte === 'debutant' ? 'primary' :
              programme.niveau_difficulte === 'intermediaire' ? 'warning' : 'danger'
            }>
              {programme.niveau_difficulte_display}
            </Badge>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {programme.duree_estimee_semaines} semaines
            </span>
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {programme.exercices_count} exercices
          </div>
        </div>
      )
    },
    {
      key: 'statistiques',
      header: 'Statistiques',
      render: (programme: ProgrammeReeducation) => (
        <div className="flex items-center space-x-4">
          <div className="text-center">
            <div className="font-bold text-gray-900 dark:text-white">
              {programme.nombre_attributions}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Attributions
            </div>
          </div>
          <div className="text-center">
            <div className="font-bold text-gray-900 dark:text-white">
              {programme.nombre_vues}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Vues
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Statut',
      render: (programme: ProgrammeReeducation) => (
        <Badge variant={programme.est_public ? 'success' : 'warning'} dot>
          {programme.est_public ? 'Public' : 'Privé'}
        </Badge>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right' as const,
      render: (programme: ProgrammeReeducation) => (
        <div className="flex items-center justify-end space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedProgramme(programme)
              setShowModal(true)
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(`/reeducation/programmes/${programme.id}`, '_blank')}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDelete(programme.id)}
          >
            <Trash2 className="w-4 h-4" />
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
        description="Impossible de charger la liste des programmes"
        icon={<Activity className="w-12 h-12" />}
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
          Gestion des Programmes
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez tous les programmes de rééducation de la plateforme
        </p>
      </div>

      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
              <Input
                placeholder="Rechercher un programme..."
                leftIcon={<Search className="w-5 h-5" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select
              placeholder="Niveau de difficulté"
              options={niveauOptions}
              value={niveauFilter}
              onChange={setNiveauFilter}
            />
            <Select
              placeholder="Handicap cible"
              options={handicapOptions}
              value={handicapFilter}
              onChange={setHandicapFilter}
            />
          </div>

          {data && data.results && data.results.length > 0 ? (
            <Table
              data={data.results}
              columns={columns}
              keyExtractor={(programme) => programme.id}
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
              title="Aucun programme trouvé"
              description="Aucun programme ne correspond à vos critères de recherche"
              icon={<Activity className="w-12 h-12" />}
            />
          )}
        </CardContent>
      </Card>

      {/* Modal de détails */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Détails du programme"
        size="xl"
      >
        {selectedProgramme && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Activity className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {selectedProgramme.titre}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Créé par {selectedProgramme.createur_nom}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {selectedProgramme.duree_estimee_semaines}
                  <span className="text-sm text-gray-500 dark:text-gray-400"> semaines</span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Durée estimée</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Informations générales
                  </h4>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Niveau de difficulté</dt>
                      <dd>
                        <Badge variant={
                          selectedProgramme.niveau_difficulte === 'debutant' ? 'primary' :
                          selectedProgramme.niveau_difficulte === 'intermediaire' ? 'warning' : 'danger'
                        }>
                          {selectedProgramme.niveau_difficulte_display}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Handicaps cibles</dt>
                      <dd>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedProgramme.handicaps_cibles && selectedProgramme.handicaps_cibles.length > 0 ? (
                            selectedProgramme.handicaps_cibles.map((handicap, index) => (
                              <Badge key={index} variant="primary">
                                {handicap}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-gray-500 dark:text-gray-400 italic">
                              Aucun handicap spécifié
                            </span>
                          )}
                        </div>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Statut</dt>
                      <dd>
                        <Badge variant={selectedProgramme.est_public ? 'success' : 'warning'} dot>
                          {selectedProgramme.est_public ? 'Public' : 'Privé'}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Date de création</dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {formatDate(selectedProgramme.date_creation)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Objectifs
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 whitespace-pre-line">
                    {selectedProgramme.objectifs}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Statistiques
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <div className="flex items-center">
                        <Users className="w-8 h-8 text-purple-500 mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {selectedProgramme.nombre_attributions}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Attributions
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <div className="flex items-center">
                        <Eye className="w-8 h-8 text-blue-500 mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {selectedProgramme.nombre_vues}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Vues
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <div className="flex items-center">
                        <Activity className="w-8 h-8 text-green-500 mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {selectedProgramme.exercices_count}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Exercices
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <div className="flex items-center">
                        <Target className="w-8 h-8 text-red-500 mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {selectedProgramme.duree_estimee_semaines}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Semaines
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedProgramme.description}
                  </p>
                </div>
              </div>
            </div>

            {selectedProgramme.exercices && selectedProgramme.exercices.length > 0 && (
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                  Exercices ({selectedProgramme.exercices.length})
                </h4>
                <div className="space-y-3">
                  {selectedProgramme.exercices.map((exercice, index) => (
                    <div key={exercice.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                            {index + 1}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {exercice.titre}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {exercice.type_exercice_display} • {exercice.duree_estimee_minutes} min
                          </div>
                        </div>
                      </div>
                      <Badge variant={exercice.est_valide ? 'success' : 'warning'} dot>
                        {exercice.est_valide ? 'Validé' : 'À valider'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => window.open(`/reeducation/programmes/${selectedProgramme.id}`, '_blank')}
              >
                <Edit className="w-4 h-4 mr-2" />
                Modifier
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setShowModal(false)
                  handleDelete(selectedProgramme.id)
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Supprimer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Programmes