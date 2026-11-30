import { Link } from 'react-router-dom'
import Logo from '../ui/Logo.jsx'

// Figma "Footer" (125:171). Desktop only.
const LINKS = [
  ['/', 'Events'], ['/calendar', 'Calendar'], ['/archive', 'Archive'], ['/add-event', 'Add event'], ['/profile', 'About'],
]

export default function Footer() {
  return (
    <footer className="hidden w-full items-center gap-6 border-t border-border-divider p-6 lg:flex">
      <Logo className="text-text-tertiary-alpha" />
      <p className="min-w-0 flex-1 body-sm text-text-tertiary-alpha">City events · Udmurtia</p>
      {LINKS.map(([to, label]) => (
        <Link key={label} to={to} className="body-sm text-text-tertiary-alpha hover:text-text-secondary-alpha">
          {label}
        </Link>
      ))}
    </footer>
  )
}
