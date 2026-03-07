import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Calendar, Target, Clock, Users, 
  ChevronRight, Play, CheckCircle, 
  AlertCircle, BarChart3 
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { reeducationService } from '@/services/api/reeducationService';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import ProgressBar from '@/components/common/ProgressBar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs';
import Badge from '@/components/common/Badge';

interface Attribution {
  id: string;
  programme: string;
  programme_titre: string;
  statut: string;
  progression: number;
  exercices_count: number;
  duree_estimee_semaines: number;
  niveau_difficulte: string;
  niveau_difficulte_display: string;
  therapeute_nom: string;
  derniere_seance: string;
  programme_details?: {
    description: string;
  };
  attribution_details?: {
    date_fin_reelle: string;
  };
  exercices_completes: number;
}

interface Programme {
  id: string;
  titre: string;
  description: string;
  duree_estimee_semaines: number;
  niveau_difficulte: string;
  niveau_difficulte_display: string;
  exercices_count: number;
  exercices?: any[];
}

const MesProgrammes: React.FC = () => {
  const { user } = useAuth();
  const { isPatient } = usePermissions();
  const [activeTab, setActiveTab] = useState('actifs');

  // Récupérer les programmes attribués
  const { data: attributionsResponse, isLoading } = useQuery<unknown, unknown, Attribution[]>({
    queryKey: ['mes-programmes', user?.id],
    queryFn: () => reeducationService.getAttributions() as Promise<unknown>,
    enabled: !!user && isPatient(),
    select: (data: unknown): Attribution[] => {
      if (Array.isArray(data)) {
        return data as Attribution[];
      }
      
      if (data && typeof data === 'object' && data !== null) {
        const dataObj = data as Record<string, unknown>;
        
        if (Array.isArray(dataObj.results)) {
          return dataObj.results as Attribution[];
        }
        
        if (Array.isArray(dataObj.data)) {
          return dataObj.data as Attribution[];
        }
        
        if (Array.isArray(dataObj.attributions)) {
          return dataObj.attributions as Attribution[];
        }
        
        if (Array.isArray(dataObj.programmes)) {
          return dataObj.programmes as Attribution[];
        }
        
        // Si on ne trouve pas de tableau, retourner un tableau vide
        return [];
      }
      
      return [];
    }
  });

  // Récupérer les programmes personnels
  const { data: programmesPersonnelsResponse } = useQuery<unknown, unknown, Programme[]>({
    queryKey: ['programmes-personnels', user?.id],
    queryFn: () => reeducationService.getMesProgrammes() as Promise<unknown>,
    enabled: !!user && isPatient(),
    select: (data: unknown): Programme[] => {
      if (Array.isArray(data)) {
        return data as Programme[];
      }
      
      if (data && typeof data === 'object' && data !== null) {
        const dataObj = data as Record<string, unknown>;
        
        if (Array.isArray(dataObj.results)) {
          return dataObj.results as Programme[];
        }
        
        if (Array.isArray(dataObj.data)) {
          return dataObj.data as Programme[];
        }
        
        if (Array.isArray(dataObj.programmes)) {
          return dataObj.programmes as Programme[];
        }
        
        return [];
      }
      
      return [];
    }
  });

  // Récupérer les programmes publics
  const { data: programmesPublicsResponse } = useQuery<unknown, unknown, Programme[]>({
    queryKey: ['programmes-publics'],
    queryFn: () => reeducationService.getProgrammesPublics() as Promise<unknown>,
    enabled: !!user && isPatient(),
    select: (data: unknown): Programme[] => {
      if (Array.isArray(data)) {
        return data as Programme[];
      }
      
      if (data && typeof data === 'object' && data !== null) {
        const dataObj = data as Record<string, unknown>;
        
        if (Array.isArray(dataObj.results)) {
          return dataObj.results as Programme[];
        }
        
        if (Array.isArray(dataObj.data)) {
          return dataObj.data as Programme[];
        }
        
        if (Array.isArray(dataObj.programmes)) {
          return dataObj.programmes as Programme[];
        }
        
        return [];
      }
      
      return [];
    }
  });

  // Normaliser les données en tableaux
  const attributionsArray = attributionsResponse || [];
  const programmesPersonnelsArray = programmesPersonnelsResponse || [];
  const programmesPublicsArray = programmesPublicsResponse || [];

  // Filtrer les programmes
  const programmesActifs = useMemo(() => {
    return attributionsArray.filter((a: Attribution) => 
      a.statut === 'en_cours' && !a.attribution_details?.date_fin_reelle
    );
  }, [attributionsArray]);

  const programmesTermines = useMemo(() => {
    return attributionsArray.filter((a: Attribution) => 
      a.statut === 'termine' || a.attribution_details?.date_fin_reelle
    );
  }, [attributionsArray]);

  const handleCommencerProgramme = (programmeId: string) => {
    window.location.href = `/reeducation/exercices/aujourdhui?programme=${programmeId}`;
  };

  const handleVoirDetails = (programmeId: string) => {
    window.location.href = `/reeducation/programmes/${programmeId}`;
  };

  const handleAssignerProgramme = (programmeId: string) => {
    window.location.href = `/reeducation/programmes/${programmeId}/attribuer`;
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isPatient()) {
    return (
      <EmptyState
        title="Accès réservé"
        description="Cette page est réservée aux patients."
        icon={<AlertCircle className="w-12 h-12" />}
      />
    );
  }

  const renderProgrammeCard = (programme: Attribution | Programme, isAttribue = true) => {
    const isAttribution = 'programme_titre' in programme;
    
    return (
      <Card key={programme.id} hoverable>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {isAttribution ? (programme as Attribution).programme_titre : (programme as Programme).titre}
              </h3>
              <div className="flex items-center space-x-4 mt-2">
                <Badge variant={
                  programme.niveau_difficulte === 'debutant' ? 'success' :
                  programme.niveau_difficulte === 'intermediaire' ? 'warning' :
                  programme.niveau_difficulte === 'avance' ? 'danger' : 'default'
                }>
                  {programme.niveau_difficulte_display || 'N/A'}
                </Badge>
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                  <Clock className="w-4 h-4 mr-1" />
                  {programme.duree_estimee_semaines} semaines
                </div>
                {isAttribue && isAttribution && (programme as Attribution).therapeute_nom && (
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <Users className="w-4 h-4 mr-1" />
                    {(programme as Attribution).therapeute_nom}
                  </div>
                )}
              </div>
            </div>
            {isAttribue && isAttribution && (
              <ProgressBar
                value={(programme as Attribution).progression || 0}
                size="sm"
                showValue
                color="primary"
              />
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2">
              {isAttribution 
                ? (programme as Attribution).programme_details?.description 
                : (programme as Programme).description || 'Aucune description'}
            </p>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center text-gray-500 dark:text-gray-400">
                <Target className="w-4 h-4 mr-1" />
                {programme.exercices_count || (programme as Programme).exercices?.length || 0} exercices
              </div>
              
              {isAttribue && isAttribution && (programme as Attribution).derniere_seance && (
                <div className="flex items-center text-gray-500 dark:text-gray-400">
                  <Calendar className="w-4 h-4 mr-1" />
                  Dernière séance: {format(new Date((programme as Attribution).derniere_seance), 'dd/MM/yyyy')}
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleVoirDetails(
                  isAttribution ? (programme as Attribution).programme : programme.id
                )}
              >
                Détails
              </Button>
              
              {isAttribue ? (
                <Button
                  size="sm"
                  onClick={() => handleCommencerProgramme(
                    isAttribution ? (programme as Attribution).programme : programme.id
                  )}
                  leftIcon={<Play className="w-4 h-4" />}
                >
                  Continuer
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => handleAssignerProgramme(programme.id)}
                  leftIcon={<CheckCircle className="w-4 h-4" />}
                >
                  Demander attribution
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Mes programmes
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Gérer vos programmes de rééducation
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Button
            variant="outline"
            leftIcon={<BarChart3 className="w-4 h-4" />}
            onClick={() => window.location.href = '/reeducation/progression'}
          >
            Voir ma progression
          </Button>
          <Button
            onClick={() => window.location.href = '/reeducation/programmes'}
            leftIcon={<ChevronRight className="w-4 h-4" />}
          >
            Explorer les programmes
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="actifs" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="actifs">
            Actifs ({programmesActifs.length})
          </TabsTrigger>
          <TabsTrigger value="termines">
            Terminés ({programmesTermines.length})
          </TabsTrigger>
          <TabsTrigger value="personnels">
            Personnels ({programmesPersonnelsArray.length})
          </TabsTrigger>
          <TabsTrigger value="publics">
            Publics ({programmesPublicsArray.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="actifs">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmesActifs.length > 0 ? (
              programmesActifs.map((programme: Attribution) => renderProgrammeCard(programme))
            ) : (
              <div className="col-span-3">
                <EmptyState
                  title="Aucun programme actif"
                  description="Vous n'avez aucun programme en cours actuellement."
                  icon={<Target className="w-12 h-12" />}
                  action={{
                    label: "Explorer les programmes",
                    onClick: () => window.location.href = '/reeducation/programmes'
                  }}
                />
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="termines">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmesTermines.length > 0 ? (
              programmesTermines.map((programme: Attribution) => renderProgrammeCard(programme))
            ) : (
              <div className="col-span-3">
                <EmptyState
                  title="Aucun programme terminé"
                  description="Vous n'avez pas encore terminé de programme."
                  icon={<CheckCircle className="w-12 h-12" />}
                />
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="personnels">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmesPersonnelsArray.length > 0 ? (
              programmesPersonnelsArray.map((programme: Programme) => renderProgrammeCard(programme, false))
            ) : (
              <div className="col-span-3">
                <EmptyState
                  title="Aucun programme personnel"
                  description="Vous n'avez pas encore créé de programme personnel."
                  icon={<Users className="w-12 h-12" />}
                  action={{
                    label: "Créer un programme",
                    onClick: () => window.location.href = '/reeducation/programmes/creer'
                  }}
                />
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="publics">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programmesPublicsArray.length > 0 ? (
              programmesPublicsArray.map((programme: Programme) => renderProgrammeCard(programme, false))
            ) : (
              <div className="col-span-3">
                <EmptyState
                  title="Aucun programme public"
                  description="Aucun programme public disponible pour le moment."
                  icon={<AlertCircle className="w-12 h-12" />}
                />
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Statistiques rapides */}
      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                {programmesActifs.length}
              </div>
              <p className="text-gray-600 dark:text-gray-400">Programmes actifs</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                {programmesTermines.length}
              </div>
              <p className="text-gray-600 dark:text-gray-400">Programmes terminés</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                {attributionsArray.reduce((acc: number, curr: Attribution) => 
                  acc + (curr.exercices_completes || 0), 0)}
              </div>
              <p className="text-gray-600 dark:text-gray-400">Exercices complétés</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MesProgrammes;