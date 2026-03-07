import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
  Briefcase, Upload, FileText, User, 
  Mail, Phone, Award, AlertCircle 
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { emploiService } from '@/services/api/emploiService';
import { userService } from '@/services/api/userService';
import { Card, CardContent } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Textarea from '@/components/common/Textarea';
import FileUpload from '@/components/common/FileUpload';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { toast } from 'react-hot-toast';

const Postuler: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isPatient } = usePermissions();
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [autresDocuments, setAutresDocuments] = useState<File[]>([]);
  const [lettreMotivation, setLettreMotivation] = useState('');

  // Récupérer l'offre
  const { data: offre, isLoading: isLoadingOffre } = useQuery({
    queryKey: ['offre', id],
    queryFn: () => emploiService.getOffre(id!),
    enabled: !!id
  });

  // Récupérer le profil professionnel
  const { data: profilPro, isLoading: isLoadingProfil } = useQuery({
    queryKey: ['profil-professionnel', user?.id],
    queryFn: () => userService.getProfilProfessionnel(),
    enabled: !!user && isPatient()
  });

  // Mutation pour postuler
  const postulerMutation = useMutation({
    mutationFn: (formData: FormData) => 
      emploiService.createCandidature(formData as any),
    onSuccess: () => {
      toast.success('Candidature envoyée avec succès !');
      navigate('/emploi/candidatures');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la candidature');
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!id || !user || !lettreMotivation.trim()) {
      toast.error('Veuillez compléter la lettre de motivation');
      return;
    }

    const formData = new FormData();
    formData.append('offre', id);
    formData.append('professionnel', user.id);
    formData.append('lettre_motivation', lettreMotivation);

    if (cvFile) {
      formData.append('cv_joint', cvFile);
    }

    autresDocuments.forEach((doc, index) => {
      formData.append('autres_documents', doc);
    });

    postulerMutation.mutate(formData);
  };

  const isLoading = isLoadingOffre || isLoadingProfil;

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isPatient()) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Accès réservé
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Cette fonctionnalité est réservée aux patients.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Postuler à l'offre
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          {offre?.titre_poste} - {offre?.entreprise_nom}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section informations personnelles */}
        <Card>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-4">
                <User className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Vos informations
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Nom complet</p>
                    <p className="font-medium">{user?.nom_complet}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                    <p className="font-medium">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Téléphone</p>
                    <p className="font-medium">{user?.telephone || 'Non renseigné'}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Briefcase className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Compétences</p>
                    <p className="font-medium">
                      {profilPro?.competences?.length || 0} compétences renseignées
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-sm text-gray-600 dark:text-gray-400">
                <p>
                  Ces informations sont tirées de votre profil professionnel. 
                  <a 
                    href="/profil/professionnel" 
                    className="text-primary-600 hover:text-primary-500 ml-1"
                  >
                    Mettre à jour
                  </a>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section CV */}
        <Card>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 mb-4">
                <Upload className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Curriculum Vitae
                </h3>
              </div>

              <div className="space-y-4">
                <FileUpload
                  label="Télécharger votre CV"
                  accept=".pdf,.doc,.docx"
                  maxSize={10} // 10MB
                  onFilesChange={(files) => setCvFile(files[0] || null)}
                  helperText="Formats acceptés: PDF, DOC, DOCX (max 10MB)"
                />

                {profilPro?.cv && !cvFile && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="font-medium text-blue-800 dark:text-blue-300">
                            CV existant détecté
                          </p>
                          <p className="text-sm text-blue-700 dark:text-blue-400">
                            Utiliser le CV de votre profil
                          </p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        defaultChecked
                        className="rounded text-primary-600"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section lettre de motivation */}
        <Card>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 mb-4">
                <FileText className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Lettre de motivation
                </h3>
              </div>

              <Textarea
                label="Pourquoi êtes-vous intéressé par ce poste ?"
                placeholder="Rédigez votre lettre de motivation ici. Mentionnez vos compétences, votre expérience et pourquoi vous seriez un bon candidat pour ce poste."
                rows={8}
                value={lettreMotivation}
                onChange={(e) => setLettreMotivation(e.target.value)}
                required
              />

              <div className="text-sm text-gray-600 dark:text-gray-400">
                <p className="font-medium mb-2">Conseils :</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Adaptez votre lettre à l'offre spécifique</li>
                  <li>Mentionnez vos compétences pertinentes</li>
                  <li>Expliquez comment vos capacités peuvent contribuer à l'entreprise</li>
                  <li>Soyez professionnel et poli</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section documents supplémentaires */}
        <Card>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 mb-4">
                <Award className="w-6 h-6 text-primary-600" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Documents supplémentaires
                </h3>
              </div>

              <FileUpload
                label="Autres documents (certificats, recommandations, etc.)"
                accept=".pdf,.doc,.docx,.jpg,.png"
                multiple
                maxSize={5} 
                onFilesChange={setAutresDocuments}
                helperText="Formats acceptés: PDF, DOC, DOCX, JPG, PNG (max 5MB par fichier)"
              />
            </div>
          </CardContent>
        </Card>

        {/* Boutons d'action */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/emploi/offres/${id}`)}
          >
            Annuler
          </Button>
          <Button
            type="submit"
           
          >
            Envoyer la candidature
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Postuler;