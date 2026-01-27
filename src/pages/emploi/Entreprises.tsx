import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, Filter, Building, Award, Users, MapPin, Star, TrendingUp } from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import Pagination from '@/components/common/Pagination'

const Entreprises: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSecteur, setSelectedSecteur] = useState('')
  const [selectedScore, setSelectedScore] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 12

  const { data: entreprisesData, isLoading } = useQuery({
    queryKey: ['entreprises', searchTerm, selectedSecteur, selectedScore, currentPage],
    queryFn: () => emploiService.getEntreprises({
      search: searchTerm,
      secteur: selectedSecteur,
      score_min: selectedScore ? parseInt(selectedScore) : undefined,
      page: currentPage,
    }),
  })

  const { data: filtres, isLoading: filtresLoading } = useQuery({
    queryKey: ['filtresEntreprises'],
    queryFn: () => emploiService.getFiltresDisponibles(),
  })

  const secteurOptions = [
    { value: '', label: 'Tous secteurs' },
    ...(filtres?.secteurs_activite?.map(secteur => ({
      value: secteur.value,
      label: secteur.label,
    })) || []),
  ]

  const scoreOptions = [
    { value: '', label: 'Tous scores' },
    { value: '80', label: '80+ Très inclusif' },
    { value: '60', label: '60+ Inclusif' },
    { value: '40', label: '40+ Moyen' },
  ]

  if (isLoading || filtresLoading) {
    return <LoadingSpinner fullScreen />
  }

  const entreprises = entreprisesData?.results || []
  const totalPages = Math.ceil((entreprisesData?.count || 0) / pageSize)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Entreprises inclusives
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Découvrez les entreprises engagées dans l'insertion professionnelle
        </p>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <Input
                placeholder="Rechercher une entreprise..."
                leftIcon={<Search className="w-5 h-5" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select
              options={secteurOptions}
              value={selectedSecteur}
              onChange={setSelectedSecteur}
              leftIcon={<Filter className="w-5 h-5" />}
            />
            <Select
              options={scoreOptions}
              value={selectedScore}
              onChange={setSelectedScore}
              leftIcon={<Award className="w-5 h-5" />}
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-4">
                <Building className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {entreprisesData?.count || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Entreprises
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg mr-4">
                <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {entreprises.reduce((acc, e) => acc + (e.nb_embauches_ph || 0), 0)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Embauches PH
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg mr-4">
                <Award className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.round(entreprises.reduce((acc, e) => acc + (e.score_inclusivite || 0), 0) / (entreprises.length || 1))}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Score moyen
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg mr-4">
                <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {entreprises.filter(e => e.est_valide).length}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Validées
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des entreprises */}
      {entreprises.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {entreprises.map((entreprise) => (
              <Card key={entreprise.id} hoverable className="h-full">
                <CardContent className="p-6 h-full flex flex-col">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center mb-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white mr-3">
                            {entreprise.nom_entreprise}
                          </h3>
                          {entreprise.est_valide && (
                            <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 rounded">
                              Validée
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {entreprise.secteur_activite_display}
                        </p>
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                          <MapPin className="w-4 h-4 mr-1" />
                          {entreprise.localisation_siege}
                        </div>
                      </div>
                      {entreprise.logo && (
                        <img
                          src={entreprise.logo}
                          alt={entreprise.nom_entreprise}
                          className="w-12 h-12 object-contain rounded-lg"
                        />
                      )}
                    </div>

                    {/* Score d'inclusivité */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <Award className="w-4 h-4 text-yellow-500 mr-2" />
                          <span className="text-sm font-medium">Score d'inclusivité</span>
                        </div>
                        <span className={`text-sm font-bold ${
                          entreprise.score_inclusivite >= 80 ? 'text-green-600' :
                          entreprise.score_inclusivite >= 60 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {entreprise.score_inclusivite}/100
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${
                            entreprise.score_inclusivite >= 80 ? 'bg-green-500' :
                            entreprise.score_inclusivite >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${entreprise.score_inclusivite}%` }}
                        />
                      </div>
                    </div>

                    {/* Infos supplémentaires */}
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Users className="w-4 h-4 mr-2" />
                        <span>{entreprise.taille_entreprise_display}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        <span>{entreprise.nb_embauches_ph || 0} embauches PH</span>
                      </div>
                      {entreprise.partenariats && entreprise.partenariats.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Partenariats :
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {entreprise.partenariats.slice(0, 2).map((partenariat, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded"
                              >
                                {partenariat}
                              </span>
                            ))}
                            {entreprise.partenariats.length > 2 && (
                              <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded">
                                +{entreprise.partenariats.length - 2}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    {entreprise.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-6">
                        {entreprise.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center">
                      <Link to={`/emploi/entreprises/${entreprise.id}`}>
                        <Button variant="outline" size="sm">
                          Voir détails
                        </Button>
                      </Link>
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500 mr-1" />
                        <span className="text-sm font-medium">
                          {Math.round(entreprise.score_inclusivite / 20)}/5
                        </span>
                      </div>
                    </div>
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
          title="Aucune entreprise trouvée"
          description={searchTerm || selectedSecteur || selectedScore
            ? "Aucune entreprise ne correspond à vos critères de recherche."
            : "Aucune entreprise n'est actuellement répertoriée."
          }
          icon={<Building className="w-12 h-12" />}
          action={searchTerm || selectedSecteur || selectedScore
            ? {
                label: "Réinitialiser les filtres",
                onClick: () => {
                  setSearchTerm('')
                  setSelectedSecteur('')
                  setSelectedScore('')
                }
              }
            : undefined
          }
        />
      )}

      {/* Top entreprises */}
      {entreprises.length > 0 && (
        <Card>
          <CardHeader
            title="Top 5 des entreprises les plus inclusives"
            description="Classement basé sur le score d'inclusivité"
          />
          <CardContent>
            <div className="space-y-4">
              {entreprises
                .sort((a, b) => (b.score_inclusivite || 0) - (a.score_inclusivite || 0))
                .slice(0, 5)
                .map((entreprise, index) => (
                  <div
                    key={entreprise.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 flex items-center justify-center bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-bold rounded-lg mr-4">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {entreprise.nom_entreprise}
                        </h4>
                        <div className="flex items-center mt-1">
                          <span className="text-sm text-gray-600 dark:text-gray-400 mr-3">
                            {entreprise.secteur_activite_display}
                          </span>
                          <div className="flex items-center text-sm font-medium">
                            <Award className="w-3 h-3 text-yellow-500 mr-1" />
                            {entreprise.score_inclusivite}/100
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {entreprise.nb_embauches_ph || 0} embauches
                      </span>
                      <Link to={`/emploi/entreprises/${entreprise.id}`}>
                        <Button size="sm" variant="ghost">
                          Voir
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default Entreprises