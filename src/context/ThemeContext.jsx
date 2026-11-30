import { createContext, useContext, useEffect, useState } from 'react'

// Appearance: mode is 'light' | 'dark' | 'system'. `theme` is the resolved
// 'light' | 'dark'. The choice is saved under localStorage "theme"; with no
// saved choice the app follows the OS. index.html applies it before first paint.
const ThemeContext = createContext(null)
const KEY = 'theme'

const mq = () => (typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null)
const systemTheme = () => (mq()?.matches ? 'dark' : 'light')

function readMode() {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch { /* storage unavailable */ }
  return 'system'
}

export function ThemeProvider({ children }) {
  const [mode, setModeState] = useState(readMode)
  const [system, setSystem] = useState(systemTheme)
  const theme = mode === 'system' ? system : mode

  // Track the OS setting so "system" stays live on every page.
  useEffect(() => {
    const m = mq()
    if (!m) return undefined
    const onChange = () => setSystem(m.matches ? 'dark' : 'light')
    m.addEventListener('change', onChange)
    return () => m.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const setMode = (m) => {
    setModeState(m)
    try { localStorage.setItem(KEY, m) } catch { /* storage unavailable */ }
  }
  const toggle = () => setMode(theme === 'dark' ? 'light' : 'dark')

  return <ThemeContext.Provider value={{ theme, mode, setMode, toggle }}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext)
