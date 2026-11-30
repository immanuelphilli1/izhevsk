import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Pill from '../../components/ui/Pill.jsx'
import { COVERS } from '../../data/covers.js'
import { TODAY, formatPrice } from '../../data/events.js'
import { TIPS } from '../../data/addEvent.js'
import { chipDate } from './form.js'

// Sidebar "Tips" card (Figma 132:1591).
export function Tips() {
  return (
    <section aria-labelledby="tips-title" className="flex w-full flex-col items-start gap-3 rounded-lg bg-brand-faint p-5">
      <p className="label-xs text-brand-content">A GOOD LISTING</p>
      <h2 id="tips-title" className="heading-md text-text-primary">Help people say yes</h2>
      <ul className="flex flex-col gap-3">
        {TIPS.map((t) => (
          <li key={t} className="flex items-center gap-2 body-sm text-text-secondary">
            <Icon name="check-circle-filled" size={16} className="text-success-content" />
            {t}
          </li>
        ))}
      </ul>
    </section>
  )
}

// Live preview of the listing: Figma "Event card" (117:107), compact 96px cover,
// as used in the Add event sidebar (132:1620). Updates as the organiser types.
export function PreviewCard({ title, date, time, host, location, price, cover }) {
  const when = `${chipDate(date || TODAY)} · ${time || '19:00'}`
  const bg = cover ? `url("${cover}")` : COVERS.afterglow
  return (
    <div className="flex w-full items-start gap-4 rounded-lg border border-border-card bg-bg-card py-3 pr-3 pl-4 drop-shadow-[0px_1px_2px_rgba(0,0,0,0.1)]">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <p className="body-md text-text-tertiary-alpha">{when}</p>
        <p className="w-full truncate heading-md text-text-primary">{title.trim() || 'Your event title'}</p>
        <div className="flex w-full flex-col items-start gap-[2px] pt-1 body-md text-text-tertiary-alpha">
          <span className="flex w-full min-w-0 items-center gap-[6px]">
            <Avatar size={16} />
            <span className="truncate">By {host.trim() || 'you'}</span>
          </span>
          <span className="flex w-full min-w-0 items-center gap-[6px]">
            <Icon name="pin" size={16} />
            <span className="truncate">{location.trim() || 'Add an address'}</span>
          </span>
        </div>
        <div className="flex flex-wrap items-start gap-[6px] pt-2">
          <Pill tone="purple">Pending review</Pill>
          {price > 0 ? <Pill>{formatPrice(price)}</Pill> : <Pill tone="green">Free</Pill>}
        </div>
      </div>
      <div aria-hidden className="size-24 shrink-0 rounded-lg bg-cover bg-center" style={{ backgroundImage: bg }} />
    </div>
  )
}

// Shown after "Send for review": the design has no success frame, so this is an
// inline confirmation card in the page's card style.
export function SuccessCard({ event, onAddAnother, mobile = false }) {
  return (
    <section
      aria-labelledby="sent-title"
      className={`flex w-full flex-col items-start gap-5 ${
        mobile ? '' : 'rounded-squircle-lg border border-border-card bg-bg-card p-7 shadow-xs'
      }`}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-success-pale">
        <Icon name="check-circle-filled" size={20} className="text-success-content" />
      </span>
      <div className="flex flex-col items-start gap-2">
        <p className="label-xs text-brand-content">SENT FOR REVIEW</p>
        <h2 id="sent-title" tabIndex={-1} className={`${mobile ? 'heading-lg' : 'heading-xl'} text-text-primary outline-none`}>
          Your event is with the moderators
        </h2>
        <p className={`${mobile ? 'body-sm' : 'body-md'} text-text-secondary`}>
          A moderator checks every listing before it goes live, usually within a day. We’ll send an editing link to {event.contact}.
        </p>
      </div>
      <div className="w-full max-w-[420px]">
        <PreviewCard
          title={event.title}
          date={event.date}
          time={event.time}
          host={event.host}
          location={event.location}
          price={event.price}
          cover={event.coverUrl}
        />
      </div>
      <div className={`flex w-full gap-2 ${mobile ? 'flex-col' : 'items-center'}`}>
        <Button variant="brand" to="/" className={mobile ? 'w-full' : ''}>Back to events</Button>
        <Button variant="light" icon="plus" onClick={onAddAnother} className={mobile ? 'w-full' : ''}>Add another event</Button>
      </div>
    </section>
  )
}
