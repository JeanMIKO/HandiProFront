import React, { useState, useRef, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils/helpers'

interface TooltipProps {
  children: ReactNode
  content: string
  position?: 'top' | 'bottom' | 'left' | 'right'
  delay?: number
  className?: string
}

const Tooltip: React.FC<TooltipProps> = ({
  children,
  content,
  position = 'top',
  delay = 300,
  className,
}) => {
  const [isVisible, setIsVisible] = useState(false)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()
  const triggerRef = useRef<HTMLDivElement>(null)

  const showTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    
    timeoutRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect()
        setCoords({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        })
      }
      setIsVisible(true)
    }, delay)
  }

  const hideTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setIsVisible(false)
  }

  const positionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
  }

  const arrowClasses = {
    top: 'bottom-[-4px] left-1/2 transform -translate-x-1/2 border-t-gray-900 dark:border-t-gray-800',
    bottom: 'top-[-4px] left-1/2 transform -translate-x-1/2 border-b-gray-900 dark:border-b-gray-800',
    left: 'right-[-4px] top-1/2 transform -translate-y-1/2 border-l-gray-900 dark:border-l-gray-800',
    right: 'left-[-4px] top-1/2 transform -translate-y-1/2 border-r-gray-900 dark:border-r-gray-800',
  }

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        className="inline-block"
      >
        {children}
      </div>

      {isVisible &&
        createPortal(
          <div
            className="fixed z-[100] pointer-events-none"
            style={{ left: coords.x, top: coords.y }}
          >
            <div className={cn('relative', positionClasses[position])}>
              <div
                className={cn(
                  'px-2 py-1 text-xs font-medium text-white bg-gray-900 dark:bg-gray-800 rounded shadow-lg whitespace-nowrap',
                  className
                )}
              >
                {content}
                <div
                  className={cn(
                    'absolute w-0 h-0 border-4 border-transparent',
                    arrowClasses[position]
                  )}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default Tooltip