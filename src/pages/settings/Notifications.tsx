import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  Calendar,
  Briefcase,
  Activity,
  Shield,
  ChevronLeft,
  Save,
  BellOff
} from 'lucide-react'
import { notificationService } from '@/services/api/notificationService'
import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { toast } from 'react-hot-toast'

type NotificationType = 'email' | 'push' | 'sms'
type NotificationCategory = 'general' | 'reeducation' | 'employment' | 'security' | 'reminders'

interface NotificationPreference {
  category: NotificationCategory
  title: string
  description: string
  icon: React.ReactNode
  email: boolean
  push: boolean
  sms: boolean
}

const Notifications: React.FC = () => {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [isSaving, setIsSaving] = useState(false)

  const { data: isLoading } = useQuery({
    queryKey: ['notificationPreferences', user?.id],
    queryFn: () => notificationService.getPreferences(),
    enabled: !!user
  })

  const updatePreferencesMutation = useMutation({
    mutationFn: (data: any) => notificationService.updatePreferences(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationPreferences'] })
      toast.success('Préférences sauvegardées avec succès')
      setIsSaving(false)
    },
    onError: () => {
      toast.error('Erreur lors de la sauvegarde')
      setIsSaving(false)
    }
  })

  // Préférences par défaut
  const defaultPreferences: NotificationPreference[] = [
    {
      category: 'general',
      title: 'Général',
      description: 'Nouvelles fonctionnalités, mises à jour importantes',
      icon: <Bell className="w-5 h-5" />,
      email: true,
      push: true,
      sms: false
    },
    {
      category: 'reeducation',
      title: 'Rééducation',
      description: 'Rappels d\'exercices, progression, messages des thérapeutes',
      icon: <Activity className="w-5 h-5" />,
      email: true,
      push: true,
      sms: true
    },
    {
      category: 'employment',
      title: 'Emploi',
      description: 'Nouvelles offres, mises à jour de candidatures',
      icon: <Briefcase className="w-5 h-5" />,
      email: true,
      push: true,
      sms: false
    },
    {
      category: 'security',
      title: 'Sécurité',
      description: 'Connexions suspectes, modifications du compte',
      icon: <Shield className="w-5 h-5" />,
      email: true,
      push: true,
      sms: true
    },
    {
      category: 'reminders',
      title: 'Rappels',
      description: 'Rappels de séances, objectifs hebdomadaires',
      icon: <Calendar className="w-5 h-5" />,
      email: true,
      push: true,
      sms: true
    }
  ]

  const [notificationPreferences, setNotificationPreferences] = 
    useState<NotificationPreference[]>(defaultPreferences)

  const handlePreferenceChange = (
    category: NotificationCategory,
    type: NotificationType,
    value: boolean
  ) => {
    setNotificationPreferences(prev =>
      prev.map(pref =>
        pref.category === category
          ? { ...pref, [type]: value }
          : pref
      )
    )
  }

  const handleSelectAll = (type: NotificationType, value: boolean) => {
    setNotificationPreferences(prev =>
      prev.map(pref => ({
        ...pref,
        [type]: value
      }))
    )
  }

  const handleSelectAllCategory = (category: NotificationCategory, value: boolean) => {
    setNotificationPreferences(prev =>
      prev.map(pref =>
        pref.category === category
          ? {
              ...pref,
              email: value,
              push: value,
              sms: value
            }
          : pref
      )
    )
  }

  const handleSave = async () => {
    setIsSaving(true)
    
    // Transformer les données pour l'API
    const data = notificationPreferences.reduce((acc, pref) => {
      acc[pref.category] = {
        email: pref.email,
        push: pref.push,
        sms: pref.sms
      }
      return acc
    }, {} as any)

    updatePreferencesMutation.mutate(data)
  }

  const handleDisableAll = () => {
    if (window.confirm('Désactiver toutes les notifications ?')) {
      setNotificationPreferences(prev =>
        prev.map(pref => ({
          ...pref,
          email: false,
          push: false,
          sms: false
        }))
      )
      toast.success('Toutes les notifications ont été désactivées')
    }
  }

  if (isLoading) {
    return <LoadingSpinner />
  }

  const getCategoryColor = (category: NotificationCategory) => {
    switch (category) {
      case 'general': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'reeducation': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'employment': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      case 'security': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      case 'reminders': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center">
          <Link to="/parametres" className="mr-4">
            <Button variant="ghost" size="sm">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center mb-2">
              <Bell className="w-8 h-8 text-primary-600 dark:text-primary-400 mr-3" />
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Notifications
              </h1>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Contrôlez comment et quand vous recevez des notifications
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={handleDisableAll}
            leftIcon={<BellOff className="w-4 h-4" />}
          >
            Tout désactiver
          </Button>
          <Button
            onClick={handleSave}
            loading={isSaving || updatePreferencesMutation.isPending}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Sauvegarder
          </Button>
        </div>
      </div>

      {/* Canal sélection rapide */}
      <Card>
        <CardHeader
          title="Canaux de notification"
          description="Sélectionnez rapidement les canaux pour tous les types"
        />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                type: 'email' as NotificationType,
                title: 'Email',
                description: 'Notifications envoyées par email',
                icon: <Mail className="w-6 h-6" />,
                enabled: notificationPreferences.every(p => p.email)
              },
              {
                type: 'push' as NotificationType,
                title: 'Push',
                description: 'Notifications dans l\'application',
                icon: <Smartphone className="w-6 h-6" />,
                enabled: notificationPreferences.every(p => p.push)
              },
              {
                type: 'sms' as NotificationType,
                title: 'SMS',
                description: 'Notifications par SMS',
                icon: <MessageSquare className="w-6 h-6" />,
                enabled: notificationPreferences.every(p => p.sms)
              }
            ].map((channel) => (
              <div key={channel.type} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg mr-3">
                      <div className="text-gray-600 dark:text-gray-400">
                        {channel.icon}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {channel.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {channel.description}
                      </p>
                    </div>
                  </div>
                  <div className="relative inline-block w-12 h-6">
                    <input
                      type="checkbox"
                      className="sr-only"
                      id={`channel-${channel.type}`}
                      checked={channel.enabled}
                      onChange={(e) => handleSelectAll(channel.type, e.target.checked)}
                    />
                    <label
                      htmlFor={`channel-${channel.type}`}
                      className={`block w-12 h-6 rounded-full cursor-pointer transition-colors ${
                        channel.enabled 
                          ? 'bg-green-500' 
                          : 'bg-gray-300 dark:bg-gray-700'
                      }`}
                    >
                      <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-0 peer-checked:translate-x-6"></span>
                    </label>
                  </div>
                </div>
                <div className="text-right">
                  <button
                    onClick={() => handleSelectAll(channel.type, true)}
                    className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 mr-3"
                  >
                    Tout activer
                  </button>
                  <button
                    onClick={() => handleSelectAll(channel.type, false)}
                    className="text-sm text-gray-600 hover:text-gray-500 dark:text-gray-400"
                  >
                    Tout désactiver
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Préférences détaillées */}
      <Card>
        <CardHeader
          title="Préférences détaillées"
          description="Configurez les notifications par catégorie"
        />
        <CardContent>
          <div className="space-y-6">
            {notificationPreferences.map((preference) => (
              <div key={preference.category} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <div className={`p-4 ${getCategoryColor(preference.category)} flex items-center justify-between`}>
                  <div className="flex items-center">
                    <div className="mr-3">
                      {preference.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold">{preference.title}</h3>
                      <p className="text-sm opacity-90">{preference.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleSelectAllCategory(preference.category, true)}
                      className="text-sm px-3 py-1 bg-white/20 rounded hover:bg-white/30"
                    >
                      Tout activer
                    </button>
                    <button
                      onClick={() => handleSelectAllCategory(preference.category, false)}
                      className="text-sm px-3 py-1 bg-white/20 rounded hover:bg-white/30"
                    >
                      Tout désactiver
                    </button>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <Mail className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Email</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Notifications par email</p>
                        </div>
                      </div>
                      <div className="relative inline-block w-12 h-6">
                        <input
                          type="checkbox"
                          className="sr-only"
                          id={`${preference.category}-email`}
                          checked={preference.email}
                          onChange={(e) => handlePreferenceChange(preference.category, 'email', e.target.checked)}
                        />
                        <label
                          htmlFor={`${preference.category}-email`}
                          className={`block w-12 h-6 rounded-full cursor-pointer transition-colors ${
                            preference.email 
                              ? 'bg-green-500' 
                              : 'bg-gray-300 dark:bg-gray-700'
                          }`}
                        >
                          <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-0 peer-checked:translate-x-6"></span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <Smartphone className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">Push</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Notifications dans l'app</p>
                        </div>
                      </div>
                      <div className="relative inline-block w-12 h-6">
                        <input
                          type="checkbox"
                          className="sr-only"
                          id={`${preference.category}-push`}
                          checked={preference.push}
                          onChange={(e) => handlePreferenceChange(preference.category, 'push', e.target.checked)}
                        />
                        <label
                          htmlFor={`${preference.category}-push`}
                          className={`block w-12 h-6 rounded-full cursor-pointer transition-colors ${
                            preference.push 
                              ? 'bg-green-500' 
                              : 'bg-gray-300 dark:bg-gray-700'
                          }`}
                        >
                          <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-0 peer-checked:translate-x-6"></span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <MessageSquare className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">SMS</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Notifications par SMS</p>
                        </div>
                      </div>
                      <div className="relative inline-block w-12 h-6">
                        <input
                          type="checkbox"
                          className="sr-only"
                          id={`${preference.category}-sms`}
                          checked={preference.sms}
                          onChange={(e) => handlePreferenceChange(preference.category, 'sms', e.target.checked)}
                        />
                        <label
                          htmlFor={`${preference.category}-sms`}
                          className={`block w-12 h-6 rounded-full cursor-pointer transition-colors ${
                            preference.sms 
                              ? 'bg-green-500' 
                              : 'bg-gray-300 dark:bg-gray-700'
                          }`}
                        >
                          <span className="block w-6 h-6 bg-white rounded-full transform transition-transform translate-x-0 peer-checked:translate-x-6"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Informations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader title="À propos des notifications" />
          <CardContent className="space-y-4">
            <div className="flex items-start">
              <Bell className="w-5 h-5 text-primary-600 dark:text-primary-400 mr-3 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  Fréquence
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Les notifications importantes sont envoyées immédiatement. Les autres peuvent être regroupées.
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <Shield className="w-5 h-5 text-green-600 dark:text-green-400 mr-3 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  Confidentialité
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Nous ne partageons jamais vos informations de notification avec des tiers.
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-3 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  Gestion des emails
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Vous pouvez vous désabonner des emails promotionnels séparément.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Statut des notifications" />
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Notifications actives</span>
                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 rounded">
                  {notificationPreferences.filter(p => p.email || p.push || p.sms).length} / 5
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Dernière modification</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">Il y a 2 jours</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Canaux actifs</span>
                <div className="flex space-x-2">
                  {notificationPreferences.some(p => p.email) && (
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 rounded">
                      Email
                    </span>
                  )}
                  {notificationPreferences.some(p => p.push) && (
                    <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300 rounded">
                      Push
                    </span>
                  )}
                  {notificationPreferences.some(p => p.sms) && (
                    <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 rounded">
                      SMS
                    </span>
                  )}
                </div>
              </div>
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Vous recevrez un email de confirmation pour toute modification importante de vos préférences.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Notifications