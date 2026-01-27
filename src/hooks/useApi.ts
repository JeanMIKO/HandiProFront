import { useState, useCallback } from 'react'
import { toast } from 'react-hot-toast'

type ApiFunction<T, Args extends any[]> = (...args: Args) => Promise<T>

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void
  onError?: (error: any) => void
  showToast?: boolean
  successMessage?: string
  errorMessage?: string
}

export function useApi<T, Args extends any[]>(
  apiFunction: ApiFunction<T, Args>,
  options: UseApiOptions<T> = {}
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<any>(null)

  const execute = useCallback(
    async (...args: Args): Promise<T | null> => {
      setLoading(true)
      setError(null)
      
      try {
        const result = await apiFunction(...args)
        setData(result)
        
        if (options.showToast !== false && options.successMessage) {
          toast.success(options.successMessage)
        }
        
        options.onSuccess?.(result)
        return result
      } catch (err: any) {
        setError(err)
        
        if (options.showToast !== false) {
          const message = options.errorMessage || err.response?.data?.message || 'Une erreur est survenue'
          toast.error(message)
        }
        
        options.onError?.(err)
        return null
      } finally {
        setLoading(false)
      }
    },
    [apiFunction, options]
  )

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setLoading(false)
  }, [])

  return {
    data,
    loading,
    error,
    execute,
    reset,
  }
}