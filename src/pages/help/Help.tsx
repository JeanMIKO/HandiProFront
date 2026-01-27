import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  HelpCircle,
  MessageSquare,
  BookOpen,
  Video,
  FileText,
  Users,
  Search,
  ChevronRight,
  Mail,
  Phone,
  MessageCircle
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/common/Button'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import Input from '@/components/common/Input'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/common/Accordion'

const Help: React.FC = () => {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')

  const quickLinks = [
    {
      title: 'Premiers pas',
      description: 'Guide complet pour bien débuter sur HandiPro',
      icon: <BookOpen className="w-6 h-6" />,
      href: '/help/getting-started',
      color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
    },
    {
      title: 'FAQ',
      description: 'Questions fréquemment posées',
      icon: <HelpCircle className="w-6 h-6" />,
      href: '/faq',
      color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
    },
    {
      title: 'Tutoriels vidéo',
      description: 'Apprenez avec nos vidéos explicatives',
      icon: <Video className="w-6 h-6" />,
      href: '/help/tutorials',
      color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
    },
    {
      title: 'Documentation',
      description: 'Documentation technique et guides',
      icon: <FileText className="w-6 h-6" />,
      href: '/help/docs',
      color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
    }
  ]

  const popularArticles = [
    { title: 'Comment créer mon profil handicap ?', views: '1.2k', category: 'Profil' },
    { title: 'Trouver des exercices adaptés à ma condition', views: '856', category: 'Rééducation' },
    { title: 'Postuler à une offre d\'emploi', views: '742', category: 'Emploi' },
    { title: 'Gérer mes notifications', views: '612', category: 'Paramètres' },
    { title: 'Contacter un thérapeute', views: '598', category: 'Messagerie' }
  ]

  const helpSections = [
    {
      title: 'Compte et profil',
      items: [
        'Créer et modifier mon profil',
        'Paramètres de confidentialité',
        'Gérer mes abonnements',
        'Problèmes de connexion'
      ]
    },
    {
      title: 'Rééducation',
      items: [
        'Trouver des programmes adaptés',
        'Utiliser les exercices vidéo',
        'Suivre ma progression',
        'Contacter un thérapeute'
      ]
    },
    {
      title: 'Emploi',
      items: [
        'Créer un CV professionnel',
        'Postuler à des offres',
        'Suivre mes candidatures',
        'Contacter les entreprises'
      ]
    },
    {
      title: 'Application',
      items: [
        'Problèmes techniques',
        'Mise à jour de l\'app',
        'Accessibilité',
        'Signalement de bugs'
      ]
    }
  ]

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-6">
          <HelpCircle className="w-8 h-8 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Comment pouvons-nous vous aider ?
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8">
          Trouvez rapidement des réponses à vos questions ou contactez notre équipe de support
        </p>
        
        {/* Search */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Input
              placeholder="Rechercher dans l'aide..."
              leftIcon={<Search className="w-5 h-5" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
              <Button size="sm">
                Rechercher
              </Button>
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Essayez : "profil handicap", "exercices", "candidature", "paramètres"
          </p>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickLinks.map((link, index) => (
          <Card key={index} hoverable>
            <CardContent className="p-6">
              <div className={`inline-flex p-3 rounded-lg mb-4 ${link.color}`}>
                {link.icon}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {link.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {link.description}
              </p>
              <Link to={link.href} className="inline-flex items-center text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 font-medium">
                Accéder
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Popular articles */}
      <Card>
        <CardHeader
          title="Articles populaires"
          description="Les articles les plus consultés par notre communauté"
        />
        <CardContent>
          <div className="space-y-4">
            {popularArticles.map((article, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                    {article.title}
                  </h4>
                  <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded mr-3">
                      {article.category}
                    </span>
                    <span>{article.views} consultations</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  Lire
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Help categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader title="Parcourir par catégorie" />
          <CardContent>
            <div className="space-y-6">
              {helpSections.map((section, index) => (
                <div key={index}>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    {section.title}
                  </h3>
                  <ul className="space-y-2">
                    {section.items.map((item, itemIndex) => (
                      <li key={itemIndex}>
                        <Link
                          to="#"
                          className="flex items-center text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300 py-2"
                        >
                          <ChevronRight className="w-4 h-4 mr-2" />
                          {item}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contact options */}
        <Card>
          <CardHeader title="Besoin d'aide supplémentaire ?" />
          <CardContent>
            <div className="space-y-6">
              <div className="p-6 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <div className="flex items-start">
                  <MessageCircle className="w-6 h-6 text-primary-600 dark:text-primary-400 mr-4 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-primary-900 dark:text-primary-300 mb-2">
                      Chat en direct
                    </h3>
                    <p className="text-primary-800 dark:text-primary-400 mb-4">
                      Discutez en direct avec notre équipe de support
                    </p>
                    <Button>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Démarrer le chat
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <Mail className="w-5 h-5 text-gray-400 mr-4" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      Email
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      support@handipro.bj
                    </p>
                  </div>
                  <Link to="/contact">
                    <Button variant="outline" size="sm">
                      Écrire
                    </Button>
                  </Link>
                </div>

                <div className="flex items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <Phone className="w-5 h-5 text-gray-400 mr-4" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      Téléphone
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      +229 XX XX XX XX (Lun-Ven 9h-18h)
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Appeler
                  </Button>
                </div>

                <div className="flex items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <Users className="w-5 h-5 text-gray-400 mr-4" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      Communauté
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Posez vos questions à la communauté
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Rejoindre
                  </Button>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Temps de réponse moyen :<br />
                  • Chat en direct : 2 minutes<br />
                  • Email : 4 heures<br />
                  • Téléphone : Immédiat
                </p>
                <Link to="/contact">
                  <Button className="w-full">
                    Voir toutes les options de contact
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FAQ preview */}
      <Card>
        <CardHeader
          title="Questions fréquentes"
          action={
            <Link to="/faq">
              <Button variant="outline" size="sm">
                Voir toutes les FAQ
              </Button>
            </Link>
          }
        />
        <CardContent>
          <Accordion type="single" defaultValue="question-0">
            {[
              {
                question: "Comment créer mon compte HandiPro ?",
                answer: "Pour créer votre compte, rendez-vous sur la page d'inscription, choisissez votre type de profil (patient, thérapeute ou entreprise), renseignez vos informations personnelles et validez votre email. La création est gratuite et immédiate."
              },
              {
                question: "Est-ce que HandiPro est vraiment gratuit ?",
                answer: "Oui, HandiPro est entièrement gratuit pour les personnes handicapées. Les thérapeutes et entreprises bénéficient d'une période d'essai gratuite avant de passer à un abonnement premium."
              },
              {
                question: "Comment trouver des exercices adaptés à mon handicap ?",
                answer: "Après avoir complété votre profil médical, notre système vous recommandera automatiquement des exercices et programmes adaptés à votre condition. Vous pouvez également utiliser les filtres de recherche pour trouver du contenu spécifique."
              },
              {
                question: "Mes données médicales sont-elles sécurisées ?",
                answer: "Oui, vos données médicales sont cryptées et stockées de manière sécurisée. Seuls vous et les thérapeutes que vous autorisez explicitement peuvent y accéder. Nous respectons strictement les réglementations sur la protection des données."
              }
            ].map((faq, index) => (
              <AccordionItem key={index} id={`question-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>
                  <p className="text-gray-600 dark:text-gray-400">
                    {faq.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Status */}
      <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900 dark:text-white">
              Statut des services
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Tous les systèmes fonctionnent normalement
            </p>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
            <span className="text-sm text-green-600 dark:text-green-400">
              En ligne
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Help