import React, { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { authService } from '@/services/api/authService'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import { Card, CardContent } from '@/components/common/Card'
import { toast } from 'react-hot-toast'

const resetPasswordSchema = z.object({
  new_password: z.string()
    .min(8, 'Minimum 8 caractères')
    .regex(/[A-Z]/, 'Doit contenir au moins une majuscule')
    .regex(/[a-z]/, 'Doit contenir au moins une minuscule')
    .regex(/[0-9]/, 'Doit contenir au moins un chiffre'),
  confirm_password: z.string(),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirm_password"],
})

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>

const ResetPassword: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [showPassword, setShowPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [success, setSuccess] = useState(false)

  const uid = searchParams.get('uid') || ''
  const token = searchParams.get('token') || ''

  const { execute, loading } = useApi(
    (new_password: string) => authService.confirmPasswordReset(uid, token, new_password),
    {
      showToast: true,
      successMessage: 'Mot de passe réinitialisé avec succès !',
    }
  )

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  })

  const newPassword = watch('new_password')

  const calculatePasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 8) strength += 25
    if (/[A-Z]/.test(password)) strength += 25
    if (/[a-z]/.test(password)) strength += 25
    if (/[0-9]/.test(password)) strength += 25
    return strength
  }

  React.useEffect(() => {
    if (newPassword) {
      setPasswordStrength(calculatePasswordStrength(newPassword))
    }
  }, [newPassword])

  React.useEffect(() => {
    if (!uid || !token) {
      toast.error('Lien de réinitialisation invalide')
      navigate('/login')
    }
  }, [uid, token, navigate])

  const onSubmit = async (data: ResetPasswordFormData) => {
    const result = await execute(data.new_password)
    if (result) {
      setSuccess(true)
      setTimeout(() => {
        navigate('/login')
      }, 3000)
    }
  }

  if (success) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Mot de passe réinitialisé !
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Votre mot de passe a été changé avec succès.
            Redirection vers la page de connexion...
          </p>
        </div>
        
        <div className="text-center">
          <Link to="/login">
            <Button className="w-full">
              Se connecter maintenant
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const getStrengthColor = () => {
    if (passwordStrength <= 25) return 'bg-red-500'
    if (passwordStrength <= 50) return 'bg-yellow-500'
    if (passwordStrength <= 75) return 'bg-blue-500'
    return 'bg-green-500'
  }

  const getStrengthText = () => {
    if (passwordStrength <= 25) return 'Faible'
    if (passwordStrength <= 50) return 'Moyen'
    if (passwordStrength <= 75) return 'Fort'
    return 'Très fort'
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Nouveau mot de passe
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Choisissez un nouveau mot de passe sécurisé
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nouveau mot de passe
              </label>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 8 caractères"
                leftIcon={<Lock className="w-5 h-5" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                }
                error={errors.new_password?.message}
                {...register('new_password')}
                disabled={loading}
              />
              
              {newPassword && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                      Sécurité du mot de passe
                    </span>
                    <span className={`text-xs font-medium ${
                      passwordStrength <= 25 ? 'text-red-600' :
                      passwordStrength <= 50 ? 'text-yellow-600' :
                      passwordStrength <= 75 ? 'text-blue-600' : 'text-green-600'
                    }`}>
                      {getStrengthText()}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getStrengthColor()} transition-all duration-300`}
                      style={{ width: `${passwordStrength}%` }}
                    />
                  </div>
                  <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                    <li className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        newPassword.length >= 8 ? 'bg-green-500' : 'bg-gray-300'
                      }`} />
                      Minimum 8 caractères
                    </li>
                    <li className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        /[A-Z]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-300'
                      }`} />
                      Au moins une majuscule
                    </li>
                    <li className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        /[a-z]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-300'
                      }`} />
                      Au moins une minuscule
                    </li>
                    <li className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        /[0-9]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-300'
                      }`} />
                      Au moins un chiffre
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Confirmer le mot de passe
              </label>
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Répétez le mot de passe"
                leftIcon={<Lock className="w-5 h-5" />}
                error={errors.confirm_password?.message}
                {...register('confirm_password')}
                disabled={loading}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={loading}
              disabled={loading || !newPassword}
            >
              Réinitialiser le mot de passe
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Vous avez retrouvé votre mot de passe ?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
              >
                Se connecter
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
        <p className="text-sm text-yellow-800 dark:text-yellow-300">
          <strong>Conseil de sécurité :</strong> N'utilisez pas de mots de passe que vous avez déjà utilisés sur d'autres sites. Choisissez un mot de passe unique pour HandiPro.
        </p>
      </div>
    </div>
  )
}

export default ResetPassword