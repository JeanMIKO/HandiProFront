import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  CheckCircle, 
  XCircle, 
  Clock,
  User,
  Building,
  Activity,
  Briefcase,
  Eye,
  Mail,
  Phone
} from 'lucide-react'
import { userService } from '@/services/api/userService'
import { emploiService } from '@/services/api/emploiService'
import { reeducationService } from '@/services/api/reeducationService'
import Button from '@/components/common/Button'
import { Card, CardContent } from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'
import Modal from '@/components/common/Modal'
import Textarea from '@/components/common/Textarea'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { toast } from 'react-hot-toast'
import { motion } from 'framer-motion'

const Validation: React.FC = () => {
  const queryClient = useQueryClient()
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [showValidateModal, setShowValidateModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')

  // Queries
  const { data: therapeutes, isLoading: therapeutesLoading } = useQuery({
    queryKey: ['therapeutesEnAttente'],
    queryFn: async () => {
      const response = await userService.searchUsers({ role: 'therapeute', is_active: true })
      return response.results.filter((t: any) => !t.profil_therapeute?.est_valide)
    },
  })

  const { data: entreprises, isLoading: entreprisesLoading } = useQuery({
    queryKey: ['entreprisesEnAttente'],
    queryFn: async () => {
      const response = await emploiService.getEntreprises({ page: 1 })
      return response.results.filter((e) => !e.est_valide)
    },
  })

  const { data: programmes, isLoading: programmesLoading } = useQuery({
    queryKey: ['programmesEnAttente'],
    queryFn: async () => {
      const response = await reeducationService.getProgrammes({ page: 1 })
      return response.results.filter((p) => p.statut === 'brouillon')
    },
  })

  const { data: offres, isLoading: offresLoading } = useQuery({
    queryKey: ['offresEnAttente'],
    queryFn: async () => {
      const response = await emploiService.getOffres({ page: 1 })
      return response.results.filter((o) => !o.est_valide)
    },
  })

  // Mutations
  const validateTherapeute = useMutation({
    mutationFn: (id: string) => userService.validateUser(id, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapeutesEnAttente'] })
      toast.success('Thérapeute validé avec succès')
      setShowValidateModal(false)
      setSelectedItem(null)
    },
    onError: () => {
      toast.error('Erreur lors de la validation')
    },
  })

  const validateEntreprise = useMutation({
    mutationFn: (id: string) => emploiService.validerEntreprise(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entreprisesEnAttente'] })
      toast.success('Entreprise validée avec succès')
      setShowValidateModal(false)
      setSelectedItem(null)
    },
    onError: () => {
      toast.error('Erreur lors de la validation')
    },
  })

  const validateOffre = useMutation({
    mutationFn: (id: string) => emploiService.validerOffre(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offresEnAttente'] })
      toast.success('Offre validée avec succès')
      setShowValidateModal(false)
      setSelectedItem(null)
    },
    onError: () => {
      toast.error('Erreur lors de la validation')
    },
  })

  const handleValidate = () => {
    if (!selectedItem) return

    if (selectedItem.type === 'therapeute') {
      validateTherapeute.mutate(selectedItem.id)
    } else if (selectedItem.type === 'entreprise') {
      validateEntreprise.mutate(selectedItem.id)
    } else if (selectedItem.type === 'offre') {
      validateOffre.mutate(selectedItem.id)
    }
  }

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      toast.error('Veuillez indiquer la raison du rejet')
      return
    }
    // Logique de rejet
    toast.success('Élément rejeté')
    setShowRejectModal(false)
    setRejectionReason('')
    setSelectedItem(null)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
    },
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Validations en attente
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Approuvez ou rejetez les éléments en attente de validation
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Thérapeutes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {therapeutes?.length || 0}
                </p>
              </div>
              <User className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Entreprises</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {entreprises?.length || 0}
                </p>
              </div>
              <Building className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Programmes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {programmes?.length || 0}
                </p>
              </div>
              <Activity className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Offres</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {offres?.length || 0}
                </p>
              </div>
              <Briefcase className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="therapeutes">
        <TabsList>
          <TabsTrigger value="therapeutes" icon={<User className="w-4 h-4" />}>
            Thérapeutes ({therapeutes?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="entreprises" icon={<Building className="w-4 h-4" />}>
            Entreprises ({entreprises?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="programmes" icon={<Activity className="w-4 h-4" />}>
            Programmes ({programmes?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="offres" icon={<Briefcase className="w-4 h-4" />}>
            Offres ({offres?.length || 0})
          </TabsTrigger>
        </TabsList>

        {/* Thérapeutes Tab */}
        <TabsContent value="therapeutes">
          {therapeutesLoading ? (
            <LoadingSpinner />
          ) : therapeutes && therapeutes.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              {therapeutes.map((therapeute: any) => (
                <motion.div key={therapeute.id} variants={itemVariants}>
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-4">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xl">
                              {therapeute.prenom?.charAt(0) || 'T'}
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {therapeute.nom_complet}
                              </h3>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="primary">
                                  {therapeute.profil_therapeute?.specialite_display}
                                </Badge>
                                <Badge variant="warning">
                                  <Clock className="w-3 h-3 mr-1" />
                                  En attente
                                </Badge>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Email</p>
                              <p className="text-gray-900 dark:text-white flex items-center">
                                <Mail className="w-4 h-4 mr-2" />
                                {therapeute.email}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Téléphone</p>
                              <p className="text-gray-900 dark:text-white flex items-center">
                                <Phone className="w-4 h-4 mr-2" />
                                {therapeute.telephone || 'Non renseigné'}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Numéro de licence</p>
                              <p className="text-gray-900 dark:text-white">
                                {therapeute.profil_therapeute?.numero_licence}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Établissement</p>
                              <p className="text-gray-900 dark:text-white">
                                {therapeute.profil_therapeute?.etablissement_attache}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Expérience</p>
                              <p className="text-gray-900 dark:text-white">
                                {therapeute.profil_therapeute?.annees_experience} ans
                              </p>
                            </div>
                          </div>

                          {therapeute.profil_therapeute?.domaines_expertise && (
                            <div className="mt-4">
                              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                                Domaines d'expertise
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {therapeute.profil_therapeute.domaines_expertise.map((domaine: string, index: number) => (
                                  <Badge key={index} variant="secondary" size="sm">
                                    {domaine}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Eye className="w-4 h-4" />}
                            onClick={() => {
                              // Voir les détails du profil
                            }}
                          >
                            Voir détails
                          </Button>
                          <Button
                            size="sm"
                            leftIcon={<CheckCircle className="w-4 h-4" />}
                            onClick={() => {
                              setSelectedItem({ ...therapeute, type: 'therapeute' })
                              setShowValidateModal(true)
                            }}
                          >
                            Valider
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<XCircle className="w-4 h-4" />}
                            onClick={() => {
                              setSelectedItem({ ...therapeute, type: 'therapeute' })
                              setShowRejectModal(true)
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            Rejeter
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <EmptyState
              title="Aucun thérapeute en attente"
              description="Tous les thérapeutes ont été validés"
              icon={<User className="w-12 h-12" />}
            />
          )}
        </TabsContent>

        {/* Entreprises Tab */}
        <TabsContent value="entreprises">
          {entreprisesLoading ? (
            <LoadingSpinner />
          ) : entreprises && entreprises.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              {entreprises.map((entreprise) => (
                <motion.div key={entreprise.id} variants={itemVariants}>
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-4">
                            {entreprise.logo ? (
                              <img
                                src={entreprise.logo}
                                alt={entreprise.nom_entreprise}
                                className="w-16 h-16 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl">
                                {entreprise.nom_entreprise.charAt(0)}
                              </div>
                            )}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {entreprise.nom_entreprise}
                              </h3>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary">
                                  {entreprise.secteur_activite_display}
                                </Badge>
                                <Badge variant="warning">
                                  <Clock className="w-3 h-3 mr-1" />
                                  En attente
                                </Badge>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Contact</p>
                              <p className="text-gray-900 dark:text-white">
                                {entreprise.contact_rh}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Email</p>
                              <p className="text-gray-900 dark:text-white">
                                {entreprise.email_contact}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Localisation</p>
                              <p className="text-gray-900 dark:text-white">
                                {entreprise.localisation_siege}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 dark:text-gray-400">Taille</p>
                              <p className="text-gray-900 dark:text-white">
                                {entreprise.taille_entreprise_display}
                              </p>
                            </div>
                          </div>

                          {entreprise.description && (
                            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                              {entreprise.description}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Eye className="w-4 h-4" />}
                          >
                            Voir détails
                          </Button>
                          <Button
                            size="sm"
                            leftIcon={<CheckCircle className="w-4 h-4" />}
                            onClick={() => {
                              setSelectedItem({ ...entreprise, type: 'entreprise' })
                              setShowValidateModal(true)
                            }}
                          >
                            Valider
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<XCircle className="w-4 h-4" />}
                            onClick={() => {
                              setSelectedItem({ ...entreprise, type: 'entreprise' })
                              setShowRejectModal(true)
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            Rejeter
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <EmptyState
              title="Aucune entreprise en attente"
              description="Toutes les entreprises ont été validées"
              icon={<Building className="w-12 h-12" />}
            />
          )}
        </TabsContent>

        {/* Offres Tab - Similar structure */}
        <TabsContent value="offres">
          {offresLoading ? (
            <LoadingSpinner />
          ) : offres && offres.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              {offres.map((offre) => (
                <motion.div key={offre.id} variants={itemVariants}>
                  <Card>
                    <CardContent className="p-6">
                      {/* Similar structure to other tabs */}
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {offre.titre_poste}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            {offre.entreprise_nom}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="primary">{offre.type_contrat_display}</Badge>
                            <Badge variant="secondary">{offre.localisation}</Badge>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button
                            size="sm"
                            leftIcon={<CheckCircle className="w-4 h-4" />}
                            onClick={() => {
                              setSelectedItem({ ...offre, type: 'offre' })
                              setShowValidateModal(true)
                            }}
                          >
                            Valider
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<XCircle className="w-4 h-4" />}
                            onClick={() => {
                              setSelectedItem({ ...offre, type: 'offre' })
                              setShowRejectModal(true)
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            Rejeter
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <EmptyState
              title="Aucune offre en attente"
              description="Toutes les offres ont été validées"
              icon={<Briefcase className="w-12 h-12" />}
            />
          )}
        </TabsContent>

        {/* Programmes Tab - Similar */}
        <TabsContent value="programmes">
          <EmptyState
            title="Aucun programme en attente"
            description="Tous les programmes ont été validés"
            icon={<Activity className="w-12 h-12" />}
          />
        </TabsContent>
      </Tabs>

      {/* Validate Modal */}
      <Modal
        isOpen={showValidateModal}
        onClose={() => setShowValidateModal(false)}
        title="Valider l'élément"
        description="Êtes-vous sûr de vouloir valider cet élément ?"
      >
        <div className="flex justify-end space-x-3 mt-6">
          <Button
            variant="outline"
            onClick={() => setShowValidateModal(false)}
          >
            Annuler
          </Button>
          <Button
            onClick={handleValidate}
            loading={validateTherapeute.isPending || validateEntreprise.isPending || validateOffre.isPending}
          >
            Valider
          </Button>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="Rejeter l'élément"
        description="Veuillez indiquer la raison du rejet"
      >
        <div className="space-y-4">
          <Textarea
            label="Raison du rejet"
            placeholder="Expliquez pourquoi vous rejetez cet élément..."
            rows={4}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowRejectModal(false)}
            >
              Annuler
            </Button>
            <Button
              variant="danger"
              onClick={handleReject}
            >
              Rejeter
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Validation