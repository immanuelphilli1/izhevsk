import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button, { IconButton } from '../../components/ui/Button.jsx'
import EventCover from '../../components/ui/EventCover.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Pill from '../../components/ui/Pill.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { categoryLabel, parseDate } from '../../data/events.js'
import { ATTENDEE_AVATARS, fromPrice, getEventDetails } from '../../data/eventDetails.js'
import { AvatarStack, InfoRow, MapPlaceholder, Section } from './parts.jsx'
import RegistrationCard from './RegistrationCard.jsx'
import { NAKED_SM, SHADOW_SM, TINTS } from './styles.js'

// Figma: "Event details — Desktop" (127:342) and "Event details — Mobile" (145:3028).

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const longDate = (iso) => {
  const d = parseDate(iso)
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
}
const mapsUrl = (address) => `https://yandex.ru/maps/?text=${encodeURIComponent(address)}`
const searchUrl = (q) => `https://yandex.ru/search/?text=${encodeURIComponent(q)}`

export default function EventDetails() {
  const { id } = useParams()
  const { getEvent } = useStore()
  const storeEvent = getEvent(id)
  // Remount per event so the selected ticket and feedback state reset.
  return storeEvent ? <EventView key={id} storeEvent={storeEvent} /> : <NotFound />
}

function EventView({ storeEvent }) {
  const { user, saved, toggleSaved, toggleGoing } = useStore()
  const navigate = useNavigate()
  const { event, details } = getEventDetails(storeEvent)
  const free = event.price === 0
  const isSaved = saved.has(event.id)

  const firstOpen = details.tiers.find((t) => !t.soldOut)?.id
  const [tier, setTier] = useState(firstOpen)
  const [reported, setReported] = useState(false)
  const [toast, setToast] = useState(null) // { msg, n }

  useEffect(() => {
    const prev = document.title
    document.title = `${event.title} · Izhevsk Place`
    return () => {
      document.title = prev
    }
  }, [event.title])
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 2000)
    return () => clearTimeout(t)
  }, [toast])

  const flash = (msg) => setToast((prev) => ({ msg, n: (prev?.n ?? 0) + 1 }))

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: event.title, url })
      } catch {
        // Dismissed share sheet: nothing to do.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      flash('Link copied')
    } catch {
      flash('Couldn’t copy the link')
    }
  }

  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/')
  }

  const checkoutTo = `/events/${event.id}/checkout${tier ? `?tier=${tier}` : ''}`
  const going = details.going + (free && event.going ? 1 : 0)
  const others = Math.max(going - details.attendees.length, 0)
  const when = `${event.time}${event.endTime ? ` – ${event.endTime}` : ''}`
  const address = details.address
  const cardProps = {
    tiers: details.tiers, selected: tier, onSelect: setTier, user, checkoutTo, free,
    going: event.going, onToggleGoing: () => toggleGoing(event.id),
  }
  const pending = event.status && event.status !== 'approved'

  return (
    <Page tabBar={false}>
      {/* ---------- Mobile (< lg) ---------- */}
      <div className="flex w-full flex-col pb-[88px] lg:hidden">
        <MobileTopBar
          kind="detail"
          left={<IconButton icon="arrow-left" label="Back" onClick={goBack} />}
          right={
            <>
              <IconButton icon="share" label="Share" onClick={share} />
              <IconButton
                icon="heart-16"
                label={isSaved ? 'Remove from saved' : 'Save'}
                aria-pressed={isSaved}
                onClick={() => toggleSaved(event.id)}
                iconClassName={isSaved ? 'text-brand-content' : 'text-component-button-light-fg'}
              />
            </>
          }
        />
        <div className="flex w-full flex-col items-start gap-5 px-4 pt-1 pb-7">
          <EventCover cover={event.cover} className={`aspect-square w-full ${SHADOW_SM}`} />
          <div className="flex flex-wrap items-start gap-[6px]">
            <Pill>{categoryLabel(details.categories[0])}</Pill>
            {free && event.going && <Pill tone="green-solid">Going</Pill>}
            <Pill tone="green">{going} going</Pill>
            {pending && <Pill tone="purple">Awaiting moderation</Pill>}
          </div>
          <h1 className="w-full display-title text-text-primary">{event.title}</h1>
          <div className="flex w-full flex-col gap-[14px]">
            <InfoRow icon="calendar" title={longDate(event.date)} subtitle={when} />
            <InfoRow icon="pin" title={details.venue} subtitle={details.metaLine} />
          </div>
          <div className="flex w-full items-center gap-[10px] border-y border-border-divider py-3">
            <Avatar size={32} initials={details.hostInitials} gradient={TINTS.orange} />
            <div className="flex min-w-0 flex-1 flex-col items-start">
              <p className="body-xs text-text-tertiary-alpha">Hosted by</p>
              <p className="w-full truncate label-md text-text-primary">{event.host}</p>
            </div>
            <AvatarStack people={ATTENDEE_AVATARS.slice(0, 3)} overlap={6} />
          </div>
          <RegistrationCard {...cardProps} mobile idPrefix="m" />
          <section className="flex w-full flex-col items-start gap-2">
            <h2 className="heading-sm text-text-primary">About event</h2>
            <p className="w-full body-md text-text-secondary">{details.summary}</p>
          </section>
          <section className="flex w-full flex-col items-start gap-2">
            <h2 className="heading-sm text-text-primary">Location</h2>
            <p className="body-sm text-text-tertiary-alpha">{address}</p>
            <MapPlaceholder href={mapsUrl(address)} className="h-[180px]" />
            <Button variant="light" href={mapsUrl(address)} target="_blank" rel="noopener noreferrer" className="w-full">
              Open in Yandex Maps
              <Icon name="arrow-up-right" size={16} className="text-text-primary" />
            </Button>
          </section>
        </div>

        {/* Figma "Sticky CTA bar" (143:228): replaces the tab bar on detail screens. */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex min-h-[88px] items-start gap-3 border-t border-border-divider bg-component-menu-bg px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-[10px] lg:hidden">
          <div className="flex min-w-0 flex-1 flex-col items-start whitespace-nowrap">
            <p className="body-xs text-text-tertiary-alpha">{free ? 'Entry' : 'From'}</p>
            <p className="heading-lg text-text-primary">{free ? 'Free' : fromPrice(details.tiers, event.price)}</p>
          </div>
          {free ? (
            <Button
              variant={event.going ? 'light' : 'brand'}
              className="w-[180px]"
              aria-pressed={!!event.going}
              onClick={() => toggleGoing(event.id)}
              icon={event.going ? 'check-14' : undefined}
            >
              {event.going ? 'You’re going' : 'Register'}
            </Button>
          ) : (
            <Button variant="brand" to={checkoutTo} className="w-[180px]">
              Get tickets
            </Button>
          )}
        </div>
      </div>

      {/* ---------- Desktop (lg+) ---------- */}
      <div className="hidden w-[960px] max-w-[calc(100%-48px)] flex-col items-start gap-5 pt-8 pb-20 lg:flex">
        <Link to="/" className={`${NAKED_SM} text-component-button-light-fg`}>
          <Icon name="arrow-left-14" size={14} />
          Back to events
        </Link>
        <div className="flex w-full items-start gap-8">
          {/* Left column */}
          <aside className="flex w-[330px] shrink-0 flex-col items-start gap-6">
            <EventCover cover={event.cover} className={`size-[330px] ${SHADOW_SM}`} />
            <Section title="Hosted by">
              <div className="flex w-full items-center gap-2">
                <Avatar size={24} initials={details.hostInitials} gradient={TINTS.orange} />
                <p className="min-w-0 flex-1 label-md text-text-primary">{event.host}</p>
                <a
                  href={searchUrl(`${event.host} Izhevsk`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${NAKED_SM} text-component-button-light-fg`}
                >
                  Website
                  <Icon name="arrow-up-right-14" size={14} />
                </a>
              </div>
            </Section>
            <Section title={`${going} Going`}>
              <AvatarStack people={ATTENDEE_AVATARS} overlap={4} />
              <p className="body-sm text-text-tertiary-alpha">
                {free && event.going ? 'You, ' : ''}
                {details.attendees.join(', ')} and {others} others
              </p>
            </Section>
            <Section title="Categories">
              <div className="flex w-full flex-wrap items-start gap-[6px]">
                {details.categories.map((c) => (
                  <Pill key={c}>{categoryLabel(c)}</Pill>
                ))}
              </div>
            </Section>
            <button
              type="button"
              onClick={() => setReported(true)}
              disabled={reported}
              className={`${NAKED_SM} text-text-tertiary-alpha disabled:cursor-default disabled:hover:bg-transparent`}
            >
              {reported ? 'Thanks, we’ll review this event' : 'Report event'}
            </button>
          </aside>

          {/* Right column */}
          <div className="flex min-w-0 flex-1 flex-col items-start gap-5">
            <nav aria-label="Breadcrumb" className="body-sm whitespace-pre text-text-tertiary-alpha">
              <Link to="/" className="hover:text-text-secondary-alpha">Events</Link>
              {'  /  '}
              <span>{categoryLabel(details.categories[0])}</span>
            </nav>
            <h1 className="w-full text-[48px] leading-[1.15] font-semibold tracking-[-0.5px] text-text-primary">
              {event.title}
            </h1>
            {pending && <Pill tone="purple">Awaiting moderation</Pill>}
            <div className="flex w-full flex-col gap-4">
              <InfoRow icon="calendar" title={longDate(event.date)} subtitle={when} />
              <InfoRow icon="pin" title={details.venue} subtitle={`${details.metaLine}, Izhevsk`} />
            </div>
            <RegistrationCard {...cardProps} idPrefix="d" />
            <Section title="About event">
              <p className="w-full body-md text-text-primary">{details.description[0]}</p>
              {details.description.slice(1).map((p, i) => (
                <p key={i} className="w-full body-md text-text-secondary">{p}</p>
              ))}
            </Section>
            <Section title="Location">
              <p className="label-md text-text-primary">{details.venue}</p>
              <p className="body-sm text-text-tertiary-alpha">{address}</p>
              <MapPlaceholder href={mapsUrl(address)} />
            </Section>
          </div>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-0 bottom-[104px] z-40 flex justify-center px-4 transition-opacity lg:bottom-8 ${
          toast ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {toast && <span className="rounded-full bg-bg-inverse px-4 py-2 label-sm text-text-on-inverse shadow-xs">{toast.msg}</span>}
      </div>
    </Page>
  )
}

function NotFound() {
  return (
    <Page>
      <MobileTopBar kind="detail" />
      <div className="flex w-full max-w-[calc(100%-32px)] flex-1 flex-col items-center justify-center gap-3 py-20 text-center lg:max-w-[480px]">
        <span className="flex size-12 items-center justify-center rounded-full bg-fill-subtle">
          <Icon name="ticket" size={22} className="text-text-tertiary-alpha" />
        </span>
        <h1 className="heading-lg text-text-primary">Event not found</h1>
        <p className="body-md text-text-tertiary-alpha">This event may have been removed, or the link is incorrect.</p>
        <Button variant="primary" to="/" icon="arrow-left" className="mt-2">
          Back to events
        </Button>
      </div>
    </Page>
  )
}
