import React, { ReactNode } from 'react'
import { ArrowUpRight, ArrowDownRight} from 'lucide-react'
import { cn } from '@/utils/helpers'

interface StatsCardProps {
  title: string
  value: string | number
  icon: ReactNode
  trend?: {
    value: number
    isPositive: boolean
    label?: string
  }
  description?: string
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  trend,
  description,
  color = 'primary',
  className,
}) => {
  const colorClasses = {
    primary: 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400',
    success: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    warning: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
    danger: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    info: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
  }

  return (
    <div className={cn(
      'bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6',
      'transition-all duration-300 hover:shadow-lg hover:scale-[1.02]',
      className
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
            {title}
          </p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          
          {trend && (
            <div className="flex items-center mt-2">
              <div className={cn(
                'flex items-center text-sm font-medium',
                trend.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              )}>
                {trend.isPositive ? (
                  <ArrowUpRight className="w-4 h-4 mr-1" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 mr-1" />
                )}
                {Math.abs(trend.value)}%
              </div>
              {trend.label && (
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                  {trend.label}
                </span>
              )}
            </div>
          )}
          
          {description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {description}
            </p>
          )}
        </div>
        
        <div className={cn(
          'p-3 rounded-lg',
          colorClasses[color]
        )}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export default StatsCard