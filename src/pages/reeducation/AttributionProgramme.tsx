import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users, Calendar, Target, Clock,
  AlertCircle, UserPlus, ChevronLeft, Send, BookOpen, Search
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { reeducationService } from '@/services/api/reeducationService';
import { apiClient } from '@/services/api/apiClient';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Textarea from '@/components/common/Textarea';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import EmptyState from '@/components/common/EmptyState';
import { toast } from 'react-hot-toast';

const NativeSelect: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}> = ({ label, value, onChange, options, placeholder, required, disabled }) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
      {label}{required && ' *'}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required={required}
      disabled={disabled}
      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm
                 focus:outline-none focus:ring-2 focus:ring-primary-500
                 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
);

interface PatientOption { id: string; nom_complet: string; email: string; }

const AttributionProgramme: React.FC = () => {
  const { id: idFromUrl } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isTherapeute } = usePermissions();
  const queryClient = useQueryClient();

  const [selectedProgramme, setSelectedProgramme] = useState(idFromUrl ?? '');
  const [selectedPatient,   setSelectedPatient]   = useState('');
  const [dateDebut,         setDateDebut]          = useState('');
  const [dateFinPrevue,     setDateFinPrevue]      = useState('');
  const [frequence,         setFrequence]          = useState('hebdomadaire');
  const [objectifs,         setObjectifs]          = useState('');

  const [useFallback,         setUseFallback]         = useState(false);
  const [patientEmailSearch,  setPatientEmailSearch]  = useState('');
  const [searchedPatient,     setSearchedPatient]     = useState<PatientOption | null>(null);
  const [isSearching,         setIsSearching]         = useState(false);
  const [debugInfo,           setDebugInfo]           = useState<string>('');

  const { data: programmesData, isLoading: isLoadingProgrammes } = useQuery({
    queryKey: ['mes-programmes', user?.id],
    queryFn: async () => {
      const raw = await reeducationService.getProgrammes({}) as any;
      const list: any[] = Array.isArray(raw) ? raw : (raw?.results ?? []);
      return list.filter((p: any) => p.createur === user?.id || p.createur_id === user?.id);
    },
    enabled: !!user && isTherapeute(),
  });

  const { data: programme } = useQuery({
    queryKey: ['programme', selectedProgramme],
    queryFn: () => reeducationService.getProgramme(selectedProgramme),
    enabled: !!selectedProgramme,
  });

  const { data: patients, isLoading: isLoadingPatients } = useQuery<PatientOption[]>({
    queryKey: ['all-patients'],
    queryFn: async (): Promise<PatientOption[]> => {
      
      const raw = await apiClient.get(
        '/api/auth/admin/users/?role=patient&page_size=200'
      ) as any;

      if (process.env.NODE_ENV === 'development') {
        console.log('[AttributionProgramme] tous les patients:', raw);
      }

      const list: any[] = Array.isArray(raw) ? raw : (raw?.results ?? []);

      return list.map((u: any) => ({
        id:          String(u.id),
        nom_complet: (
          u.nom_complet ||
          `${u.prenom ?? ''} ${u.nom ?? ''}`.trim() ||
          u.username ||
          ''
        ).trim(),
        email: String(u.email ?? ''),
      })).filter((p) => !!p.id);
    },
    enabled: !!user && isTherapeute(),
  });

  const handleSearchPatient = async () => {
    if (!patientEmailSearch.trim()) return;
    setIsSearching(true);
    try {
      const res = await apiClient.get(`/api/auth/users/?search=${encodeURIComponent(patientEmailSearch)}`) as any;
      const list: any[] = Array.isArray(res) ? res : (res?.results ?? []);
      const found = list.find((u: any) => u.email === patientEmailSearch || u.username === patientEmailSearch);
      if (found) {
        const p: PatientOption = {
          id:          String(found.id),
          nom_complet: (found.nom_complet || `${found.prenom ?? ''} ${found.nom ?? ''}`.trim() || found.username || '').trim(),
          email:       String(found.email ?? ''),
        };
        setSearchedPatient(p);
        setSelectedPatient(p.id);
        toast.success(`Patient trouvé : ${p.nom_complet || p.email}`);
      } else {
        toast.error('Aucun utilisateur trouvé avec cet email');
        setSearchedPatient(null);
      }
    } catch (e: any) {
      toast.error("Erreur lors de la recherche : " + (e?.message ?? ''));
    } finally {
      setIsSearching(false);
    }
  };

  const attributionMutation = useMutation({
    mutationFn: (data: any) => reeducationService.createAttribution(data),
    onSuccess: () => {
      toast.success('Programme attribué avec succès !');
      queryClient.invalidateQueries({ queryKey: ['attributions'] });
      navigate(selectedProgramme ? `/reeducation/programmes/${selectedProgramme}` : '/reeducation');
    },
    onError: (error: any) => {
      const d = error.response?.data;
      const msg = d?.detail ?? d?.message ?? d?.non_field_errors?.[0] ??
        (d && typeof d === 'object'
          ? Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join(' | ')
          : "Erreur lors de l'attribution");
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgramme) { toast.error('Veuillez sélectionner un programme'); return; }
    if (!selectedPatient)   { toast.error('Veuillez sélectionner un patient');   return; }
    if (!dateDebut)         { toast.error('Veuillez choisir une date de début'); return; }
    attributionMutation.mutate({
      patient:                 selectedPatient,
      programme:               selectedProgramme,
      therapeute:              user?.id,
      date_debut:              dateDebut,
      date_fin_prevue:         dateFinPrevue || undefined,
      frequence_recommandee:   frequence,
      objectifs_personnalises: objectifs || undefined,
      statut: 'en_cours',
    });
  };

  if (!isTherapeute()) {
    return (
      <EmptyState
        title="Accès réservé"
        description="Cette fonctionnalité est réservée aux thérapeutes."
        icon={<AlertCircle className="w-12 h-12" />}
      />
    );
  }

  if (isLoadingProgrammes || isLoadingPatients) return <LoadingSpinner />;

  const programmesList      = programmesData ?? [];
  const patientsList        = patients ?? [];
  const effectivePatient    = useFallback ? searchedPatient : patientsList.find(p => p.id === selectedPatient);

  const frequenceOptions = [
    { value: 'quotidien',    label: 'Quotidien' },
    { value: 'tous_2_jours', label: 'Tous les 2 jours' },
    { value: 'hebdomadaire', label: 'Hebdomadaire' },
    { value: 'bimensuel',    label: 'Bimensuel' },
  ];
  const frequenceLabel = Object.fromEntries(frequenceOptions.map(o => [o.value, o.label]));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate(-1)} leftIcon={<ChevronLeft className="w-4 h-4" />}>
        Retour
      </Button>

      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Attribuer un programme</h1>
        {programme && <p className="text-gray-600 dark:text-gray-300">{(programme as any).titre}</p>}
      </div>

      {/* DEBUG — visible seulement en développement */}
      {process.env.NODE_ENV === 'development' && debugInfo && (
        <details className="bg-gray-100 dark:bg-gray-900 rounded-lg p-3 text-xs font-mono text-gray-600 dark:text-gray-400">
          <summary className="cursor-pointer font-semibold mb-1">Debug patients API</summary>
          <pre className="whitespace-pre-wrap">{debugInfo}</pre>
        </details>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Détails programme */}
        {programme && (
          <div className="lg:col-span-1">
            <Card>
              <CardHeader><h3 className="font-semibold text-gray-900 dark:text-white">Détails</h3></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Target className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Durée</p>
                    <p className="font-medium">{(programme as any).duree_estimee_semaines} semaines</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Niveau</p>
                    <p className="font-medium">{(programme as any).niveau_difficulte_display || (programme as any).niveau_difficulte}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Exercices</p>
                    <p className="font-medium">{(programme as any).exercices_count ?? (programme as any).exercices?.length ?? '—'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className={programme ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Programme */}
            <Card>
              <CardContent>
                <div className="flex items-center space-x-3 mb-4">
                  <BookOpen className="w-6 h-6 text-primary-600" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Programme</h3>
                </div>
                {programmesList.length > 0 ? (
                  <NativeSelect
                    label="Programme à attribuer"
                    placeholder="-- Sélectionnez un programme --"
                    options={programmesList.map((p: any) => ({ value: p.id, label: p.titre }))}
                    value={selectedProgramme}
                    onChange={setSelectedProgramme}
                    required
                  />
                ) : (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                    <div className="flex items-start">
                      <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                      <p className="text-yellow-800 dark:text-yellow-300 font-medium">Aucun programme créé</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Patient */}
            <Card>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <UserPlus className="w-6 h-6 text-primary-600" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Patient</h3>
                  </div>
                  {/* Toggle entre liste et saisie manuelle */}
                  <button
                    type="button"
                    onClick={() => { setUseFallback(f => !f); setSelectedPatient(''); setSearchedPatient(null); }}
                    className="text-xs text-primary-600 hover:text-primary-500 underline"
                  >
                    {useFallback ? 'Utiliser la liste' : 'Saisir un email'}
                  </button>
                </div>

                {!useFallback ? (
                  patientsList.length > 0 ? (
                    <NativeSelect
                      label="Patient"
                      placeholder="-- Sélectionnez un patient --"
                      options={patientsList.map((p) => ({
                        value: p.id,
                        label: [p.nom_complet, p.email].filter(Boolean).join(' — '),
                      }))}
                      value={selectedPatient}
                      onChange={setSelectedPatient}
                      required
                    />
                  ) : (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800 space-y-3">
                      <div className="flex items-start">
                        <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-yellow-800 dark:text-yellow-300 font-medium">Aucun patient trouvé automatiquement</p>
                          <p className="text-yellow-700 dark:text-yellow-400 text-sm">
                            L'API ne retourne aucun patient lié à votre compte.
                            Utilisez la recherche par email ci-dessous.
                          </p>
                        </div>
                      </div>
                      <Button type="button" size="sm" variant="outline" onClick={() => setUseFallback(true)}>
                        Rechercher un patient par email
                      </Button>
                    </div>
                  )
                ) : (
                  /* Mode saisie manuelle */
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Email ou nom du patient *
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={patientEmailSearch}
                        onChange={(e) => setPatientEmailSearch(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSearchPatient(); } }}
                        placeholder="patient@exemple.com"
                        className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                                   bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white
                                   focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                      <Button type="button" onClick={handleSearchPatient} loading={isSearching} disabled={!patientEmailSearch.trim()}>
                        <Search className="w-4 h-4" />
                      </Button>
                    </div>
                    {searchedPatient && (
                      <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-3">
                        <p className="text-xs text-primary-600 font-medium mb-0.5">Patient sélectionné :</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{searchedPatient.nom_complet || searchedPatient.email}</p>
                        {searchedPatient.email && <p className="text-sm text-gray-500">{searchedPatient.email}</p>}
                      </div>
                    )}
                  </div>
                )}

                {/* Confirmation patient sélectionné (mode liste) */}
                {!useFallback && selectedPatient && patientsList.find(p => p.id === selectedPatient) && (
                  <div className="mt-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-3">
                    <p className="text-xs text-primary-600 font-medium mb-0.5">Attribuer à :</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {patientsList.find(p => p.id === selectedPatient)?.nom_complet || patientsList.find(p => p.id === selectedPatient)?.email}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Planning */}
            <Card>
              <CardContent>
                <div className="flex items-center space-x-3 mb-4">
                  <Calendar className="w-6 h-6 text-primary-600" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Planning</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <Input
                    label="Date de début *"
                    type="date"
                    value={dateDebut}
                    onChange={(e) => setDateDebut(e.target.value)}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                  <Input
                    label="Date de fin prévue (optionnel)"
                    type="date"
                    value={dateFinPrevue}
                    onChange={(e) => setDateFinPrevue(e.target.value)}
                    min={dateDebut || new Date().toISOString().split('T')[0]}
                  />
                </div>
                <NativeSelect
                  label="Fréquence recommandée"
                  options={frequenceOptions}
                  value={frequence}
                  onChange={setFrequence}
                />
              </CardContent>
            </Card>

            {/* Objectifs */}
            <Card>
              <CardContent>
                <Textarea
                  label="Objectifs personnalisés (optionnel)"
                  placeholder="Définissez des objectifs spécifiques pour ce patient..."
                  rows={3}
                  value={objectifs}
                  onChange={(e) => setObjectifs(e.target.value)}
                  helperText="Ces objectifs seront visibles par le patient"
                />
              </CardContent>
            </Card>

            {/* Récapitulatif */}
            {(selectedProgramme || selectedPatient || dateDebut) && (
              <Card>
                <CardContent>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Récapitulatif</h4>
                  <div className="text-sm divide-y divide-gray-100 dark:divide-gray-700">
                    {[
                      { label: 'Programme', value: (programme as any)?.titre ?? (programmesList.find((p: any) => p.id === selectedProgramme) as any)?.titre },
                      { label: 'Patient',   value: effectivePatient?.nom_complet || effectivePatient?.email },
                      { label: 'Début',     value: dateDebut ? format(new Date(dateDebut), 'dd/MM/yyyy', { locale: fr }) : null },
                      { label: 'Fin prévue',value: dateFinPrevue ? format(new Date(dateFinPrevue), 'dd/MM/yyyy', { locale: fr }) : null },
                      { label: 'Fréquence', value: frequenceLabel[frequence] },
                    ].filter(r => r.value).map((row) => (
                      <div key={row.label} className="flex justify-between py-2">
                        <span className="text-gray-600 dark:text-gray-400">{row.label} :</span>
                        <span className="font-medium text-gray-900 dark:text-white">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Annuler</Button>
              <Button
                type="submit"
                
                leftIcon={<Send className="w-4 h-4" />}
              >
                Attribuer le programme
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AttributionProgramme;