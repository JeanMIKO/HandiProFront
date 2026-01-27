import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/utils/helpers'

interface RadioOption {
  value: string
  label: string
  disabled?: boolean
}

interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
  helperText?: string
  options?: RadioOption[]
  direction?: 'horizontal' | 'vertical'
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, error, helperText, options, direction = 'vertical', className, id, ...props }, ref) => {
    const radioId = id || `radio-${Math.random().toString(36).substr(2, 9)}`

    if (options) {
      return (
        <div className="w-full">
          {label && (
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {label}
            </label>
          )}
          <div className={cn(
            'space-y-2',
            direction === 'horizontal' && 'flex flex-wrap gap-4'
          )}>
            {options.map((option) => (
              <div key={option.value} className="flex items-center">
                <input
                  ref={ref}
                  id={`${radioId}-${option.value}`}
                  type="radio"
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    'h-4 w-4 border transition-colors',
                    'border-gray-300 dark:border-gray-600',
                    'text-primary-600 focus:ring-2 focus:ring-primary-500/20 focus:ring-offset-0',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    error && 'border-red-500',
                    className
                  )}
                  {...props}
                />
                <label
                  htmlFor={`${radioId}-${option.value}`}
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>
          {(error || helperText) && (
            <p className={cn(
              'mt-1 text-sm',
              error ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'
            )}>
              {error || helperText}
            </p>
          )}
        </div>
      )
    }

    return (
      <div className="w-full">
        <div className="flex items-center">
          <input
            ref={ref}
            id={radioId}
            type="radio"
            className={cn(
              'h-4 w-4 border transition-colors',
              'border-gray-300 dark:border-gray-600',
              'text-primary-600 focus:ring-2 focus:ring-primary-500/20 focus:ring-offset-0',
              'disabled:cursor-not-allowed disabled:opacity-50',
              error && 'border-red-500',
              className
            )}
            {...props}
          />
          {label && (
            <label
              htmlFor={radioId}
              className="ml-2 text-sm text-gray-700 dark:text-gray-300"
            >
              {label}
            </label>
          )}
        </div>
        {(error || helperText) && (
          <p className={cn(
            'mt-1 text-sm',
            error ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'
          )}>
            {error || helperText}
          </p>
        )}
      </div>
    )
  }
)

Radio.displayName = 'Radio'

export default Radio