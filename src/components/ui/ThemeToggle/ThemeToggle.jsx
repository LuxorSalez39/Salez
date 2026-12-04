import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../../hooks/useTheme'
import Button from '../Button/Button'

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const label = nextTheme === 'dark' ? 'Dark mode' : 'Light mode'

  return (
    <Button
      variant="secondary"
      size="small"
      className={className}
      onClick={toggleTheme}
      aria-label={`Switch to ${label.toLowerCase()}`}
      iconLeft={
        nextTheme === 'dark' ? (
          <Moon size={16} strokeWidth={1.8} />
        ) : (
          <Sun size={16} strokeWidth={1.8} />
        )
      }
    >
      {label}
    </Button>
  )
}
