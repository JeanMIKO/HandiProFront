import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Upload, FileText, FileCheck, Trash2,
  Download, AlertCircle, CheckCircle, Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAuth } from '@/hooks/useAuth';
import { userService } from '@/services/api/userService';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import FileUpload from '@/components/common/FileUpload';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { toast } from 'react-hot-toast';

interface Document {
  id: string;
  nom: string;
  type: string;
  taille: number;
  dateUpload: string;
  statut: 'en_attente' | 'valide' | 'rejete';
  url?: string;
}

const UploadDocuments: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [certificatFile, setCertificatFile] = useState<File | null>(null);
  const [autresDocuments, setAutresDocuments] = useState<File[]>([]);

  // Récupérer les documents existants
  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ['documents', user?.id],
    queryFn: async () => {
      // Simuler l'appel API
      return [
        {
          id: '1',
          nom: 'CV_2024.pdf',
          type: 'cv',
          taille: 245678,
          dateUpload: '2024-01-15',
          statut: 'valide',
          url: '/documents/cv.pdf'
        },
        {
          id: '2',
          nom: 'Certificat_medical.pdf',
          type: 'certificat',
          taille: 156789,
          dateUpload: '2024-01-10',
          statut: 'valide',
          url: '/documents/certificat.pdf'
        },
        {
          id: '3',
          nom: 'Lettre_recommandation.pdf',
          type: 'autre',
          taille: 98765,
          dateUpload: '2024-01-05',
          statut: 'en_attente'
        }
      ];
    }
  });

  // Mutation pour uploader un document
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      // Simuler l'appel API
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ success: true });
        }, 1000);
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Document uploadé avec succès !');
      // Réinitialiser les fichiers
      setCvFile(null);
      setCertificatFile(null);
      setAutresDocuments([]);
    },
    onError: () => {
      toast.error('Erreur lors de l\'upload');
    }
  });

  const handleUpload = () => {
    const formData = new FormData();
    
    if (cvFile) {
      formData.append('cv', cvFile);
      formData.append('type', 'cv');
    }
    
    if (certificatFile) {
      formData.append('certificat', certificatFile);
      formData.append('type', 'certificat');
    }
    
    autresDocuments.forEach((file, index) => {
      formData.append(`autres_${index}`, file);
    });

    uploadMutation.mutate(formData);
  };

  const formatTaille = (bytes: number) => {
    if (bytes < 1024) return bytes + ' bytes';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case 'valide':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejete':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatutText = (statut: string) => {
    switch (statut) {
      case 'valide':
        return 'Validé';
      case 'rejete':
        return 'Rejeté';
      default:
        return 'En attente';
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* En-tête */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Gestion des documents
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Uploader et gérer vos documents (CV, certificats, etc.)
        </p>
      </div>

      {/* Section CV */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-primary-600" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Curriculum Vitae
            </h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Téléchargez votre CV à jour
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <FileUpload
              label="CV (PDF, DOC, DOCX)"
              accept=".pdf,.doc,.docx"
              maxSize={5}
              onFilesChange={(files) => setCvFile(files[0] || null)}
              helperText="Taille maximale : 5MB"
            />
            
            {cvFile && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {cvFile.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatTaille(cvFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setCvFile(null)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section Certificat médical (pour patients) */}
      {user?.role === 'patient' && (
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-3">
              <FileCheck className="w-6 h-6 text-primary-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Certificat médical
              </h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Document requis pour la rééducation
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <FileUpload
                label="Certificat médical (PDF, JPG, PNG)"
                accept=".pdf,.jpg,.jpeg,.png"
                maxSize={10}
                onFilesChange={(files) => setCertificatFile(files[0] || null)}
                helperText="Taille maximale : 10MB"
              />
              
              {certificatFile && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileCheck className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {certificatFile.name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {formatTaille(certificatFile.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setCertificatFile(null)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Section autres documents */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Upload className="w-6 h-6 text-primary-600" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Autres documents
            </h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Lettres de recommandation, diplômes, certifications, etc.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <FileUpload
              label="Documents supplémentaires"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              multiple
              maxSize={5}
              onFilesChange={setAutresDocuments}
              helperText="Taille maximale par fichier : 5MB"
            />
            
            {autresDocuments.length > 0 && (
              <div className="space-y-2">
                {autresDocuments.map((file, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white text-sm">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {formatTaille(file.size)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const newFiles = [...autresDocuments];
                          newFiles.splice(index, 1);
                          setAutresDocuments(newFiles);
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Documents existants */}
      {documents && documents.length > 0 && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Documents existants
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Vos documents déjà uploadés
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-4">
                    {getStatutIcon(doc.statut)}
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {doc.nom}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <span>{formatTaille(doc.taille)}</span>
                        <span>•</span>
                        <span>
                          {format(new Date(doc.dateUpload), 'dd/MM/yyyy', { locale: fr })}
                        </span>
                        <span>•</span>
                        <span className={`
                          ${doc.statut === 'valide' ? 'text-green-600 dark:text-green-400' : ''}
                          ${doc.statut === 'rejete' ? 'text-red-600 dark:text-red-400' : ''}
                          ${doc.statut === 'en_attente' ? 'text-yellow-600 dark:text-yellow-400' : ''}
                        `}>
                          {getStatutText(doc.statut)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {doc.url && (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Download className="w-4 h-4" />}
                        onClick={() => window.open(doc.url, '_blank')}
                      >
                        Télécharger
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bouton d'action */}
      <div className="flex justify-end">
        <Button
          onClick={handleUpload}
          loading={uploadMutation.isPending}
          disabled={!cvFile && !certificatFile && autresDocuments.length === 0}
          leftIcon={<Upload className="w-4 h-4" />}
          className="w-full md:w-auto"
        >
          Uploader tous les documents
        </Button>
      </div>

      {/* Informations */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">
              Informations importantes
            </h4>
            <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
              <li>• Les documents doivent être clairs et lisibles</li>
              <li>• Les PDF sont recommandés pour une meilleure conservation</li>
              <li>• Les certificats médicaux doivent être valides</li>
              <li>• La validation peut prendre jusqu'à 48 heures</li>
              <li>• Vous serez notifié par email des changements de statut</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadDocuments;