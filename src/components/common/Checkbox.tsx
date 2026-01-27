import { InputHTMLAttributes, forwardRef } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/utils/helpers'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
  helperText?: string
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, helperText, className, id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`

    return (
      <div className="w-full">
        <div className="flex items-start">
          <div className="relative flex h-5 items-center">
            <input
              ref={ref}
              id={checkboxId}
              type="checkbox"
              className={cn(
                'h-4 w-4 rounded border transition-colors',
                'border-gray-300 dark:border-gray-600',
                'text-primary-600 focus:ring-2 focus:ring-primary-500/20 focus:ring-offset-0',
                'disabled:cursor-not-allowed disabled:opacity-50',
                error && 'border-red-500',
                className
              )}
              {...props}
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-white">
              <Check className="h-3 w-3" />
            </div>
          </div>
          {label && (
            <label
              htmlFor={checkboxId}
              className="ml-3 text-sm text-gray-700 dark:text-gray-300"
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

Checkbox.displayName = 'Checkbox'

export default Checkbox