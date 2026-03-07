import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Building, CheckCircle, Mail , MapPin, Users, TrendingUp, Eye, Phone, Globe } from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import { PointEntreprise } from '@/types/emploi.types'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Table from '@/components/common/Table'
import Badge from '@/components/common/Badge'
import Modal from '@/components/common/Modal'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { toast } from 'react-hot-toast'
import { formatDate } from '@/utils/helpers'

const Entreprises: React.FC = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedEntreprise, setSelectedEntreprise] = useState<PointEntreprise | null>(null)
  const [showModal, setShowModal] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['entreprises', search, page],
    queryFn: () => emploiService.getEntreprises({
      search,
      page,
      page_size: 20
    })
  })

  const validateMutation = useMutation({
    mutationFn: (id: string) => emploiService.validerEntreprise(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entreprises'] })
      toast.success('Entreprise validée avec succès')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la validation')
    }
  })

  const handleValidate = (id: string) => {
    if (window.confirm('Voulez-vous valider cette entreprise ?')) {
      validateMutation.mutate(id)
    }
  }

  const columns = [
    {
      key: 'entreprise',
      header: 'Entreprise',
      render: (entreprise: PointEntreprise) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
            <Building className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">
              {entreprise.nom_entreprise}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {entreprise.secteur_activite_display}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'localisation',
      header: 'Localisation',
      render: (entreprise: PointEntreprise) => (
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <MapPin className="w-4 h-4 mr-1" />
          {entreprise.localisation_siege}
        </div>
      )
    },
    {
      key: 'score',
      header: 'Score d\'inclusivité',
      render: (entreprise: PointEntreprise) => (
        <div className="flex items-center">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mr-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2.5 rounded-full"
              style={{ width: `${entreprise.score_inclusivite}%` }}
            />
          </div>
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {entreprise.score_inclusivite}/100
          </span>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Statut',
      render: (entreprise: PointEntreprise) => (
        <Badge variant={entreprise.est_valide ? 'success' : 'warning'} dot>
          {entreprise.est_valide ? 'Validée' : 'À valider'}
        </Badge>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right' as const,
      render: (entreprise: PointEntreprise) => (
        <div className="flex items-center justify-end space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedEntreprise(entreprise)
              setShowModal(true)
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {!entreprise.est_valide && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleValidate(entreprise.id)}
            >
              <CheckCircle className="w-4 h-4" />
            </Button>
          )}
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
        description="Impossible de charger la liste des entreprises"
        icon={<Building className="w-12 h-12" />}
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
          Gestion des Entreprises
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Validez et gérez les entreprises partenaires de HandiPro
        </p>
      </div>

      <Card>
        <CardHeader
          title="Liste des entreprises"
          description={`${data?.count || 0} entreprises enregistrées`}
          action={
            <div className="flex items-center space-x-2">
              <Input
                placeholder="Rechercher une entreprise..."
                leftIcon={<Search className="w-5 h-5" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64"
              />
            </div>
          }
        />
        <CardContent>
          {data && data.results && data.results.length > 0 ? (
            <Table
              data={data.results}
              columns={columns}
              keyExtractor={(entreprise) => entreprise.id}
              pagination={{
                currentPage: page,
                totalPages: Math.ceil((data.count || 0) / 20),
                onPageChange: setPage,
                totalItems: data.count
              }}
              striped
              hoverable
            />
          ) : (
            <EmptyState
              title="Aucune entreprise trouvée"
              description="Aucune entreprise ne correspond à vos critères de recherche"
              icon={<Building className="w-12 h-12" />}
            />
          )}
        </CardContent>
      </Card>

      {/* Modal de détails */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Détails de l'entreprise"
        size="xl"
      >
        {selectedEntreprise && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Building className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {selectedEntreprise.nom_entreprise}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {selectedEntreprise.secteur_activite_display}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900 dark:text-white">
                  {selectedEntreprise.score_inclusivite}
                  <span className="text-sm text-gray-500 dark:text-gray-400">/100</span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Score d'inclusivité</div>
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
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Secteur d'activité</dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {selectedEntreprise.secteur_activite_display}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Taille</dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {selectedEntreprise.taille_entreprise_display}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Siège social</dt>
                      <dd className="flex items-center text-sm text-gray-900 dark:text-white">
                        <MapPin className="w-4 h-4 mr-2" />
                        {selectedEntreprise.localisation_siege}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Contact
                  </h4>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Contact RH</dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {selectedEntreprise.contact_rh}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Email</dt>
                      <dd className="flex items-center text-sm text-gray-900 dark:text-white">
                        <Mail className="w-4 h-4 mr-2" />
                        {selectedEntreprise.email_contact}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">Téléphone</dt>
                      <dd className="flex items-center text-sm text-gray-900 dark:text-white">
                        <Phone className="w-4 h-4 mr-2" />
                        {selectedEntreprise.telephone_contact}
                      </dd>
                    </div>
                    {selectedEntreprise.site_web && (
                      <div>
                        <dt className="text-sm text-gray-500 dark:text-gray-400">Site web</dt>
                        <dd className="flex items-center text-sm text-gray-900 dark:text-white">
                          <Globe className="w-4 h-4 mr-2" />
                          {selectedEntreprise.site_web}
                        </dd>
                      </div>
                    )}
                  </dl>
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
                        <Users className="w-8 h-8 text-blue-500 mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {selectedEntreprise.nb_embauches_ph}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Emplois PH
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <div className="flex items-center">
                        <TrendingUp className="w-8 h-8 text-green-500 mr-3" />
                        <div>
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            {selectedEntreprise.score_inclusivite}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Score inclusivité
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Politiques d'inclusion
                </h4>
                <div className="space-y-2">
                  {(() => {
                    // Garantir que nous avons un tableau, même si la valeur est null ou une chaîne
                    const politiques = Array.isArray(selectedEntreprise.politiques_inclusion)
                      ? selectedEntreprise.politiques_inclusion
                      : [];
                    return politiques.length > 0 ? (
                      politiques.map((politique, index) => (
                        <div key={index} className="flex items-center">
                          <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{politique}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                        Aucune politique d'inclusion renseignée
                      </p>
                    );
                  })()}
                </div>
              </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Statut de validation
                  </h4>
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge variant={selectedEntreprise.est_valide ? 'success' : 'warning'} dot>
                        {selectedEntreprise.est_valide ? 'Validée' : 'À valider'}
                      </Badge>
                      {selectedEntreprise.date_validation && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Validée le {formatDate(selectedEntreprise.date_validation)}
                        </div>
                      )}
                    </div>
                    {!selectedEntreprise.est_valide && (
                      <Button
                        onClick={() => {
                          handleValidate(selectedEntreprise.id)
                          setShowModal(false)
                        }}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Valider l'entreprise
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {selectedEntreprise.description && (
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </h4>
                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-line">
                  {selectedEntreprise.description}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Entreprises