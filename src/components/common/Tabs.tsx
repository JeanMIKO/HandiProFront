import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/helpers'

interface TabsContextType {
  activeTab: string
  setActiveTab: (tab: string) => void
}

const TabsContext = createContext<TabsContextType | undefined>(undefined)

const useTabs = () => {
  const context = useContext(TabsContext)
  if (!context) {
    throw new Error('useTabs must be used within a Tabs component')
  }
  return context
}

interface TabsProps {
  children: ReactNode
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  className?: string
}

const Tabs: React.FC<TabsProps> = ({ 
  children, 
  defaultValue = '', 
  value,
  onValueChange,
  className 
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(defaultValue)
  
  const activeTab = value !== undefined ? value : internalActiveTab
  
  const handleSetActiveTab = (tab: string) => {
    if (onValueChange) {
      onValueChange(tab)
    } else {
      setInternalActiveTab(tab)
    }
  }

  // Synchroniser l'état interne si defaultValue change
  useEffect(() => {
    if (value === undefined) {
      setInternalActiveTab(defaultValue)
    }
  }, [defaultValue, value])

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab: handleSetActiveTab }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

interface TabsListProps {
  children: ReactNode
  className?: string
}

const TabsList: React.FC<TabsListProps> = ({ children, className }) => {
  return (
    <div className={cn('flex border-b border-gray-200 dark:border-gray-700', className)}>
      {children}
    </div>
  )
}

interface TabsTriggerProps {
  value: string
  children: ReactNode
  icon?: ReactNode
  className?: string
}

const TabsTrigger: React.FC<TabsTriggerProps> = ({ value, children, icon, className }) => {
  const { activeTab, setActiveTab } = useTabs()
  const isActive = activeTab === value

  return (
    <button
      onClick={() => setActiveTab(value)}
      className={cn(
        'px-4 py-2 text-sm font-medium transition-colors relative',
        'flex items-center space-x-2',
        isActive
          ? 'text-primary-600 dark:text-primary-400'
          : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-300',
        className
      )}
    >
      {icon && <span>{icon}</span>}
      <span>{children}</span>
      {isActive && (
        <motion.div
          layoutId="activeTab"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
    </button>
  )
}

interface TabsContentProps {
  value: string
  children: ReactNode
  className?: string
}

const TabsContent: React.FC<TabsContentProps> = ({ value, children, className }) => {
  const { activeTab } = useTabs()

  if (activeTab !== value) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.2 }}
      className={cn('py-4', className)}
    >
      {children}
    </motion.div>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }