import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft,
  Clock,
  Target,
  Award,
  Play,
  CheckCircle,
  Users,
  Edit,
  Trash2,
  Share2,
  Bookmark,
  TrendingUp,
  AlertCircle
} from 'lucide-react'
import { reeducationService } from '@/services/api/reeducationService'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import Badge from '@/components/common/Badge'
import { Card, CardContent} from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'
import Modal from '@/components/common/Modal'
import { toast } from 'react-hot-toast'
import { motion } from 'framer-motion'

const ProgrammeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { isPatient } = usePermissions()
  const queryClient = useQueryClient()
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const { data: programme, isLoading } = useQuery({
    queryKey: ['programme', id],
    queryFn: () => reeducationService.getProgramme(id!),
    enabled: !!id,
  })

  const deleteMutation = useMutation({
    mutationFn: () => reeducationService.deleteProgramme(id!),
    onSuccess: () => {
      toast.success('Programme supprimé avec succès')
      navigate('/reeducation/programmes')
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
    navigator.clipboard.writeText(window.location.href)
    toast.success('Lien copié dans le presse-papier')
  }

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (!programme) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Programme introuvable
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Le programme que vous recherchez n'existe pas ou a été supprimé
        </p>
        <Button onClick={() => navigate('/reeducation/programmes')}>
          Retour aux programmes
        </Button>
      </div>
    )
  }

  const isCreator = user?.id === programme.createur

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          leftIcon={<ArrowLeft className="w-5 h-5" />}
          onClick={() => navigate('/reeducation/programmes')}
        >
          Retour aux programmes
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
          {isCreator && (
            <>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Edit className="w-4 h-4" />}
                onClick={() => navigate(`/reeducation/programmes/${id}/modifier`)}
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
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex-1">
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="primary">{programme.niveau_difficulte_display}</Badge>
              <Badge variant="success">{programme.statut_display}</Badge>
              {programme.est_public && <Badge variant="secondary">Public</Badge>}
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {programme.titre}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
              {programme.description}
            </p>

            {/* Creator Info */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-semibold text-lg">
                {programme.createur_nom?.charAt(0) || 'U'}
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {programme.createur_nom}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Créé le {new Date(programme.date_creation).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg min-w-[280px]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-primary-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Durée
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {programme.duree_estimee_semaines} semaines
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Target className="w-5 h-5 text-green-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Exercices
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {programme.exercices_count || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-purple-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Attributions
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {programme.nombre_attributions || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-orange-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Vues
                  </span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {programme.nombre_vues || 0}
                </span>
              </div>
            </div>

            {isPatient() && (
              <Button
                className="w-full mt-6"
                leftIcon={<Play className="w-5 h-5" />}
                onClick={() => navigate(`/reeducation/programmes/${id}/commencer`)}
              >
                Commencer le programme
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Tabs Content */}
      <Tabs defaultValue="description">
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="exercices">
            Exercices ({programme.exercices_count || 0})
          </TabsTrigger>
          <TabsTrigger value="objectifs">Objectifs</TabsTrigger>
          <TabsTrigger value="prerequis">Prérequis</TabsTrigger>
        </TabsList>

        <TabsContent value="description">
          <Card>
            <CardContent className="prose dark:prose-invert max-w-none p-6">
              <h2 className="text-2xl font-bold mb-4">À propos de ce programme</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {programme.description}
              </p>

              <h3 className="text-xl font-semibold mb-3">Handicaps ciblés</h3>
              <div className="flex flex-wrap gap-2 mb-6">
                {programme.handicaps_cibles?.map((handicap, index) => (
                  <Badge key={index} variant="secondary">
                    {handicap}
                  </Badge>
                ))}
              </div>

              <h3 className="text-xl font-semibold mb-3">Catégories</h3>
              <div className="flex flex-wrap gap-2 mb-6">
                {programme.categories_cibles?.map((categorie, index) => (
                  <Badge key={index} variant="primary">
                    {categorie}
                  </Badge>
                ))}
              </div>

              {programme.materiel_necessaire && programme.materiel_necessaire.length > 0 && (
                <>
                  <h3 className="text-xl font-semibold mb-3">Matériel nécessaire</h3>
                  <ul className="list-disc list-inside space-y-2 mb-6">
                    {programme.materiel_necessaire.map((item, index) => (
                      <li key={index} className="text-gray-600 dark:text-gray-300">
                        {item}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {programme.precautions && (
                <>
                  <h3 className="text-xl font-semibold mb-3">Précautions</h3>
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <p className="text-yellow-800 dark:text-yellow-300">
                      {programme.precautions}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exercices">
          <Card>
            <CardContent className="p-6">
              {programme.exercices && programme.exercices.length > 0 ? (
                <div className="space-y-4">
                  {programme.exercices.map((exercice, index) => (
                    <motion.div
                      key={exercice.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start space-x-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                      onClick={() => navigate(`/reeducation/exercices/${exercice.id}`)}
                    >
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                          {exercice.titre}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {exercice.description}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{exercice.duree_estimee_minutes} min</span>
                          </div>
                          <Badge size="sm" variant="secondary">
                            {exercice.type_exercice_display}
                          </Badge>
                        </div>
                      </div>
                      <CheckCircle className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Target className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Aucun exercice n'a encore été ajouté à ce programme
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="objectifs">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                <Award className="w-6 h-6 text-primary-500 mr-2" />
                Objectifs du programme
              </h3>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  {programme.objectifs}
                </p>
                {programme.resultats_attendus && (
                  <>
                    <h4 className="text-lg font-semibold mt-6 mb-3">
                      Résultats attendus
                    </h4>
                    <p className="text-gray-600 dark:text-gray-300">
                      {programme.resultats_attendus}
                    </p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prerequis">
          <Card>
            <CardContent className="p-6">
              {programme.prerequis ? (
                <div className="prose dark:prose-invert max-w-none">
                  <h3 className="text-xl font-semibold mb-4">
                    Prérequis pour ce programme
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {programme.prerequis}
                  </p>
                </div>
              ) : (
                <div className="text-center py-12">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Aucun prérequis spécifique pour ce programme
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    Ce programme est accessible à tous
                  </p>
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
        title="Supprimer le programme"
        description="Cette action est irréversible. Êtes-vous sûr de vouloir supprimer ce programme ?"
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

export default ProgrammeDetail