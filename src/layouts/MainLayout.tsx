import React, { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext' 
import Header from '@/components/common/Header/Header'
import Sidebar from '@/components/common/Sidebar/Sidebar'
import Footer from '@/components/Footer/Footer' 
import LoadingSpinner from '@/components/common/LoadingSpinner'

interface MainLayoutProps {
  children: ReactNode
  showSidebar?: boolean
  showFooter?: boolean
}

const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  showSidebar = true,
  showFooter = true,
}) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner fullScreen text="Chargement..." />
  }

  if (!user) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <div className="flex">
        {showSidebar && <Sidebar />}
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`flex-1 ${showSidebar ? 'lg:ml-64' : ''}`}
        >
          <div className="container mx-auto px-4 py-8">
            {children}
          </div>
        </motion.main>
      </div>
      {showFooter && <Footer />}
    </div>
  )
}

export default MainLayout