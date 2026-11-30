import { Link } from 'react-router-dom'
import EventCover from '../../components/ui/EventCover.jsx'
import Pill from '../../components/ui/Pill.jsx'
import { formatPrice } from '../../data/events.js'

// Figma "Event row" (117:108): compact list row for Calendar day lists and the
// mobile Archive. 40px thumb, 16/500 title, 14px meta, optional price pill.
// Also used by ../Archive (candidate for components/ui).
export default function EventRow({ event, meta, pill = true, className = '' }) {
  return (
    <Link
      to={`/events/${event.id}`}
      className={`flex w-full items-center gap-4 py-3 text-left transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-active ${className}`}
    >
      <EventCover cover={event.cover} className="size-10" rounded="rounded-md" />
      <span className="flex min-w-0 flex-1 flex-col items-start">
        <span className="w-full label-md text-text-primary">{event.title}</span>
        <span className="w-full body-sm text-text-tertiary-alpha">{meta}</span>
      </span>
      {pill && (event.price === 0 ? <Pill tone="green">Free</Pill> : <Pill>{formatPrice(event.price)}</Pill>)}
    </Link>
  )
}
