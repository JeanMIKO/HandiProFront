import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User, Mail, Phone, Calendar, 
  Download, MessageSquare, CheckCircle,
  XCircle, Clock, Award, Briefcase,
  ChevronLeft, Send, FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { emploiService } from '@/services/api/emploiService';
import { userService } from '@/services/api/userService';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Textarea from '@/components/common/Textarea';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import ProgressBar from '@/components/common/ProgressBar';
import { toast } from 'react-hot-toast';

const CandidatureDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isPatient, isEntreprise } = usePermissions();
  const queryClient = useQueryClient();
  
  const [feedback, setFeedback] = useState('');
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [newStatut, setNewStatut] = useState('');

  // Récupérer la candidature
  const { data: candidature, isLoading } = useQuery({
    queryKey: ['candidature', id],
    queryFn: () => emploiService.getCandidature(id!),
    enabled: !!id
  });

  // Mutation pour changer le statut
  const updateStatutMutation = useMutation({
    mutationFn: (data: { statut: string; feedback?: string }) =>
      emploiService.changerStatutCandidature(id!, data.statut, data.feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidature', id] });
      toast.success('Statut mis à jour avec succès !');
      setShowFeedbackForm(false);
      setFeedback('');
      setNewStatut('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  });

  // Récupérer le profil professionnel du candidat
  const { data: profilPro } = useQuery({
    queryKey: ['profil-professionnel-candidat', candidature?.professionnel],
    queryFn: () => userService.getProfilProfessionnel(),
    enabled: !!candidature?.professionnel && isEntreprise()
  });

  const handleUpdateStatut = () => {
    if (!newStatut) {
      toast.error('Veuillez sélectionner un statut');
      return;
    }

    updateStatutMutation.mutate({
      statut: newStatut,
      feedback: feedback || undefined
    });
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case 'acceptee': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'refusee': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'entretien': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'examinee': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case 'acceptee': return <CheckCircle className="w-4 h-4" />;
      case 'refusee': return <XCircle className="w-4 h-4" />;
      case 'entretien': return <Calendar className="w-4 h-4" />;
      case 'examinee': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!candidature) {
    return (
      <EmptyState
        title="Candidature non trouvée"
        description="La candidature demandée n'existe pas ou vous n'avez pas les droits pour y accéder."
        icon={<FileText className="w-12 h-12" />}
        action={{
          label: "Retour aux candidatures",
          onClick: () => navigate('/emploi/candidatures')
        }}
      />
    );
  }

  // Vérifier les permissions
  const canView = isPatient() 
    ? candidature.professionnel === user?.id
    : isEntreprise() 
    ? candidature.offre_details?.entreprise === user?.id
    : false;

  if (!canView) {
    return (
      <EmptyState
        title="Accès non autorisé"
        description="Vous n'avez pas les permissions pour voir cette candidature."
        icon={<XCircle className="w-12 h-12" />}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Bouton retour */}
      <Button
        variant="ghost"
        onClick={() => navigate('/emploi/candidatures')}
        leftIcon={<ChevronLeft className="w-4 h-4" />}
      >
        Retour aux candidatures
      </Button>

      {/* En-tête */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Détail de la candidature
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          {candidature.offre_titre} - {candidature.offre_details?.entreprise_nom}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          {/* Statut et score */}
          <Card>
            <CardContent>
              <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatutColor(candidature.statut)}`}>
                      {getStatutIcon(candidature.statut)}
                      <span className="ml-2">{candidature.statut_display}</span>
                    </div>
                    {candidature.score_matching && (
                      <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300">
                        <Award className="w-4 h-4 mr-2" />
                        Score: {candidature.score_matching}%
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Candidature envoyée le {format(new Date(candidature.date_candidature), 'dd/MM/yyyy à HH:mm', { locale: fr })}
                  </p>
                </div>
                
                {isEntreprise() && candidature.statut === 'soumise' && (
                  <Button
                    onClick={() => setShowFeedbackForm(true)}
                    leftIcon={<MessageSquare className="w-4 h-4" />}
                  >
                    Examiner
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Informations candidat */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Informations du candidat
              </h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Nom complet</p>
                    <p className="font-medium">{candidature.professionnel_nom}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                    <p className="font-medium">
                      {candidature.professionnel_details?.email || 'Non disponible'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Téléphone</p>
                    <p className="font-medium">
                      {candidature.professionnel_details?.telephone || 'Non disponible'}
                    </p>
                  </div>
                </div>

                {profilPro && (
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                      Compétences principales
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {profilPro.competences?.slice(0, 10).map((competence: string, index: number) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs rounded"
                        >
                          {competence}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Lettre de motivation */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Lettre de motivation
              </h3>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                  {candidature.lettre_motivation}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Documents joints */}
          {(candidature.cv_joint || candidature.autres_documents?.length > 0) && (
            <Card>
              <CardHeader>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Documents joints
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {candidature.cv_joint && (
                    <Button
                      variant="outline"
                      leftIcon={<Download className="w-4 h-4" />}
                      onClick={() => window.open(candidature.cv_joint, '_blank')}
                      className="w-full justify-start"
                    >
                      Télécharger le CV
                    </Button>
                  )}
                  
                  {candidature.autres_documents?.map((doc: string, index: number) => (
                    <Button
                      key={index}
                      variant="outline"
                      leftIcon={<Download className="w-4 h-4" />}
                      onClick={() => window.open(doc, '_blank')}
                      className="w-full justify-start"
                    >
                      Document {index + 1}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Feedback existant */}
          {candidature.feedback_recruteur && (
            <Card>
              <CardHeader>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Feedback du recruteur
                </h3>
              </CardHeader>
              <CardContent>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <p className="text-blue-800 dark:text-blue-300">
                    {candidature.feedback_recruteur}
                  </p>
                  {candidature.date_feedback && (
                    <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                      Le {format(new Date(candidature.date_feedback), 'dd/MM/yyyy', { locale: fr })}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Informations offre */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Informations de l'offre
              </h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Poste</p>
                <p className="font-medium">{candidature.offre_titre}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Entreprise</p>
                <p className="font-medium">{candidature.offre_details?.entreprise_nom}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Localisation</p>
                <p className="font-medium">{candidature.offre_details?.localisation}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Type de contrat</p>
                <p className="font-medium">{candidature.offre_details?.type_contrat_display}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Niveau d'adaptation</p>
                <p className="font-medium">{candidature.offre_details?.niveau_adaptation_display}</p>
              </div>

              {candidature.offre_details?.date_limite && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Date limite</p>
                  <p className="font-medium">
                    {format(new Date(candidature.offre_details.date_limite), 'dd/MM/yyyy', { locale: fr })}
                  </p>
                </div>
              )}

              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate(`/emploi/offres/${candidature.offre}`)}
                leftIcon={<Briefcase className="w-4 h-4" />}
              >
                Voir l'offre
              </Button>
            </CardContent>
          </Card>

          {/* Score de matching */}
          {candidature.score_matching && (
            <Card>
              <CardContent>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Score de matching
                </h4>
                <ProgressBar
                  value={candidature.score_matching}
                  size="lg"
                  showValue
                  color={
                    candidature.score_matching >= 80 ? 'success' :
                    candidature.score_matching >= 60 ? 'warning' : 'danger'
                  }
                />
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Compétences</span>
                    <span className="font-medium">35/40</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Expérience</span>
                    <span className="font-medium">12/15</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Adaptation</span>
                    <span className="font-medium">18/20</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Localisation</span>
                    <span className="font-medium">10/15</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Contrat</span>
                    <span className="font-medium">10/10</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions pour entreprise */}
          {isEntreprise() && (
            <Card>
              <CardContent>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Actions
                </h4>
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setNewStatut('entretien');
                      setShowFeedbackForm(true);
                    }}
                    leftIcon={<Calendar className="w-4 h-4" />}
                  >
                    Convocation entretien
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setNewStatut('acceptee');
                      setShowFeedbackForm(true);
                    }}
                    leftIcon={<CheckCircle className="w-4 h-4" />}
                  >
                    Accepter
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setNewStatut('refusee');
                      setShowFeedbackForm(true);
                    }}
                    leftIcon={<XCircle className="w-4 h-4" />}
                  >
                    Refuser
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Formulaire de feedback */}
      {showFeedbackForm && isEntreprise() && (
        <Card>
          <CardContent>
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {newStatut === 'entretien' ? 'Convocation entretien' :
                 newStatut === 'acceptee' ? 'Accepter la candidature' :
                 newStatut === 'refusee' ? 'Refuser la candidature' : 'Examiner la candidature'}
              </h3>

              {newStatut && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Nouveau statut : <span className="font-medium">{candidature.statut_display}</span> →{' '}
                    <span className={`font-medium ${getStatutColor(newStatut).split(' ')[0]}`}>
                      {newStatut === 'entretien' ? 'Convocation entretien' :
                       newStatut === 'acceptee' ? 'Acceptée' :
                       newStatut === 'refusee' ? 'Refusée' : 'Examinée'}
                    </span>
                  </p>
                </div>
              )}

              <Textarea
                label="Message personnalisé"
                placeholder={
                  newStatut === 'entretien' ? "Informations pour l'entretien (date, heure, lieu, modalités)..." :
                  newStatut === 'acceptee' ? "Félicitations et informations pour la suite..." :
                  newStatut === 'refusee' ? "Expliquez les raisons du refus de manière constructive..." :
                  "Votre feedback sur cette candidature..."
                }
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                helperText="Ce message sera envoyé au candidat"
              />

              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowFeedbackForm(false);
                    setFeedback('');
                    setNewStatut('');
                  }}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleUpdateStatut}
                  loading={updateStatutMutation.isPending}
                  leftIcon={<Send className="w-4 h-4" />}
                >
                  Envoyer
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CandidatureDetail;