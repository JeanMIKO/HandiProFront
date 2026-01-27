import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  Clock, 
  TrendingUp,
  Target,
  Calendar,
  Award
} from 'lucide-react'
import { reeducationService } from '@/services/api/reeducationService'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import { Card, CardContent} from '@/components/common/Card'
import Badge from '@/components/common/Badge'
import EmptyState from '@/components/common/EmptyState'
import { Skeleton } from '@/components/common/Skeleton'
import { motion } from 'framer-motion'

const Programmes: React.FC = () => {
  const navigate = useNavigate()
  const { canCreateProgramme } = usePermissions()
  const [searchTerm, setSearchTerm] = useState('')
  const [niveauFilter, setNiveauFilter] = useState('')
  const [handicapFilter, setHandicapFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data: programmesData, isLoading } = useQuery({
    queryKey: ['programmes', searchTerm, niveauFilter, handicapFilter, page],
    queryFn: () => reeducationService.getProgrammes({
      search: searchTerm || undefined,
      niveau: niveauFilter || undefined,
      handicap: handicapFilter || undefined,
      page,
      page_size: 12,
    }),
  })

  const niveauOptions = [
    { value: '', label: 'Tous les niveaux' },
    { value: 'debutant', label: 'Débutant' },
    { value: 'intermediaire', label: 'Intermédiaire' },
    { value: 'avance', label: 'Avancé' },
  ]

  const handicapOptions = [
    { value: '', label: 'Tous les handicaps' },
    { value: 'moteur', label: 'Handicap moteur' },
    { value: 'visuel', label: 'Handicap visuel' },
    { value: 'auditif', label: 'Handicap auditif' },
    { value: 'mental', label: 'Handicap mental' },
  ]

  const getNiveauColor = (niveau: string) => {
    switch (niveau.toLowerCase()) {
      case 'debutant':
        return 'success'
      case 'intermediaire':
        return 'warning'
      case 'avance':
        return 'danger'
      default:
        return 'default'
    }
  }

  const getStatutColor = (statut: string) => {
    switch (statut.toLowerCase()) {
      case 'publie':
        return 'success'
      case 'brouillon':
        return 'warning'
      case 'archive':
        return 'default'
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
            Programmes de rééducation
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Découvrez et gérez les programmes adaptés à vos besoins
          </p>
        </div>
        {canCreateProgramme() && (
          <Button
            leftIcon={<Plus className="w-5 h-5" />}
            onClick={() => navigate('/reeducation/programmes/nouveau')}
          >
            Créer un programme
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <Input
                placeholder="Rechercher un programme..."
                leftIcon={<Search className="w-5 h-5" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select
              options={niveauOptions}
              value={niveauFilter}
              onChange={setNiveauFilter}
              placeholder="Niveau"
            />
            <Select
              options={handicapOptions}
              value={handicapFilter}
              onChange={setHandicapFilter}
              placeholder="Type de handicap"
            />
          </div>

          {(searchTerm || niveauFilter || handicapFilter) && (
            <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {programmesData?.count || 0} programme(s) trouvé(s)
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm('')
                  setNiveauFilter('')
                  setHandicapFilter('')
                }}
              >
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Programmes Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : programmesData?.results.length === 0 ? (
        <EmptyState
          title="Aucun programme trouvé"
          description="Aucun programme ne correspond à vos critères de recherche"
          icon={<Target className="w-12 h-12" />}
          action={
            canCreateProgramme()
              ? {
                  label: 'Créer un programme',
                  onClick: () => navigate('/reeducation/programmes/nouveau'),
                }
              : undefined
          }
        />
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {programmesData?.results.map((programme) => (
            <motion.div key={programme.id} variants={itemVariants}>
              <Card className="h-full card-hover group">
                <CardContent className="p-6 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {programme.titre}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {programme.description}
                      </p>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant={getNiveauColor(programme.niveau_difficulte)}
                      size="sm"
                    >
                      {programme.niveau_difficulte_display}
                    </Badge>
                    <Badge
                      variant={getStatutColor(programme.statut)}
                      size="sm"
                    >
                      {programme.statut_display}
                    </Badge>
                    {programme.est_public && (
                      <Badge variant="primary" size="sm">
                        Public
                      </Badge>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-center">
                      <div className="flex items-center justify-center text-gray-400 mb-1">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {programme.duree_estimee_semaines}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        semaines
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center text-gray-400 mb-1">
                        <Target className="w-4 h-4" />
                      </div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {programme.exercices_count || 0}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        exercices
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center text-gray-400 mb-1">
                        <Eye className="w-4 h-4" />
                      </div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {programme.nombre_vues || 0}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        vues
                      </div>
                    </div>
                  </div>

                  {/* Creator */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white text-sm font-medium">
                        {programme.createur_nom?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {programme.createur_nom}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Créateur
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/reeducation/programmes/${programme.id}`)}
                    >
                      Voir détails
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {programmesData && programmesData.count > 12 && (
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
              Page {page} sur {Math.ceil(programmesData.count / 12)}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= Math.ceil(programmesData.count / 12)}
            >
              Suivant
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Programmes