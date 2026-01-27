import React, { useState } from 'react'
import { Search, BookOpen, HelpCircle, ChevronDown, ExternalLink } from 'lucide-react'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/common/Accordion'

const FAQ: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  const categories = [
    { id: 'all', name: 'Toutes les catégories', count: 45 },
    { id: 'account', name: 'Compte', count: 12 },
    { id: 'reeducation', name: 'Rééducation', count: 15 },
    { id: 'employment', name: 'Emploi', count: 10 },
    { id: 'technical', name: 'Technique', count: 8 }
  ]

  const faqs = {
    account: [
      {
        question: "Comment créer mon compte HandiPro ?",
        answer: "Pour créer votre compte, rendez-vous sur la page d'inscription, choisissez votre type de profil (patient, thérapeute ou entreprise), renseignez vos informations personnelles et validez votre email. La création est gratuite et immédiate.",
        tags: ['création', 'inscription']
      },
      {
        question: "Comment modifier mes informations personnelles ?",
        answer: "Connectez-vous à votre compte, allez dans 'Mon profil' puis cliquez sur 'Modifier'. Vous pourrez mettre à jour toutes vos informations personnelles. N'oubliez pas de sauvegarder vos modifications.",
        tags: ['profil', 'modification']
      },
      {
        question: "J'ai oublié mon mot de passe, que faire ?",
        answer: "Cliquez sur 'Mot de passe oublié' sur la page de connexion. Entrez votre adresse email et suivez les instructions pour réinitialiser votre mot de passe. Le lien est valable 24 heures.",
        tags: ['mot de passe', 'sécurité']
      },
      {
        question: "Comment supprimer mon compte ?",
        answer: "Allez dans Paramètres > Confidentialité > Suppression de compte. Cette action est irréversible. Toutes vos données seront définitivement supprimées après 30 jours.",
        tags: ['suppression', 'compte']
      }
    ],
    reeducation: [
      {
        question: "Comment trouver des exercices adaptés à mon handicap ?",
        answer: "Après avoir complété votre profil médical, notre système vous recommandera automatiquement des exercices et programmes adaptés. Vous pouvez aussi utiliser les filtres de recherche pour affiner les résultats par type de handicap, difficulté, durée, etc.",
        tags: ['exercices', 'handicap', 'recherche']
      },
      {
        question: "Puis-je créer mes propres programmes d'exercices ?",
        answer: "Oui, si vous êtes thérapeute. Dans l'espace thérapeute, vous pouvez créer des programmes personnalisés, ajouter des exercices, définir des objectifs et les attribuer à vos patients.",
        tags: ['programmes', 'création', 'thérapeute']
      },
      {
        question: "Comment suivre ma progression ?",
        answer: "Rendez-vous dans la section 'Ma progression' de votre tableau de bord. Vous y trouverez des graphiques, statistiques et indicateurs de performance. Vous pouvez aussi consulter l'historique de tous vos exercices.",
        tags: ['progression', 'statistiques']
      },
      {
        question: "Les exercices sont-ils supervisés par des professionnels ?",
        answer: "Tous nos exercices sont créés et validés par des thérapeutes certifiés. Cependant, pour les exercices à domicile, il est recommandé de consulter votre médecin avant de commencer un nouveau programme.",
        tags: ['professionnels', 'sécurité']
      }
    ],
    employment: [
      {
        question: "Comment postuler à une offre d'emploi ?",
        answer: "Trouvez une offre qui vous intéresse, cliquez sur 'Postuler', complétez votre candidature (CV, lettre de motivation) et soumettez-la. Vous recevrez une confirmation et pourrez suivre l'état de votre candidature.",
        tags: ['candidature', 'postulation']
      },
      {
        question: "Comment les entreprises évaluent-elles l'accessibilité ?",
        answer: "Les entreprises sont notées sur un score d'inclusivité basé sur leurs aménagements, politiques d'embauche et historique d'embauche de personnes handicapées. Ce score est visible sur chaque fiche entreprise.",
        tags: ['accessibilité', 'entreprises']
      },
      {
        question: "Puis-je postuler à plusieurs offres en même temps ?",
        answer: "Oui, vous pouvez postuler à autant d'offres que vous le souhaitez. Chaque candidature est traitée indépendamment. Vous pouvez suivre toutes vos candidatures depuis votre tableau de bord.",
        tags: ['multiples', 'candidatures']
      },
      {
        question: "Comment améliorer mon CV sur HandiPro ?",
        answer: "Complétez votre profil professionnel avec vos expériences, formations, compétences et certifications. Vous pouvez aussi télécharger votre CV et notre système vous aidera à l'optimiser pour les offres ciblées.",
        tags: ['CV', 'profil']
      }
    ],
    technical: [
      {
        question: "L'application est-elle compatible avec les lecteurs d'écran ?",
        answer: "Oui, HandiPro est entièrement compatible avec les principaux lecteurs d'écran (JAWS, NVDA, VoiceOver). Nous suivons les normes d'accessibilité WCAG 2.1 niveau AA.",
        tags: ['accessibilité', 'technique']
      },
      {
        question: "Comment signaler un bug ou un problème technique ?",
        answer: "Utilisez le formulaire de contact en sélectionnant la catégorie 'Problème technique'. Décrivez le problème en détail, en incluant des captures d'écran si possible. Notre équipe technique vous répondra rapidement.",
        tags: ['bug', 'support']
      },
      {
        question: "L'application fonctionne-t-elle hors ligne ?",
        answer: "Certaines fonctionnalités sont disponibles hors ligne, comme la consultation de vos programmes et exercices. Pour les actions nécessitant une connexion (messagerie, candidatures), vous aurez besoin d'internet.",
        tags: ['hors ligne', 'fonctionnalités']
      },
      {
        question: "Quels navigateurs sont supportés ?",
        answer: "HandiPro fonctionne sur Chrome, Firefox, Safari et Edge dans leurs dernières versions. Pour une expérience optimale, nous recommandons de maintenir votre navigateur à jour.",
        tags: ['navigateurs', 'compatibilité']
      }
    ]
  }

  const allFaqs = Object.values(faqs).flat()
  
  const filteredFaqs = activeCategory === 'all'
    ? allFaqs.filter(faq => 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : faqs[activeCategory as keyof typeof faqs]?.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      ) || []

  const popularQuestions = [
    "Est-ce que HandiPro est vraiment gratuit ?",
    "Mes données médicales sont-elles sécurisées ?",
    "Comment contacter un thérapeute ?",
    "Puis-je utiliser HandiPro sur mobile ?",
    "Comment sont sélectionnées les entreprises ?"
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-6">
          <HelpCircle className="w-8 h-8 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Foire aux questions
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8">
          Trouvez rapidement des réponses à vos questions les plus fréquentes
        </p>
      </div>

      {/* Search and filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-6">
            {/* Search */}
            <div className="relative">
              <Input
                placeholder="Rechercher dans les FAQ..."
                leftIcon={<Search className="w-5 h-5" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeCategory === category.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                >
                  {category.name} ({category.count})
                </button>
              ))}
            </div>

            {/* Results info */}
            {searchQuery && (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-blue-800 dark:text-blue-300">
                  {filteredFaqs.length} résultat{filteredFaqs.length !== 1 ? 's' : ''} trouvé{filteredFaqs.length !== 1 ? 's' : ''} pour "{searchQuery}"
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main FAQ content */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title={
                activeCategory === 'all' 
                  ? 'Toutes les questions' 
                  : categories.find(c => c.id === activeCategory)?.name || 'FAQ'
              }
              description={
                filteredFaqs.length === 0
                  ? 'Aucune question ne correspond à votre recherche'
                  : `${filteredFaqs.length} question${filteredFaqs.length !== 1 ? 's' : ''}`
              }
            />
            <CardContent>
              {filteredFaqs.length > 0 ? (
                <Accordion type="multiple">
                  {filteredFaqs.map((faq, index) => (
                    <AccordionItem key={index} id={`faq-${index}`}>
                      <AccordionTrigger>{faq.question}</AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-4">
                          <p className="text-gray-600 dark:text-gray-400">
                            {faq.answer}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {faq.tags.map((tag, tagIndex) => (
                              <span
                                key={tagIndex}
                                className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="text-center py-12">
                  <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Aucune question ne correspond à votre recherche.
                  </p>
                  <Button onClick={() => setSearchQuery('')}>
                    Réinitialiser la recherche
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contact CTA */}
          <div className="mt-8 p-8 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl text-white">
            <div className="text-center max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold mb-4">
                Vous n'avez pas trouvé votre réponse ?
              </h3>
              <p className="mb-6 opacity-90">
                Notre équipe de support est là pour vous aider. Contactez-nous et nous vous répondrons rapidement.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  variant="outline"
                  className="bg-white text-primary-600 hover:bg-gray-100"
                  onClick={() => window.location.href = '/contact'}
                >
                  Nous contacter
                </Button>
                <Button
                  className="bg-white/20 hover:bg-white/30 border-white"
                  onClick={() => window.location.href = '/help'}
                >
                  Centre d'aide
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Popular questions */}
          <Card>
            <CardHeader title="Questions populaires" />
            <CardContent>
              <div className="space-y-3">
                {popularQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => setSearchQuery(question.split(' ')[0])}
                    className="w-full text-left p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 line-clamp-2">
                        {question}
                      </p>
                      <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-primary-500 transform -rotate-90" />
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Guides */}
          <Card>
            <CardHeader title="Guides pratiques" />
            <CardContent>
              <div className="space-y-4">
                <a
                  href="#"
                  className="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                >
                  <BookOpen className="w-5 h-5 text-gray-400 mr-3 group-hover:text-primary-500" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white group-hover:text-primary-600">
                      Guide du débutant
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Tout savoir pour bien commencer
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>

                <a
                  href="#"
                  className="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                >
                  <HelpCircle className="w-5 h-5 text-gray-400 mr-3 group-hover:text-primary-500" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white group-hover:text-primary-600">
                      Sécurité des données
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Comment vos données sont protégées
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>

                <a
                  href="#"
                  className="flex items-center p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                >
                  <BookOpen className="w-5 h-5 text-gray-400 mr-3 group-hover:text-primary-500" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white group-hover:text-primary-600">
                      Guide pour les thérapeutes
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Optimiser votre pratique en ligne
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card>
            <CardHeader title="Centre d'aide" />
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Questions totales</span>
                  <span className="font-medium">45</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Taux de résolution</span>
                  <span className="font-medium text-green-600">92%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Temps de réponse moyen</span>
                  <span className="font-medium">4h</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Satisfaction</span>
                  <span className="font-medium">4.8/5</span>
                </div>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Dernière mise à jour : 15 janvier 2024
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card hoverable>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-4">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Documentation complète
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Guides détaillés et tutoriels pas à pas
              </p>
              <a href="#" className="text-primary-600 hover:text-primary-500 dark:text-primary-400 font-medium">
                Explorer la documentation
              </a>
            </div>
          </CardContent>
        </Card>

        <Card hoverable>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
                <HelpCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Forum communautaire
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Échangez avec d'autres utilisateurs HandiPro
              </p>
              <a href="#" className="text-primary-600 hover:text-primary-500 dark:text-primary-400 font-medium">
                Rejoindre le forum
              </a>
            </div>
          </CardContent>
        </Card>

        <Card hoverable>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full mb-4">
                <ExternalLink className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Ressources externes
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Sites partenaires et ressources utiles
              </p>
              <a href="#" className="text-primary-600 hover:text-primary-500 dark:text-primary-400 font-medium">
                Découvrir
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default FAQ