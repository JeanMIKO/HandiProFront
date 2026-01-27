import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, useAnimation } from 'framer-motion'
import { 
  ArrowRight, 
  CheckCircle, 
  Users, 
  Activity, 
  Briefcase, 
  Award,
  PlayCircle,
  Shield,
  Star,
  TrendingUp,
  Clock,
  Heart,
  Video,
  MessageSquare,
  Zap,
  Sparkles,
  Menu,
  X,
  Home as HomeIcon,
  Info,
  Phone,
  DollarSign
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import Button from '@/components/common/Button'
import { Card, CardContent } from '@/components/common/Card'

const Home: React.FC = () => {
  const { user } = useAuth()
  const controls = useAnimation()
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    controls.start({
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    })
  }, [controls])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const features = [
    {
      icon: <Activity className="w-8 h-8" />,
      title: "Télé-rééducation personnalisée",
      description: "Programmes adaptés à chaque handicap avec suivi en direct par des thérapeutes certifiés",
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-gradient-to-br from-blue-500 to-cyan-500"
    },
    {
      icon: <Briefcase className="w-8 h-8" />,
      title: "Insertion professionnelle",
      description: "Accès à des offres d'emploi inclusives et accompagnement personnalisé",
      color: "from-green-500 to-emerald-500",
      bgColor: "bg-gradient-to-br from-green-500 to-emerald-500"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Communauté solidaire",
      description: "Échangez avec d'autres membres et bénéficiez d'un réseau de soutien",
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-gradient-to-br from-purple-500 to-pink-500"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Sécurité garantie",
      description: "Données médicales cryptées et confidentialité absolue",
      color: "from-orange-500 to-red-500",
      bgColor: "bg-gradient-to-br from-orange-500 to-red-500"
    }
  ]

  const stats = [
    { value: "1500+", label: "Utilisateurs actifs", icon: <Users className="w-5 h-5" /> },
    { value: "98%", label: "Satisfaction", icon: <Star className="w-5 h-5" /> },
    { value: "500+", label: "Thérapeutes certifiés", icon: <Award className="w-5 h-5" /> },
    { value: "300+", label: "Entreprises partenaires", icon: <Briefcase className="w-5 h-5" /> }
  ]

  const testimonials = [
    {
      name: "Marie K.",
      role: "Patient, 35 ans",
      content: "Grâce à HandiPro, j'ai retrouvé une mobilité que je pensais perdue. Les séances de rééducation à distance ont changé ma vie !",
      avatar: "MK",
      color: "bg-gradient-to-br from-blue-500 to-purple-500"
    },
    {
      name: "Dr. Samuel T.",
      role: "Thérapeute partenaire",
      content: "Une plateforme exceptionnelle qui permet un suivi précis des patients. Les outils de monitoring sont très complets.",
      avatar: "ST",
      color: "bg-gradient-to-br from-green-500 to-teal-500"
    },
    {
      name: "TechnoVision",
      role: "Entreprise partenaire",
      content: "Nous avons trouvé des talents exceptionnels via HandiPro. L'accompagnement pour l'adaptation des postes est remarquable.",
      avatar: "TV",
      color: "bg-gradient-to-br from-orange-500 to-red-500"
    }
  ]

  const howItWorks = [
    {
      step: "01",
      title: "Créez votre profil",
      description: "Décrivez vos besoins et objectifs pour une expérience personnalisée",
      icon: <Users className="w-6 h-6" />
    },
    {
      step: "02",
      title: "Accédez aux programmes",
      description: "Choisissez parmi des centaines d'exercices adaptés à votre situation",
      icon: <Activity className="w-6 h-6" />
    },
    {
      step: "03",
      title: "Suivez votre progression",
      description: "Visualisez vos améliorations grâce à des tableaux de bord détaillés",
      icon: <TrendingUp className="w-6 h-6" />
    },
    {
      step: "04",
      title: "Trouvez votre voie",
      description: "Accédez à des opportunités professionnelles adaptées à vos compétences",
      icon: <Briefcase className="w-6 h-6" />
    }
  ]

  const navigation = [
    { name: 'Accueil', href: '/', icon: <HomeIcon className="w-4 h-4" /> },
    { name: 'Fonctionnalités', href: '#features', icon: <Sparkles className="w-4 h-4" /> },
    { name: 'Comment ça marche', href: '#how-it-works', icon: <Zap className="w-4 h-4" /> },
    { name: 'Témoignages', href: '#testimonials', icon: <Star className="w-4 h-4" /> },
    { name: 'Tarifs', href: '/pricing', icon: <DollarSign className="w-4 h-4" /> },
    { name: 'À propos', href: '/about', icon: <Info className="w-4 h-4" /> },
    { name: 'Contact', href: '/contact', icon: <Phone className="w-4 h-4" /> },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header Professionnel */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-lg' 
          : 'bg-transparent'
      }`}>
        <nav className="container mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-secondary-600 shadow-lg">
                <span className="text-2xl font-bold text-white">H</span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center">
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    Handi
                    <span className="text-primary-600 dark:text-primary-400">Pro</span>
                  </span>
                </div>
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400 tracking-wide">
                  Télé-rééducation & Insertion professionnelle
                </span>
              </div>
            </div>

            {/* Navigation Desktop */}
            <div className="hidden lg:flex items-center space-x-1">
              {navigation.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group"
                >
                  <span className="mr-2 opacity-70 group-hover:opacity-100">{item.icon}</span>
                  {item.name}
                </a>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="hidden lg:flex items-center space-x-3">
              {user ? (
                <>
                  <Link to="/dashboard">
                    <Button size="sm" variant="outline" className="border-gray-300 dark:border-gray-700">
                      Tableau de bord
                    </Button>
                  </Link>
                  <Link to="/profil">
                    <Button size="sm">
                      Mon profil
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login">
                    <Button size="sm" variant="outline" className="border-gray-300 dark:border-gray-700">
                      Se connecter
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm">
                      S'inscrire gratuitement
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:hidden pb-4"
            >
              <div className="space-y-2">
                {navigation.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className="flex items-center px-4 py-3 text-base font-medium text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {item.name}
                  </a>
                ))}
                <div className="pt-4 space-y-3 border-t border-gray-200 dark:border-gray-700">
                  {user ? (
                    <>
                      <Link to="/dashboard">
                        <Button className="w-full" onClick={() => setMobileMenuOpen(false)}>
                          Tableau de bord
                        </Button>
                      </Link>
                      <Link to="/profil">
                        <Button variant="outline" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                          Mon profil
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link to="/login">
                        <Button variant="outline" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                          Connexion
                        </Button>
                      </Link>
                      <Link to="/register">
                        <Button className="w-full" onClick={() => setMobileMenuOpen(false)}>
                          S'inscrire
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </nav>
      </header>

      {/* Hero Section - Centrée et équilibrée */}
      <section className="relative overflow-hidden pt-32 pb-20">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-transparent to-secondary-500/10" />
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4 mr-2" />
              Plateforme inclusive • Accessible à tous
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Redécouvrez votre
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600 mt-2">
                potentiel infini
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed">
              La première plateforme complète de télé-rééducation et d'insertion professionnelle 
              pour personnes en situation de handicap. Transformez vos défis en opportunités.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              {user ? (
                <Link to="/dashboard">
                  <Button size="lg" className="group px-8">
                    Accéder à mon espace
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button size="lg" className="group px-8">
                      Commencer gratuitement
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button size="lg" variant="outline" className="px-8">
                      Se connecter
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Stats - Centrées */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="flex flex-col items-center mb-3">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 mb-3">
                      {stat.icon}
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                      {stat.value}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Illustration décorative */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-16 flex justify-center"
          >
            <div className="relative h-48 w-full max-w-4xl mx-auto">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="grid grid-cols-3 gap-4 opacity-20">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 w-32 rounded-full bg-gradient-to-br from-primary-500/20 to-secondary-500/20 blur-lg"></div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Animated background elements */}
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-primary-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-secondary-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-1/3 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />
      </section>

      {/* Features Section - Centrée avec grille équilibrée */}
      <section id="features" className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Tout ce dont vous avez besoin
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600 mt-2">
                en un seul endroit
              </span>
            </h2>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300">
              Une plateforme complète pensée pour votre épanouissement personnel et professionnel
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
                className="relative"
              >
                <Card className="h-full border-2 border-gray-200 dark:border-gray-700 hover:border-transparent transition-all duration-300 hover:shadow-2xl text-center">
                  <CardContent className="p-8 flex flex-col items-center">
                    <motion.div
                      animate={hoveredCard === index ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
                      className={`inline-flex p-4 rounded-2xl ${feature.bgColor} text-white mb-6`}
                    >
                      {feature.icon}
                    </motion.div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                      {feature.description}
                    </p>
                    <div className="mt-auto pt-6 border-t border-gray-100 dark:border-gray-800 w-full">
                      <ul className="space-y-2">
                        {["Suivi personnalisé", "Accès 24/7", "Support dédié"].map((item, i) => (
                          <li key={i} className="flex items-center justify-center text-sm text-gray-600 dark:text-gray-400">
                            <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works - Centrée avec timeline */}
      <section id="how-it-works" className="py-20 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Simple, efficace,
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600 mt-2">
                révolutionnaire
              </span>
            </h2>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300">
              En quelques étapes seulement, accédez à une vie plus épanouissante
            </p>
          </motion.div>

          <div className="relative max-w-6xl mx-auto">
            {/* Timeline */}
            <div className="hidden lg:block absolute top-1/2 left-4 right-4 h-0.5 bg-gradient-to-r from-primary-500 to-secondary-500 -translate-y-1/2" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {howItWorks.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="relative"
                >
                  <div className="relative z-10">
                    <Card className="border-2 border-gray-200 dark:border-gray-700 hover:border-primary-500 dark:hover:border-primary-500 transition-all duration-300 text-center h-full">
                      <CardContent className="p-8">
                        <div className="flex flex-col items-center mb-6">
                          <div className="text-4xl font-bold text-gray-300 dark:text-gray-600 mb-4">
                            {step.step}
                          </div>
                          <div className="p-4 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 text-primary-600 dark:text-primary-400">
                            {step.icon}
                          </div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                          {step.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {step.description}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {index < howItWorks.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 right-0 w-8 h-8 -translate-y-1/2 translate-x-1/2">
                      <div className="w-full h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full" />
                      <div className="absolute inset-0 animate-ping bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full opacity-20" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-16"
          >
            <Link to={user ? "/dashboard" : "/register"}>
              <Button size="lg" className="group px-8">
                <Zap className="w-5 h-5 mr-2" />
                Commencer maintenant
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Testimonials - Centrés avec grille équilibrée */}
      <section id="testimonials" className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Ils nous font
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600 mt-2">
                confiance
              </span>
            </h2>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300">
              Découvrez les témoignages de notre communauté
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <Card className="h-full border-2 border-gray-200 dark:border-gray-700 hover:border-primary-500 dark:hover:border-primary-500 transition-all duration-300">
                  <CardContent className="p-8">
                    <div className="flex flex-col items-center mb-6">
                      <div className={`w-16 h-16 rounded-full ${testimonial.color} flex items-center justify-center text-white font-bold text-xl mb-4`}>
                        {testimonial.avatar}
                      </div>
                      <div className="text-center">
                        <h4 className="font-bold text-gray-900 dark:text-white text-lg">
                          {testimonial.name}
                        </h4>
                        <p className="text-sm text-primary-600 dark:text-primary-400">
                          {testimonial.role}
                        </p>
                      </div>
                      <div className="mt-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} className="w-4 h-4 text-yellow-400 fill-current mx-0.5" />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 italic text-center mb-6">
                      "{testimonial.content}"
                    </p>
                    <div className="flex justify-center pt-6 border-t border-gray-100 dark:border-gray-800">
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <Clock className="w-4 h-4 mr-2" />
                        Membre depuis 6 mois
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Centrée */}
      <section className="py-20 bg-gradient-to-br from-primary-600 via-primary-500 to-secondary-600">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center text-white max-w-4xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
              Prêt à transformer votre vie ?
            </h2>
            <p className="text-lg md:text-xl mb-10 opacity-90">
              Rejoignez dès aujourd'hui des milliers de personnes qui ont déjà franchi le pas
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              {user ? (
                <Link to="/dashboard">
                  <Button size="lg" variant="secondary" className="bg-white text-primary-600 hover:bg-gray-100 px-8">
                    <PlayCircle className="w-5 h-5 mr-2" />
                    Continuer mon parcours
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button size="lg" variant="secondary" className="bg-white text-primary-600 hover:bg-gray-100 px-8">
                      Essayer gratuitement
                    </Button>
                  </Link>
                  <Link to="/contact">
                    <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10 px-8">
                      <MessageSquare className="w-5 h-5 mr-2" />
                      Nous contacter
                    </Button>
                  </Link>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              {[
                { icon: <Video className="w-5 h-5" />, text: "Séances illimitées" },
                { icon: <Shield className="w-5 h-5" />, text: "Données sécurisées" },
                { icon: <Heart className="w-5 h-5" />, text: "Support 7j/7" },
                { icon: <Award className="w-5 h-5" />, text: "Certifié qualité" }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex flex-col items-center space-y-2 opacity-90"
                >
                  {item.icon}
                  <span className="text-sm font-medium">{item.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer - Centré */}
      <footer className="py-12 bg-gray-900 text-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between max-w-6xl mx-auto">
            <div className="mb-6 md:mb-0 text-center md:text-left">
              <div className="flex flex-col items-center md:items-start mb-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                    <span className="text-white font-bold text-xl">H</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xl font-bold">
                      Handi<span className="text-primary-400">Pro</span>
                    </span>
                    <span className="text-xs text-gray-400">
                      Télé-rééducation & Insertion professionnelle
                    </span>
                  </div>
                </div>
                <p className="text-gray-400 max-w-xs text-center md:text-left">
                  Rééducation & insertion professionnelle inclusives
                </p>
              </div>
            </div>
            
            <div className="flex flex-wrap justify-center gap-6 mb-6 md:mb-0">
              {[
                { label: "À propos", href: "/about" },
                { label: "Fonctionnalités", href: "#features" },
                { label: "Tarifs", href: "/pricing" },
                { label: "Contact", href: "/contact" },
                { label: "Mentions légales", href: "/legal" }
              ].map((link, index) => (
                <Link
                  key={index}
                  to={link.href}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
            <p>© {new Date().getFullYear()} HandiPro. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home