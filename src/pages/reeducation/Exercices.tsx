import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, Filter, PlayCircle, Clock, Activity, Video, Star } from 'lucide-react'
import { reeducationService } from '@/services/api/reeducationService'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import Pagination from '@/components/common/Pagination'

const Exercices: React.FC = () => {
  const { canCreateExercice } = usePermissions()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 12

  const { data: typesExercices } = useQuery({
    queryKey: ['typesExercices'],
    queryFn: () => reeducationService.getTypesExercices(),
  })

  const { data: exercicesData, isLoading } = useQuery({
    queryKey: ['exercices', searchTerm, selectedType, currentPage],
    queryFn: () => reeducationService.getExercices({
      search: searchTerm,
      type: selectedType,
      page: currentPage,
      page_size: pageSize,
    }),
  })

  const typeOptions = [
    { value: '', label: 'Tous les types' },
    ...(typesExercices?.map(type => ({
      value: type.value,
      label: type.label,
    })) || []),
  ]

  const difficultyOptions = [
    { value: '', label: 'Toutes les difficultés' },
    { value: 'debutant', label: 'Débutant' },
    { value: 'intermediaire', label: 'Intermédiaire' },
    { value: 'avance', label: 'Avancé' },
  ]

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  const exercices = exercicesData?.results || []
  const totalPages = Math.ceil((exercicesData?.count || 0) / pageSize)

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Exercices de rééducation
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Bibliothèque d'exercices thérapeutiques adaptés
          </p>
        </div>
        {canCreateExercice() && (
          <Link to="/reeducation/exercices/create">
            <Button>
              <Activity className="w-4 h-4 mr-2" />
              Créer un exercice
            </Button>
          </Link>
        )}
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Input
                placeholder="Rechercher un exercice..."
                leftIcon={<Search className="w-5 h-5" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select
                options={typeOptions}
                value={selectedType}
                onChange={setSelectedType}
                leftIcon={<Filter className="w-5 h-5" />}
              />
              <Select
                options={difficultyOptions}
                value=""
                onChange={() => {}}
                leftIcon={<Filter className="w-5 h-5" />}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des exercices */}
      {exercices.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exercices.map((exercice) => (
              <Card key={exercice.id} hoverable className="h-full">
                <CardContent className="p-6 h-full flex flex-col">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center mb-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white mr-2">
                            {exercice.titre}
                          </h3>
                          {exercice.est_valide && (
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          )}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                          {exercice.description}
                        </p>
                      </div>
                      {exercice.url_video && (
                        <Video className="w-5 h-5 text-blue-500 flex-shrink-0" />
                      )}
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Activity className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span className="capitalize">{exercice.type_exercice_display}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span>{exercice.duree_estimee_minutes} minutes</span>
                      </div>
                      {exercice.programme_titre && (
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Programme : {exercice.programme_titre}
                        </div>
                      )}
                    </div>

                    {exercice.materiel_requis && exercice.materiel_requis.length > 0 && (
                      <div className="mb-6">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Matériel nécessaire :
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {exercice.materiel_requis.slice(0, 3).map((materiel, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded"
                            >
                              {materiel}
                            </span>
                          ))}
                          {exercice.materiel_requis.length > 3 && (
                            <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded">
                              +{exercice.materiel_requis.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                    <Link to={`/reeducation/exercices/${exercice.id}`} className="w-full">
                      <Button className="w-full">
                        <PlayCircle className="w-4 h-4 mr-2" />
                        Démarrer l'exercice
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="Aucun exercice trouvé"
          description={searchTerm || selectedType 
            ? "Aucun exercice ne correspond à vos critères de recherche."
            : "La bibliothèque d'exercices est actuellement vide."
          }
          icon={<Activity className="w-12 h-12" />}
          action={searchTerm || selectedType 
            ? {
                label: "Réinitialiser les filtres",
                onClick: () => {
                  setSearchTerm('')
                  setSelectedType('')
                }
              }
            : canCreateExercice()
            ? {
                label: "Créer le premier exercice",
                onClick: () => window.location.href = '/reeducation/exercices/create'
              }
            : undefined
          }
        />
      )}

      {/* Statistiques */}
      <Card>
        <CardHeader title="Statistiques de la bibliothèque" />
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-4">
              <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                {exercicesData?.count || 0}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Exercices total</p>
            </div>
            <div className="text-center p-4">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">
                {typesExercices?.length || 0}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Types différents</p>
            </div>
            <div className="text-center p-4">
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">
                24h
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Contenu total</p>
            </div>
            <div className="text-center p-4">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                98%
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Taux de satisfaction</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Exercices