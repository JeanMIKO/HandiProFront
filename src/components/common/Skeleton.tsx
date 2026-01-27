import React from 'react'
import { cn } from '@/utils/helpers'

interface SkeletonProps {
  className?: string
  variant?: 'text' | 'circular' | 'rectangular'
  width?: string | number
  height?: string | number
  animation?: 'pulse' | 'wave' | 'none'
}

const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = 'text',
  width,
  height,
  animation = 'pulse',
}) => {
  const baseClasses = cn(
    'bg-gray-200 dark:bg-gray-700 rounded',
    animation === 'pulse' && 'animate-pulse',
    animation === 'wave' && 'relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[wave_1.5s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent'
  )

  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  }

  const style: React.CSSProperties = {}
  if (width) style.width = typeof width === 'number' ? `${width}px` : width
  if (height) style.height = typeof height === 'number' ? `${height}px` : height

  return (
    <div
      className={cn(baseClasses, variantClasses[variant], className)}
      style={style}
    />
  )
}

interface SkeletonTextProps {
  lines?: number
  className?: string
  spacing?: number
}

const SkeletonText: React.FC<SkeletonTextProps> = ({
  lines = 3,
  className,
  spacing = 2,
}) => {
  return (
    <div className={cn('space-y-2', className)} style={{ rowGap: `${spacing * 0.25}rem` }}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          variant="text"
          width={index === lines - 1 ? '60%' : '100%'}
          className={index === 0 ? 'h-5' : 'h-4'}
        />
      ))}
    </div>
  )
}

interface SkeletonCardProps {
  className?: string
  withImage?: boolean
  withActions?: boolean
}

const SkeletonCard: React.FC<SkeletonCardProps> = ({
  className,
  withImage = false,
  withActions = false,
}) => {
  return (
    <div className={cn('p-6 border border-gray-200 dark:border-gray-700 rounded-lg', className)}>
      {withImage && (
        <Skeleton variant="rectangular" className="w-full h-48 mb-4 rounded-lg" />
      )}
      
      <div className="space-y-3">
        <Skeleton variant="text" className="h-6 w-3/4" />
        <SkeletonText lines={2} />
        
        {withActions && (
          <div className="flex items-center justify-between pt-4">
            <Skeleton variant="text" className="h-10 w-24" />
            <Skeleton variant="text" className="h-10 w-10 rounded-full" />
          </div>
        )}
      </div>
    </div>
  )
}

export { Skeleton, SkeletonText, SkeletonCard }