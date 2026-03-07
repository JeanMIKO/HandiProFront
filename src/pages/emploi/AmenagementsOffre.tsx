import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Wrench, Plus, Trash2, Edit, 
  CheckCircle, XCircle, AlertCircle,
  ChevronLeft, Save
} from 'lucide-react';

import { emploiService } from '@/services/api/emploiService';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Textarea from '@/components/common/Textarea';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import { toast } from 'react-hot-toast';

const AmenagementsOffre: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAmenagement, setEditingAmenagement] = useState<any>(null);
  const [formData, setFormData] = useState({
    categorie: '',
    type_amenagement: '',
    description: '',
    delai_mise_en_oeuvre: '',
    statut_disponibilite: 'disponible',
    cout_estime: '',
    fournisseur: '',
    contact_fournisseur: '',
    garantie: ''
  });

  // Récupérer l'offre
  const { data: offre, isLoading: isLoadingOffre } = useQuery({
    queryKey: ['offre', id],
    queryFn: () => emploiService.getOffre(id!),
    enabled: !!id
  });

  // Récupérer les aménagements
  const { data: amenagements, isLoading: isLoadingAmenagements } = useQuery({
    queryKey: ['amenagements', id],
    queryFn: () => emploiService.getAmenagements(id!),
    enabled: !!id
  });

  // Définir une version sécurisée des aménagements
  const amenagementsList = amenagements ?? [];

  // Récupérer les catégories disponibles
  const { data: categories } = useQuery({
    queryKey: ['categories-amenagement'],
    queryFn: () => emploiService.getCategoriesAmenagement()
  });

  // Mutation pour créer un aménagement
  const createMutation = useMutation({
    mutationFn: (data: any) =>
      emploiService.createAmenagement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['amenagements', id] });
      toast.success('Aménagement ajouté avec succès !');
      setShowCreateModal(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la création');
    }
  });

  // Mutation pour mettre à jour un aménagement
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      emploiService.updateAmenagement(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['amenagements', id] });
      toast.success('Aménagement mis à jour avec succès !');
      setEditingAmenagement(null);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  });

  // Mutation pour supprimer un aménagement
  const deleteMutation = useMutation({
    mutationFn: (amenagementId: string) =>
      emploiService.deleteAmenagement(amenagementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['amenagements', id] });
      toast.success('Aménagement supprimé avec succès !');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  });

  const resetForm = () => {
    setFormData({
      categorie: '',
      type_amenagement: '',
      description: '',
      delai_mise_en_oeuvre: '',
      statut_disponibilite: 'disponible',
      cout_estime: '',
      fournisseur: '',
      contact_fournisseur: '',
      garantie: ''
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.categorie || !formData.type_amenagement || !formData.description) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    const data = {
      ...formData,
      offre: id
    };

    createMutation.mutate(data);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingAmenagement || !formData.categorie || !formData.type_amenagement || !formData.description) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    updateMutation.mutate({
      id: editingAmenagement.id,
      data: formData
    });
  };

  const handleEdit = (amenagement: any) => {
    setEditingAmenagement(amenagement);
    setFormData({
      categorie: amenagement.categorie,
      type_amenagement: amenagement.type_amenagement,
      description: amenagement.description,
      delai_mise_en_oeuvre: amenagement.delai_mise_en_oeuvre || '',
      statut_disponibilite: amenagement.statut_disponibilite,
      cout_estime: amenagement.cout_estime || '',
      fournisseur: amenagement.fournisseur || '',
      contact_fournisseur: amenagement.contact_fournisseur || '',
      garantie: amenagement.garantie || ''
    });
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case 'disponible': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'a_prevoir': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'en_cours': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'non_disponible': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case 'disponible': return <CheckCircle className="w-4 h-4" />;
      case 'non_disponible': return <XCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const isLoading = isLoadingOffre || isLoadingAmenagements;

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Bouton retour */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => navigate(`/emploi/offres/${id}`)}
          leftIcon={<ChevronLeft className="w-4 h-4" />}
        >
          Retour à l'offre
        </Button>
        <Button
          onClick={() => setShowCreateModal(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Ajouter un aménagement
        </Button>
      </div>

      {/* En-tête */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Aménagements de poste
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          {offre?.titre_poste} - {offre?.entreprise_nom}
        </p>
      </div>

      {/* Liste des aménagements */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {amenagementsList.length > 0 ? (
          amenagementsList.map((amenagement: any) => (
            <Card key={amenagement.id} hoverable>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {amenagement.type_amenagement}
                    </h3>
                    <div className="flex items-center space-x-2 mt-2">
                      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatutColor(amenagement.statut_disponibilite)}`}>
                        {getStatutIcon(amenagement.statut_disponibilite)}
                        <span className="ml-1">{amenagement.statut_disponibilite_display}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(amenagement)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(amenagement.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                      Catégorie
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {amenagement.categorie_display}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                      Description
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      {amenagement.description}
                    </p>
                  </div>

                  {amenagement.delai_mise_en_oeuvre && (
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      Délai: {amenagement.delai_mise_en_oeuvre}
                    </div>
                  )}

                  {amenagement.cout_estime && (
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      Coût estimé: {amenagement.cout_estime}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-3">
            <EmptyState
              title="Aucun aménagement"
              description="Aucun aménagement n'a été spécifié pour cette offre."
              icon={<Wrench className="w-12 h-12" />}
              action={{
                label: "Ajouter un aménagement",
                onClick: () => setShowCreateModal(true)
              }}
            />
          </div>
        )}
      </div>

      {/* Statistiques */}
      {amenagementsList.length > 0 && (
        <Card>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">
                  {amenagementsList.filter((a: any) => a.statut_disponibilite === 'disponible').length}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Disponibles</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">
                  {amenagementsList.filter((a: any) => a.statut_disponibilite === 'a_prevoir').length}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">À prévoir</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {amenagementsList.filter((a: any) => a.statut_disponibilite === 'en_cours').length}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">En cours</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">
                  {amenagementsList.filter((a: any) => a.statut_disponibilite === 'non_disponible').length}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Non disponibles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal création/édition */}
      <Modal
        isOpen={showCreateModal || !!editingAmenagement}
        onClose={() => {
          setShowCreateModal(false);
          setEditingAmenagement(null);
          resetForm();
        }}
        title={editingAmenagement ? "Modifier l'aménagement" : "Ajouter un aménagement"}
        size="lg"
      >
        <form onSubmit={editingAmenagement ? handleEditSubmit : handleCreateSubmit}>
          <div className="space-y-4">
            <Select
              label="Catégorie *"
              options={categories || []}
              value={formData.categorie}
              onChange={(value) => handleInputChange('categorie', value)}
              required
            />

            <Input
              label="Type d'aménagement *"
              placeholder="Ex: Rampes d'accès, logiciel de synthèse vocale..."
              value={formData.type_amenagement}
              onChange={(e) => handleInputChange('type_amenagement', e.target.value)}
              required
            />

            <Textarea
              label="Description *"
              placeholder="Décrivez l'aménagement en détail..."
              rows={3}
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Statut de disponibilité"
                options={[
                  { value: 'disponible', label: 'Disponible' },
                  { value: 'a_prevoir', label: 'À prévoir' },
                  { value: 'en_cours', label: 'En cours d\'acquisition' },
                  { value: 'non_disponible', label: 'Non disponible' },
                ]}
                value={formData.statut_disponibilite}
                onChange={(value) => handleInputChange('statut_disponibilite', value)}
              />

              <Input
                label="Délai de mise en œuvre (optionnel)"
                placeholder="Ex: 2 semaines, 1 mois..."
                value={formData.delai_mise_en_oeuvre}
                onChange={(e) => handleInputChange('delai_mise_en_oeuvre', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Coût estimé (optionnel)"
                placeholder="Ex: 150 000 FCFA"
                value={formData.cout_estime}
                onChange={(e) => handleInputChange('cout_estime', e.target.value)}
              />

              <Input
                label="Fournisseur (optionnel)"
                placeholder="Nom du fournisseur"
                value={formData.fournisseur}
                onChange={(e) => handleInputChange('fournisseur', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Contact fournisseur (optionnel)"
                placeholder="Téléphone ou email"
                value={formData.contact_fournisseur}
                onChange={(e) => handleInputChange('contact_fournisseur', e.target.value)}
              />

              <Input
                label="Garantie (optionnel)"
                placeholder="Durée de garantie"
                value={formData.garantie}
                onChange={(e) => handleInputChange('garantie', e.target.value)}
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingAmenagement(null);
                  resetForm();
                }}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                loading={createMutation.isPending || updateMutation.isPending}
                leftIcon={<Save className="w-4 h-4" />}
              >
                {editingAmenagement ? 'Modifier' : 'Ajouter'}
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AmenagementsOffre;