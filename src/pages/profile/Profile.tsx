import React from 'react'
import { useAuth } from '@/contexts/AuthContext' 
import { usePermissions } from '@/hooks/usePermissions'
import { UserRole } from '@/types/user.types'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/common/Tabs'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import Avatar from '@/components/common/Avatar'
import Badge from '@/components/common/Badge'
import Button from '@/components/common/Button'
import { User, Settings, Shield, Briefcase, Activity } from 'lucide-react'
import HandicapProfile from './HandicapProfile'
import TherapeuteProfile from './TherapeuteProfile' 
import ProfessionnelProfile from './ProfessionnelProfile'
import EntrepriseProfile from './EntrepriseProfile'

const Profile: React.FC = () => {
  const { user } = useAuth()
  const { isPatient, isTherapeute, isEntreprise } = usePermissions()

  if (!user) {
    return null
  }

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return 'danger'
      case UserRole.THERAPEUTE:
        return 'success'
      case UserRole.ENTREPRISE:
        return 'warning'
      case UserRole.PATIENT:
        return 'primary'
      default:
        return 'default'
    }
  }

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return <Shield className="w-4 h-4" />
      case UserRole.THERAPEUTE:
        return <Briefcase className="w-4 h-4" />
      case UserRole.ENTREPRISE:
        return <Briefcase className="w-4 h-4" />
      case UserRole.PATIENT:
        return <User className="w-4 h-4" />
      default:
        return <User className="w-4 h-4" />
    }
  }


  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <Avatar
            src={user.photo_profil}
            name={user.nom_complet || user.username}
            size="xl"
            status="online"
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.nom_complet || user.username}
            </h1>
            <div className="flex items-center space-x-2 mt-1">
              <Badge
                variant={getRoleBadgeColor(user.role)}
                dot
                className="capitalize"
              >
                <div className="flex items-center space-x-1">
                  {getRoleIcon(user.role)}
                  <span>{user.role_display || user.role}</span>
                </div>
              </Badge>
              {user.est_valide && (
                <Badge variant="success" dot>
                  Compte validé
                </Badge>
              )}
              {!user.est_actif && (
                <Badge variant="danger" dot>
                  Compte désactivé
                </Badge>
              )}
            </div>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {user.email}
              {user.telephone && ` • ${user.telephone}`}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          leftIcon={<Settings className="w-4 h-4" />}
          onClick={() => window.location.href = '/parametres'}
        >
          Paramètres
        </Button>
      </div>

      <Tabs defaultValue="informations">
        <TabsList className="mb-6">
          <TabsTrigger value="informations" icon={<User className="w-4 h-4" />}>
            Informations générales
          </TabsTrigger>
          
          {isPatient() && (
            <>
              <TabsTrigger value="handicap" icon={<Activity className="w-4 h-4" />}>
                Profil handicap
              </TabsTrigger>
              <TabsTrigger value="professionnel" icon={<Briefcase className="w-4 h-4" />}>
                Profil professionnel
              </TabsTrigger>
            </>
          )}
          
          {isTherapeute() && (
            <TabsTrigger value="therapeute" icon={<Briefcase className="w-4 h-4" />}>
              Profil thérapeute
            </TabsTrigger>
          )}
          
          {isEntreprise() && (
            <TabsTrigger value="entreprise" icon={<Briefcase className="w-4 h-4" />}>
              Profil entreprise
            </TabsTrigger>
          )}
        </TabsList>

        {/* Informations générales */}
        <TabsContent value="informations">
          <Card>
            <CardHeader title="Informations Personnelles">
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            </p>
          </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Informations de base
                  </h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">
                        Nom complet
                      </dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {user.nom_complet || 'Non renseigné'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">
                        Email
                      </dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {user.email}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">
                        Téléphone
                      </dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {user.telephone || 'Non renseigné'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Informations complémentaires
                  </h3>
                  <dl className="space-y-2">
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">
                        Date de naissance
                      </dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {user.date_naissance || 'Non renseignée'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">
                        Adresse
                      </dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {user.adresse || 'Non renseignée'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-gray-500 dark:text-gray-400">
                        Ville / Pays
                      </dt>
                      <dd className="text-sm text-gray-900 dark:text-white">
                        {user.ville ? `${user.ville}, ${user.pays}` : user.pays}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Informations du compte
                </h3>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">
                      Date d'inscription
                    </dt>
                    <dd className="text-sm text-gray-900 dark:text-white">
                      {new Date(user.date_inscription).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500 dark:text-gray-400">
                      Statut du compte
                    </dt>
                    <dd className="flex items-center space-x-2">
                      <Badge
                        variant={user.est_valide ? 'success' : 'warning'}
                        dot
                      >
                        {user.est_valide ? 'Validé' : 'En attente de validation'}
                      </Badge>
                      <Badge
                        variant={user.est_actif ? 'success' : 'danger'}
                        dot
                      >
                        {user.est_actif ? 'Actif' : 'Désactivé'}
                      </Badge>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex justify-end mt-8">
                <Button
                  onClick={() => window.location.href = '/parametres'}
                >
                  Modifier les informations
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Profil handicap (patients) */}
        {isPatient() && (
          <TabsContent value="handicap">
            <HandicapProfile />
          </TabsContent>
        )}

        {/* Profil professionnel (patients) */}
        {isPatient() && (
          <TabsContent value="professionnel">
            <ProfessionnelProfile />
          </TabsContent>
        )}

        {/* Profil thérapeute */}
        {isTherapeute() && (
          <TabsContent value="therapeute">
            <TherapeuteProfile />
          </TabsContent>
        )}

        {/* Profil entreprise */}
        {isEntreprise() && (
          <TabsContent value="entreprise">
            <EntrepriseProfile />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}

export default Profile