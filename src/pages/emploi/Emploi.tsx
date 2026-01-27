import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Search,
  Filter,
  Briefcase,
  MapPin,
  Clock,
  TrendingUp,
  Building,
  Users,
  Award,
  ChevronRight
} from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Select from '@/components/common/Select'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import StatsCard from '@/components/dashboard/StatsCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'

const Emploi: React.FC = () => {
  const { user } = useAuth()
  const { isPatient, isEntreprise, canCreateOffre } = usePermissions()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['emploiStats', user?.id],
    queryFn: () => emploiService.getEmploiStats(),
  })

  const { data: offresRecentes, isLoading: offresLoading } = useQuery({
    queryKey: ['offresRecentes', searchTerm],
    queryFn: () => emploiService.getOffres({
      search: searchTerm,
      page_size: 6,
    }),
  })

  const { data: entreprisesTop, isLoading: entreprisesLoading } = useQuery({
    queryKey: ['entreprisesTop'],
    queryFn: () => emploiService.getEntreprises({
      score_min: 80,
    }),
  })

  const { data: filtres, isLoading: filtresLoading } = useQuery({
    queryKey: ['filtresEmploi'],
    queryFn: () => emploiService.getFiltresDisponibles(),
  })

  const isLoading = statsLoading || offresLoading || entreprisesLoading || filtresLoading

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  const typeContratOptions = [
    { value: '', label: 'Tous types' },
    ...(filtres?.types_contrat?.map(type => ({
      value: type.value,
      label: type.label,
    })) || []),
  ]

  const secteurOptions = [
    { value: '', label: 'Tous secteurs' },
    ...(filtres?.secteurs_activite?.map(secteur => ({
      value: secteur.value,
      label: secteur.label,
    })) || []),
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Emploi & Insertion
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Trouvez des opportunités professionnelles adaptées à votre profil
          </p>
        </div>
        {canCreateOffre() && (
          <Link to="/emploi/offres/create">
            <Button>
              <Briefcase className="w-4 h-4 mr-2" />
              Publier une offre
            </Button>
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Offres actives"
          value={stats?.offres_actives || 0}
          icon={<Briefcase className="w-6 h-6" />}
          color="primary"
        />
        <StatsCard
          title="Entreprises inclusives"
          value={stats?.entreprises_inclusives || 0}
          icon={<Building className="w-6 h-6" />}
          color="success"
        />
        <StatsCard
          title="Score d'inclusivité moyen"
          value={`${stats?.score_inclusivite_moyen || 0}/100`}
          icon={<Award className="w-6 h-6" />}
          color="warning"
        />
        <StatsCard
          title="Taux de matching"
          value={`${stats?.taux_matching || 0}%`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="info"
        />
      </div>

      {/* Recherche rapide */}
      <Card>
        <CardHeader title="Rechercher une opportunité" />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <Input
                placeholder="Métier, compétence, entreprise..."
                leftIcon={<Search className="w-5 h-5" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select
              options={typeContratOptions}
              value={selectedType}
              onChange={setSelectedType}
              leftIcon={<Filter className="w-5 h-5" />}
              placeholder="Type de contrat"
            />
            <Select
              options={secteurOptions}
              value=""
              onChange={() => {}}
              leftIcon={<Filter className="w-5 h-5" />}
              placeholder="Secteur"
            />
          </div>
        </CardContent>
      </Card>

      {/* Offres récentes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Offres récentes"
              action={
                <Link to="/emploi/offres">
                  <Button variant="outline" size="sm">
                    Voir toutes
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              }
            />
            <CardContent>
              {offresRecentes?.results && offresRecentes.results.length > 0 ? (
                <div className="space-y-4">
                  {offresRecentes.results.slice(0, 5).map((offre) => (
                    <div
                      key={offre.id}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <h3 className="font-semibold text-gray-900 dark:text-white mr-3">
                              {offre.titre_poste}
                            </h3>
                            <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-300 rounded">
                              {offre.type_contrat_display}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 mb-3">
                            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                              <Building className="w-4 h-4 mr-1" />
                              {offre.entreprise_nom}
                            </div>
                            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                              <MapPin className="w-4 h-4 mr-1" />
                              {offre.localisation}
                            </div>
                            {offre.tele_travail_possible && (
                              <div className="flex items-center text-sm text-green-600 dark:text-green-400">
                                🏠 Télétravail possible
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                            {offre.description.substring(0, 150)}...
                          </p>
                        </div>
                        <Link to={`/emploi/offres/${offre.id}`}>
                          <Button size="sm">
                            Postuler
                          </Button>
                        </Link>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center space-x-4">
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            <Award className="w-4 h-4 inline mr-1" />
                            Score: {offre.niveau_adaptation_display}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            <Clock className="w-4 h-4 inline mr-1" />
                            Publiée le {new Date(offre.date_publication).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {offre.nombre_candidatures} candidatures
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Aucune offre disponible"
                  description="Les offres d'emploi seront bientôt publiées"
                  icon={<Briefcase className="w-12 h-12" />}
                />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Entreprises inclusives */}
          <Card>
            <CardHeader title="Entreprises inclusives" />
            <CardContent>
              {entreprisesTop?.results && entreprisesTop.results.length > 0 ? (
                <div className="space-y-4">
                  {entreprisesTop.results.map((entreprise) => (
                    <Link
                      key={entreprise.id}
                      to={`/emploi/entreprises/${entreprise.id}`}
                      className="block p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-center">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 dark:text-white truncate">
                            {entreprise.nom_entreprise}
                          </h4>
                          <div className="flex items-center mt-1">
                            <span className="text-sm text-gray-600 dark:text-gray-400 mr-3">
                              {entreprise.secteur_activite_display}
                            </span>
                            <div className="flex items-center text-sm font-medium text-green-600 dark:text-green-400">
                              <Award className="w-3 h-3 mr-1" />
                              {entreprise.score_inclusivite}/100
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  Aucune entreprise pour le moment
                </p>
              )}
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Link to="/emploi/entreprises" className="w-full">
                  <Button variant="outline" className="w-full">
                    Voir toutes les entreprises
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card>
            <CardHeader title="Actions rapides" />
            <CardContent className="space-y-3">
              {isPatient() ? (
                <>
                  <Link to="/profil/professionnel">
                    <Button variant="outline" className="w-full justify-start">
                      <Users className="w-4 h-4 mr-2" />
                      Compléter mon profil pro
                    </Button>
                  </Link>
                  <Link to="/emploi/candidatures">
                    <Button variant="outline" className="w-full justify-start">
                      <Briefcase className="w-4 h-4 mr-2" />
                      Mes candidatures
                    </Button>
                  </Link>
                </>
              ) : isEntreprise() ? (
                <>
                  <Link to="/emploi/offres/create">
                    <Button variant="outline" className="w-full justify-start">
                      <Briefcase className="w-4 h-4 mr-2" />
                      Publier une offre
                    </Button>
                  </Link>
                  <Link to="/emploi/candidatures">
                    <Button variant="outline" className="w-full justify-start">
                      <Users className="w-4 h-4 mr-2" />
                      Voir les candidatures
                    </Button>
                  </Link>
                </>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
                  Connectez-vous pour accéder aux fonctionnalités
                </p>
              )}
            </CardContent>
          </Card>

          {/* Stats side */}
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                    +85%
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Taux d'embauche via HandiPro
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">
                    4.8/5
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Satisfaction employeurs
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">
                    92%
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Rétention à 1 an
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Emploi