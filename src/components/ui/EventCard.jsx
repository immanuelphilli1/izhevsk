import { Link } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'
import LiveBadge from './LiveBadge.jsx'
import Pill from './Pill.jsx'
import EventCover from './EventCover.jsx'
import { formatPrice } from '../../data/events.js'

// Figma "Event card" (117:107): translucent card, time (+LIVE), title, host and
// location rows, status pills, square cover. `compact` is the mobile variant
// (18px wrapping title, no host row, 96px cover, 16px radius).
export default function EventCard({ event, compact = false, className = '' }) {
  const price = formatPrice(event.price)
  return (
    <Link
      to={`/events/${event.id}`}
      className={`flex w-full items-start gap-4 border border-border-card bg-bg-card py-3 pr-3 pl-4 drop-shadow-[0px_1px_2px_rgba(0,0,0,0.1)] transition-[border-color] hover:border-border-divider ${
        compact ? 'rounded-lg' : 'rounded-squircle-lg'
      } ${className}`}
    >
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <div className="flex items-center gap-2 body-md text-text-tertiary-alpha">
          {event.live && <LiveBadge />}
          <span>{event.time}</span>
        </div>
        <p
          className={`w-full text-text-primary ${
            compact ? 'heading-md' : 'truncate text-[20px] leading-[1.2] font-semibold'
          }`}
        >
          {event.title}
        </p>
        <div className="flex flex-col items-start gap-[2px] pt-1 body-md text-text-tertiary-alpha">
          {!compact && (
            <span className="flex items-center gap-[6px]">
              <Avatar size={16} />
              By {event.host}
            </span>
          )}
          <span className="flex items-center gap-[6px]">
            <Icon name="pin" size={16} />
            {compact ? event.district : event.location}
          </span>
        </div>
        <div className="flex flex-wrap items-start gap-[6px] pt-2">
          {event.going ? <Pill tone="green-solid">Going</Pill> : <Pill>{compact ? event.categoryShort : event.categoryLabel}</Pill>}
          {event.price === 0 ? <Pill tone="green">Free</Pill> : <Pill>{price}</Pill>}
        </div>
      </div>
      <EventCover cover={event.cover} className={compact ? 'size-24' : 'size-[120px]'} />
    </Link>
  )
}
