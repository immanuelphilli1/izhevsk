import Icon from '../../components/ui/Icon.jsx'
import { SHADOW_MD, TINTS } from './styles.js'

// Small building blocks for the event details page (Figma 127:342 / 145:3028).

// Desktop section: label, divider, content (gap 12).
export function Section({ title, children, className = '' }) {
  return (
    <section className={`flex w-full flex-col items-start gap-3 ${className}`}>
      <h2 className="label-sm text-text-secondary-alpha">{title}</h2>
      <div aria-hidden className="h-px w-full bg-border-divider" />
      {children}
    </section>
  )
}

// Figma "Info row" (119:89): 28px icon tile + title / subtitle.
export function InfoRow({ icon, title, subtitle }) {
  return (
    <div className="flex w-full items-start gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-fill-subtle">
        <Icon name={icon} size={16} className="text-text-secondary-alpha" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <p className="w-full label-md text-text-primary">{title}</p>
        <p className="w-full body-sm text-text-tertiary-alpha">{subtitle}</p>
      </div>
    </div>
  )
}

// Overlapping attendee avatars with a page-coloured ring.
export function AvatarStack({ people, overlap = 4 }) {
  return (
    <div className="flex items-start" aria-hidden>
      {people.map((p, i) => (
        <span
          key={i}
          className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-bg-page label-micro text-palette-base-white"
          style={{ backgroundImage: TINTS[p.tint], marginRight: i === people.length - 1 ? 0 : -overlap }}
        >
          {p.initials}
        </span>
      ))}
    </div>
  )
}

// Figma "Map placeholder": grey panel with a brand pin; links to Yandex Maps.
export function MapPlaceholder({ href, className = 'h-[220px]' }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open location in Yandex Maps"
      className={`flex w-full items-center justify-center overflow-hidden rounded-lg bg-fill-subtle-strong transition-opacity hover:opacity-90 ${className}`}
    >
      <span className={`flex size-9 items-center justify-center rounded-full bg-brand-bg ${SHADOW_MD}`}>
        <Icon name="pin-filled" size={16} className="text-palette-base-white" />
      </span>
    </a>
  )
}
