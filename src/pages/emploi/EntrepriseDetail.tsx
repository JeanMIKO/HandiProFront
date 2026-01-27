import React from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  Building,
  MapPin,
  Phone,
  Mail,
  Globe,
  Award,
  Users,
  TrendingUp,
  Star,
  Briefcase,
  CheckCircle,
  ExternalLink
} from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'

const EntrepriseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { isPatient } = usePermissions()

  const { data: entreprise, isLoading } = useQuery({
    queryKey: ['entreprise', id],
    queryFn: () => emploiService.getEntreprise(id!),
    enabled: !!id,
  })

  const { data: offresEntreprise, isLoading: offresLoading } = useQuery({
    queryKey: ['offresEntreprise', id],
    queryFn: () => emploiService.getOffres({ page_size: 5 }),
    enabled: !!id,
  })

  if (isLoading || offresLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (!entreprise) {
    return (
      <div className="text-center py-12">
        <EmptyState
          title="Entreprise non trouvée"
          description="L'entreprise que vous recherchez n'existe pas ou a été supprimée."
          icon={<Building className="w-12 h-12" />}
          action={{
            label: "Retour aux entreprises",
            onClick: () => navigate('/emploi/entreprises')
          }}
        />
      </div>
    )
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400'
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-900/30'
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30'
    return 'bg-red-100 dark:bg-red-900/30'
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center mb-4">
            <Link to="/emploi/entreprises">
              <Button variant="ghost" size="sm" className="mr-4">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {entreprise.nom_entreprise}
              </h1>
              <div className="flex items-center space-x-4 mt-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">
                  <Building className="w-3 h-3 mr-1" />
                  {entreprise.secteur_activite_display}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-300">
                  <Users className="w-3 h-3 mr-1" />
                  {entreprise.taille_entreprise_display}
                </span>
                {entreprise.est_valide && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Validée
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-6 mt-4">
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <MapPin className="w-5 h-5 mr-2" />
              {entreprise.localisation_siege}
            </div>
            {entreprise.site_web && (
              <a
                href={entreprise.site_web}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-primary-600 hover:text-primary-500 dark:text-primary-400"
              >
                <Globe className="w-5 h-5 mr-2" />
                Site web
                <ExternalLink className="w-4 h-4 ml-1" />
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-col space-y-3">
          {isPatient() && (
            <Button className="w-full md:w-auto">
              <Briefcase className="w-4 h-4 mr-2" />
              Postuler
            </Button>
          )}
          <Button variant="outline" className="w-full md:w-auto">
            <Star className="w-4 h-4 mr-2" />
            Suivre
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Aperçu</TabsTrigger>
              <TabsTrigger value="policies">Politiques</TabsTrigger>
              <TabsTrigger value="offres">Offres d'emploi</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <Card>
                <CardHeader title="À propos" />
                <CardContent>
                  {entreprise.description ? (
                    <div className="prose dark:prose-invert max-w-none">
                      <p className="whitespace-pre-line">{entreprise.description}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400">
                      Aucune description disponible pour cette entreprise.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Contact */}
              <Card>
                <CardHeader title="Contact" />
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                        Contact RH
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                          <Users className="w-4 h-4 mr-2" />
                          {entreprise.contact_rh}
                        </div>
                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                          <Mail className="w-4 h-4 mr-2" />
                          {entreprise.email_contact}
                        </div>
                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                          <Phone className="w-4 h-4 mr-2" />
                          {entreprise.telephone_contact}
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                        Zones d'opération
                      </h4>
                      {entreprise.regions_operation && entreprise.regions_operation.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {entreprise.regions_operation.map((region, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full"
                            >
                              {region}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 dark:text-gray-400">
                          Information non disponible
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="policies">
              <Card>
                <CardHeader title="Politiques d'inclusion" />
                <CardContent>
                  {entreprise.politiques_inclusion && entreprise.politiques_inclusion.length > 0 ? (
                    <div className="space-y-4">
                      {entreprise.politiques_inclusion.map((politique, index) => (
                        <div key={index} className="flex items-start">
                          <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                              {politique}
                            </h4>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400">
                      Aucune politique d'inclusion spécifiée.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Aménagements disponibles */}
              <Card>
                <CardHeader title="Aménagements disponibles" />
                <CardContent>
                  {entreprise.amenagements_disponibles && entreprise.amenagements_disponibles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {entreprise.amenagements_disponibles.map((amenagement, index) => (
                        <div
                          key={index}
                          className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                        >
                          <div className="flex items-center">
                            <Award className="w-4 h-4 text-primary-600 dark:text-primary-400 mr-2" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {amenagement}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400">
                      Aucun aménagement spécifié.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="offres">
              {offresEntreprise?.results && offresEntreprise.results.length > 0 ? (
                <div className="space-y-4">
                  {offresEntreprise.results.map((offre) => (
                    <Card key={offre.id} hoverable>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <h4 className="font-semibold text-gray-900 dark:text-white mr-3">
                                {offre.titre_poste}
                              </h4>
                              <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-300 rounded">
                                {offre.type_contrat_display}
                              </span>
                            </div>
                            <div className="flex items-center space-x-4 mb-3">
                              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                <MapPin className="w-4 h-4 mr-1" />
                                {offre.localisation}
                              </div>
                              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                <TrendingUp className="w-4 h-4 mr-1" />
                                {offre.niveau_adaptation_display}
                              </div>
                              {offre.tele_travail_possible && (
                                <span className="text-sm text-green-600 dark:text-green-400">
                                  🏠 Télétravail possible
                                </span>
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
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            Publiée le {new Date(offre.date_publication).toLocaleDateString('fr-FR')}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {offre.nombre_candidatures} candidatures
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Aucune offre disponible"
                  description="Cette entreprise n'a pas encore publié d'offre d'emploi."
                  icon={<Briefcase className="w-12 h-12" />}
                />
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Score d'inclusivité */}
          <Card>
            <CardHeader title="Score d'inclusivité" />
            <CardContent>
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${getScoreBgColor(entreprise.score_inclusivite)} mb-4`}>
                  <span className={`text-3xl font-bold ${getScoreColor(entreprise.score_inclusivite)}`}>
                    {entreprise.score_inclusivite}
                  </span>
                </div>
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <span>Score global</span>
                    <span>{entreprise.score_inclusivite}/100</span>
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
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {entreprise.score_inclusivite >= 80 
                    ? "Entreprise très inclusive, fortement recommandée"
                    : entreprise.score_inclusivite >= 60
                    ? "Entreprise inclusive, engagements vérifiés"
                    : "Engagements d'inclusion à renforcer"
                  }
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Statistiques */}
          <Card>
            <CardHeader title="Statistiques" />
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Embauches PH
                  </p>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                    {entreprise.nb_embauches_ph || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Taille
                  </p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {entreprise.taille_entreprise_display}
                  </p>
                </div>
                {entreprise.date_creation && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Membre depuis
                    </p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {new Date(entreprise.date_creation).getFullYear()}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Partenariats */}
          {entreprise.partenariats && entreprise.partenariats.length > 0 && (
            <Card>
              <CardHeader title="Partenariats" />
              <CardContent>
                <div className="space-y-3">
                  {entreprise.partenariats.map((partenariat, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mr-3" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {partenariat}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions rapides */}
          <Card>
            <CardHeader title="Actions rapides" />
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Mail className="w-4 h-4 mr-2" />
                Contacter le RH
              </Button>
              <Link to={`/emploi/offres?entreprise=${entreprise.id}`} className="w-full">
                <Button variant="outline" className="w-full justify-start">
                  <Briefcase className="w-4 h-4 mr-2" />
                  Voir toutes les offres
                </Button>
              </Link>
              {isPatient() && (
                <Button className="w-full">
                  <Star className="w-4 h-4 mr-2" />
                  Ajouter aux favoris
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default EntrepriseDetail