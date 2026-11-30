import { useNavigate } from 'react-router-dom'
import Logo from '../ui/Logo.jsx'
import { IconButton } from '../ui/Button.jsx'

// Figma "Mobile top bar" (143:118). Home: logo + search + notifications.
// For other screens pass `left` / `right` / `title` to compose the bar.
// The iOS status bar drawn above it in the mockups is device chrome and is
// not rendered.
export default function MobileTopBar({ kind = 'home', left, right, title, onSearch, className = '' }) {
  const navigate = useNavigate()
  if (kind === 'home') {
    return (
      <div className={`flex w-full items-center gap-2 px-4 py-2 lg:hidden ${className}`}>
        <Logo />
        <div className="h-px min-w-0 flex-1" />
        <IconButton icon="search" label="Search" onClick={onSearch} />
        <IconButton icon="bell" label="Notifications" />
      </div>
    )
  }
  return (
    <div className={`flex w-full items-center gap-2 px-4 py-2 lg:hidden ${className}`}>
      {left ?? <IconButton icon="arrow-left" label="Back" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))} />}
      <div className="min-w-0 flex-1 truncate text-center heading-sm text-text-primary">{title}</div>
      {right}
    </div>
  )
}
