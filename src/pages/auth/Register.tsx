import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { 
  Mail, 
  User, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  Briefcase, 
  Activity, 
  Building, 
  Check
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { UserRole } from '@/types/user.types'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import { toast } from 'react-hot-toast'

const registerSchema = z.object({
  email: z.string().email('Email invalide').min(1, 'Email requis'),
  username: z.string().min(3, 'Minimum 3 caractères').max(50, 'Maximum 50 caractères'),
  password: z.string().min(8, 'Minimum 8 caractères'),
  password2: z.string(),
  role: z.nativeEnum(UserRole),
  telephone: z.string().optional(),
  prenom: z.string().optional(),
  nom: z.string().optional(),
}).refine((data) => data.password === data.password2, {
  message: "Les mots de passe ne correspondent pas",
  path: ["password2"],
})

type RegisterFormData = z.infer<typeof registerSchema>

const roleOptions = [
  { 
    value: UserRole.PATIENT, 
    label: 'Personne handicapée',
    icon: <Activity className="w-5 h-5" />,
    color: 'from-blue-500 to-cyan-500'
  },
  { 
    value: UserRole.THERAPEUTE, 
    label: 'Thérapeute',
    icon: <Briefcase className="w-5 h-5" />,
    color: 'from-green-500 to-emerald-500'
  },
  { 
    value: UserRole.ENTREPRISE, 
    label: 'Entreprise',
    icon: <Building className="w-5 h-5" />,
    color: 'from-purple-500 to-pink-500'
  },
]

const Register: React.FC = () => {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.PATIENT)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: UserRole.PATIENT,
    },
  })

  const onSubmit = async (data: RegisterFormData) => {
    try {
      // Supprimer les champs optionnels vides (pour éviter d'envoyer des chaînes vides)
      const payload = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== '')
      ) as RegisterFormData;
      
      await registerUser(payload);
      setTimeout(() => {
        toast.success('Compte créé avec succès !');
        // Optionnel : rediriger vers la page de connexion après un délai
        // setTimeout(() => navigate('/login'), 500);
      }, 100);
    } catch (error: any) {
      console.error('Erreur inscription:', error.response?.data);
      const data = error.response?.data;
      let message = 'Échec de l\'inscription';
      if (data && typeof data === 'object') {
        // Prendre la première erreur rencontrée
        const firstKey = Object.keys(data)[0];
        const firstError = data[firstKey];
        if (Array.isArray(firstError)) {
          message = firstError[0];
        } else if (typeof firstError === 'string') {
          message = firstError;
        } else if (data.detail) {
          message = data.detail;
        } else if (data.message) {
          message = data.message;
        }
      }
      toast.error(message);
    }
  }

  const handleRoleChange = (value: UserRole) => {
    setSelectedRole(value)
    setValue('role', value)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-primary-50 dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <div className="mb-6">
            <div className="grid grid-cols-3 gap-3">
              {roleOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleRoleChange(option.value)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 ${
                    selectedRole === option.value
                      ? `border-primary-500 bg-gradient-to-br ${option.color} text-white shadow-lg`
                      : 'border-gray-300 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-500 hover:bg-gray-50 dark:hover:bg-gray-900 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <div className={`p-2 rounded-lg mb-2 ${
                    selectedRole === option.value
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                    {option.icon}
                  </div>
                  <span className="text-sm font-medium text-center">{option.label}</span>
                  {selectedRole === option.value && (
                    <Check className="w-4 h-4 mt-1" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Prénom"
                placeholder="Votre prénom"
                error={errors.prenom?.message}
                {...register('prenom')}
                disabled={isSubmitting}
              />
              <Input
                label="Nom"
                placeholder="Votre nom"
                error={errors.nom?.message}
                {...register('nom')}
                disabled={isSubmitting}
              />
            </div>

            <Input
              label="Email"
              type="email"
              placeholder="vous@exemple.com"
              leftIcon={<Mail className="w-5 h-5" />}
              error={errors.email?.message}
              {...register('email')}
              disabled={isSubmitting}
            />

            <Input
              label="Nom d'utilisateur"
              placeholder="Votre pseudo"
              leftIcon={<User className="w-5 h-5" />}
              error={errors.username?.message}
              {...register('username')}
              disabled={isSubmitting}
            />

            <Input
              label="Téléphone"
              type="tel"
              placeholder="+229 XX XX XX XX"
              leftIcon={<Phone className="w-5 h-5" />}
              error={errors.telephone?.message}
              {...register('telephone')}
              disabled={isSubmitting}
            />

            <Input
              label="Mot de passe"
              type={showPassword ? 'text' : 'password'}
              placeholder="Minimum 8 caractères"
              leftIcon={<Lock className="w-5 h-5" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              }
              error={errors.password?.message}
              {...register('password')}
              disabled={isSubmitting}
            />

            <Input
              label="Confirmer le mot de passe"
              type={showPassword ? 'text' : 'password'}
              placeholder="Répétez le mot de passe"
              leftIcon={<Lock className="w-5 h-5" />}
              error={errors.password2?.message}
              {...register('password2')}
              disabled={isSubmitting}
            />

            <div className="flex items-start pt-2">
              <input
                type="checkbox"
                id="terms"
                required
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mt-1"
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                J'accepte les{' '}
                <Link to="/terms" className="text-primary-600 hover:text-primary-500 dark:text-primary-400">
                  conditions d'utilisation
                </Link>{' '}
                et la{' '}
                <Link to="/privacy" className="text-primary-600 hover:text-primary-500 dark:text-primary-400">
                  politique de confidentialité
                </Link>
              </label>
            </div>

            <Button
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting}
              className="w-full"
            >
              Créer mon compte
            </Button>

            <div className="text-center text-sm text-gray-600 dark:text-gray-400 pt-2">
              <span className="mr-1">Déjà inscrit ?</span>
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
              >
                Se connecter
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Register