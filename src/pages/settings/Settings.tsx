import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Palette,
  Smartphone,
  Download,
  Trash2,
  ChevronRight,
  Sun,
  Moon,
  Monitor,
  Type,
  Contrast
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'
import Avatar from '@/components/common/Avatar'
import { toast } from 'react-hot-toast'

// Types pour le thème
type Theme = 'light' | 'dark' | 'auto'
type FontSize = 'normal' | 'large' | 'x-large'
type Language = 'fr' | 'en' | 'es' | 'de' | 'it'

// Interface pour les paramètres d'accessibilité
interface AccessibilitySettings {
  highContrast: boolean
  fontSize: FontSize
  language: Language
}

// Stockage local pour l'accessibilité
const STORAGE_KEY = 'handipro_accessibility_settings'

const Settings: React.FC = () => {
  const { user, logout, changePassword } = useAuth()
  const usePermissionsResult = usePermissions()
  const location = useLocation()
  
  
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'auto'
  })
  
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        
        return {
          highContrast: Boolean(parsed.highContrast),
          fontSize: ['normal', 'large', 'x-large'].includes(parsed.fontSize) 
            ? parsed.fontSize as FontSize 
            : 'normal',
          language: ['fr', 'en', 'es', 'de', 'it'].includes(parsed.language)
            ? parsed.language as Language
            : 'fr'
        }
      } catch {
        // En cas d'erreur de parsing, retourne les valeurs par défaut
        return {
          highContrast: false,
          fontSize: 'normal',
          language: 'fr'
        }
      }
    }
    return {
      highContrast: false,
      fontSize: 'normal',
      language: 'fr'
    }
  })
  
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(location.search)
    return params.get('tab') || 'account'
  })
  
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Applique le thème au chargement
  useEffect(() => {
    const root = document.documentElement
    const savedTheme = localStorage.getItem('theme') as Theme
    
    if (savedTheme) {
      setTheme(savedTheme)
      applyTheme(savedTheme)
    } else {
      applyTheme('auto')
    }
  }, [])

  // Sauvegarde les paramètres d'accessibilité
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accessibility))
    applyAccessibilitySettings()
  }, [accessibility])

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement
    
    // Retirer les classes existantes
    root.classList.remove('light', 'dark')
    
    if (newTheme === 'dark') {
      root.classList.add('dark')
    } else if (newTheme === 'light') {
      root.classList.add('light')
    } else {
      
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (systemPrefersDark) {
        root.classList.add('dark')
      } else {
        root.classList.add('light')
      }
    }
    
    localStorage.setItem('theme', newTheme)
  }

  
  const applyAccessibilitySettings = () => {
    const root = document.documentElement
    
    // Taille du texte
    root.classList.remove('text-normal', 'text-large', 'text-x-large')
    root.classList.add(`text-${accessibility.fontSize}`)
    
    // Contraste élevé
    if (accessibility.highContrast) {
      root.classList.add('high-contrast')
    } else {
      root.classList.remove('high-contrast')
    }
  }

  // Fonction pour gérer le changement de thème
  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme)
    applyTheme(newTheme)
    
    let message = ''
    switch (newTheme) {
      case 'light':
        message = 'Thème clair activé'
        break
      case 'dark':
        message = 'Thème sombre activé'
        break
      case 'auto':
        message = 'Thème automatique activé'
        break
    }
    toast.success(message)
  }

  // Fonction pour gérer le changement de contraste
  const handleHighContrastChange = (enabled: boolean) => {
    setAccessibility((prev: AccessibilitySettings) => ({ ...prev, highContrast: enabled }))
    toast.success(enabled ? 'Contraste élevé activé' : 'Contraste élevé désactivé')
  }

  // Fonction pour gérer la taille du texte
  const handleFontSizeChange = (size: FontSize) => {
    setAccessibility((prev: AccessibilitySettings) => ({ ...prev, fontSize: size }))
    
    let message = ''
    switch (size) {
      case 'normal':
        message = 'Taille de texte normale'
        break
      case 'large':
        message = 'Taille de texte grande'
        break
      case 'x-large':
        message = 'Taille de texte très grande'
        break
    }
    toast.success(message)
  }

  // Fonction pour gérer le changement de langue
  const handleLanguageChange = (language: string) => {
    if (['fr', 'en', 'es', 'de', 'it'].includes(language)) {
      setAccessibility((prev: AccessibilitySettings) => ({ ...prev, language: language as Language }))
      toast.success('Langue changée - la page va se recharger')
     
    }
  }

  // Fonction pour réinitialiser l'apparence
  const handleResetAppearance = () => {
    setTheme('auto')
    setAccessibility({
      highContrast: false,
      fontSize: 'normal',
      language: 'fr'
    })
    toast.success('Apparence réinitialisée aux valeurs par défaut')
  }

  // Fonction pour changer le mot de passe
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas')
      return
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères')
      return
    }

    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword)
      toast.success('Mot de passe changé avec succès')
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setIsChangingPassword(false)
    } catch (error) {
      toast.error('Erreur lors du changement de mot de passe')
    }
  }

  const handleExportData = () => {
    toast.success('Export de vos données démarré. Vous recevrez un email.')
    
  }

  const handleDeleteAccount = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
      toast.success('Demande de suppression enregistrée')
      
    }
  }

  const settingSections = [
    {
      id: 'account',
      title: 'Compte',
      icon: <User className="w-5 h-5" />,
      description: 'Gérez vos informations personnelles et la sécurité de votre compte',
      items: [
        { label: 'Profil', description: 'Modifiez vos informations personnelles', href: '/profil' },
        { label: 'Sécurité', description: 'Mot de passe et authentification' },
        { label: 'Connexions', description: 'Appareils et sessions actives' },
      ]
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: <Bell className="w-5 h-5" />,
      description: 'Contrôlez les notifications que vous recevez',
      items: [
        { label: 'Préférences', description: 'Types de notifications', href: '/parametres/notifications' },
        { label: 'Email', description: 'Notifications par email' },
        { label: 'Push', description: 'Notifications sur l\'application' },
      ]
    },
    {
      id: 'privacy',
      title: 'Confidentialité',
      icon: <Shield className="w-5 h-5" />,
      description: 'Gérez vos données et votre confidentialité',
      items: [
        { label: 'Données personnelles', description: 'Accédez à vos données' },
        { label: 'Partage de données', description: 'Contrôlez le partage' },
        { label: 'Visibilité', description: 'Qui peut voir vos informations' },
      ]
    },
    {
      id: 'appearance',
      title: 'Apparence',
      icon: <Palette className="w-5 h-5" />,
      description: 'Personnalisez l\'apparence de l\'application',
      items: [
        { label: 'Thème', description: 'Mode sombre/clair' },
        { label: 'Accessibilité', description: 'Options d\'accessibilité' },
        { label: 'Langue', description: 'Langue de l\'interface' },
      ]
    },
    {
      id: 'app',
      title: 'Application',
      icon: <Smartphone className="w-5 h-5" />,
      description: 'Paramètres de l\'application',
      items: [
        { label: 'Version', description: 'Version 1.0.0' },
        { label: 'Stockage', description: 'Gérer l\'espace de stockage' },
        { label: 'Mises à jour', description: 'Mises à jour automatiques' },
      ]
    }
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center mb-4">
          <SettingsIcon className="w-8 h-8 text-primary-600 dark:text-primary-400 mr-3" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Paramètres
          </h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400">
          Gérez vos préférences et paramètres de compte
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <Avatar
                  src={user?.photo_profil}
                  name={user?.nom_complet || user?.username || ''}
                  size="xl"
                  className="mx-auto mb-4"
                />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {user?.nom_complet || user?.username}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {user?.role_display || user?.role}
                </p>
              </div>
              
              <div className="space-y-2">
                {settingSections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveTab(section.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                      activeTab === section.id
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`mr-3 ${
                        activeTab === section.id 
                          ? 'text-primary-600 dark:text-primary-400' 
                          : 'text-gray-400'
                      }`}>
                        {section.icon}
                      </div>
                      <span className="font-medium">{section.title}</span>
                    </div>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 space-y-3">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={logout}
                >
                  Déconnexion
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main content */}
        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-8">
              {settingSections.map((section) => (
                <TabsTrigger key={section.id} value={section.id}>
                  {section.title}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Account settings */}
            <TabsContent value="account">
              <Card>
                <CardHeader 
                  title="Sécurité du compte"
                  description="Protégez votre compte avec un mot de passe fort"
                />
                <CardContent className="space-y-6">
                  {isChangingPassword ? (
                    <form onSubmit={handlePasswordChange} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Mot de passe actuel
                          </label>
                          <input
                            type="password"
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({
                              ...passwordData,
                              currentPassword: e.target.value
                            })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Nouveau mot de passe
                          </label>
                          <input
                            type="password"
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({
                              ...passwordData,
                              newPassword: e.target.value
                            })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Confirmer le nouveau mot de passe
                        </label>
                        <input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({
                            ...passwordData,
                            confirmPassword: e.target.value
                          })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
                          required
                        />
                      </div>
                      <div className="flex justify-end space-x-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsChangingPassword(false)}
                        >
                          Annuler
                        </Button>
                        <Button type="submit">
                          Changer le mot de passe
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              Mot de passe
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Dernière modification il y a 3 mois
                            </p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => setIsChangingPassword(true)}
                          >
                            Modifier
                          </Button>
                        </div>
                      </div>

                      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              Authentification à deux facteurs
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Non activée
                            </p>
                          </div>
                          <Button size="sm" variant="outline">
                            Activer
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="mt-6">
                <CardHeader 
                  title="Sessions actives"
                  description="Gérez vos sessions de connexion"
                />
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <Smartphone className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Chrome sur Windows
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            IP: 192.168.1.1 • Actif maintenant
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Déconnecter
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <Smartphone className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Safari sur iPhone
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            IP: 192.168.1.2 • Il y a 2 heures
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Déconnecter
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications settings */}
            <TabsContent value="notifications">
              <Card>
                <CardHeader 
                  title="Préférences de notification"
                  description="Contrôlez quand et comment vous recevez des notifications"
                />
                <CardContent>
                  <div className="space-y-6">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        Vous pouvez gérer les notifications détaillées sur la page spécifique aux notifications.
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Notifications générales
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Nouvelles fonctionnalités, mises à jour importantes
                          </p>
                        </div>
                        <div className="relative inline-block w-12 h-6">
                          <input
                            type="checkbox"
                            className="sr-only"
                            id="general-notifications"
                            defaultChecked
                          />
                          <label
                            htmlFor="general-notifications"
                            className="block w-12 h-6 rounded-full bg-gray-300 dark:bg-gray-700 cursor-pointer"
                          >
                            <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-0 peer-checked:translate-x-6"></span>
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Rappels d'exercices
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Rappels pour vos séances de rééducation
                          </p>
                        </div>
                        <div className="relative inline-block w-12 h-6">
                          <input
                            type="checkbox"
                            className="sr-only"
                            id="exercise-reminders"
                            defaultChecked
                          />
                          <label
                            htmlFor="exercise-reminders"
                            className="block w-12 h-6 rounded-full bg-green-500 cursor-pointer"
                          >
                            <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-6"></span>
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Offres d'emploi
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Nouvelles offres correspondant à votre profil
                          </p>
                        </div>
                        <div className="relative inline-block w-12 h-6">
                          <input
                            type="checkbox"
                            className="sr-only"
                            id="job-offers"
                            defaultChecked
                          />
                          <label
                            htmlFor="job-offers"
                            className="block w-12 h-6 rounded-full bg-green-500 cursor-pointer"
                          >
                            <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-6"></span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                      <Link to="/parametres/notifications">
                        <Button className="w-full">
                          Gérer les notifications détaillées
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Privacy settings */}
            <TabsContent value="privacy">
              <Card>
                <CardHeader 
                  title="Confidentialité et données"
                  description="Contrôlez comment vos données sont utilisées"
                />
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white mb-2">
                            Export de données
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Téléchargez une copie de toutes vos données HandiPro
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={handleExportData}
                          leftIcon={<Download className="w-4 h-4" />}
                        >
                          Exporter
                        </Button>
                      </div>
                    </div>

                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white mb-2">
                            Partage de données avec les thérapeutes
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Autoriser les thérapeutes à voir mes progrès
                          </p>
                        </div>
                        <div className="relative inline-block w-12 h-6">
                          <input
                            type="checkbox"
                            className="sr-only"
                            id="data-sharing"
                            defaultChecked
                          />
                          <label
                            htmlFor="data-sharing"
                            className="block w-12 h-6 rounded-full bg-green-500 cursor-pointer"
                          >
                            <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-6"></span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/10">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-red-800 dark:text-red-300 mb-2">
                            Suppression de compte
                          </p>
                          <p className="text-sm text-red-700 dark:text-red-400">
                            Cette action est irréversible. Toutes vos données seront définitivement supprimées.
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={handleDeleteAccount}
                          className="border-red-300 text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-400"
                          leftIcon={<Trash2 className="w-4 h-4" />}
                        >
                          Supprimer
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Appearance settings */}
            <TabsContent value="appearance">
              <Card>
                <CardHeader 
                  title="Apparence et accessibilité"
                  description="Personnalisez l'apparence de l'application"
                />
                <CardContent className="space-y-8">
                  {/* Section Thème */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Palette className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        Thème
                      </h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <button 
                        onClick={() => handleThemeChange('light')}
                        className={`p-4 border-2 rounded-lg text-center transition-all flex flex-col items-center ${
                          theme === 'light'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-300 dark:border-gray-600 hover:border-primary-500 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                      >
                        <Sun className="w-8 h-8 mb-3 text-gray-600 dark:text-gray-400" />
                        <div className="w-full h-16 bg-white border border-gray-200 rounded mb-2"></div>
                        <span className="text-sm font-medium">Clair</span>
                        {theme === 'light' && (
                          <span className="text-xs text-primary-600 dark:text-primary-400 mt-1">
                            Actif
                          </span>
                        )}
                      </button>
                      
                      <button 
                        onClick={() => handleThemeChange('dark')}
                        className={`p-4 border-2 rounded-lg text-center transition-all flex flex-col items-center ${
                          theme === 'dark'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-300 dark:border-gray-600 hover:border-primary-500 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                      >
                        <Moon className="w-8 h-8 mb-3 text-gray-600 dark:text-gray-400" />
                        <div className="w-full h-16 bg-gray-800 border border-gray-700 rounded mb-2"></div>
                        <span className="text-sm font-medium">Sombre</span>
                        {theme === 'dark' && (
                          <span className="text-xs text-primary-600 dark:text-primary-400 mt-1">
                            Actif
                          </span>
                        )}
                      </button>
                      
                      <button 
                        onClick={() => handleThemeChange('auto')}
                        className={`p-4 border-2 rounded-lg text-center transition-all flex flex-col items-center ${
                          theme === 'auto'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-300 dark:border-gray-600 hover:border-primary-500 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                      >
                        <Monitor className="w-8 h-8 mb-3 text-gray-600 dark:text-gray-400" />
                        <div className="w-full h-16 bg-gradient-to-b from-white to-gray-800 border border-gray-200 dark:border-gray-700 rounded mb-2"></div>
                        <span className="text-sm font-medium">Auto</span>
                        {theme === 'auto' && (
                          <span className="text-xs text-primary-600 dark:text-primary-400 mt-1">
                            Actif
                          </span>
                        )}
                      </button>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Le thème "Auto" s'adapte automatiquement aux préférences de votre système.
                    </p>
                  </div>

                  {/* Section Accessibilité */}
                  <div className="pt-6 border-t border-gray-200 dark:border-gray-700 space-y-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Type className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        Accessibilité
                      </h3>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Type className="w-5 h-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              Taille du texte
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Ajustez la taille du texte pour améliorer la lisibilité
                            </p>
                          </div>
                        </div>
                        <select 
                          value={accessibility.fontSize}
                          onChange={(e) => handleFontSizeChange(e.target.value as FontSize)}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 min-w-[120px]"
                        >
                          <option value="normal">Normal</option>
                          <option value="large">Grand</option>
                          <option value="x-large">Très grand</option>
                        </select>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Contrast className="w-5 h-5 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              Contraste élevé
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Améliore le contraste des couleurs pour une meilleure lisibilité
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleHighContrastChange(!accessibility.highContrast)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            accessibility.highContrast 
                              ? 'bg-primary-600' 
                              : 'bg-gray-300 dark:bg-gray-700'
                          }`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            accessibility.highContrast ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Section Langue */}
                  <div className="pt-6 border-t border-gray-200 dark:border-gray-700 space-y-4">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      Langue
                    </h3>
                    
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <select 
                        value={accessibility.language}
                        onChange={(e) => handleLanguageChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                      >
                        <option value="fr">Français</option>
                        <option value="en">English</option>
                        <option value="es">Español</option>
                        <option value="de">Deutsch</option>
                        <option value="it">Italiano</option>
                      </select>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        La traduction des nouvelles langues est en cours. Certains textes peuvent rester en français.
                      </p>
                    </div>
                  </div>

                  {/* Bouton de réinitialisation */}
                  <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="outline"
                      onClick={handleResetAppearance}
                      className="w-full"
                    >
                      Réinitialiser l'apparence
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* App settings */}
            <TabsContent value="app">
              <Card>
                <CardHeader 
                  title="Paramètres de l'application"
                  description="Gérez les paramètres de l'application HandiPro"
                />
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Version
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            HandiPro 1.0.0
                          </p>
                        </div>
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 rounded">
                          À jour
                        </span>
                      </div>
                    </div>

                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Stockage
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            128 MB utilisés sur 1 GB
                          </p>
                        </div>
                        <Button size="sm" variant="outline">
                          Nettoyer
                        </Button>
                      </div>
                      <div className="mt-3 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-500" style={{ width: '12.8%' }} />
                      </div>
                    </div>

                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            Mises à jour automatiques
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Télécharger les mises à jour automatiquement
                          </p>
                        </div>
                        <div className="relative inline-block w-12 h-6">
                          <input
                            type="checkbox"
                            className="sr-only"
                            id="auto-update"
                            defaultChecked
                          />
                          <label
                            htmlFor="auto-update"
                            className="block w-12 h-6 rounded-full bg-green-500 cursor-pointer"
                          >
                            <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-6"></span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="space-y-3">
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => window.location.href = '/aide'}
                      >
                        Centre d'aide
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => window.location.href = '/contact'}
                      >
                        Contactez-nous
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => window.location.href = '/legal'}
                      >
                        Mentions légales
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

export default Settings