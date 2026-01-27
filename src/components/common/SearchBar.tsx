import React, { useState } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { useDebounce } from '@/hooks/useDebounce'

interface SearchBarProps {
  onSearch?: (query: string) => void
  placeholder?: string
  className?: string
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'Rechercher...',
  className,
}) => {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 500)

  React.useEffect(() => {
    if (onSearch && debouncedQuery !== undefined) {
      onSearch(debouncedQuery)
    }
  }, [debouncedQuery, onSearch])

  return (
    <div className={cn('relative', className)}>
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
        <Search className="w-4 h-4 text-gray-400" />
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full pl-10 pr-4 py-2 text-sm rounded-lg border',
          'bg-white dark:bg-gray-800',
          'border-gray-300 dark:border-gray-600',
          'text-gray-900 dark:text-white',
          'placeholder:text-gray-400 dark:placeholder:text-gray-500',
          'focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none'
        )}
      />
    </div>
  )
}

export default SearchBar