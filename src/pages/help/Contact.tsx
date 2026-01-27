import React, { useState } from 'react'
import { useForm, Controller } from 'react-hook-form' 
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  User,
  AlertCircle
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import Textarea from '@/components/common/Textarea'
import Select from '@/components/common/Select'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import { toast } from 'react-hot-toast'

const contactSchema = z.object({
  name: z.string().min(2, 'Minimum 2 caractères'),
  email: z.string().email('Email invalide'),
  subject: z.string().min(1, 'Sujet requis'),
  category: z.string().min(1, 'Catégorie requise'),
  message: z.string().min(10, 'Minimum 10 caractères').max(1000, 'Maximum 1000 caractères'),
  phone: z.string().optional()
})

type ContactFormData = z.infer<typeof contactSchema>

const Contact: React.FC = () => {
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control 
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: user?.nom_complet || '',
      email: user?.email || '',
      phone: user?.telephone || '',
      category: 'general'
    }
  })

  const categoryOptions = [
    { value: 'general', label: 'Question générale' },
    { value: 'technical', label: 'Problème technique' },
    { value: 'account', label: 'Problème de compte' },
    { value: 'billing', label: 'Facturation' },
    { value: 'partnership', label: 'Partenariat' },
    { value: 'suggestion', label: 'Suggestion' },
    { value: 'other', label: 'Autre' }
  ]

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true)
    try {
      // Ici, on implémente l'envoi du formulaire à votre API
      await new Promise(resolve => setTimeout(resolve, 1500)) 
      
      toast.success('Message envoyé avec succès !')
      reset()
    } catch (error) {
      toast.error('Erreur lors de l\'envoi du message')
    } finally {
      setIsSubmitting(false)
    }
  }

  const contactInfo = [
    {
      icon: <Mail className="w-6 h-6" />,
      title: 'Email',
      details: 'support@handipro.bj',
      description: 'Réponse sous 4 heures'
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: 'Téléphone',
      details: '+229 XX XX XX XX',
      description: 'Lundi à vendredi, 9h-18h'
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: 'Adresse',
      details: 'Cotonou, Bénin',
      description: 'Siège social'
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: 'Heures de support',
      details: '24h/24',
      description: 'Chat et email'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-6">
          <MessageSquare className="w-8 h-8 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Contactez-nous
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Notre équipe est là pour vous aider. Choisissez la méthode qui vous convient le mieux.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact info */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader title="Informations de contact" />
            <CardContent>
              <div className="space-y-6">
                {contactInfo.map((info, index) => (
                  <div key={index} className="flex items-start">
                    <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg mr-4">
                      <div className="text-gray-600 dark:text-gray-400">
                        {info.icon}
                      </div>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {info.title}
                      </p>
                      <p className="text-gray-900 dark:text-white">
                        {info.details}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {info.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Support spécialisé" />
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="font-medium text-blue-900 dark:text-blue-300 mb-1">
                  Support technique
                </p>
                <p className="text-sm text-blue-800 dark:text-blue-400">
                  Problèmes avec l'application ou le site web
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-500 mt-2">
                  tech@handipro.bj
                </p>
              </div>

              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="font-medium text-green-900 dark:text-green-300 mb-1">
                  Support médical
                </p>
                <p className="text-sm text-green-800 dark:text-green-400">
                  Questions sur les programmes de rééducation
                </p>
                <p className="text-sm text-green-700 dark:text-green-500 mt-2">
                  medical@handipro.bj
                </p>
              </div>

              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <p className="font-medium text-purple-900 dark:text-purple-300 mb-1">
                  Relations entreprises
                </p>
                <p className="text-sm text-purple-800 dark:text-purple-400">
                  Partenariats et recrutement
                </p>
                <p className="text-sm text-purple-700 dark:text-purple-500 mt-2">
                  entreprises@handipro.bj
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contact form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Envoyez-nous un message"
              description="Nous répondons généralement dans les 4 heures"
            />
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Nom complet"
                    leftIcon={<User className="w-5 h-5" />}
                    error={errors.name?.message}
                    disabled={!!user}
                    {...register('name')}
                  />
                  <Input
                    label="Email"
                    type="email"
                    leftIcon={<Mail className="w-5 h-5" />}
                    error={errors.email?.message}
                    disabled={!!user}
                    {...register('email')}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Téléphone (optionnel)"
                    type="tel"
                    leftIcon={<Phone className="w-5 h-5" />}
                    error={errors.phone?.message}
                    {...register('phone')}
                  />
                  {/* Remplacer le Select par Controller */}
                  <Controller
                    name="category"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label="Catégorie"
                        options={categoryOptions}
                        error={errors.category?.message}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        ref={field.ref}
                      />
                    )}
                  />
                </div>

                <Input
                  label="Sujet"
                  error={errors.subject?.message}
                  {...register('subject')}
                />

                <Textarea
                  label="Message"
                  rows={6}
                  error={errors.message?.message}
                  {...register('message')}
                  placeholder="Décrivez votre question ou problème en détail..."
                />

                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-3 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Pour les urgences médicales, veuillez contacter directement les services d'urgence.
                    HandiPro ne fournit pas de conseils médicaux d'urgence.
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    En envoyant ce message, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
                  </p>
                  <Button
                    type="submit"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    leftIcon={<Send className="w-4 h-4" />}
                  >
                    Envoyer le message
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Alternative contact methods */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card hoverable>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
                    <MessageSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Chat en direct
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Discutez en direct avec notre équipe de support
                  </p>
                  <Button className="w-full">
                    Démarrer le chat
                  </Button>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                    Disponible 24h/24 • Temps d'attente : 2 min
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card hoverable>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-4">
                    <Phone className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Rappel téléphonique
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Nous vous rappelons à l'heure de votre choix
                  </p>
                  <Button variant="outline" className="w-full">
                    Demander un rappel
                  </Button>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                    Lun-Ven 9h-18h • Rappel sous 30 min
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* FAQ link */}
          <div className="mt-8 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  Vous cherchez une réponse rapide ?
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Consultez notre FAQ pour des réponses instantanées
                </p>
              </div>
              <a href="/faq" className="text-primary-600 hover:text-primary-500 dark:text-primary-400 font-medium">
                Voir la FAQ
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Map and location (simulated) */}
      <Card>
        <CardHeader title="Notre localisation" />
        <CardContent>
          <div className="aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-6">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                Cotonou, Bénin
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="font-medium text-gray-900 dark:text-white mb-2">
                Siège social
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                123 Avenue de la Rééducation<br />
                Cotonou, Bénin
              </p>
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white mb-2">
                Heures d'ouverture
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                Lundi - Vendredi : 9h - 18h<br />
                Samedi : 10h - 16h<br />
                Dimanche : Fermé
              </p>
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white mb-2">
                Accès
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                • Parking accessible<br />
                • Accès PMR<br />
                • Transport public à proximité
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Contact