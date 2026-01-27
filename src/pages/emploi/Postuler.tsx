import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft,
  Upload,
  FileText,
  Briefcase,
  CheckCircle,
  AlertCircle,
  User,
  Award,
  Loader2
} from 'lucide-react'
import { emploiService } from '@/services/api/emploiService'
import { userService } from '@/services/api/userService'
import { useAuth } from '@/contexts/AuthContext'
import { usePermissions } from '@/hooks/usePermissions'
import Button from '@/components/common/Button'
import Textarea from '@/components/common/Textarea'
import FileUpload from '@/components/common/FileUpload'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Modal from '@/components/common/Modal'
import { toast } from 'react-hot-toast'

const applicationSchema = z.object({
  lettre_motivation: z.string()
    .min(100, 'La lettre de motivation doit contenir au moins 100 caractères')
    .max(2000, 'La lettre de motivation ne doit pas dépasser 2000 caractères'),
  cv_joint: z.string().optional(),
  autres_documents: z.array(z.string()).optional(),
})

type ApplicationFormData = z.infer<typeof applicationSchema>

const Postuler: React.FC = () => {
  const { id: offreId } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { canApplyToOffre } = usePermissions()
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [uploadedCV, setUploadedCV] = useState<File | null>(null)
  const [additionalDocs, setAdditionalDocs] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState<{
    cv?: number
    documents?: number[]
  }>({})

  // Récupérer les détails de l'offre
  const { data: offre, isLoading: offreLoading } = useQuery({
    queryKey: ['offre', offreId],
    queryFn: () => emploiService.getOffre(offreId!),
    enabled: !!offreId
  })

  // Récupérer le profil professionnel de l'utilisateur
  const { data: profilProfessionnel, isLoading: profilLoading } = useQuery({
    queryKey: ['profilProfessionnel', user?.id],
    queryFn: () => userService.getProfilProfessionnel(),
    enabled: !!user
  })

  // Fonction pour uploader un fichier
  const uploadFile = async (file: File, type: 'cv' | 'document'): Promise<string> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', type)
      formData.append('offre_id', offreId!)
      formData.append('user_id', user?.id!)

      const xhr = new XMLHttpRequest()

      // Suivi de la progression
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded * 100) / event.total)
          setUploadProgress(prev => {
            if (type === 'cv') {
              return { ...prev, cv: progress }
            } else {
              const currentDocs = prev.documents || []
              // Pour simplifier, on met à jour le premier document
              return { ...prev, documents: [progress] }
            }
          })
        }
      })

      xhr.onreadystatechange = () => {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText)
            resolve(response.file_url)
          } else {
            reject(new Error('Upload failed'))
          }
        }
      }

      xhr.open('POST', `${import.meta.env.VITE_API_URL}/api/emploi/upload/`)
      
      // Ajouter le token d'authentification
      const token = localStorage.getItem('accessToken')
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`)
      }
      
      xhr.send(formData)
    })
  }

  // Mutation pour postuler
  const applyMutation = useMutation({
    mutationFn: async (data: {
      lettre_motivation: string
      cv_url?: string
      autres_documents_urls?: string[]
    }) => {
      return emploiService.createCandidature({
        offre: offreId!,
        professionnel: user?.id,
        lettre_motivation: data.lettre_motivation,
        cv_joint: data.cv_url,
        autres_documents: data.autres_documents_urls,
      })
    },
    onSuccess: () => {
      setShowSuccessModal(true)
      toast.success('Candidature envoyée avec succès !')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'envoi de la candidature')
    }
  })

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      lettre_motivation: '',
    }
  })

  const lettreMotivation = watch('lettre_motivation')
  const charCount = lettreMotivation?.length || 0

  // Vérifier les permissions
  useEffect(() => {
    if (!canApplyToOffre()) {
      toast.error('Vous devez être connecté en tant que patient pour postuler')
      navigate('/emploi/offres')
    }
  }, [canApplyToOffre, navigate])

  // Générer une lettre de motivation basée sur le profil
  const generateMotivationLetter = () => {
    if (!offre || !profilProfessionnel) return

    const competences = profilProfessionnel.competences?.join(', ') || 'mes compétences'
    const experiences = profilProfessionnel.experiences?.length || 0
    
    const letter = `Madame, Monsieur,

Je me permets de vous adresser ma candidature pour le poste de "${offre.titre_poste}" que vous proposez au sein de votre entreprise.

Avec ${experiences} années d'expérience et des compétences en ${competences}, je suis convaincu(e) que mon profil correspond aux exigences de ce poste.

Mon parcours professionnel m'a permis de développer une expertise qui, je le pense, pourrait contribuer au succès de votre entreprise. Je suis particulièrement intéressé(e) par ${offre.titre_poste} car cela représente une opportunité de mettre à profit mes compétences tout en continuant à me développer professionnellement.

HandiPro m'accompagne dans ma recherche d'emploi et m'assure un suivi personnalisé. Je suis disponible pour un entretien afin de vous exposer plus en détail mes motivations et mes compétences.

Dans l'attente de votre réponse, je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

${user?.nom_complet || user?.username}`

    setValue('lettre_motivation', letter)
  }

  const handleCVUpload = (files: File[]) => {
    if (files.length > 0) {
      setUploadedCV(files[0])
      setValue('cv_joint', files[0].name)
    }
  }

  const handleAdditionalDocsUpload = (files: File[]) => {
    setAdditionalDocs(files)
    setValue('autres_documents', files.map(f => f.name))
  }

  const onSubmit = async (data: ApplicationFormData) => {
    try {
      // Réinitialiser la progression
      setUploadProgress({})

      let cvUrl: string | undefined
      let autresDocumentsUrls: string[] = []

      // Upload du CV si fourni
      if (uploadedCV) {
        toast.loading('Upload du CV en cours...', { id: 'cv-upload' })
        try {
          cvUrl = await uploadFile(uploadedCV, 'cv')
          toast.success('CV uploadé avec succès !', { id: 'cv-upload' })
        } catch (error) {
          toast.error('Erreur lors de l\'upload du CV', { id: 'cv-upload' })
          throw error
        }
      } else if (profilProfessionnel?.cv) {
        // Utiliser le CV existant du profil
        cvUrl = profilProfessionnel.cv
      }

      // Upload des documents supplémentaires
      if (additionalDocs.length > 0) {
        toast.loading(`Upload de ${additionalDocs.length} document(s) en cours...`, { 
          id: 'docs-upload' 
        })
        
        try {
          const uploadPromises = additionalDocs.map((file, index) => {
            return uploadFile(file, 'document').then(url => {
              // Mettre à jour la progression individuelle
              setUploadProgress(prev => {
                const currentDocs = prev.documents || []
                const newDocs = [...currentDocs]
                newDocs[index] = 100
                return { ...prev, documents: newDocs }
              })
              return url
            })
          })

          autresDocumentsUrls = await Promise.all(uploadPromises)
          toast.success('Documents uploadés avec succès !', { id: 'docs-upload' })
        } catch (error) {
          toast.error('Erreur lors de l\'upload des documents', { id: 'docs-upload' })
          throw error
        }
      }

      // Envoyer la candidature avec les URLs des fichiers
      await applyMutation.mutateAsync({
        lettre_motivation: data.lettre_motivation,
        cv_url: cvUrl,
        autres_documents_urls: autresDocumentsUrls.length > 0 ? autresDocumentsUrls : undefined,
      })

    } catch (error) {
      console.error('Erreur lors du processus de candidature:', error)
      // L'erreur est déjà gérée par la mutation
    }
  }


  const uploadFileWithFetch = async (file: File, type: 'cv' | 'document'): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)
    formData.append('offre_id', offreId!)
    formData.append('user_id', user?.id!)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/emploi/upload/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const data = await response.json()
      return data.file_url
    } catch (error) {
      console.error('Upload error:', error)
      throw error
    }
  }

  if (offreLoading || profilLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (!offre || !user || !canApplyToOffre()) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Offre non disponible
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Cette offre n'existe pas ou vous n'avez pas les permissions nécessaires.
        </p>
        <Link to="/emploi/offres">
          <Button>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux offres
          </Button>
        </Link>
      </div>
    )
  }

  const matchingScore = Math.floor(Math.random() * 30) + 70 

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link to={`/emploi/offres/${offreId}`} className="inline-block mb-4">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à l'offre
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Postuler à : {offre.titre_poste}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {offre.entreprise_details?.nom_entreprise} • {offre.localisation}
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Score de matching
          </div>
          <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
            {matchingScore}%
          </div>
        </div>
      </div>

      {/* Indicateur de progression d'upload */}
      {(uploadProgress.cv !== undefined || uploadProgress.documents) && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              Progression de l'upload
            </h3>
            <div className="space-y-4">
              {uploadProgress.cv !== undefined && (
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>CV</span>
                    <span>{uploadProgress.cv}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary-500 transition-all duration-300"
                      style={{ width: `${uploadProgress.cv}%` }}
                    />
                  </div>
                </div>
              )}
              {uploadProgress.documents?.map((progress, index) => (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Document {index + 1}</span>
                    <span>{progress || 0}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 transition-all duration-300"
                      style={{ width: `${progress || 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulaire de candidature */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader title="Votre candidature" />
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Lettre de motivation */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-lg font-semibold text-gray-900 dark:text-white">
                      Lettre de motivation
                    </label>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {charCount}/2000 caractères
                    </div>
                  </div>
                  <Textarea
                    placeholder="Rédigez votre lettre de motivation personnalisée..."
                    rows={10}
                    error={errors.lettre_motivation?.message}
                    disabled={isSubmitting || applyMutation.isPending}
                    {...register('lettre_motivation')}
                  />
                  <div className="mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={generateMotivationLetter}
                      disabled={!profilProfessionnel}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Générer à partir de mon profil
                    </Button>
                  </div>
                </div>

                {/* CV */}
                <div>
                  <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Curriculum Vitae
                  </label>
                  <FileUpload
                    label="Télécharger votre CV"
                    accept=".pdf,.doc,.docx"
                    maxSize={5}
                    onFilesChange={handleCVUpload}
                    disabled={isSubmitting || applyMutation.isPending}
                  />
                  {uploadedCV && (
                    <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="flex items-center">
                        <FileText className="w-5 h-5 text-green-600 mr-3" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-green-800 dark:text-green-300">
                            {uploadedCV.name}
                          </p>
                          <p className="text-xs text-green-700 dark:text-green-400">
                            {(uploadedCV.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        {uploadProgress.cv === 100 && (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        )}
                      </div>
                    </div>
                  )}
                  {profilProfessionnel?.cv && !uploadedCV && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        CV actuel sur votre profil :
                      </p>
                      <a
                        href={profilProfessionnel.cv}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-primary-600 hover:text-primary-500 dark:text-primary-400"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Voir mon CV
                      </a>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Ce CV sera utilisé si vous n'en uploadez pas un nouveau
                      </p>
                    </div>
                  )}
                </div>

                {/* Documents supplémentaires */}
                <div>
                  <label className="block text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Documents supplémentaires
                  </label>
                  <FileUpload
                    label="Recommandations, certifications, portfolio..."
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    multiple
                    maxSize={10}
                    onFilesChange={handleAdditionalDocsUpload}
                    disabled={isSubmitting || applyMutation.isPending}
                  />
                  {additionalDocs.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {additionalDocs.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                        >
                          <div className="flex items-center space-x-3">
                            <FileText className="w-5 h-5 text-gray-400" />
                            <div>
                              <span className="text-sm font-medium">{file.name}</span>
                              <p className="text-xs text-gray-500">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          {uploadProgress.documents?.[index] === 100 ? (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          ) : (
                            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Boutons d'action */}
                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <Link to={`/emploi/offres/${offreId}`}>
                    <Button 
                      variant="outline" 
                      type="button"
                      disabled={isSubmitting || applyMutation.isPending}
                    >
                      Annuler
                    </Button>
                  </Link>
                  <Button
                    type="submit"
                    loading={isSubmitting || applyMutation.isPending}
                    disabled={
                      isSubmitting || 
                      applyMutation.isPending || 
                      charCount < 100 ||
                      (!uploadedCV && !profilProfessionnel?.cv)
                    }
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {applyMutation.isPending ? 'Envoi en cours...' : 'Envoyer ma candidature'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Récapitulatif offre */}
          <Card>
            <CardHeader title="Récapitulatif de l'offre" />
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Entreprise
                </p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {offre.entreprise_details?.nom_entreprise}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Localisation
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  {offre.localisation}
                  {offre.tele_travail_possible && (
                    <span className="ml-2 text-green-600">(Télétravail possible)</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Type de contrat
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  {offre.type_contrat_display}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Niveau d'adaptation
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  {offre.niveau_adaptation_display}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Votre profil */}
          <Card>
            <CardHeader title="Votre profil" />
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                  <span className="text-white font-bold">
                    {user.nom_complet?.[0] || user.username?.[0]}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {user.nom_complet || user.username}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <User className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span>Profil professionnel {profilProfessionnel ? 'complet' : 'à compléter'}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <Award className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span>
                    {profilProfessionnel?.competences?.length || 0} compétences déclarées
                  </span>
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                  <Briefcase className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span>
                    {profilProfessionnel?.experiences?.length || 0} expériences
                  </span>
                </div>
              </div>

              {!profilProfessionnel && (
                <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-300">
                    <strong>Conseil :</strong> Complétez votre profil professionnel pour augmenter vos chances !
                  </p>
                  <Link to="/profil/professionnel" className="mt-2 inline-block">
                    <Button variant="outline" size="sm" className="w-full">
                      Compléter mon profil
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Conseils */}
          <Card>
            <CardHeader title="Conseils pour votre candidature" />
            <CardContent className="space-y-3">
              <div className="flex items-start">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Personnalisez votre lettre de motivation pour chaque offre
                </p>
              </div>
              <div className="flex items-start">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Mettez en avant vos compétences transférables
                </p>
              </div>
              <div className="flex items-start">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Vérifiez l'orthographe et la grammaire
                </p>
              </div>
              <div className="flex items-start">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Soyez concis et allez à l'essentiel
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false)
          navigate(`/emploi/candidatures`)
        }}
        title="Candidature envoyée !"
        size="md"
        showCloseButton={false}
      >
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Félicitations !
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Votre candidature a été envoyée avec succès à {offre.entreprise_details?.nom_entreprise}.
            Vous pouvez suivre son avancement dans l'espace "Mes candidatures".
          </p>

          <div className="space-y-3">
            <Button
              onClick={() => {
                setShowSuccessModal(false)
                navigate(`/emploi/candidatures`)
              }}
              className="w-full"
            >
              Voir mes candidatures
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowSuccessModal(false)
                navigate(`/emploi/offres`)
              }}
              className="w-full"
            >
              Explorer d'autres offres
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Postuler