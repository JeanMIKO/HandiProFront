import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { 
  Search, 
  MapPin, 
  Briefcase, 
  Clock,
  TrendingUp,
  Building,
  DollarSign,
  Award,
  Eye,
  Plus
} from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import { Card, CardContent } from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import EmptyState from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import Checkbox from '@/components/common/Checkbox'
import { motion } from 'framer-motion'
import { formatRelativeTime } from '@/utils/helpers'

const Offres: React.FC = () => {
  const navigate = useNavigate()
  const { canCreateOffre } = usePermissions()
  const [searchTerm, setSearchTerm] = useState('')
  const [localisation, setLocalisation] = useState('')
  const [typeContrat, setTypeContrat] = useState('')
  const [niveauAdaptation, setNiveauAdaptation] = useState('')
  const [teletravail, setTeletravail] = useState(false)
  const [page, setPage] = useState(1)

  const { data: offresData, isLoading } = useQuery({
    queryKey: ['offres', searchTerm, localisation, typeContrat, niveauAdaptation, teletravail, page],
    queryFn: () => emploiService.getOffres({
      search: searchTerm || undefined,
      localisation: localisation || undefined,
      type_contrat: typeContrat || undefined,
      niveau_adaptation: niveauAdaptation || undefined,
      teletravail: teletravail || undefined,
      page,
      page_size: 12,
    }),
  })

  const { data: filtres } = useQuery({
    queryKey: ['filtresOffres'],
    queryFn: () => emploiService.getFiltresDisponibles(),
  })

  const typeContratOptions = [
    { value: '', label: 'Tous les types' },
    ...(filtres?.types_contrat || []),
  ]

  const niveauAdaptationOptions = [
    { value: '', label: 'Tous les niveaux' },
    ...(filtres?.niveaux_adaptation || []),
  ]

  const getTypeContratColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'cdi':
        return 'success'
      case 'cdd':
        return 'warning'
      case 'stage':
        return 'primary'
      case 'alternance':
        return 'secondary'
      default:
        return 'default'
    }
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Offres d'emploi
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Découvrez des opportunités adaptées à vos besoins
          </p>
        </div>
        {canCreateOffre() && (
          <Button
            leftIcon={<Plus className="w-5 h-5" />}
            onClick={() => navigate('/emploi/offres/nouvelle')}
          >
            Publier une offre
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <Input
                placeholder="Rechercher un poste, compétence..."
                leftIcon={<Search className="w-5 h-5" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Input
              placeholder="Localisation"
              leftIcon={<MapPin className="w-5 h-5" />}
              value={localisation}
              onChange={(e) => setLocalisation(e.target.value)}
            />
            <Select
              options={typeContratOptions}
              value={typeContrat}
              onChange={setTypeContrat}
              placeholder="Type de contrat"
            />
            <Select
              options={niveauAdaptationOptions}
              value={niveauAdaptation}
              onChange={setNiveauAdaptation}
              placeholder="Niveau d'adaptation"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
            <Checkbox
              label="Télétravail possible"
              checked={teletravail}
              onChange={(e) => setTeletravail(e.target.checked)}
            />
            {(searchTerm || localisation || typeContrat || niveauAdaptation || teletravail) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm('')
                  setLocalisation('')
                  setTypeContrat('')
                  setNiveauAdaptation('')
                  setTeletravail(false)
                }}
              >
                Réinitialiser les filtres
              </Button>
            )}
          </div>

          {offresData && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {offresData.count} offre(s) trouvée(s)
            </div>
          )}
        </CardContent>
      </Card>

      {/* Offres List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-10 w-32" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : offresData?.results.length === 0 ? (
        <EmptyState
          title="Aucune offre trouvée"
          description="Aucune offre ne correspond à vos critères de recherche"
          icon={<Briefcase className="w-12 h-12" />}
          action={
            canCreateOffre()
              ? {
                  label: 'Publier une offre',
                  onClick: () => navigate('/emploi/offres/nouvelle'),
                }
              : undefined
          }
        />
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          {offresData?.results.map((offre) => (
            <motion.div key={offre.id} variants={itemVariants}>
              <Card className="card-hover group cursor-pointer" onClick={() => navigate(`/emploi/offres/${offre.id}`)}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-6">
                    {/* Left Content */}
                    <div className="flex-1 space-y-4">
                      {/* Header */}
                      <div className="flex items-start gap-4">
                        {/* Company Logo */}
                        <div className="flex-shrink-0">
                          {offre.entreprise_details?.logo ? (
                            <img
                              src={offre.entreprise_details.logo}
                              alt={offre.entreprise_nom}
                              className="w-16 h-16 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-xl">
                              {offre.entreprise_nom?.charAt(0) || 'E'}
                            </div>
                          )}
                        </div>

                        {/* Title & Company */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                            {offre.titre_poste}
                          </h3>
                          <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                            <Building className="w-4 h-4" />
                            <span className="font-medium">{offre.entreprise_nom}</span>
                            {offre.entreprise_details?.est_valide && (
                              <Badge variant="success" size="sm" className="ml-2">
                                <Award className="w-3 h-3 mr-1" />
                                Certifiée
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-gray-600 dark:text-gray-300 line-clamp-2">
                        {offre.description}
                      </p>

                      {/* Badges & Info */}
                      <div className="flex flex-wrap items-center gap-3">
                        <Badge variant={getTypeContratColor(offre.type_contrat)}>
                          {offre.type_contrat_display}
                        </Badge>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <MapPin className="w-4 h-4 mr-1" />
                          {offre.localisation}
                        </div>
                        {offre.tele_travail_possible && (
                          <Badge variant="primary" size="sm">
                            Télétravail {offre.pourcentage_teletravail}%
                          </Badge>
                        )}
                        <Badge variant="secondary" size="sm">
                          {offre.niveau_adaptation_display}
                        </Badge>
                        {offre.salaire_estime && (
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <DollarSign className="w-4 h-4 mr-1" />
                            {offre.salaire_estime}
                          </div>
                        )}
                      </div>

                      {/* Skills */}
                      {offre.competences_requises && offre.competences_requises.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {offre.competences_requises.slice(0, 5).map((competence, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs rounded"
                            >
                              {competence}
                            </span>
                          ))}
                          {offre.competences_requises.length > 5 && (
                            <span className="px-2 py-1 text-xs text-gray-500 dark:text-gray-400">
                              +{offre.competences_requises.length - 5} autres
                            </span>
                          )}
                        </div>
                      )}

                      {/* Footer Info */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {formatRelativeTime(offre.date_publication)}
                          </div>
                          <div className="flex items-center">
                            <Eye className="w-4 h-4 mr-1" />
                            {offre.nombre_vues || 0} vues
                          </div>
                          <div className="flex items-center">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            {offre.nombre_candidatures || 0} candidatures
                          </div>
                        </div>
                        {offre.date_limite && !offre.est_expiree && (
                          <div className="text-sm">
                            <span className="text-gray-500 dark:text-gray-400">Expire dans </span>
                            <span className="font-medium text-orange-600 dark:text-orange-400">
                              {offre.jours_restants} jours
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Action */}
                    <div className="flex flex-col items-end gap-3">
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/emploi/offres/${offre.id}`)
                        }}
                      >
                        Voir l'offre
                      </Button>
                      {offre.est_expiree && (
                        <Badge variant="danger">Expirée</Badge>
                      )}
                      {!offre.est_active && (
                        <Badge variant="warning">Inactive</Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {offresData && offresData.count > 12 && (
        <div className="flex justify-center">
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Précédent
            </Button>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Page {page} sur {Math.ceil(offresData.count / 12)}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= Math.ceil(offresData.count / 12)}
            >
              Suivant
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Offres