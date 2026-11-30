import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from '../ui/Logo.jsx'
import Icon from '../ui/Icon.jsx'
import LanguageSwitch from '../ui/LanguageSwitch.jsx'
import Avatar from '../ui/Avatar.jsx'
import { useStore } from '../../context/StoreContext.jsx'

// Figma "Top nav" (125:134): logo, centred links, local time, EN/RU,
// Add event, avatar. Desktop only (lg+).
const LINKS = [
  { to: '/', label: 'Events', icon: 'ticket', end: true },
  { to: '/calendar', label: 'Calendar', icon: 'calendar' },
  { to: '/archive', label: 'Archive', icon: 'archive' },
]

function useIzhevskTime() {
  // Izhevsk is UTC+4 ("MSK+1").
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Samara' }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 30_000)
    return () => clearInterval(id)
  }, [])
  return time
}

export default function TopNav({ className = '' }) {
  const time = useIzhevskTime()
  const { user } = useStore()
  const { pathname } = useLocation()
  // "Events" also covers event details, checkout and tickets.
  const eventsActive = pathname === '/' || pathname.startsWith('/events') || pathname.startsWith('/tickets')
  return (
    <header className={`hidden w-full items-center gap-6 px-6 py-3 lg:flex ${className}`}>
      <Logo />
      <nav aria-label="Main" className="flex min-w-0 flex-1 items-start justify-center gap-5">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `flex items-center gap-[6px] px-1 py-[6px] label-md transition-colors ${
                (l.to === '/' ? eventsActive : isActive) ? 'text-text-primary' : 'text-text-tertiary-alpha hover:text-text-secondary-alpha'
              }`
            }
          >
            <Icon name={l.icon} size={16} />
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="flex shrink-0 items-center gap-3">
        <span className="body-sm text-text-tertiary-alpha">{time} MSK+1</span>
        <LanguageSwitch />
        <Link
          to="/add-event"
          className="flex items-center justify-center gap-[var(--space-4)] rounded-md bg-component-button-light-bg px-[var(--inset-input-sm-x)] py-[var(--inset-input-sm-y)] button-sm text-component-button-light-fg transition-opacity hover:opacity-80"
        >
          <Icon name="plus" size={14} />
          Add event
        </Link>
        <Link to="/profile" aria-label="Profile" className="rounded-full">
          <Avatar size={32} initials={user.initials} />
        </Link>
      </div>
    </header>
  )
}
