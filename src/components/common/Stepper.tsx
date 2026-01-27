import React, { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/utils/helpers'

interface Step {
  id: string
  label: string
  description?: string
  icon?: ReactNode
}

interface StepperProps {
  steps: Step[]
  activeStep: number
  onStepClick?: (stepIndex: number) => void
  className?: string
  orientation?: 'horizontal' | 'vertical'
}

const Stepper: React.FC<StepperProps> = ({
  steps,
  activeStep,
  onStepClick,
  className,
  orientation = 'horizontal',
}) => {
  const isStepCompleted = (index: number) => index < activeStep
  const isStepActive = (index: number) => index === activeStep

  if (orientation === 'vertical') {
    return (
      <div className={cn('space-y-8', className)}>
        {steps.map((step, index) => (
          <div key={step.id} className="flex">
            {/* Step line */}
            {index < steps.length - 1 && (
              <div className="flex flex-col items-center mr-4">
                <div
                  className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center border-2',
                    isStepCompleted(index)
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : isStepActive(index)
                      ? 'border-primary-600 bg-white text-primary-600'
                      : 'border-gray-300 dark:border-gray-600 text-gray-400'
                  )}
                >
                  {isStepCompleted(index) ? (
                    <Check className="w-4 h-4" />
                  ) : step.icon ? (
                    step.icon
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <div
                  className={cn(
                    'flex-1 w-0.5 mt-2',
                    isStepCompleted(index)
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  )}
                />
              </div>
            )}

            {/* Step content */}
            <div className="pb-8">
              <button
                onClick={() => onStepClick?.(index)}
                className={cn(
                  'text-left',
                  onStepClick && 'hover:opacity-80 transition-opacity'
                )}
                disabled={!onStepClick}
              >
                <h3
                  className={cn(
                    'text-sm font-medium',
                    isStepCompleted(index) || isStepActive(index)
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-gray-500 dark:text-gray-400'
                  )}
                >
                  {step.label}
                </h3>
                {step.description && (
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {step.description}
                  </p>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center">
              <button
                onClick={() => onStepClick?.(index)}
                className={cn(
                  'relative',
                  onStepClick && 'hover:opacity-80 transition-opacity'
                )}
                disabled={!onStepClick}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center border-2',
                    isStepCompleted(index)
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : isStepActive(index)
                      ? 'border-primary-600 bg-white text-primary-600'
                      : 'border-gray-300 dark:border-gray-600 text-gray-400'
                  )}
                >
                  {isStepCompleted(index) ? (
                    <Check className="w-4 h-4" />
                  ) : step.icon ? (
                    step.icon
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
                <div className="mt-2 text-center">
                  <p
                    className={cn(
                      'text-xs font-medium',
                      isStepCompleted(index) || isStepActive(index)
                        ? 'text-primary-600 dark:text-primary-400'
                        : 'text-gray-500 dark:text-gray-400'
                    )}
                  >
                    {step.label}
                  </p>
                  {step.description && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {step.description}
                    </p>
                  )}
                </div>
              </button>
            </div>

            {index < steps.length - 1 && (
              <div className="flex-1 mx-4">
                <div
                  className={cn(
                    'h-0.5',
                    isStepCompleted(index)
                      ? 'bg-primary-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  )}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

export default Stepper