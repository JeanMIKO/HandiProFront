import React, { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

interface AuthLayoutProps {
  children: ReactNode
  title?: string
  description?: string
  showLogo?: boolean
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  description,
  showLogo = true,
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center">
          {showLogo && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <Link to="/" className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-2xl">H</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Handi<span className="text-primary-600 dark:text-primary-400">Pro</span>
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Télé-rééducation & Insertion professionnelle
                  </p>
                </div>
              </Link>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              {(title || description) && (
                <div className="text-center mb-8">
                  {title && (
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p className="text-gray-600 dark:text-gray-300">
                      {description}
                    </p>
                  )}
                </div>
              )}

              {children}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-8 text-center"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Besoin d'aide ?{' '}
              <Link
                to="/contact"
                className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300"
              >
                Contactez-nous
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout