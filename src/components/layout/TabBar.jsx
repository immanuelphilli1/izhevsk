import { NavLink, useLocation } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'

// Figma "Tab bar" (143:227): mobile bottom navigation, 83px incl. home-indicator
// area. Centre "Add" is the brand action. Translucent with background blur.
const TABS = [
  { to: '/', label: 'Events', icon: 'ticket-22', end: true },
  { to: '/calendar', label: 'Calendar', icon: 'calendar-22' },
  { to: '/add-event', label: 'Add', add: true },
  { to: '/archive', label: 'Archive', icon: 'archive-22' },
  { to: '/profile', label: 'Profile', icon: 'users' },
]

export default function TabBar() {
  const { pathname } = useLocation()
  // Figma marks Profile as active on the moderation screens (reached from the profile).
  const profileActive = pathname.startsWith('/profile') || pathname.startsWith('/moderation')
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex items-start border-t border-border-divider bg-component-menu-bg px-2 pt-2 pb-[max(env(safe-area-inset-bottom),27px)] backdrop-blur-[10px] lg:hidden"
    >
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            `flex min-w-0 flex-1 flex-col items-center gap-1 label-micro ${
              (t.to === '/profile' ? profileActive : isActive) ? 'text-text-primary' : 'text-text-tertiary-alpha'
            }`
          }
        >
          {t.add ? (
            <span className="flex h-9 w-12 items-center justify-center rounded-full bg-brand-bg text-palette-base-white">
              <Icon name="plus" size={16} />
            </span>
          ) : (
            <Icon name={t.icon} size={22} />
          )}
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}
