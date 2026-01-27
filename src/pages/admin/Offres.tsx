import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Briefcase, Eye, Trash2, Building, MapPin, Users,  CheckCircle,  } from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import { OffreEmploi } from '@/types/emploi.types'
import { Card, CardContent} from '@/components/common/Card'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import Table from '@/components/common/Table'
import Badge from '@/components/common/Badge'
import Modal from '@/components/common/Modal'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { toast } from 'react-hot-toast'
import { formatDate, formatRelativeTime } from '@/utils/helpers'

const Offres: React.FC = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [typeContratFilter, setTypeContratFilter] = useState('')
  const [niveauAdaptationFilter, setNiveauAdaptationFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selectedOffre, setSelectedOffre] = useState<OffreEmploi | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['offres', search, typeContratFilter, niveauAdaptationFilter, page],
    queryFn: () => emploiService.getOffres({
      search,
      type_contrat: typeContratFilter || undefined,
      niveau_adaptation: niveauAdaptationFilter || undefined,
      page,
      page_size: 20
    })
  })

  const validateMutation = useMutation({
    mutationFn: (id: string) => emploiService.validerOffre(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offres'] })
      toast.success('Offre validée avec succès')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la validation')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => emploiService.deleteOffre(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offres'] })
      toast.success('Offre supprimée avec succès')
      setShowDeleteModal(false)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression')
    }
  })

  const handleValidate = (id: string) => {
    if (window.confirm('Voulez-vous valider cette offre ?')) {
      validateMutation.mutate(id)
    }
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette offre ? Cette action est irréversible.')) {
      deleteMutation.mutate(id)
    }
  }

  const typeContratOptions = [
    { value: '', label: 'Tous les types' },
    { value: 'CDI', label: 'CDI' },
    { value: 'CDD', label: 'CDD' },
    { value: 'INTERIM', label: 'Intérim' },
    { value: 'STAGE', label: 'Stage' },
    { value: 'ALTERNANCE', label: 'Alternance' }
  ]

  const niveauAdaptationOptions = [
    { value: '', label: 'Tous les niveaux' },
    { value: 'faible', label: 'Faible adaptation' },
    { value: 'moyen', label: 'Adaptation moyenne' },
    { value: 'elevee', label: 'Haute adaptation' },
    { value: 'excellente', label: 'Excellente adaptation' }
  ]

  const columns = [
    {
      key: 'offre',
      header: 'Offre',
      render: (offre: OffreEmploi) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">
              {offre.titre_poste}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {offre.entreprise_details?.nom_entreprise || 'Entreprise non spécifiée'}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'details',
      header: 'Détails',
      render: (offre: OffreEmploi) => (
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Badge variant={
              offre.niveau_adaptation === 'faible' ? 'warning' :
              offre.niveau_adaptation === 'moyen' ? 'primary' :
              offre.niveau_adaptation === 'elevee' ? 'success' : 'danger'
            }>
              {offre.niveau_adaptation_display}
            </Badge>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {offre.type_contrat_display}
            </span>
          </div>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <MapPin className="w-4 h-4 mr-1" />
            {offre.localisation}
            {offre.tele_travail_possible && ' • Télétravail possible'}
          </div>
        </div>
      )
    },
    {
      key: 'statistiques',
      header: 'Statistiques',
      render: (offre: OffreEmploi) => (
        <div className="flex items-center space-x-4">
          <div className="text-center">
            <div className="font-bold text-gray-900 dark:text-white">
              {offre.nombre_candidatures}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Candidatures
            </div>
          </div>
          <div className="text-center">
            <div className="font-bold text-gray-900 dark:text-white">
              {offre.nombre_vues}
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
      render: (offre: OffreEmploi) => (
        <div className="space-y-1">
          <Badge variant={offre.est_valide ? 'success' : 'warning'} dot>
            {offre.est_valide ? 'Validée' : 'À valider'}
          </Badge>
          {offre.date_limite && (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {offre.est_expiree ? 'Expirée' : `Expire ${formatRelativeTime(offre.date_limite)}`}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right' as const,
      render: (offre: OffreEmploi) => (
        <div className="flex items-center justify-end space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedOffre(offre)
              setShowModal(true)
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {!offre.est_valide && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleValidate(offre.id)}
            >
              <CheckCircle className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDelete(offre.id)}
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
        description="Impossible de charger la liste des offres"
        icon={<Briefcase className="w-12 h-12" />}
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
          Gestion des Offres d'Emploi
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Validez et gérez les offres d'emploi publiées sur HandiPro
        </p>
      </div>

      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
              <Input
                placeholder="Rechercher une offre..."
                leftIcon={<Search className="w-5 h-5" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select
              placeholder="Type de contrat"
              options={typeContratOptions}
              value={typeContratFilter}
              onChange={setTypeContratFilter}
            />
            <Select
              placeholder="Niveau d'adaptation"
              options={niveauAdaptationOptions}
              value={niveauAdaptationFilter}
              onChange={setNiveauAdaptationFilter}
            />
          </div>

          {data && data.results && data.results.length > 0 ? (
            <Table
              data={data.results}
              columns={columns}
              keyExtractor={(offre) => offre.id}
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
              title="Aucune offre trouvée"
              description="Aucune offre ne correspond à vos critères de recherche"
              icon={<Briefcase className="w-12 h-12" />}
            />
          )}
        </CardContent>
      </Card>

      {/* Modal de détails */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Détails de l'offre"
        size="xl"
      >
        {selectedOffre && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center">
                  <Briefcase className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {selectedOffre.titre_poste}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedOffre.entreprise_details?.nom_entreprise}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {selectedOffre.nombre_candidatures}
                  <span className="text-sm text-gray-500 dark:text-gray-400"> candidatures</span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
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
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Type de contrat</dt>
                      <dd>
                        <Badge variant="primary">
                          {selectedOffre.type_contrat_display}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Niveau d'adaptation</dt>
                      <dd>
                        <Badge variant={
                          selectedOffre.niveau_adaptation === 'faible' ? 'warning' :
                          selectedOffre.niveau_adaptation === 'moyen' ? 'primary' :
                          selectedOffre.niveau_adaptation === 'elevee' ? 'success' : 'danger'
                        }>
                          {selectedOffre.niveau_adaptation_display}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Localisation</dt>
                      <dd className="flex items-center text-sm text-gray-900 dark:text-white">
                        <MapPin className="w-4 h-4 mr-2" />
                        {selectedOffre.localisation}
                        {selectedOffre.tele_travail_possible && ' • Télétravail possible'}
                      </dd>
                    </div>
                    {selectedOffre.salaire_estime && (
                      <div>
                        <dt className="text-sm text-gray-500 dark:text-gray-400">Salaire estimé</dt>
                        <dd className="text-sm text-gray-900 dark:text-white">
                          {selectedOffre.salaire_estime}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Entreprise
                  </h4>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                      <Building className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {selectedOffre.entreprise_details?.nom_entreprise}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Score d'inclusivité: {selectedOffre.entreprise_details?.score_inclusivite || 0}/100
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Dates importantes
                  </h4>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Publication</dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {formatDate(selectedOffre.date_publication)}
                      </dd>
                    </div>
                    {selectedOffre.date_limite && (
                      <div>
                        <dt className="text-sm text-gray-500 dark:text-gray-400">Date limite</dt>
                        <dd className="text-sm text-gray-900 dark:text-white">
                          {formatDate(selectedOffre.date_limite)}
                          {selectedOffre.jours_restants !== undefined && (
                            <span className={`ml-2 ${selectedOffre.jours_restants < 7 ? 'text-red-600' : 'text-gray-500'}`}>
                              ({selectedOffre.jours_restants} jours restants)
                            </span>
                          )}
                        </dd>
                      </div>
                    )}
                    {selectedOffre.date_debut && (
                      <div>
                        <dt className="text-sm text-gray-500 dark:text-gray-400">Début prévu</dt>
                        <dd className="text-sm text-gray-900 dark:text-white">
                          {formatDate(selectedOffre.date_debut)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Statistiques
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <div className="flex items-center">
                        <Users className="w-8 h-8 text-orange-500 mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {selectedOffre.nombre_candidatures}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Candidatures
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <div className="flex items-center">
                        <Eye className="w-8 h-8 text-blue-500 mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {selectedOffre.nombre_vues}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Vues
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Statut de validation
                  </h4>
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge variant={selectedOffre.est_valide ? 'success' : 'warning'} dot>
                        {selectedOffre.est_valide ? 'Validée' : 'À valider'}
                      </Badge>
                      {selectedOffre.est_active !== undefined && (
                        <div className="mt-1">
                          <Badge variant={selectedOffre.est_active ? 'success' : 'danger'} dot>
                            {selectedOffre.est_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      )}
                    </div>
                    {!selectedOffre.est_valide && (
                      <Button
                        onClick={() => {
                          handleValidate(selectedOffre.id)
                          setShowModal(false)
                        }}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Valider l'offre
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </h4>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="text-gray-600 dark:text-gray-400 whitespace-pre-line">
                  {selectedOffre.description}
                </div>
              </div>
            </div>

            {selectedOffre.responsabilites && (
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Responsabilités
                </h4>
                <div className="text-gray-600 dark:text-gray-400 whitespace-pre-line">
                  {selectedOffre.responsabilites}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => window.open(`/emploi/offres/${selectedOffre.id}`, '_blank')}
              >
                <Eye className="w-4 h-4 mr-2" />
                Voir l'offre
              </Button>
              {!selectedOffre.est_valide && (
                <Button
                  onClick={() => {
                    handleValidate(selectedOffre.id)
                    setShowModal(false)
                  }}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Valider
                </Button>
              )}
              <Button
                variant="danger"
                onClick={() => {
                  setShowModal(false)
                  handleDelete(selectedOffre.id)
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

export default Offres