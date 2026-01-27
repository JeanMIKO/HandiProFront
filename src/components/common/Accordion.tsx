import React, { createContext, useContext, useState, ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/utils/helpers'

interface AccordionContextType {
  openItem: string | null
  toggleItem: (id: string) => void
}

const AccordionContext = createContext<AccordionContextType | undefined>(undefined)

const useAccordion = () => {
  const context = useContext(AccordionContext)
  if (!context) {
    throw new Error('useAccordion must be used within an Accordion component')
  }
  return context
}

interface AccordionProps {
  children: ReactNode
  type?: 'single' | 'multiple'
  defaultValue?: string
  className?: string
}

const Accordion: React.FC<AccordionProps> = ({
  children,
  type = 'single',
  defaultValue,
  className,
}) => {
  const [openItem, setOpenItem] = useState<string | null>(defaultValue || null)

  const toggleItem = (id: string) => {
    if (type === 'single') {
      setOpenItem(openItem === id ? null : id)
    } else {
      
      setOpenItem(openItem === id ? null : id)
    }
  }

  return (
    <AccordionContext.Provider value={{ openItem, toggleItem }}>
      <div className={cn('space-y-2', className)}>{children}</div>
    </AccordionContext.Provider>
  )
}

interface AccordionItemProps {
  id: string
  children: ReactNode
  className?: string
}

const AccordionItem: React.FC<AccordionItemProps> = ({ id, children, className }) => {
  return (
    <div className={cn('border border-gray-200 dark:border-gray-700 rounded-lg', className)}>
      {children}
    </div>
  )
}

interface AccordionTriggerProps {
  children: ReactNode
  className?: string
}

const AccordionTrigger: React.FC<AccordionTriggerProps> = ({ children, className }) => {
  const { openItem, toggleItem } = useAccordion()
  const isOpen = openItem === React.Children.toArray(children)[0]?.toString() || false

  return (
    <button
      onClick={() => toggleItem(React.Children.toArray(children)[0]?.toString() || '')}
      className={cn(
        'w-full flex items-center justify-between p-4 text-left',
        'hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors',
        className
      )}
    >
      <span className="font-medium text-gray-900 dark:text-white">{children}</span>
      <ChevronDown
        className={cn(
          'w-5 h-5 text-gray-400 transition-transform',
          isOpen && 'rotate-180'
        )}
      />
    </button>
  )
}

interface AccordionContentProps {
  children: ReactNode
  className?: string
}

const AccordionContent: React.FC<AccordionContentProps> = ({ children, className }) => {
  const { openItem } = useAccordion()
  const isOpen = openItem === React.Children.toArray(children)[0]?.toString() || false

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className={cn('p-4 pt-0', className)}>{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }