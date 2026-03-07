import React, { useState } from 'react';
import { 
  Upload, Download, FileText, Database,
  CheckCircle, AlertCircle, Trash2, RefreshCw
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import Button from '@/components/common/Button';
import FileUpload from '@/components/common/FileUpload';
import Select from '@/components/common/Select';
import EmptyState from '@/components/common/EmptyState';
import { toast } from 'react-hot-toast';

const ImportExport: React.FC = () => {
  const { user } = useAuth();
  const { isAdmin } = usePermissions();
  const [importType, setImportType] = useState('utilisateurs');
  const [exportType, setExportType] = useState('utilisateurs');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importHistory, setImportHistory] = useState([
    { id: 1, type: 'Utilisateurs', date: '2024-01-15', status: 'success', rows: 45 },
    { id: 2, type: 'Entreprises', date: '2024-01-10', status: 'success', rows: 12 },
    { id: 3, type: 'Programmes', date: '2024-01-05', status: 'error', rows: 0 },
  ]);

  const importOptions = [
    { value: 'utilisateurs', label: 'Utilisateurs' },
    { value: 'entreprises', label: 'Entreprises' },
    { value: 'therapeutes', label: 'Thérapeutes' },
    { value: 'programmes', label: 'Programmes' },
    { value: 'exercices', label: 'Exercices' },
    { value: 'offres', label: 'Offres d\'emploi' },
  ];

  const exportOptions = [
    { value: 'utilisateurs', label: 'Utilisateurs (CSV)' },
    { value: 'entreprises', label: 'Entreprises (CSV)' },
    { value: 'statistiques', label: 'Statistiques (Excel)' },
    { value: 'audit', label: 'Logs d\'audit (JSON)' },
  ];

  const handleImport = async () => {
    if (!importFile) {
      toast.error('Veuillez sélectionner un fichier à importer');
      return;
    }

    setIsImporting(true);
    
    // Simulation d'import
    setTimeout(() => {
      setIsImporting(false);
      toast.success('Import terminé avec succès !');
      
      // Ajouter à l'historique
      setImportHistory([
        {
          id: importHistory.length + 1,
          type: importOptions.find(opt => opt.value === importType)?.label || importType,
          date: new Date().toISOString().split('T')[0],
          status: 'success',
          rows: Math.floor(Math.random() * 100) + 10
        },
        ...importHistory
      ]);
      
      setImportFile(null);
    }, 2000);
  };

  const handleExport = async () => {
    setIsExporting(true);
    
    // Simulation d'export
    setTimeout(() => {
      setIsExporting(false);
      
      // Créer un fichier de démonstration
      const content = "Données exportées";
      const blob = new Blob([content], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export_${exportType}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success('Export terminé avec succès !');
    }, 1500);
  };

  if (!isAdmin()) {
    return (
      <EmptyState
        title="Accès réservé"
        description="Cette page est réservée aux administrateurs."
        icon={<AlertCircle className="w-12 h-12" />}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Import / Export de données
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Gérez les données de la plateforme en masse
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section Import */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-3">
              <Upload className="w-6 h-6 text-primary-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Importer des données
              </h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <Select
                label="Type de données à importer"
                options={importOptions}
                value={importType}
                onChange={setImportType}
              />

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-1">
                      Format requis
                    </h4>
                    <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                      <li>• Fichier CSV ou Excel</li>
                      <li>• Encodage UTF-8</li>
                      <li>• Colonnes spécifiques selon le type</li>
                      <li>• Taille max : 10MB</li>
                    </ul>
                  </div>
                </div>
              </div>

              <FileUpload
                label="Fichier à importer"
                accept=".csv,.xlsx,.xls"
                onFilesChange={(files) => setImportFile(files[0] || null)}
                helperText="Formats acceptés: CSV, XLSX, XLS"
              />

              {importFile && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {importFile.name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {(importFile.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImportFile(null)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              <Button
                onClick={handleImport}
                loading={isImporting}
                disabled={!importFile}
                className="w-full"
                leftIcon={<Upload className="w-4 h-4" />}
              >
                {isImporting ? 'Import en cours...' : 'Importer les données'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Section Export */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-3">
              <Download className="w-6 h-6 text-primary-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Exporter des données
              </h3>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <Select
                label="Type de données à exporter"
                options={exportOptions}
                value={exportType}
                onChange={setExportType}
              />

              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Database className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-green-800 dark:text-green-300 mb-1">
                      Informations incluses
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-400">
                      Toutes les données seront exportées avec leurs relations complètes.
                      Les fichiers contiennent des métadonnées et horodatages.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Dernière exportation :</span>
                  <span className="font-medium">15/01/2024</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Total d'exportations :</span>
                  <span className="font-medium">247</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Espace utilisé :</span>
                  <span className="font-medium">45.2 MB</span>
                </div>
              </div>

              <Button
                onClick={handleExport}
                loading={isExporting}
                className="w-full"
                leftIcon={<Download className="w-4 h-4" />}
              >
                {isExporting ? 'Export en cours...' : 'Exporter les données'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Historique des imports */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <RefreshCw className="w-6 h-6 text-primary-600" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Historique des imports
            </h3>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Type
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Statut
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Lignes
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {importHistory.map((item) => (
                  <tr key={item.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {item.type}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                      {item.date}
                    </td>
                    <td className="py-3 px-4">
                      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'success' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                      }`}>
                        {item.status === 'success' ? (
                          <CheckCircle className="w-3 h-3 mr-1" />
                        ) : (
                          <AlertCircle className="w-3 h-3 mr-1" />
                        )}
                        {item.status === 'success' ? 'Succès' : 'Erreur'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {item.rows}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                        lignes
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Button variant="ghost" size="sm">
                        Télécharger le log
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Templates de téléchargement */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Templates de fichiers
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Téléchargez les modèles pour préparer vos imports
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              className="justify-start"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={() => {
                // Simulation de téléchargement
                const content = "Template Utilisateurs";
                const blob = new Blob([content], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'template_utilisateurs.csv';
                a.click();
              }}
            >
              Template Utilisateurs
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={() => {
                const content = "Template Entreprises";
                const blob = new Blob([content], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'template_entreprises.csv';
                a.click();
              }}
            >
              Template Entreprises
            </Button>
            
            <Button
              variant="outline"
              className="justify-start"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={() => {
                const content = "Template Programmes";
                const blob = new Blob([content], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'template_programmes.csv';
                a.click();
              }}
            >
              Template Programmes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImportExport;