import { createContext, useContext, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark' | 'auto'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  isDark: boolean
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const applyTheme = (theme: Theme) => {
  const root = document.documentElement
  root.classList.remove('dark')

  if (theme === 'dark') {
    root.classList.add('dark')
  } else if (theme === 'auto') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    if (prefersDark) {
      root.classList.add('dark')
    }
  }
}

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>('auto')
  const [isDark, setIsDark] = useState(false)

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
    localStorage.setItem('theme', newTheme)
    applyTheme(newTheme)
    setIsDark(document.documentElement.classList.contains('dark'))
  }

  // Initialisation au chargement
  useEffect(() => {
    const savedTheme = (localStorage.getItem('theme') as Theme) || 'auto'
    setThemeState(savedTheme)
    applyTheme(savedTheme)
    setIsDark(document.documentElement.classList.contains('dark'))
  }, [])

  // Écoute des changements système (mode auto)
  useEffect(() => {
    if (theme !== 'auto') return

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      applyTheme('auto')
      setIsDark(document.documentElement.classList.contains('dark'))
    }

    media.addEventListener('change', handler)
    return () => media.removeEventListener('change', handler)
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  )
}

// Hook sécurisé
export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
