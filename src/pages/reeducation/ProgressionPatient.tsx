import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp, Calendar, Target, Award,
  BarChart3, Activity, Users, Clock
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell
} from 'recharts';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { reeducationService } from '@/services/api/reeducationService';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import StatsCard from '@/components/dashboard/StatsCard';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const ProgressionPatient: React.FC = () => {
  const { user } = useAuth();
  const { isPatient, isTherapeute } = usePermissions();

  // Récupérer la progression
  const { data: progression, isLoading } = useQuery({
    queryKey: ['progression-patient', user?.id],
    queryFn: () => reeducationService.getProgression(user?.id),
    enabled: !!user && (isPatient() || isTherapeute())
  });

  // Récupérer les statistiques
  const { data: statistiques } = useQuery({
    queryKey: ['statistiques-patient', user?.id],
    queryFn: () => reeducationService.getStatistiques(),
    enabled: !!user && (isPatient() || isTherapeute())
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isPatient() && !isTherapeute()) {
    return (
      <EmptyState
        title="Accès réservé"
        description="Cette page est réservée aux patients et thérapeutes."
        icon={<Award className="w-12 h-12" />}
      />
    );
  }

  // Préparer les données pour les graphiques
  const progressionData = progression?.map((item: any) => ({
    date: new Date(item.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
    progression: item.progression,
    exercices: item.exercices_completes,
    duree: item.duree_totale / 60 
  })) || [];

  const typeExerciceData = [
    { name: 'Mobilité', value: 35 },
    { name: 'Force', value: 25 },
    { name: 'Équilibre', value: 20 },
    { name: 'Étirement', value: 15 },
    { name: 'Coordination', value: 5 },
  ];

  const difficultyData = [
    { name: 'Facile', value: 40 },
    { name: 'Moyen', value: 35 },
    { name: 'Difficile', value: 20 },
    { name: 'Très difficile', value: 5 },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="font-medium text-gray-900 dark:text-white">{label}</p>
          {payload.map((pld: any, index: number) => (
            <p key={index} style={{ color: pld.color }} className="text-sm">
              {pld.dataKey === 'progression' && `Progression: ${pld.value}%`}
              {pld.dataKey === 'exercices' && `Exercices: ${pld.value}`}
              {pld.dataKey === 'duree' && `Durée: ${pld.value.toFixed(1)}h`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Suivi de progression
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Analysez votre évolution et vos performances
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <select className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg">
            <option>30 derniers jours</option>
            <option>3 derniers mois</option>
            <option>6 derniers mois</option>
            <option>Cette année</option>
          </select>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Progression globale"
          value={`${statistiques?.progression_moyenne || 0}%`}
          icon={<TrendingUp className="w-6 h-6" />}
          trend={{
            value: 12,
            isPositive: true,
            label: 'vs mois dernier'
          }}
          color="primary"
        />

        <StatsCard
          title="Exercices complétés"
          value={statistiques?.total_exercices_completes || 0}
          icon={<Target className="w-6 h-6" />}
          description="sur 30 prévus"
          color="success"
        />

        <StatsCard
          title="Série actuelle"
          value={`${statistiques?.serie_jours || 0} jours`}
          icon={<Calendar className="w-6 h-6" />}
          trend={{
            value: 3,
            isPositive: true,
            label: 'nouveau record'
          }}
          color="warning"
        />

        <StatsCard
          title="Temps total"
          value={`${(statistiques?.temps_total_minutes || 0) / 60}h`}
          icon={<Clock className="w-6 h-6" />}
          description="d'entraînement"
          color="info"
        />
      </div>

      {/* Tabs et graphiques */}
      <Tabs defaultValue="progression">
        <TabsList>
          <TabsTrigger value="progression">
            <TrendingUp className="w-4 h-4 mr-2" />
            Progression
          </TabsTrigger>
          <TabsTrigger value="exercices">
            <Activity className="w-4 h-4 mr-2" />
            Exercices
          </TabsTrigger>
          <TabsTrigger value="performance">
            <Award className="w-4 h-4 mr-2" />
            Performance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="progression">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Graphique de progression */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Évolution de la progression
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Progression quotidienne sur les 30 derniers jours
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={progressionData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis 
                          dataKey="date" 
                          stroke="#9CA3AF"
                          fontSize={12}
                        />
                        <YAxis 
                          stroke="#9CA3AF"
                          fontSize={12}
                          tickFormatter={(value) => `${value}%`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="progression"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          dot={{ stroke: '#3b82f6', strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6 }}
                          name="Progression (%)"
                        />
                        <Line
                          type="monotone"
                          dataKey="exercices"
                          stroke="#10b981"
                          strokeWidth={2}
                          dot={{ stroke: '#10b981', strokeWidth: 2, r: 4 }}
                          name="Exercices complétés"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Statistiques détaillées */}
            <div className="space-y-6">
              <Card>
                <CardContent>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Taux de réussite
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Exercices complétés</span>
                        <span className="font-medium">85%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Exécution correcte</span>
                        <span className="font-medium">92%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Assiduité</span>
                        <span className="font-medium">78%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '78%' }}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Répartition par type
                  </h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={typeExerciceData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {typeExerciceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="exercices">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Performance par exercice
                </h3>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={progressionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis 
                        dataKey="date" 
                        stroke="#9CA3AF"
                        fontSize={10}
                      />
                      <YAxis 
                        stroke="#9CA3AF"
                        fontSize={12}
                      />
                      <Tooltip />
                      <Legend />
                      <Bar 
                        dataKey="exercices" 
                        name="Exercices complétés"
                        fill="#3b82f6" 
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Niveau de difficulté
                </h3>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={difficultyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis 
                        dataKey="name" 
                        stroke="#9CA3AF"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#9CA3AF"
                        fontSize={12}
                        tickFormatter={(value) => `${value}%`}
                      />
                      <Tooltip />
                      <Bar 
                        dataKey="value" 
                        name="Pourcentage"
                        fill="#10b981"
                      >
                        {difficultyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardContent>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
                    <Award className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Niveau atteint
                  </h3>
                  <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-4">
                    Intermédiaire
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">
                    Vous avez progressé de 2 niveaux ce mois-ci
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
                    <Target className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Objectifs
                  </h3>
                  <div className="space-y-3">
                    <div className="text-left">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Force musculaire</span>
                        <span>75%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Mobilité</span>
                        <span>90%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '90%' }}></div>
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Endurance</span>
                        <span>60%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/30 mb-4">
                    <Users className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Comparaison
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Votre progression</span>
                        <span className="text-sm font-bold">85%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                        <div className="bg-purple-500 h-4 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Moyenne des utilisateurs</span>
                        <span className="text-sm font-bold">72%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                        <div className="bg-gray-500 h-4 rounded-full" style={{ width: '72%' }}></div>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-green-600 dark:text-green-400 mt-4">
                    +13% au-dessus de la moyenne
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Recommandations */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Recommandations personnalisées
          </h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Augmenter la fréquence des exercices de force
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Vos résultats montrent une marge de progression importante dans ce domaine.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Réduire le temps de récupération
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Vous pouvez réduire progressivement vos temps de pause entre les séries.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center flex-shrink-0">
                <Activity className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Ajouter des exercices d'équilibre
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Intégrez 2 séances d'équilibre par semaine pour améliorer votre stabilité.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProgressionPatient;