import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users, Building, Activity, TrendingUp,
  Download, BarChart3,
  DollarSign, Target, Clock, Award
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import EmptyState from '@/components/common/EmptyState';
import StatsCard from '@/components/dashboard/StatsCard';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs';

// Données simulées pour les statistiques (à remplacer par les appels API)
const StatistiquesAvancees: React.FC = () => {
  const { user } = useAuth();
  const { isAdmin } = usePermissions();
  const [period, setPeriod] = useState('30j');
  const [chartType, setChartType] = useState('line');

  // Statistiques générales
  const statsGenerales = {
    totalUtilisateurs: 1245,
    nouvellesInscriptions: 45,
    tauxCroissance: 12.5,
    utilisateursActifs: 890,
    tauxActivation: 71.5,
    totalEntreprises: 87,
    entreprisesValidees: 76,
    totalTherapeutes: 156,
    therapeutesValides: 142,
    totalPatients: 1002,
    programmesActifs: 234,
    offresActives: 189,
    candidaturesMois: 345
  };

  // Données d'évolution
  const evolutionData = [
    { date: '01/01', utilisateurs: 1000, entreprises: 70, therapeutes: 120 },
    { date: '01/08', utilisateurs: 1050, entreprises: 72, therapeutes: 125 },
    { date: '01/15', utilisateurs: 1100, entreprises: 75, therapeutes: 130 },
    { date: '01/22', utilisateurs: 1150, entreprises: 78, therapeutes: 135 },
    { date: '01/29', utilisateurs: 1200, entreprises: 82, therapeutes: 140 },
    { date: '02/05', utilisateurs: 1245, entreprises: 87, therapeutes: 156 }
  ];

  // Répartition par rôle
  const roleData = [
    { name: 'Patients', value: 1002, color: '#3b82f6' },
    { name: 'Thérapeutes', value: 156, color: '#10b981' },
    { name: 'Entreprises', value: 87, color: '#8b5cf6' }
  ];

  // Activité quotidienne
  const activityData = [
    { jour: 'Lun', connexions: 345, exercices: 123, candidatures: 45 },
    { jour: 'Mar', connexions: 412, exercices: 156, candidatures: 56 },
    { jour: 'Mer', connexions: 389, exercices: 134, candidatures: 48 },
    { jour: 'Jeu', connexions: 478, exercices: 167, candidatures: 62 },
    { jour: 'Ven', connexions: 423, exercices: 145, candidatures: 51 },
    { jour: 'Sam', connexions: 356, exercices: 128, candidatures: 42 },
    { jour: 'Dim', connexions: 312, exercices: 112, candidatures: 41 }
  ];

  // Performance plateforme
  const performanceData = [
    { metrique: 'Temps de réponse API', valeur: 245, unite: 'ms', tendance: -12 },
    { metrique: 'Taux de succès API', valeur: 99.8, unite: '%', tendance: 0.2 },
    { metrique: 'Uptime', valeur: 99.95, unite: '%', tendance: 0.05 },
    { metrique: 'Utilisateurs simultanés', valeur: 245, unite: '', tendance: 15 }
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="font-medium text-gray-900 dark:text-white mb-2">{label}</p>
          {payload.map((pld: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: pld.color }}>
              {pld.name}: {pld.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (!isAdmin()) {
    return (
      <EmptyState
        title="Accès réservé"
        description="Cette page est réservée aux administrateurs."
        icon={<Award className="w-12 h-12" />}
      />
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Statistiques avancées
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Analyse approfondie de la plateforme
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Select
            value={period}
            onChange={setPeriod}
            options={[
              { value: '7j', label: '7 derniers jours' },
              { value: '30j', label: '30 derniers jours' },
              { value: '90j', label: '3 derniers mois' },
              { value: '1a', label: 'Cette année' },
            ]}
            className="w-48"
          />
          <Button leftIcon={<Download className="w-4 h-4" />}>
            Exporter
          </Button>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Utilisateurs totaux"
          value={statsGenerales.totalUtilisateurs.toString()}
          icon={<Users className="w-6 h-6" />}
          trend={{
            value: statsGenerales.tauxCroissance,
            isPositive: true,
            label: 'vs mois dernier'
          }}
          color="primary"
        />

        <StatsCard
          title="Entreprises"
          value={statsGenerales.totalEntreprises.toString()}
          icon={<Building className="w-6 h-6" />}
          description={`${statsGenerales.entreprisesValidees} validées`}
          color="success"
        />

        <StatsCard
          title="Thérapeutes"
          value={statsGenerales.totalTherapeutes.toString()}
          icon={<Activity className="w-6 h-6" />}
          description={`${statsGenerales.therapeutesValides} validés`}
          color="warning"
        />

        <StatsCard
          title="Taux d'activation"
          value={`${statsGenerales.tauxActivation}%`}
          icon={<TrendingUp className="w-6 h-6" />}
          trend={{
            value: 5.2,
            isPositive: true,
            label: 'vs mois dernier'
          }}
          color="info"
        />
      </div>

      {/* Tabs et graphiques */}
      <Tabs defaultValue="evolution">
        <TabsList>
          <TabsTrigger value="evolution">
            <TrendingUp className="w-4 h-4 mr-2" />
            Évolution
          </TabsTrigger>
          <TabsTrigger value="repartition">
            <PieChart className="w-4 h-4 mr-2" />
            Répartition
          </TabsTrigger>
          <TabsTrigger value="activite">
            <BarChart3 className="w-4 h-4 mr-2" />
            Activité
          </TabsTrigger>
          <TabsTrigger value="performance">
            <Target className="w-4 h-4 mr-2" />
            Performance
          </TabsTrigger>
        </TabsList>

        <TabsContent value="evolution">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Évolution de la plateforme
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Croissance sur les 30 derniers jours
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={evolutionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#9CA3AF"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="#9CA3AF"
                      fontSize={12}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="utilisateurs"
                      name="Utilisateurs"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={{ stroke: '#3b82f6', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="entreprises"
                      name="Entreprises"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ stroke: '#10b981', strokeWidth: 2, r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="therapeutes"
                      name="Thérapeutes"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      dot={{ stroke: '#8b5cf6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="repartition">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Répartition par rôle
                </h3>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={roleData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {roleData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Détails par rôle
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {roleData.map((role, index) => (
                    <div key={role.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: COLORS[index] }}
                        />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {role.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-gray-900 dark:text-white">
                          {role.value}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {((role.value / statsGenerales.totalUtilisateurs) * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activite">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Activité quotidienne
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Nombre de connexions, exercices et candidatures par jour
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="jour" 
                      stroke="#9CA3AF"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="#9CA3AF"
                      fontSize={12}
                    />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="connexions" 
                      name="Connexions"
                      fill="#3b82f6" 
                    />
                    <Bar 
                      dataKey="exercices" 
                      name="Exercices"
                      fill="#10b981" 
                    />
                    <Bar 
                      dataKey="candidatures" 
                      name="Candidatures"
                      fill="#8b5cf6" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Performance de la plateforme
              </h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {performanceData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {item.metrique}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {item.tendance > 0 ? 'Amélioration' : 'Dégradation'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {item.valeur} {item.unite}
                      </div>
                      <div className={`text-sm ${item.tendance > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                        {item.tendance > 0 ? '+' : ''}{item.tendance}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Métriques additionnelles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
                <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                Temps moyen de session
              </h4>
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                24:36
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                minutes par utilisateur
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
                <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                Taux de rétention
              </h4>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                78.4%
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                sur 30 jours
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 mb-4">
                <DollarSign className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                Coût par utilisateur
              </h4>
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                342 FCFA
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                par mois
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StatistiquesAvancees;