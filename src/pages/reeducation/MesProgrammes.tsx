import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Calendar,
  TrendingUp,
  Target,
  Clock,
  Users,
  Award,
  PlayCircle,
  ChevronRight
} from 'lucide-react'
import { reeducationService } from '@/services/api/reeducationService'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import ProgressBar from '@/components/common/ProgressBar'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'
import { formatDate } from '@/utils/helpers'

const MesProgrammes: React.FC = () => {
  const { user } = useAuth()
  const { isPatient } = usePermissions()
  const [activeTab, setActiveTab] = useState<'actifs' | 'completes' | 'attribues'>('actifs')

  const { data: mesProgrammes, isLoading: programmesLoading } = useQuery({
    queryKey: ['mesProgrammes', user?.id],
    queryFn: () => reeducationService.getMesProgrammes(),
    enabled: !!user
  })

  const { data: attributions, isLoading: attributionsLoading } = useQuery({
    queryKey: ['attributions', user?.id],
    queryFn: () => reeducationService.getAttributions(),
    enabled: !!user && isPatient()
  })

  const { data: progression, isLoading: progressionLoading } = useQuery({
    queryKey: ['progression', user?.id],
    queryFn: () => reeducationService.getProgression(),
    enabled: !!user && isPatient()
  })

  const isLoading = programmesLoading || attributionsLoading || progressionLoading

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  const programmesActifs = mesProgrammes?.filter(p => p.statut === 'actif') || []
  const programmesCompletes = mesProgrammes?.filter(p => p.statut === 'termine') || []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Mes programmes
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Suivez vos programmes de rééducation personnalisés
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-4">
                <Target className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {programmesActifs.length}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Programmes actifs
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg mr-4">
                <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {programmesCompletes.length}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Terminés
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg mr-4">
                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {progression?.duree_totale || 0}h
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Temps total
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg mr-4">
                <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {progression?.progression_moyenne || 0}%
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Progression
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList>
          <TabsTrigger value="actifs">
            Programmes actifs ({programmesActifs.length})
          </TabsTrigger>
          <TabsTrigger value="completes">
            Terminés ({programmesCompletes.length})
          </TabsTrigger>
          {isPatient() && (
            <TabsTrigger value="attribues">
              Attribués par thérapeute ({attributions?.length || 0})
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="actifs">
          {programmesActifs.length > 0 ? (
            <div className="space-y-6">
              {programmesActifs.map((programme) => (
                <Card key={programme.id} hoverable>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <div className="flex items-center mb-2">
                              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mr-3">
                                {programme.titre}
                              </h3>
                              <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-300 rounded">
                                {programme.niveau_difficulte_display}
                              </span>
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                              {programme.description}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
                            <span>{programme.duree_estimee_semaines} semaines</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Target className="w-4 h-4 mr-2 flex-shrink-0" />
                            <span>{programme.exercices_count} exercices</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                            <span>Créé le {formatDate(programme.date_creation)}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Users className="w-4 h-4 mr-2 flex-shrink-0" />
                            <span>{programme.nombre_attributions} participants</span>
                          </div>
                        </div>

                        <div className="mb-4">
                          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                            <span>Progression globale</span>
                            <span>75%</span>
                          </div>
                          <ProgressBar
                            value={75}
                            max={100}
                            color="primary"
                            animated
                          />
                        </div>
                      </div>

                      <div className="flex flex-col space-y-3 min-w-[200px]">
                        <Link to={`/reeducation/programmes/${programme.id}`}>
                          <Button className="w-full">
                            <PlayCircle className="w-4 h-4 mr-2" />
                            Continuer
                          </Button>
                        </Link>
                        <Link to={`/reeducation/programmes/${programme.id}#exercices`}>
                          <Button variant="outline" className="w-full">
                            Voir les exercices
                            <ChevronRight className="w-4 h-4 ml-2" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Aucun programme actif"
              description="Découvrez des programmes de rééducation adaptés à vos besoins"
              icon={<Target className="w-12 h-12" />}
              action={{
                label: "Explorer les programmes",
                onClick: () => window.location.href = '/reeducation/programmes'
              }}
            />
          )}
        </TabsContent>

        <TabsContent value="completes">
          {programmesCompletes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {programmesCompletes.map((programme) => (
                <Card key={programme.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                          {programme.titre}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {programme.description}
                        </p>
                      </div>
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 rounded">
                        Terminé
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Durée</span>
                        <span className="font-medium">{programme.duree_estimee_semaines} semaines</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Exercices</span>
                        <span className="font-medium">{programme.exercices_count}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Score final</span>
                        <span className="font-medium text-green-600">92%</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                      <Link to={`/reeducation/programmes/${programme.id}`}>
                        <Button variant="outline" className="w-full">
                          Voir le détail
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Aucun programme terminé"
              description="Commencez par compléter un programme pour le voir apparaître ici"
              icon={<Award className="w-12 h-12" />}
            />
          )}
        </TabsContent>

        {isPatient() && (
          <TabsContent value="attribues">
            {attributions && attributions.length > 0 ? (
              <div className="space-y-6">
                {attributions.map((attribution) => (
                  <Card key={attribution.id}>
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mr-3">
                              {attribution.programme_titre}
                            </h3>
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 rounded">
                              Attribué
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                            <div>
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Thérapeute
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {attribution.therapeute_nom}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Date d'attribution
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {formatDate(attribution.date_attribution)}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Progression
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {attribution.progression}%
                              </p>
                            </div>
                          </div>

                          {attribution.objectifs_personnalises && (
                            <div className="mb-6">
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Objectifs personnalisés
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {attribution.objectifs_personnalises}
                              </p>
                            </div>
                          )}

                          <div className="mb-4">
                            <ProgressBar
                              value={attribution.progression}
                              max={100}
                              color="primary"
                              showValue
                            />
                          </div>
                        </div>

                        <div className="flex flex-col space-y-3 min-w-[200px]">
                          <Link to={`/reeducation/programmes/${attribution.programme}`}>
                            <Button className="w-full">
                              <PlayCircle className="w-4 h-4 mr-2" />
                              Continuer
                            </Button>
                          </Link>
                          {attribution.notes_therapeute && (
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <p className="text-xs text-blue-700 dark:text-blue-300">
                                <strong>Note du thérapeute :</strong> {attribution.notes_therapeute}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Aucun programme attribué"
                description="Votre thérapeute n'a pas encore attribué de programme personnalisé"
                icon={<Users className="w-12 h-12" />}
              />
            )}
          </TabsContent>
        )}
      </Tabs>

      {/* Recommendations */}
      <Card>
        <CardHeader
          title="Recommandations"
          description="Programmes qui pourraient vous intéresser"
        />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card hoverable>
              <CardContent className="p-6">
                <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg w-fit mb-4">
                  <Target className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Renforcement musculaire doux
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Programme de 4 semaines pour développer la force en douceur
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    12 exercices • 4 semaines
                  </span>
                  <Button size="sm" variant="outline">
                    Découvrir
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card hoverable>
              <CardContent className="p-6">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg w-fit mb-4">
                  <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Mobilité articulaire
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Améliorez votre amplitude de mouvement et votre souplesse
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    8 exercices • 6 semaines
                  </span>
                  <Button size="sm" variant="outline">
                    Découvrir
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card hoverable>
              <CardContent className="p-6">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg w-fit mb-4">
                  <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Équilibre et posture
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Programme pour améliorer la stabilité et la posture
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    10 exercices • 8 semaines
                  </span>
                  <Button size="sm" variant="outline">
                    Découvrir
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default MesProgrammes