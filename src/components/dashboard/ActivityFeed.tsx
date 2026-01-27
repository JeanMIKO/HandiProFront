import React from 'react'
import { Clock, CheckCircle, AlertCircle, Calendar, TrendingUp } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { formatRelativeTime } from '@/utils/helpers'

interface Activity {
  id: string
  type: 'success' | 'info' | 'warning' | 'error'
  title: string
  description?: string
  timestamp: string
  user?: {
    name: string
    avatar?: string
  }
  action?: {
    label: string
    onClick: () => void
  }
}

interface ActivityFeedProps {
  activities: Activity[]
  title?: string
  className?: string
  maxItems?: number
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities,
  title = 'Activité récente',
  className,
  maxItems = 5,
}) => {
  const getIcon = (type: Activity['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'info':
        return <Calendar className="w-5 h-5 text-blue-500" />
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      default:
        return <TrendingUp className="w-5 h-5 text-gray-500" />
    }
  }

  const getTypeColor = (type: Activity['type']) => {
    switch (type) {
      case 'success':
        return 'bg-green-100 dark:bg-green-900/30'
      case 'info':
        return 'bg-blue-100 dark:bg-blue-900/30'
      case 'warning':
        return 'bg-yellow-100 dark:bg-yellow-900/30'
      case 'error':
        return 'bg-red-100 dark:bg-red-900/30'
      default:
        return 'bg-gray-100 dark:bg-gray-900/30'
    }
  }

  const displayedActivities = activities.slice(0, maxItems)

  return (
    <div className={cn('bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700', className)}>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
      </div>
      
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {displayedActivities.map((activity) => (
          <div key={activity.id} className="p-6">
            <div className="flex items-start">
              <div className={cn(
                'p-2 rounded-lg mr-4',
                getTypeColor(activity.type)
              )}>
                {getIcon(activity.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.title}
                    </h4>
                    {activity.description && (
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {activity.description}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 ml-4">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatRelativeTime(activity.timestamp)}
                  </div>
                </div>
                
                {activity.user && (
                  <div className="flex items-center mt-3">
                    <div className="flex items-center">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center mr-2">
                        <span className="text-xs font-medium text-white">
                          {activity.user.name.charAt(0)}
                        </span>
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-300">
                        {activity.user.name}
                      </span>
                    </div>
                  </div>
                )}
                
                {activity.action && (
                  <button
                    onClick={activity.action.onClick}
                    className="mt-3 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    {activity.action.label}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {activities.length > maxItems && (
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 text-center">
          <button className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
            Voir toute l'activité
          </button>
        </div>
      )}
    </div>
  )
}

export default ActivityFeed