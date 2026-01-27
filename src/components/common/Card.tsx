import React, { ReactNode } from 'react'
import { cn } from '@/utils/helpers'

interface CardProps {
  children: ReactNode
  className?: string
  hoverable?: boolean
  clickable?: boolean
  onClick?: () => void
  padding?: 'none' | 'sm' | 'md' | 'lg'
  border?: boolean
  shadow?: 'none' | 'sm' | 'md' | 'lg'
}

const Card: React.FC<CardProps> = ({
  children,
  className,
  hoverable = false,
  clickable = false,
  onClick,
  padding = 'md',
  border = true,
  shadow = 'md',
}) => {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  }

  const shadowClasses = {
    none: '',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
  }

  return (
    <div
      className={cn(
        'rounded-xl bg-white dark:bg-gray-800',
        border && 'border border-gray-200 dark:border-gray-700',
        paddingClasses[padding],
        shadowClasses[shadow],
        hoverable && 'transition-all duration-300 hover:shadow-xl hover:scale-[1.02]',
        clickable && 'cursor-pointer',
        className
      )}
      onClick={onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (clickable && onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onClick()
        }
      }}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps {
  children?: ReactNode  
  className?: string
  title?: string
  description?: string
  action?: ReactNode
}

const CardHeader: React.FC<CardHeaderProps> = ({
  children,
  className,
  title,
  description,
  action,
}) => {
  if (title || description || action) {
    return (
      <div className={cn('mb-6', className)}>
        <div className="flex items-start justify-between">
          <div>
            {title && (
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {description}
              </p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
        {children}
      </div>
    )
  }

  return <div className={cn('mb-6', className)}>{children}</div>
}

interface CardContentProps {
  children: ReactNode
  className?: string
  noPadding?: boolean
}

const CardContent: React.FC<CardContentProps> = ({
  children,
  className,
  noPadding = false,
}) => {
  return (
    <div className={cn(!noPadding && 'py-2', className)}>{children}</div>
  )
}

interface CardFooterProps {
  children: ReactNode
  className?: string
}

const CardFooter: React.FC<CardFooterProps> = ({ children, className }) => {
  return (
    <div className={cn('mt-6 pt-6 border-t border-gray-200 dark:border-gray-700', className)}>
      {children}
    </div>
  )
}

export { Card, CardHeader, CardContent, CardFooter }