import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Button, { IconButton } from '../../components/ui/Button.jsx'
import EventCover from '../../components/ui/EventCover.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { weekdayOf } from '../../data/events.js'
import { checkoutEvent, dayBeforeShort, eventDateShort, ticketLines, ticketTiersFor } from '../../data/ticketTiers.js'

// Figma: "Ticket confirmation — Desktop" (174:5126) and "— Mobile" (174:6139).
// The store is in-memory, so after a reload the ticket is gone: we then show a
// plausible demo ticket for the first event instead of an error.

const QR_SRC = '/figma/ticket/imgQrCode.png' // Figma "QR code" (173:825) placeholder
const IZHEVSK_UTC_OFFSET = 4 // MSK+1

const pad = (n) => String(n).padStart(2, '0')
function addMinutes(time, delta) {
  const [h, m] = time.split(':').map(Number)
  const t = (h * 60 + m + delta + 24 * 60) % (24 * 60)
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`
}

// Local Izhevsk time → UTC iCalendar stamp (20261129T150000Z).
function icsStamp(iso, time) {
  const [y, mo, d] = iso.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  const u = new Date(Date.UTC(y, mo - 1, d, h - IZHEVSK_UTC_OFFSET, mi))
  return `${u.getUTCFullYear()}${pad(u.getUTCMonth() + 1)}${pad(u.getUTCDate())}T${pad(u.getUTCHours())}${pad(u.getUTCMinutes())}00Z`
}
const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')

function downloadIcs(event, place, ticket, ticketsLabel) {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const url = `${window.location.origin}/events/${event.id}`
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Izhevsk Place//Tickets//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${ticket.id}@izhevsk.place`,
    `DTSTAMP:${now}`,
    `DTSTART:${icsStamp(event.date, event.time)}`,
    `DTEND:${icsStamp(event.date, event.endTime || addMinutes(event.time, 120))}`,
    `SUMMARY:${icsText(event.title)}`,
    `LOCATION:${icsText(`${place}, Izhevsk`)}`,
    `DESCRIPTION:${icsText(`${ticketsLabel}. Order ${ticket.id} · show the QR code at the entrance.\n${url}`)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(event.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = href
  a.download = `izhevsk-place-${event.id}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 1000)
}

export default function TicketConfirmation() {
  const { ticketId } = useParams()
  const { getTicket, getEvent, events, user } = useStore()
  const [shareState, setShareState] = useState('idle') // idle | copied | failed
  const shareTimer = useRef(null)

  const stored = getTicket(ticketId)
  const storeEvent = (stored && getEvent(stored.eventId)) || events[0]
  // Event with the event-details overrides (English title, time, venue).
  const { event, venue, street, district } = checkoutEvent(storeEvent)
  const place = [venue, street].filter((x, i, a) => x && a.indexOf(x) === i).join(', ')
  const ticket = stored && getEvent(stored.eventId)
    ? stored
    : {
        // Demo fallback (e.g. after a reload): first event, two standard tickets.
        id: /^[A-Z]{2,4}-[A-Z0-9]{4,8}$/i.test(ticketId ?? '') ? ticketId.toUpperCase() : 'IZH-48213',
        eventId: event.id,
        quantity: 2,
        tier: ticketTiersFor(storeEvent).find((t) => !t.soldOut)?.id,
        buyer: { name: user?.name, email: user?.email, phone: '+7 912 345-67-89' },
        demo: true,
      }

  const lines = ticketLines(ticket, storeEvent)
  const count = lines.reduce((n, l) => n + l.quantity, 0)
  const ticketsLabel = lines.map((l) => `${l.name} × ${l.quantity}`).join(', ')
  const email = ticket.buyer?.email || user?.email
  const paid = lines.some((l) => l.price > 0)

  useEffect(() => {
    document.title = `Your tickets · ${event.title} · Izhevsk Place`
  }, [event.title])
  useEffect(() => () => clearTimeout(shareTimer.current), [])

  const onShare = async () => {
    const url = `${window.location.origin}/events/${event.id}`
    const data = { title: event.title, text: `I’m going to ${event.title} on ${eventDateShort(event)} at ${event.time}.`, url }
    try {
      if (navigator.share) {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(url)
      setShareState('copied')
    } catch (e) {
      if (e?.name === 'AbortError') return
      setShareState('failed')
    }
    clearTimeout(shareTimer.current)
    shareTimer.current = setTimeout(() => setShareState('idle'), 2500)
  }
  const shareLabel = shareState === 'copied' ? 'Link copied' : shareState === 'failed' ? 'Couldn’t share' : 'Share'
  const addToCalendar = () => downloadIcs(event, place, ticket, ticketsLabel)

  const message = `We’ve sent ${count} ${count === 1 ? 'ticket' : 'tickets'} to ${email}${ticket.buyer?.phone ? ' and by SMS' : ''}. See you on ${weekdayOf(event.date)} at ${event.time}.`

  const actionBtn = 'flex-1 lg:flex-none'

  return (
    <Page tabBar={false}>
      <MobileTopBar kind="detail" left={<IconButton icon="arrow-left" label="Back to event" to={`/events/${event.id}`} />} />

      <div className="flex w-full flex-col items-center gap-5 px-4 pt-1 pb-[104px] lg:w-[560px] lg:max-w-[calc(100%-48px)] lg:gap-6 lg:px-0 lg:pt-12 lg:pb-24">
        {/* Success */}
        <div className="flex w-full flex-col items-center gap-[10px]">
          <div className="flex size-14 items-center justify-center rounded-full bg-success-pale">
            <Icon name="ticket-filled-24" size={24} className="text-success-content" />
          </div>
          <h1 className="heading-xl text-text-primary lg:display-title">You’re going!</h1>
          <p className="w-full text-center body-sm text-text-secondary" role="status">{message}</p>
        </div>

        <ETicket event={event} place={place} ticket={ticket} ticketsLabel={ticketsLabel} />

        {/* Actions */}
        <div className="flex w-full items-start justify-center gap-2">
          <Button variant="light" icon="calendar-plus" className={actionBtn} onClick={addToCalendar}>Add to calendar</Button>
          <Button variant="light" icon="share" className={actionBtn} onClick={onShare} aria-live="polite">{shareLabel}</Button>
          <div className="hidden lg:flex">
            <Button to="/profile">View my tickets</Button>
          </div>
        </div>

        {/* Good to know */}
        <section aria-label="Good to know" className="flex w-full flex-col items-start gap-[10px] rounded-lg border border-border-card bg-bg-card p-4">
          <InfoRow icon="clock">Doors open at {addMinutes(event.time, -30)}</InfoRow>
          <InfoRow icon="pin">
            {place}
            {district && !place.includes(district) ? ` · ${district}` : ''}
          </InfoRow>
          {paid && <InfoRow icon="ticket-refresh">Free refund until {dayBeforeShort(event)} · {event.time}</InfoRow>}
          <div className="flex items-center gap-[6px]">
            <Icon name="snow-light" size={20} className="text-text-placeholder" />
            <p className="body-sm text-text-secondary">−4° · Light snow</p>
          </div>
        </section>
      </div>

      {/* Mobile sticky action */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border-divider bg-bg-page px-4 pt-3 pb-[max(28px,env(safe-area-inset-bottom))] lg:hidden">
        <Button to="/profile" className="min-w-0 flex-1">View my tickets</Button>
      </div>
    </Page>
  )
}

function InfoRow({ icon, children }) {
  return (
    <div className="flex w-full items-center gap-[10px]">
      <Icon name={icon} size={16} className="text-text-tertiary-alpha" />
      <p className="min-w-0 flex-1 body-sm text-text-secondary">{children}</p>
    </div>
  )
}

// Figma "E-ticket" (173:1143): event header, perforation with side notches, QR pass.
function ETicket({ event, place, ticket, ticketsLabel }) {
  return (
    <article
      aria-label={`E-ticket for ${event.title}`}
      className="relative flex w-[343px] max-w-full flex-col items-start overflow-hidden rounded-lg border border-border-card bg-bg-card shadow-[0px_20px_80px_0px_rgba(0,0,0,0.06),0px_7px_29px_0px_rgba(0,0,0,0.05),0px_3px_14px_0px_rgba(0,0,0,0.04),0px_2px_7px_0px_rgba(0,0,0,0.03),0px_1px_3px_0px_rgba(0,0,0,0.02)]"
    >
      <div className="flex w-full items-center gap-3 p-4">
        <EventCover cover={event.cover} className="size-14" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[2px]">
          <h2 className="w-full heading-sm text-text-primary">{event.title}</h2>
          <p className="body-sm text-text-secondary">
            {eventDateShort(event)} · {event.time}{event.endTime ? ` – ${event.endTime}` : ''}
          </p>
          <p className="body-xs text-text-tertiary-alpha">{place}</p>
        </div>
      </div>

      {/* Perforation: 5px dashes, with page-coloured notches cut into both edges */}
      <div className="relative flex w-full items-center px-[18px]">
        <div
          aria-hidden
          className="h-px min-w-0 flex-1"
          style={{ backgroundImage: 'repeating-linear-gradient(to right, var(--color-border-primary) 0 5px, transparent 5px 10px)' }}
        />
        <span aria-hidden className="absolute top-1/2 -left-[11px] size-5 -translate-y-1/2 rounded-full bg-bg-page" />
        <span aria-hidden className="absolute top-1/2 -right-[11px] size-5 -translate-y-1/2 rounded-full bg-bg-page" />
      </div>

      <div className="flex w-full flex-col items-center gap-[10px] px-4 pt-4 pb-5">
        <img
          src={QR_SRC}
          width={168}
          height={168}
          alt={`QR code for order ${ticket.id}`}
          className="size-[168px] rounded-[12px] bg-palette-base-white [image-rendering:pixelated]"
        />
        <p className="label-md text-text-primary">{ticketsLabel}</p>
        <p className="text-center body-xs text-text-tertiary-alpha">Order {ticket.id} · Show this at the entrance</p>
      </div>
    </article>
  )
}
