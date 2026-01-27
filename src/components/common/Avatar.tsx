import React from 'react'
import { cn } from '@/utils/helpers'
import { getInitials } from '@/utils/helpers'

interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  shape?: 'circle' | 'square'
  status?: 'online' | 'offline' | 'busy' | 'away'
  className?: string
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = 'Avatar',
  name,
  size = 'md',
  shape = 'circle',
  status,
  className,
}) => {
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
  }

  const statusClasses = {
    online: 'bg-green-500',
    offline: 'bg-gray-400',
    busy: 'bg-red-500',
    away: 'bg-yellow-500',
  }

  const statusSize = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4',
  }

  return (
    <div className={cn('relative inline-block', className)}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className={cn(
            'object-cover',
            shape === 'circle' ? 'rounded-full' : 'rounded-lg',
            sizeClasses[size]
          )}
        />
      ) : (
        <div
          className={cn(
            'flex items-center justify-center bg-gradient-to-br from-primary-500 to-secondary-500 text-white font-semibold',
            shape === 'circle' ? 'rounded-full' : 'rounded-lg',
            sizeClasses[size]
          )}
        >
          {name ? getInitials(name) : '?'}
        </div>
      )}

      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-2 border-white dark:border-gray-800',
            statusClasses[status],
            statusSize[size],
            shape === 'circle' ? '' : '-translate-x-0.5 -translate-y-0.5'
          )}
        />
      )}
    </div>
  )
}

export default Avatar