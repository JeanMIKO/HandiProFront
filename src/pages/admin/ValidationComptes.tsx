import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  AlertCircle,
  Search,
  Filter,
  Download,
  UserCheck,
  Building2,
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { userService } from '@/services/api/userService';
import { emploiService } from '@/services/api/emploiService';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Table from '@/components/common/Table';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import Badge from '@/components/common/Badge';
import { toast } from 'react-hot-toast';

const ValidationComptes: React.FC = () => {
  const { user } = useAuth();
  const { isAdmin } = usePermissions();
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    type: 'all', // 'all', 'entreprise', 'therapeute'
    statut: 'pending', // 'all', 'pending', 'validated', 'rejected'
    search: '',
  });
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Récupérer toutes les entreprises sans filtre de validation côté serveur
  // Nous filtrerons côté client
  const { data: entreprises, isLoading: isLoadingEntreprises } = useQuery({
    queryKey: ['entreprises-validation', filters],
    queryFn: () =>
      emploiService.getEntreprises({
        search: filters.search || undefined,
        // Supprimer est_valide si l'API ne le supporte pas
      }),
    enabled: filters.type === 'all' || filters.type === 'entreprise',
  });

  // Récupérer tous les thérapeutes sans filtre de validation côté serveur
  // Nous filtrerons côté client
  const { data: therapeutes, isLoading: isLoadingTherapeutes } = useQuery({
    queryKey: ['therapeutes-validation', filters],
    queryFn: () =>
      userService.searchUsers({
        role: 'therapeute',
        search: filters.search || undefined,
        // Supprimer est_valide si l'API ne le supporte pas
      }),
    enabled: filters.type === 'all' || filters.type === 'therapeute',
  });

  // Mutations pour validation
  const validateEntrepriseMutation = useMutation({
    mutationFn: (entrepriseId: string) =>
      emploiService.validerEntreprise(entrepriseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entreprises-validation'] });
      toast.success('Entreprise validée avec succès !');
      setActionLoading(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la validation');
      setActionLoading(null);
    },
  });

  const validateTherapeuteMutation = useMutation({
    mutationFn: (therapeuteId: string) =>
      userService.validateUser(therapeuteId, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapeutes-validation'] });
      toast.success('Thérapeute validé avec succès !');
      setActionLoading(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la validation');
      setActionLoading(null);
    },
  });

  const rejectEntrepriseMutation = useMutation({
    mutationFn: (entrepriseId: string) =>
      emploiService.validerEntreprise(entrepriseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entreprises-validation'] });
      toast.success('Entreprise rejetée avec succès !');
      setActionLoading(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors du rejet');
      setActionLoading(null);
    },
  });

  const rejectTherapeuteMutation = useMutation({
    mutationFn: (therapeuteId: string) =>
      userService.validateUser(therapeuteId, false),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapeutes-validation'] });
      toast.success('Thérapeute rejeté avec succès !');
      setActionLoading(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors du rejet');
      setActionLoading(null);
    },
  });

  const handleValidate = (item: any) => {
    setActionLoading(item.id);
    if (item.type === 'entreprise') {
      validateEntrepriseMutation.mutate(item.id);
    } else {
      validateTherapeuteMutation.mutate(item.id);
    }
  };

  const handleReject = (item: any) => {
    setActionLoading(item.id);
    if (item.type === 'entreprise') {
      rejectEntrepriseMutation.mutate(item.id);
    } else {
      rejectTherapeuteMutation.mutate(item.id);
    }
  };

  const handleViewDetails = (item: any) => {
    setSelectedItem(item);
    setShowDetailModal(true);
  };

  // Préparer les données pour le tableau
  let items: any[] = [];
  
  // Ajouter les entreprises
  if (entreprises?.results) {
    items = items.concat(
      entreprises.results.map((e: any) => ({ ...e, type: 'entreprise' }))
    );
  }
  
  // Ajouter les thérapeutes
  if (therapeutes?.results) {
    items = items.concat(
      therapeutes.results.map((t: any) => ({ ...t, type: 'therapeute' }))
    );
  }

  // Filtrer par type si différent de 'all'
  if (filters.type !== 'all') {
    items = items.filter((item) => item.type === filters.type);
  }

  // Filtrer par statut si différent de 'all'
  if (filters.statut !== 'all') {
    if (filters.statut === 'pending') {
      items = items.filter((item) => !item.est_valide && item.est_valide !== false);
    } else if (filters.statut === 'validated') {
      items = items.filter((item) => item.est_valide === true);
    } else if (filters.statut === 'rejected') {
      items = items.filter((item) => item.est_valide === false);
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Nom',
      render: (item: any) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            {item.type === 'entreprise' ? (
              <Building2 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            ) : (
              <UserCheck className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            )}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">
              {item.nom_entreprise || item.nom_complet}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {item.type === 'entreprise' ? 'Entreprise' : 'Thérapeute'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (item: any) => (
        <div>
          <p className="text-gray-900 dark:text-white">{item.email_contact || item.email}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{item.telephone_contact || item.telephone}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date de création',
      render: (item: any) => (
        <div>
          <p className="text-gray-900 dark:text-white">
            {format(new Date(item.date_creation || item.date_inscription), 'dd/MM/yyyy')}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {format(new Date(item.date_creation || item.date_inscription), 'HH:mm')}
          </p>
        </div>
      ),
    },
    {
      key: 'statut',
      header: 'Statut',
      render: (item: any) => {
        let badgeVariant: 'success' | 'warning' | 'danger' = 'warning';
        let label = 'En attente';
        if (item.est_valide === true) {
          badgeVariant = 'success';
          label = 'Validé';
        } else if (item.est_valide === false) {
          badgeVariant = 'danger';
          label = 'Rejeté';
        }
        return <Badge variant={badgeVariant}>{label}</Badge>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (item: any) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewDetails(item)}
            leftIcon={<Eye className="w-4 h-4" />}
          >
            Détails
          </Button>
          {!item.est_valide && item.est_valide !== false && (
            <>
              <Button
                size="sm"
                onClick={() => handleValidate(item)}
                loading={actionLoading === item.id && (validateEntrepriseMutation.isPending || validateTherapeuteMutation.isPending)}
                leftIcon={<CheckCircle className="w-4 h-4" />}
              >
                Valider
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => handleReject(item)}
                loading={actionLoading === item.id && (rejectEntrepriseMutation.isPending || rejectTherapeuteMutation.isPending)}
                leftIcon={<XCircle className="w-4 h-4" />}
              >
                Rejeter
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const isLoading = isLoadingEntreprises || isLoadingTherapeutes;

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAdmin()) {
    return (
      <EmptyState
        title="Accès réservé"
        description="Cette page est réservée aux administrateurs."
        icon={<AlertCircle className="w-12 h-12" />}
      />
    );
  }

  // Calcul des statistiques
  const allItems = [...(entreprises?.results || []).map((e: any) => ({ ...e, type: 'entreprise' })), 
                   ...(therapeutes?.results || []).map((t: any) => ({ ...t, type: 'therapeute' }))];
  
  const pendingCount = allItems.filter((item) => !item.est_valide && item.est_valide !== false).length;
  const validatedCount = allItems.filter((item) => item.est_valide === true).length;
  const rejectedCount = allItems.filter((item) => item.est_valide === false).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Validation des comptes
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Validez ou rejetez les demandes d'inscription des entreprises et thérapeutes.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
            Exporter
          </Button>
        </div>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Type de compte
              </label>
              <Select
                options={[
                  { value: 'all', label: 'Tous les types' },
                  { value: 'entreprise', label: 'Entreprises' },
                  { value: 'therapeute', label: 'Thérapeutes' },
                ]}
                value={filters.type}
                onChange={(value) => setFilters({ ...filters, type: value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Statut
              </label>
              <Select
                options={[
                  { value: 'all', label: 'Tous les statuts' },
                  { value: 'pending', label: 'En attente' },
                  { value: 'validated', label: 'Validés' },
                  { value: 'rejected', label: 'Rejetés' },
                ]}
                value={filters.statut}
                onChange={(value) => setFilters({ ...filters, statut: value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Recherche
              </label>
              <Input
                placeholder="Rechercher par nom, email..."
                leftIcon={<Search className="w-5 h-5" />}
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">En attente</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {pendingCount}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Validés</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {validatedCount}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Rejetés</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {rejectedCount}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tableau */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Comptes à valider
          </h3>
        </CardHeader>
        <CardContent>
          <Table
            data={items}
            columns={columns}
            keyExtractor={(item) => `${item.type}-${item.id}`}
            emptyMessage="Aucun compte à valider"
          />
        </CardContent>
      </Card>

      {/* Modal de détails */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Détails du compte"
        size="lg"
      >
        {selectedItem && (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                {selectedItem.type === 'entreprise' ? (
                  <Building2 className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                ) : (
                  <UserCheck className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                )}
              </div>
              <div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedItem.nom_entreprise || selectedItem.nom_complet}
                </h4>
                <p className="text-gray-600 dark:text-gray-400">
                  {selectedItem.type === 'entreprise' ? 'Entreprise' : 'Thérapeute'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 className="font-medium text-gray-900 dark:text-white mb-2">Informations de contact</h5>
                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Email : </span>
                    {selectedItem.email_contact || selectedItem.email}
                  </p>
                  <p className="text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Téléphone : </span>
                    {selectedItem.telephone_contact || selectedItem.telephone}
                  </p>
                  {selectedItem.type === 'entreprise' && selectedItem.site_web && (
                    <p className="text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Site web : </span>
                      {selectedItem.site_web}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <h5 className="font-medium text-gray-900 dark:text-white mb-2">Informations complémentaires</h5>
                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Date de création : </span>
                    {format(
                      new Date(selectedItem.date_creation || selectedItem.date_inscription),
                      'dd/MM/yyyy à HH:mm',
                      { locale: fr }
                    )}
                  </p>
                  {selectedItem.type === 'entreprise' && (
                    <>
                      <p className="text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Secteur : </span>
                        {selectedItem.secteur_activite_display}
                      </p>
                      <p className="text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Taille : </span>
                        {selectedItem.taille_entreprise_display}
                      </p>
                    </>
                  )}
                  {selectedItem.type === 'therapeute' && (
                    <>
                      <p className="text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Spécialité : </span>
                        {selectedItem.profil_therapeute?.specialite_display || 'Non renseignée'}
                      </p>
                      <p className="text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Licence : </span>
                        {selectedItem.profil_therapeute?.numero_licence || 'Non renseignée'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {selectedItem.type === 'entreprise' && selectedItem.description && (
              <div>
                <h5 className="font-medium text-gray-900 dark:text-white mb-2">Description</h5>
                <p className="text-gray-700 dark:text-gray-300">{selectedItem.description}</p>
              </div>
            )}

            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setShowDetailModal(false)}>
                Fermer
              </Button>
              {!selectedItem.est_valide && selectedItem.est_valide !== false && (
                <>
                  <Button
                    onClick={() => handleValidate(selectedItem)}
                    loading={actionLoading === selectedItem.id}
                    leftIcon={<CheckCircle className="w-4 h-4" />}
                  >
                    Valider
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => handleReject(selectedItem)}
                    loading={actionLoading === selectedItem.id}
                    leftIcon={<XCircle className="w-4 h-4" />}
                  >
                    Rejeter
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ValidationComptes;