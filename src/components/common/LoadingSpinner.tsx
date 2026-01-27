import React from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/helpers'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  fullScreen?: boolean
  text?: string
  className?: string
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  fullScreen = false,
  text,
  className,
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 z-50">
        <div className="text-center">
          <div className={cn('animate-spin mx-auto', sizeClasses[size], className)}>
            <Loader2 className="w-full h-full text-primary-600" />
          </div>
          {text && (
            <p className="mt-4 text-gray-600 dark:text-gray-300 font-medium animate-pulse">
              {text}
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center">
      <div className={cn('animate-spin', sizeClasses[size], className)}>
        <Loader2 className="w-full h-full text-primary-600" />
      </div>
      {text && (
        <span className="ml-3 text-gray-600 dark:text-gray-300">{text}</span>
      )}
    </div>
  )
}

export default LoadingSpinner