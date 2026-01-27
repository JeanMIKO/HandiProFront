import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Clock,
  CheckCircle,
  XCircle,
  Clock4,
  Eye,
  MessageSquare,
  Download,
  Filter,
  Search,
  User,
  Building,
  Mail,
  Phone
} from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import { Card, CardContent } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import Badge from '@/components/common/Badge'
import Modal from '@/components/common/Modal'
import { formatDate } from '@/utils/helpers'
import { Candidature } from '@/types/emploi.types'
import { toast } from 'react-hot-toast'

const Candidatures: React.FC = () => {
  const { user } = useAuth()
  const { isPatient, isEntreprise } = usePermissions()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [selectedCandidature, setSelectedCandidature] = useState<Candidature | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState('all')

  const { data: candidaturesData, isLoading, error } = useQuery({
    queryKey: ['candidatures', user?.id, searchTerm, selectedStatus],
    queryFn: () => emploiService.getCandidatures(),
    enabled: !!user,
    select: (data) => {
      // Filtrer selon le rôle de l'utilisateur
      if (isEntreprise()) {
        // Pour les entreprises, ne montrer que les candidatures pour leurs offres
        return data.filter((candidature: Candidature) => 
          candidature.offre_details?.entreprise === user?.id
        )
      } else if (isPatient()) {
        // Pour les patients, ne montrer que leurs propres candidatures
        return data.filter((candidature: Candidature) => 
          candidature.professionnel === user?.id
        )
      }
      return data
    }
  })

  const statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'envoyee', label: 'Envoyée' },
    { value: 'en_revue', label: 'En revue' },
    { value: 'entretien', label: 'Entretien' },
    { value: 'acceptee', label: 'Acceptée' },
    { value: 'refusee', label: 'Refusée' },
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'envoyee':
        return <Clock className="w-4 h-4 text-blue-500" />
      case 'en_revue':
        return <Clock4 className="w-4 h-4 text-yellow-500" />
      case 'entretien':
        return <MessageSquare className="w-4 h-4 text-purple-500" />
      case 'acceptee':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'refusee':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'envoyee':
        return 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
      case 'en_revue':
        return 'border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
      case 'entretien':
        return 'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-900/20 dark:text-purple-300'
      case 'acceptee':
        return 'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300'
      case 'refusee':
        return 'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300'
      default:
        return 'border-gray-200 bg-gray-50 text-gray-800 dark:border-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'envoyee':
        return 'primary' as const
      case 'en_revue':
        return 'warning' as const
      case 'entretien':
        return 'info' as const
      case 'acceptee':
        return 'success' as const
      case 'refusee':
        return 'danger' as const
      default:
        return 'default' as const
    }
  }

  const filteredCandidatures = candidaturesData?.filter(candidature => {
    const matchesSearch = searchTerm === '' || 
      candidature.offre_titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidature.professionnel_nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidature.offre_details?.titre_poste?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = selectedStatus === '' || candidature.statut === selectedStatus
    
    return matchesSearch && matchesStatus
  }) || []

  // Organiser par statut pour les onglets
  const candidaturesEnvoyees = filteredCandidatures.filter(c => c.statut === 'envoyee')
  const candidaturesEnCours = filteredCandidatures.filter(c => ['en_revue', 'entretien'].includes(c.statut))
  const candidaturesTerminees = filteredCandidatures.filter(c => ['acceptee', 'refusee'].includes(c.statut))

  // Fonction pour changer le statut d'une candidature (pour les entreprises)
  const handleStatusChange = async (candidatureId: string, newStatus: string, feedback?: string) => {
    try {
      await emploiService.changerStatutCandidature(candidatureId, newStatus, feedback)
      toast.success('Statut mis à jour avec succès')
      // Recharger les données
      // queryClient.invalidateQueries({ queryKey: ['candidatures'] })
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour')
    }
  }

  const renderCandidatureCard = (candidature: Candidature) => {
    const isEmployer = isEntreprise()
    
    return (
      <Card key={candidature.id} className="hover:shadow-lg transition-shadow duration-300 border border-gray-200 dark:border-gray-700">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white mr-3">
                      {isEmployer ? candidature.professionnel_nom : candidature.offre_titre}
                    </h3>
                    <Badge 
                      variant={getStatusBadgeVariant(candidature.statut)}
                      className={getStatusColor(candidature.statut)}
                    >
                      <div className="flex items-center">
                        {getStatusIcon(candidature.statut)}
                        <span className="ml-2 capitalize">{candidature.statut_display || candidature.statut}</span>
                      </div>
                    </Badge>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                    <span className="flex items-center">
                      <Building className="w-4 h-4 mr-1" />
                      {isEmployer ? candidature.offre_titre : candidature.offre_details?.entreprise_nom}
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {formatDate(candidature.date_candidature)}
                    </span>
                    {candidature.score_matching && (
                      <span className="flex items-center">
                        <CheckCircle className="w-4 h-4 mr-1 text-green-500" />
                        Score: {candidature.score_matching}/100
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Score de matching */}
              {candidature.score_matching && (
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Score de matching
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {candidature.score_matching}/100
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${
                        candidature.score_matching >= 80 ? 'bg-green-500' :
                        candidature.score_matching >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${candidature.score_matching}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Feedback */}
              {candidature.feedback_recruteur && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg mb-4 border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-800 dark:text-blue-300">
                    <strong>Feedback :</strong> {candidature.feedback_recruteur}
                  </p>
                  {candidature.date_feedback && (
                    <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
                      Le {formatDate(candidature.date_feedback)}
                    </p>
                  )}
                </div>
              )}

              {/* Lettre de motivation aperçu */}
              {candidature.lettre_motivation && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Lettre de motivation
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                    {candidature.lettre_motivation.substring(0, 150)}...
                  </p>
                </div>
              )}

              {/* Dates importantes */}
              {(candidature.date_examen || candidature.date_entretien) && (
                <div className="flex flex-wrap gap-4 text-sm">
                  {candidature.date_examen && (
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-2 text-blue-500" />
                      <div>
                        <div className="text-gray-500 dark:text-gray-400">Examen</div>
                        <div className="font-medium">{formatDate(candidature.date_examen)}</div>
                      </div>
                    </div>
                  )}
                  {candidature.date_entretien && (
                    <div className="flex items-center">
                      <MessageSquare className="w-4 h-4 mr-2 text-purple-500" />
                      <div>
                        <div className="text-gray-500 dark:text-gray-400">Entretien</div>
                        <div className="font-medium">{formatDate(candidature.date_entretien)}</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col space-y-2 min-w-[200px]">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setSelectedCandidature(candidature)
                  setShowModal(true)
                }}
              >
                <Eye className="w-4 h-4 mr-2" />
                Détails
              </Button>
              
              {candidature.offre && (
                <Link to={`/emploi/offres/${candidature.offre}`}>
                  <Button variant="ghost" className="w-full">
                    Voir l'offre
                  </Button>
                </Link>
              )}

              {isEntreprise() && candidature.statut === 'en_revue' && (
                <Button 
                  className="w-full"
                  onClick={() => {
                    if (confirm('Voulez-vous passer cette candidature à l\'étape d\'entretien ?')) {
                      handleStatusChange(candidature.id, 'entretien', 'Candidature retenue pour un entretien')
                    }
                  }}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Planifier entretien
                </Button>
              )}

              {candidature.cv_joint && (
                <a href={candidature.cv_joint} download>
                  <Button variant="outline" className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Télécharger CV
                  </Button>
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (error) {
    return (
      <EmptyState
        title="Erreur de chargement"
        description="Impossible de charger les candidatures"
        icon={<MessageSquare className="w-12 h-12" />}
        action={{
          label: 'Réessayer',
          onClick: () => window.location.reload()
        }}
      />
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {isEntreprise() ? 'Candidatures reçues' : 'Mes candidatures'}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {isEntreprise() 
            ? 'Gérez les candidatures pour vos offres d\'emploi'
            : 'Suivez l\'état de vos candidatures'
          }
        </p>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Input
                placeholder="Rechercher par offre ou candidat..."
                leftIcon={<Search className="w-5 h-5" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white dark:bg-gray-800"
              />
            </div>
            <Select
              options={statusOptions}
              value={selectedStatus}
              onChange={(value) => setSelectedStatus(value)}
              leftIcon={<Filter className="w-5 h-5" />}
              className="bg-white dark:bg-gray-800"
            />
          </div>
        </CardContent>
      </Card>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {filteredCandidatures.length}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                {candidaturesEnvoyees.length}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Envoyées</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
                {candidaturesEnCours.length}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">En cours</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                {candidaturesTerminees.length}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Terminées</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onglets */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'all', label: 'Toutes', count: filteredCandidatures.length },
            { id: 'active', label: 'En cours', count: candidaturesEnCours.length },
            { id: 'completed', label: 'Terminées', count: candidaturesTerminees.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
                ${activeTab === tab.id
                  ? 'border-primary-500 text-primary-600 dark:border-primary-400 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }
              `}
            >
              {tab.label}
              <span className={`
                ml-2 py-0.5 px-2 text-xs rounded-full
                ${activeTab === tab.id
                  ? 'bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                }
              `}>
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Liste des candidatures */}
      <div className="space-y-4">
        {(() => {
          let displayedCandidatures: Candidature[] = []
          
          switch (activeTab) {
            case 'active':
              displayedCandidatures = candidaturesEnCours
              break
            case 'completed':
              displayedCandidatures = candidaturesTerminees
              break
            default:
              displayedCandidatures = filteredCandidatures
          }

          if (displayedCandidatures.length === 0) {
            return (
              <EmptyState
                title={`Aucune candidature ${activeTab === 'active' ? 'en cours' : activeTab === 'completed' ? 'terminée' : ''}`}
                description={
                  searchTerm || selectedStatus
                    ? "Aucune candidature ne correspond à vos critères."
                    : isEntreprise()
                    ? "Aucune candidature n'a été reçue pour vos offres."
                    : "Vous n'avez pas encore postulé à des offres."
                }
                icon={<MessageSquare className="w-12 h-12" />}
                action={
                  isPatient()
                    ? {
                        label: "Explorer les offres",
                        onClick: () => window.location.href = '/emploi/offres'
                      }
                    : isEntreprise()
                    ? {
                        label: "Publier une offre",
                        onClick: () => window.location.href = '/emploi/offres/create'
                      }
                    : undefined
                }
              />
            )
          }

          return displayedCandidatures.map(renderCandidatureCard)
        })()}
      </div>

      {/* Modal de détails */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Détails de la candidature"
        size="xl"
      >
        {selectedCandidature && (
          <div className="space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {selectedCandidature.professionnel_nom}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Candidature pour {selectedCandidature.offre_titre}
                  </p>
                </div>
              </div>
              <Badge 
                variant={getStatusBadgeVariant(selectedCandidature.statut)}
                className={getStatusColor(selectedCandidature.statut)}
              >
                {getStatusIcon(selectedCandidature.statut)}
                <span className="ml-2 capitalize">{selectedCandidature.statut_display || selectedCandidature.statut}</span>
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Informations du candidat */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Informations du candidat
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <User className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedCandidature.professionnel_nom}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedCandidature.professionnel_details?.email || 'Email non disponible'}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedCandidature.professionnel_details?.telephone || 'Téléphone non disponible'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Informations de l'offre */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Informations de l'offre
                  </h4>
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Poste</p>
                      <p className="text-sm font-medium">{selectedCandidature.offre_titre}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Entreprise</p>
                      <p className="text-sm font-medium">{selectedCandidature.offre_details?.entreprise_nom}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Localisation</p>
                      <p className="text-sm font-medium">{selectedCandidature.offre_details?.localisation}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Détails de la candidature */}
              <div className="space-y-4">
                {/* Dates importantes */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Chronologie
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Date de candidature</span>
                      <span className="text-sm font-medium">{formatDate(selectedCandidature.date_candidature)}</span>
                    </div>
                    {selectedCandidature.date_examen && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Examen prévu</span>
                        <span className="text-sm font-medium">{formatDate(selectedCandidature.date_examen)}</span>
                      </div>
                    )}
                    {selectedCandidature.date_entretien && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Entretien</span>
                        <span className="text-sm font-medium">{formatDate(selectedCandidature.date_entretien)}</span>
                      </div>
                    )}
                    {selectedCandidature.date_decision && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500 dark:text-gray-400">Décision</span>
                        <span className="text-sm font-medium">{formatDate(selectedCandidature.date_decision)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Score de matching */}
                {selectedCandidature.score_matching && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Score de matching
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedCandidature.score_matching >= 80 ? 'Excellent match' :
                           selectedCandidature.score_matching >= 60 ? 'Bon match' : 'Match moyen'}
                        </span>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                          {selectedCandidature.score_matching}/100
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${
                            selectedCandidature.score_matching >= 80 ? 'bg-green-500' :
                            selectedCandidature.score_matching >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${selectedCandidature.score_matching}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Documents joints */}
                {(selectedCandidature.cv_joint || selectedCandidature.autres_documents?.length > 0) && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Documents joints
                    </h4>
                    <div className="space-y-2">
                      {selectedCandidature.cv_joint && (
                        <a href={selectedCandidature.cv_joint} download className="flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline">
                          <Download className="w-4 h-4 mr-2" />
                          CV du candidat
                        </a>
                      )}
                      {selectedCandidature.autres_documents?.map((doc, index) => (
                        <a key={index} href={doc} download className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:underline">
                          <Download className="w-4 h-4 mr-2" />
                          Document {index + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Lettre de motivation complète */}
            {selectedCandidature.lettre_motivation && (
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Lettre de motivation
                </h4>
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                    {selectedCandidature.lettre_motivation}
                  </p>
                </div>
              </div>
            )}

            {/* Feedback */}
            {selectedCandidature.feedback_recruteur && (
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Feedback du recruteur
                </h4>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-800 dark:text-blue-300">
                    {selectedCandidature.feedback_recruteur}
                  </p>
                  {selectedCandidature.date_feedback && (
                    <p className="text-xs text-blue-700 dark:text-blue-400 mt-2">
                      Donné le {formatDate(selectedCandidature.date_feedback)}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Notes du recruteur (si disponibles) */}
            {selectedCandidature.notes_recruteur && (
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Notes internes
                </h4>
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    {selectedCandidature.notes_recruteur}
                  </p>
                </div>
              </div>
            )}

            {/* Actions pour l'entreprise */}
            {isEntreprise() && selectedCandidature.statut === 'en_revue' && (
              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Actions disponibles
                </h4>
                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      handleStatusChange(selectedCandidature.id, 'entretien', 'Candidature retenue pour un entretien')
                      setShowModal(false)
                    }}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Planifier entretien
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      handleStatusChange(selectedCandidature.id, 'refusee', 'Candidature non retenue')
                      setShowModal(false)
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Refuser
                  </Button>
                  <Button
                    onClick={() => {
                      handleStatusChange(selectedCandidature.id, 'acceptee', 'Candidature acceptée !')
                      setShowModal(false)
                    }}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Accepter
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Candidatures