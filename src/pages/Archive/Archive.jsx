import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import CategoryChip from '../../components/ui/CategoryChip.jsx'
import EventCover from '../../components/ui/EventCover.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Pill from '../../components/ui/Pill.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { TODAY, parseDate, shortDate } from '../../data/events.js'
import EventRow from '../Calendar/EventRow.jsx'

// Figma: "Archive — Desktop" (131:1043) and "Archive — Mobile" (162:3575).

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS_PER_PAGE = 2

// Archive-only categories (not in CATEGORIES yet) and the short labels used in
// the mobile row meta ("Sun, 29 Nov · 23:00 · Nightlife").
const EXTRA_LABELS = { nightlife: 'Nightlife & parties', tech: 'Tech & IT' }
const SHORT = { concerts: 'Concert', theatre: 'Theatre', sports: 'Sports', exhibitions: 'Exhibition', kids: 'Family', nightlife: 'Nightlife', tech: 'Tech & IT' }

const labelOf = (e) => EXTRA_LABELS[e.category] ?? e.categoryLabel
const monthKey = (isoDate) => isoDate.slice(0, 7)
const monthName = (key) => { const [y, m] = key.split('-'); return `${MONTHS[Number(m) - 1]} ${y}` }
const when = (e) => `${WD[parseDate(e.date).getDay()]}, ${shortDate(e.date)} · ${e.time}`
const plural = (n) => `${n} event${n === 1 ? '' : 's'}`

export default function Archive() {
  const { events } = useStore()
  const searchRef = useRef(null)
  const [query, setQuery] = useState('')
  const [month, setMonth] = useState('all')
  const [concerts, setConcerts] = useState(false)
  const [free, setFree] = useState(false)
  const [pages, setPages] = useState(1)

  // Back to the first page of months whenever the filters change.
  useEffect(() => { setPages(1) }, [query, month, concerts, free])

  // Newest first.
  const past = useMemo(
    () => events.filter((e) => e.status === 'approved' && e.date < TODAY).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
    [events],
  )
  // Quick month chips: the two most recent months that have past events.
  const monthChips = useMemo(() => [...new Set(past.map((e) => monthKey(e.date)))].slice(0, 2), [past])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return past.filter((e) => {
      if (month !== 'all' && monthKey(e.date) !== month) return false
      if (concerts && e.category !== 'concerts') return false
      if (free && e.price !== 0) return false
      if (q && !`${e.title} ${e.host} ${e.location} ${labelOf(e)}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [past, query, month, concerts, free])

  const groups = useMemo(() => {
    const map = new Map()
    for (const e of filtered) {
      const k = monthKey(e.date)
      if (!map.has(k)) map.set(k, [])
      map.get(k).push(e)
    }
    return [...map.entries()]
  }, [filtered])
  const shown = groups.slice(0, pages * MONTHS_PER_PAGE)
  const hasMore = groups.length > shown.length

  const resetAll = () => { setQuery(''); setMonth('all'); setConcerts(false); setFree(false) }

  const chips = (withIcons) => (
    <>
      <CategoryChip icon={withIcons ? 'calendar' : undefined} selected={month === 'all'} onClick={() => setMonth('all')}>All dates</CategoryChip>
      {monthChips.map((k) => (
        <CategoryChip key={k} selected={month === k} onClick={() => setMonth((m) => (m === k ? 'all' : k))}>{monthName(k)}</CategoryChip>
      ))}
      <CategoryChip icon={withIcons ? 'stars' : undefined} selected={concerts} onClick={() => setConcerts((v) => !v)}>Concerts &amp; music</CategoryChip>
      <CategoryChip icon={withIcons ? 'gift' : undefined} selected={free} onClick={() => setFree((v) => !v)}>Free</CategoryChip>
    </>
  )

  const empty = (
    <div className="w-full rounded-lg border border-border-card bg-bg-card p-6 text-center body-md text-text-tertiary-alpha">
      No past events match these filters.{' '}
      <button type="button" onClick={resetAll} className="cursor-pointer text-brand-content">Reset filters</button>
    </div>
  )

  const loadMore = (withIcon) => hasMore && (
    <button
      type="button"
      onClick={() => setPages((p) => p + 1)}
      className="flex w-full cursor-pointer items-center justify-center gap-[var(--space-6)] rounded-md bg-component-button-light-bg px-[var(--inset-input-x)] py-[var(--inset-input-y)] button-md text-component-button-light-fg hover:opacity-85"
    >
      Load earlier months
      {withIcon && <Icon name="chevron-down" size={16} />}
    </button>
  )

  return (
    <Page>
      {/* ---------- Mobile (< lg) ---------- */}
      <div className="flex w-full flex-col lg:hidden">
        <MobileTopBar kind="home" onSearch={() => searchRef.current?.focus()} />
        <div className="flex w-full flex-col gap-5 px-4 pt-2 pb-7">
          <header className="flex w-full flex-col items-start gap-[6px]">
            <p className="label-xs text-text-tertiary-alpha">THE CITY, REMEMBERED</p>
            <h1 className="heading-xl text-text-primary">Past events</h1>
            <p className="body-sm text-text-secondary">What happened in Izhevsk, and where to find those venues and communities again.</p>
          </header>

          <label className="flex w-full items-center gap-[var(--space-8)] rounded-md border border-component-input-border bg-component-input-bg px-[var(--inset-input-x)] py-[var(--inset-input-y)] focus-within:border-border-active">
            <Icon name="search" size={16} className="text-text-tertiary-alpha" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search past events"
              aria-label="Search past events"
              className="min-w-0 flex-1 bg-transparent input-md text-text-primary outline-none placeholder:text-text-placeholder"
            />
          </label>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">{chips(false)}</div>

          {groups.length === 0 && empty}
          {shown.map(([k, list]) => (
            <section key={k} className="flex w-full flex-col gap-5">
              <div className="flex w-full flex-col gap-1">
                <h2 className="heading-lg text-text-primary">{monthName(k)}</h2>
                <p className="body-sm text-text-tertiary-alpha">{plural(list.length)}</p>
              </div>
              <div className="flex w-full flex-col rounded-lg border border-border-card bg-bg-card px-4">
                {list.map((e) => (
                  <EventRow key={e.id} event={e} pill={false} meta={`${when(e)} · ${e.kind ?? SHORT[e.category] ?? labelOf(e)}`} />
                ))}
              </div>
            </section>
          ))}
          {loadMore(false)}
        </div>
      </div>

      {/* ---------- Desktop (lg+) ---------- */}
      <div className="hidden w-[1040px] max-w-[calc(100%-48px)] flex-col gap-8 pt-12 pb-20 lg:flex">
        <header className="flex w-full flex-col items-start gap-2">
          <p className="label-xs text-brand-content">THE CITY, REMEMBERED</p>
          <h1 className="display-title text-text-primary">Past events</h1>
          <p className="body-lg text-text-secondary">Look back at what happened in Izhevsk and find the venues and communities that keep the city moving.</p>
        </header>

        <div className="flex w-full flex-wrap items-center gap-2">
          <label className="flex w-[260px] items-center gap-[var(--space-6)] rounded-md border border-component-input-border bg-component-input-bg px-[var(--inset-input-sm-x)] py-[var(--inset-input-sm-y)] focus-within:border-border-active">
            <Icon name="search-14" size={14} className="text-text-tertiary-alpha" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search past events"
              aria-label="Search past events"
              className="min-w-0 flex-1 bg-transparent text-[length:var(--font-size-sm)] leading-none text-text-primary outline-none placeholder:text-text-placeholder"
            />
          </label>
          {chips(true)}
        </div>

        {groups.length === 0 && empty}
        {shown.map(([k, list]) => (
          <section key={k} className="flex w-full flex-col gap-4">
            <div className="flex w-full items-baseline gap-3">
              <h2 className="heading-xl text-text-primary">{monthName(k)}</h2>
              <span className="body-md text-text-tertiary-alpha">{plural(list.length)}</span>
            </div>
            <div className="grid w-full grid-cols-2 gap-5">
              {list.map((e) => <ArchiveCard key={e.id} event={e} />)}
            </div>
          </section>
        ))}
        {loadMore(true)}
      </div>
    </Page>
  )
}

// Figma "Event card" (117:107), archive variant: 18px title, "Ended" + category
// pills, 96px cover, 16px radius.
function ArchiveCard({ event }) {
  return (
    <Link
      to={`/events/${event.id}`}
      className="flex min-w-0 items-start gap-4 rounded-lg border border-border-card bg-bg-card py-3 pr-3 pl-4 drop-shadow-[0px_1px_2px_rgba(0,0,0,0.1)] transition-[border-color] hover:border-border-divider focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-active"
    >
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="body-md text-text-tertiary-alpha">{when(event)}</span>
        <h3 className="w-full truncate heading-md text-text-primary">{event.title}</h3>
        <div className="flex flex-col items-start gap-[2px] pt-1 body-md text-text-tertiary-alpha">
          <span className="flex items-center gap-[6px]"><Avatar size={16} />By {event.host}</span>
          <span className="flex items-center gap-[6px]"><Icon name="pin" size={16} />{event.location}</span>
        </div>
        <div className="flex flex-wrap items-start gap-[6px] pt-2">
          <Pill>Ended</Pill>
          <Pill>{labelOf(event)}</Pill>
        </div>
      </div>
      <EventCover cover={event.cover} className="size-24" />
    </Link>
  )
}
