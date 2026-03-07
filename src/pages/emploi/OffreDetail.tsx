import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Award,
  Mail,
  Phone,
  Globe,
  Share2,
  Bookmark,
  CheckCircle,
  AlertCircle,
  Edit,
  Trash2,
  Users,
  TrendingUp
} from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'
import Modal from '@/components/common/Modal'
import { toast } from 'react-hot-toast'
import { motion } from 'framer-motion'
import { formatDate } from '@/utils/helpers'
import { OffreEmploi, AmenagementPoste } from '@/types/emploi.types'

// Fonctions utilitaires pour sécuriser les champs JSON
const ensureArray = (value: any): any[] => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  if (value && typeof value === 'object') {
    // Si c'est un objet, on prend ses valeurs (peu probable, mais sécurité)
    return Object.values(value);
  }
  return [];
};

const OffreDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { canApplyToOffre, isEntreprise } = usePermissions()
  const queryClient = useQueryClient()
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showPostulerModal, setShowPostulerModal] = useState(false)

  const { data: offre, isLoading } = useQuery({
    queryKey: ['offre', id],
    queryFn: () => emploiService.getOffre(id!),
    enabled: !!id,
  })

  const deleteMutation = useMutation({
    mutationFn: () => emploiService.deleteOffre(id!),
    onSuccess: () => {
      toast.success('Offre supprimée avec succès')
      navigate('/emploi/offres')
      queryClient.invalidateQueries({ queryKey: ['offres'] })
    },
    onError: () => {
      toast.error('Erreur lors de la suppression')
    },
  })

  const handleDelete = () => {
    deleteMutation.mutate()
    setShowDeleteModal(false)
  }

  const handleShare = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Lien copié dans le presse-papier')
    } else {
      // Fallback pour les navigateurs qui ne supportent pas clipboard API
      const textArea = document.createElement('textarea')
      textArea.value = window.location.href
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      toast.success('Lien copié dans le presse-papier')
    }
  }

  const handlePostuler = () => {
    navigate(`/emploi/offres/${id}/postuler`)
  }

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (!offre) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Offre introuvable
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          L'offre que vous recherchez n'existe pas ou a été supprimée
        </p>
        <Button onClick={() => navigate('/emploi/offres')}>
          Retour aux offres
        </Button>
      </div>
    )
  }

  const isOwner = offre.entreprise_details?.utilisateur === user?.id

  // Fonction pour vérifier si une offre est expirée
  const checkIfExpired = (offre: OffreEmploi): boolean => {
    if (offre.est_expiree) return true
    if (!offre.date_limite) return false
    return new Date(offre.date_limite) < new Date()
  }

  // Fonction pour calculer les jours restants
  const calculateDaysRemaining = (dateLimite: string): number => {
    const now = new Date()
    const limitDate = new Date(dateLimite)
    const diffTime = limitDate.getTime() - now.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  const isExpired = checkIfExpired(offre)
  const daysRemaining = offre.date_limite ? calculateDaysRemaining(offre.date_limite) : null

  // Sécurisation des listes
  const avantagesArray = ensureArray(offre.avantages);
  const competencesRequisesArray = ensureArray(offre.competences_requises);
  const competencesSouhaiteesArray = ensureArray(offre.competences_souhaitees);
  const amenagementsArray = offre.amenagements || []; // déjà tableau d'objets
  const politiquesInclusionArray = ensureArray(offre.entreprise_details?.politiques_inclusion);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          leftIcon={<ArrowLeft className="w-5 h-5" />}
          onClick={() => navigate('/emploi/offres')}
        >
          Retour aux offres
        </Button>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Share2 className="w-4 h-4" />}
            onClick={handleShare}
          >
            Partager
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Bookmark className="w-4 h-4" />}
          >
            Sauvegarder
          </Button>
          {isOwner && (
            <>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Edit className="w-4 h-4" />}
                onClick={() => navigate(`/emploi/offres/${id}/modifier`)}
              >
                Modifier
              </Button>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Trash2 className="w-4 h-4" />}
                onClick={() => setShowDeleteModal(true)}
                className="text-red-600 hover:text-red-700"
              >
                Supprimer
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-2xl p-8"
      >
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left Content */}
          <div className="flex-1">
            {/* Company Logo & Name */}
            <div className="flex items-start gap-4 mb-6">
              {offre.entreprise_details?.logo ? (
                <img
                  src={offre.entreprise_details.logo}
                  alt={offre.entreprise_nom}
                  className="w-20 h-20 rounded-xl object-cover border-2 border-white dark:border-gray-700 shadow-lg"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                  {offre.entreprise_nom?.charAt(0) || 'E'}
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {offre.entreprise_nom}
                  </h2>
                  {offre.entreprise_details?.est_valide && (
                    <Badge variant="success" size="sm">
                      <Award className="w-3 h-3 mr-1" />
                      Certifiée
                    </Badge>
                  )}
                </div>
                {offre.entreprise_details?.score_inclusivite && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Score d'inclusivité:
                    </span>
                    <Badge variant="primary">
                      {offre.entreprise_details.score_inclusivite}/100
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            {/* Job Title */}
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {offre.titre_poste}
            </h1>

            {/* Quick Info */}
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <MapPin className="w-5 h-5 mr-2" />
                {offre.localisation}
              </div>
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <Briefcase className="w-5 h-5 mr-2" />
                {offre.type_contrat_display}
              </div>
              {offre.salaire_estime && (
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <DollarSign className="w-5 h-5 mr-2" />
                  {offre.salaire_estime}
                </div>
              )}
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <Calendar className="w-5 h-5 mr-2" />
                Publié le {formatDate(offre.date_publication)}
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{offre.niveau_adaptation_display}</Badge>
              {offre.tele_travail_possible && (
                <Badge variant="primary">
                  Télétravail {offre.pourcentage_teletravail}%
                </Badge>
              )}
              {isExpired ? (
                <Badge variant="danger">Expirée</Badge>
              ) : offre.date_limite && daysRemaining !== null && daysRemaining > 0 && (
                <Badge variant="warning">
                  Expire dans {daysRemaining} jours
                </Badge>
              )}
            </div>
          </div>

          {/* Right Sidebar - Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg min-w-[280px]">
            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-primary-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Candidatures
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {offre.nombre_candidatures || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Vues
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {offre.nombre_vues || 0}
                </span>
              </div>
              {offre.date_debut && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-purple-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Début
                    </span>
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {formatDate(offre.date_debut)}
                  </span>
                </div>
              )}
            </div>

            {canApplyToOffre() && !isExpired && (
              <Button
                className="w-full"
                onClick={handlePostuler}
              >
                Postuler maintenant
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Tabs Content */}
      <Tabs defaultValue="description">
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="competences">Compétences</TabsTrigger>
          <TabsTrigger value="amenagements">
            Aménagements ({amenagementsArray.length})
          </TabsTrigger>
          <TabsTrigger value="entreprise">L'entreprise</TabsTrigger>
        </TabsList>

        <TabsContent value="description">
          <Card>
            <CardContent className="prose dark:prose-invert max-w-none p-6">
              <h2 className="text-2xl font-bold mb-4">Description du poste</h2>
              <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                {offre.description}
              </p>

              {offre.responsabilites && (
                <>
                  <h3 className="text-xl font-semibold mt-8 mb-4">Responsabilités</h3>
                  <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
                    {offre.responsabilites}
                  </p>
                </>
              )}

              {avantagesArray.length > 0 && (
                <>
                  <h3 className="text-xl font-semibold mt-8 mb-4">Avantages</h3>
                  <ul className="list-disc list-inside space-y-2">
                    {avantagesArray.map((avantage: string, index: number) => (
                      <li key={index} className="text-gray-600 dark:text-gray-300">
                        {avantage}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {offre.niveau_etude && (
                <div className="mt-8">
                  <h4 className="font-semibold mb-2">Niveau d'étude requis</h4>
                  <p className="text-gray-600 dark:text-gray-300">{offre.niveau_etude}</p>
                </div>
              )}

              {offre.experience_requise && (
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Expérience requise</h4>
                  <p className="text-gray-600 dark:text-gray-300">{offre.experience_requise}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="competences">
          <Card>
            <CardContent className="p-6 space-y-6">
              {competencesRequisesArray.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <CheckCircle className="w-6 h-6 text-green-500 mr-2" />
                    Compétences requises
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {competencesRequisesArray.map((competence: string, index: number) => (
                      <Badge key={index} variant="success" size="md">
                        {competence}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {competencesSouhaiteesArray.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center">
                    <Award className="w-6 h-6 text-blue-500 mr-2" />
                    Compétences souhaitées (bonus)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {competencesSouhaiteesArray.map((competence: string, index: number) => (
                      <Badge key={index} variant="secondary" size="md">
                        {competence}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="amenagements">
          <Card>
            <CardContent className="p-6">
              {amenagementsArray.length > 0 ? (
                <div className="space-y-6">
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Cette entreprise propose les aménagements suivants pour faciliter votre intégration :
                  </p>
                  {amenagementsArray.map((amenagement: AmenagementPoste, index: number) => (
                    <motion.div
                      key={amenagement.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {amenagement.type_amenagement}
                        </h4>
                        <Badge variant="primary" size="sm">
                          {amenagement.categorie_display}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {amenagement.description}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        {amenagement.delai_mise_en_oeuvre && (
                          <span>Délai: {amenagement.delai_mise_en_oeuvre}</span>
                        )}
                        <Badge variant="success" size="sm">
                          {amenagement.statut_disponibilite_display}
                        </Badge>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <AlertCircle className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Aucun aménagement spécifique n'a été défini pour ce poste
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                    N'hésitez pas à contacter l'entreprise pour discuter de vos besoins
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="entreprise">
          <Card>
            <CardHeader title={offre.entreprise_nom}>
              <div className="flex items-center space-x-2 mt-2">
                {offre.entreprise_details?.est_valide && (
                  <Badge variant="success">
                    <Award className="w-3 h-3 mr-1" />
                    Entreprise certifiée
                  </Badge>
                )}
                {offre.entreprise_details?.score_inclusivite && offre.entreprise_details.score_inclusivite >= 75 && (
                  <Badge variant="primary">
                    Employeur Inclusif
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {offre.entreprise_details?.description && (
                <div>
                  <h3 className="font-semibold mb-2">À propos</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {offre.entreprise_details.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Informations</h4>
                  <dl className="space-y-2">
                    {offre.entreprise_details?.secteur_activite && (
                      <div>
                        <dt className="text-sm text-gray-500 dark:text-gray-400">Secteur</dt>
                        <dd className="text-sm font-medium text-gray-900 dark:text-white">
                          {offre.entreprise_details.secteur_activite_display}
                        </dd>
                      </div>
                    )}
                    {offre.entreprise_details?.taille_entreprise && (
                      <div>
                        <dt className="text-sm text-gray-500 dark:text-gray-400">Taille</dt>
                        <dd className="text-sm font-medium text-gray-900 dark:text-white">
                          {offre.entreprise_details.taille_entreprise_display}
                        </dd>
                      </div>
                    )}
                    {offre.entreprise_details?.localisation_siege && (
                      <div>
                        <dt className="text-sm text-gray-500 dark:text-gray-400">Siège</dt>
                        <dd className="text-sm font-medium text-gray-900 dark:text-white">
                          {offre.entreprise_details.localisation_siege}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Contact</h4>
                  <dl className="space-y-2">
                    {offre.entreprise_details?.email_contact && (
                      <div className="flex items-center">
                        <Mail className="w-4 h-4 mr-2 text-gray-400" />
                        <a
                          href={`mailto:${offre.entreprise_details.email_contact}`}
                          className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
                        >
                          {offre.entreprise_details.email_contact}
                        </a>
                      </div>
                    )}
                    {offre.entreprise_details?.telephone_contact && (
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                        <a
                          href={`tel:${offre.entreprise_details.telephone_contact}`}
                          className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
                        >
                          {offre.entreprise_details.telephone_contact}
                        </a>
                      </div>
                    )}
                    {offre.entreprise_details?.site_web && (
                      <div className="flex items-center">
                        <Globe className="w-4 h-4 mr-2 text-gray-400" />
                        <a
                          href={offre.entreprise_details.site_web}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
                        >
                          Visiter le site web
                        </a>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              {politiquesInclusionArray.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Politiques d'inclusion</h4>
                  <div className="flex flex-wrap gap-2">
                    {politiquesInclusionArray.map((politique: string, index: number) => (
                      <Badge key={index} variant="success" size="sm">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        {politique}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Supprimer l'offre"
        description="Cette action est irréversible. Êtes-vous sûr de vouloir supprimer cette offre ?"
      >
        <div className="flex justify-end space-x-3 mt-6">
          <Button
            variant="outline"
            onClick={() => setShowDeleteModal(false)}
          >
            Annuler
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            loading={deleteMutation.isPending}
          >
            Supprimer
          </Button>
        </div>
      </Modal>
    </div>
  )
}

export default OffreDetail