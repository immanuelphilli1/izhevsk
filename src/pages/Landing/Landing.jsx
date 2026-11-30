import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Button, { IconButton } from '../../components/ui/Button.jsx'
import CategoryChip from '../../components/ui/CategoryChip.jsx'
import DayChip from '../../components/ui/DayChip.jsx'
import EventCard from '../../components/ui/EventCard.jsx'
import PickerRow from '../../components/ui/PickerRow.jsx'
import { TimelineDay, TimelineDate } from '../../components/ui/Timeline.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { CATEGORIES, DISTRICTS, TODAY, parseDate, shortDate, weekdayOf } from '../../data/events.js'
import Hero from './Hero.jsx'

// Figma: "Discovery — Desktop" (142:6495) and "Discovery — Mobile" (144:2627).

const QUICK = [
  { id: 'tonight', label: 'Tonight', icon: 'moon' },
  { id: 'weekend', label: 'This weekend', icon: 'calendar-dot' },
  { id: 'free', label: 'Free', icon: 'gift' },
  { id: 'concerts', label: 'Concerts', icon: 'stars' },
  { id: 'kids', label: 'Kids & family', icon: 'heart' },
  { id: 'sports', label: 'Sports', icon: 'explore' },
  { id: 'exhibitions', label: 'Exhibitions', icon: 'palette' },
]
const MOBILE_QUICK = ['tonight', 'weekend', 'free', 'concerts', 'kids'].map((id) => QUICK.find((q) => q.id === id))

const WHEN = [
  { value: 'any', label: 'Any date' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'weekend', label: 'This weekend' },
]
const DISTRICT_OPTS = [{ value: 'all', label: 'Whole city' }, ...DISTRICTS.map((d) => ({ value: d, label: d }))]
const PRICE = [
  { value: 'any', label: 'Any' },
  { value: 'free', label: 'Free' },
  { value: 'under500', label: 'Under 500 ₽' },
  { value: 'under1000', label: 'Under 1 000 ₽' },
]
const PAGE_SIZE = 4

const WD = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const addDays = (isoDate, n) => { const d = parseDate(isoDate); d.setDate(d.getDate() + n); return iso(d) }
const isWeekend = (isoDate) => [0, 6].includes(parseDate(isoDate).getDay())

function weekRange(start) {
  const a = parseDate(start)
  const b = parseDate(addDays(start, 6))
  return {
    short: `${a.getDate()} ${MON[a.getMonth()]} – ${b.getDate()} ${MON[b.getMonth()]}`,
    long: `${a.getDate()} ${MON[a.getMonth()]} – ${b.getDate()} ${MON[b.getMonth()]} ${b.getFullYear()}`,
  }
}

export default function Landing() {
  const { events } = useStore()
  const navigate = useNavigate()
  const timelineRef = useRef(null)
  const searchRef = useRef(null)

  const [weekStart, setWeekStart] = useState(TODAY)
  const [selectedDay, setSelectedDay] = useState(TODAY)
  const [quick, setQuick] = useState(null)
  const [category, setCategory] = useState('all')
  const [when, setWhen] = useState('any')
  const [district, setDistrict] = useState('all')
  const [price, setPrice] = useState('any')
  const [query, setQuery] = useState('')
  const [visible, setVisible] = useState(PAGE_SIZE)

  // Reset pagination when filters change.
  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [quick, category, when, district, price, query, selectedDay])

  const approved = useMemo(
    () => events.filter((e) => e.status === 'approved' && e.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date)),
    [events],
  )
  const weekEnd = addDays(TODAY, 6)
  const thisWeekCount = approved.filter((e) => e.date <= weekEnd).length

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return approved.filter((e) => {
      if (selectedDay && e.date < selectedDay) return false
      if (quick === 'tonight' && !(e.date === TODAY && e.time >= '17:00')) return false
      if (quick === 'weekend' && !(isWeekend(e.date) && e.date <= addDays(TODAY, 7))) return false
      if (quick === 'free' && e.price !== 0) return false
      if (quick && CATEGORIES.some((c) => c.id === quick) && e.category !== quick) return false
      if (category !== 'all' && e.category !== category) return false
      if (when === 'today' && e.date !== TODAY) return false
      if (when === 'week' && e.date > weekEnd) return false
      if (when === 'weekend' && !(isWeekend(e.date) && e.date <= addDays(TODAY, 7))) return false
      if (district !== 'all' && !e.district.startsWith(district)) return false
      if (price === 'free' && e.price !== 0) return false
      if (price === 'under500' && e.price >= 500) return false
      if (price === 'under1000' && e.price >= 1000) return false
      if (q && !`${e.title} ${e.host} ${e.location}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [approved, selectedDay, quick, category, when, district, price, query, weekEnd])

  const shown = filtered.slice(0, visible)
  const days = useMemo(() => {
    const map = new Map()
    for (const e of shown) {
      if (!map.has(e.date)) map.set(e.date, [])
      map.get(e.date).push(e)
    }
    return [...map.entries()]
  }, [shown])

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(weekStart, i)
    return { iso: d, weekday: WD[parseDate(d).getDay()], day: parseDate(d).getDate(), hasEvents: approved.some((e) => e.date === d) }
  })
  const range = weekRange(weekStart)

  const dayLabel = (d, mobile) => {
    if (d === TODAY) return mobile ? 'Today' : `Today · ${weekdayOf(d)}`
    return weekdayOf(d)
  }

  const resetAll = () => {
    setCategory('all'); setQuick(null); setWhen('any'); setDistrict('all'); setPrice('any'); setQuery('')
  }
  const scrollToTimeline = () => timelineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const toggleQuick = (id) => setQuick((q) => (q === id ? null : id))

  const timeline = (mobile) => (
    <>
      {days.length === 0 && (
        <div className="w-full rounded-lg border border-border-card bg-bg-card p-6 text-center body-md text-text-tertiary-alpha">
          No events match these filters.{' '}
          <button type="button" onClick={resetAll} className="cursor-pointer text-brand-content">Reset filters</button>
        </div>
      )}
      {days.map(([d, list]) =>
        mobile ? (
          <div key={d} className="contents">
            <TimelineDate date={shortDate(d)} weekday={dayLabel(d, true)} />
            {list.map((e) => <EventCard key={e.id} event={e} compact />)}
          </div>
        ) : (
          <TimelineDay key={d} date={shortDate(d)} weekday={dayLabel(d, false)}>
            {list.map((e) => <EventCard key={e.id} event={e} />)}
          </TimelineDay>
        ),
      )}
      {filtered.length > visible && (
        <button
          type="button"
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
          className="flex w-full cursor-pointer items-center justify-center gap-[var(--space-6)] rounded-md bg-component-button-light-bg px-[var(--inset-input-x)] py-[var(--inset-input-y)] button-md text-component-button-light-fg hover:opacity-85"
        >
          Show more events
          <span className="hidden lg:contents"><Icon name="chevron-down" size={16} /></span>
        </button>
      )}
    </>
  )

  return (
    <Page>
      {/* ---------- Mobile (< lg) ---------- */}
      <div className="flex w-full flex-col gap-5 lg:hidden">
        <MobileTopBar kind="home" onSearch={() => searchRef.current?.focus()} />
        <div className="flex w-full flex-col gap-5 px-4">
          <Hero mobile weekLabel={`IZHEVSK · ${range.short.toUpperCase()}`} count={thisWeekCount} onBrowse={scrollToTimeline} onAdd={() => navigate('/add-event')} />

          <div className="flex w-full items-center gap-2">
            <label className="flex min-w-0 flex-1 items-center gap-[var(--space-8)] rounded-full border border-component-input-border bg-component-input-bg px-[var(--inset-input-x)] py-[var(--inset-input-y)] focus-within:border-border-active">
              <Icon name="search" size={16} className="text-text-tertiary-alpha" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events, venues…"
                className="min-w-0 flex-1 bg-transparent input-md text-text-primary outline-none placeholder:text-text-placeholder"
              />
            </label>
            <IconButton icon="filter" label="Filters" onClick={scrollToTimeline} />
          </div>

          <div className="flex items-start gap-3 body-xs text-text-secondary">
            <span className="flex items-center gap-1"><Icon name="gift" size={14} />Free to post</span>
            <span className="flex items-center gap-1"><Icon name="shield" size={14} />Moderated</span>
            <span className="flex items-center gap-1"><Icon name="globe" size={14} />EN · RU</span>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {MOBILE_QUICK.map((q) => (
              <CategoryChip key={q.id} icon={q.icon} selected={quick === q.id} onClick={() => toggleQuick(q.id)}>
                {q.label}
              </CategoryChip>
            ))}
          </div>

          <section className="flex w-full flex-col gap-3">
            <div className="flex w-full items-center">
              <h2 className="min-w-0 flex-1 heading-sm text-text-primary">Your week</h2>
              <span className="body-sm text-text-tertiary-alpha">{range.short}</span>
            </div>
            <div className="no-scrollbar -mx-4 flex gap-[6px] overflow-x-auto px-4">
              {week.map((d) => (
                <DayChip
                  key={d.iso}
                  className="w-11"
                  weekday={d.weekday}
                  day={d.day}
                  hasEvents={d.hasEvents}
                  selected={selectedDay === d.iso}
                  onClick={() => setSelectedDay((s) => (s === d.iso ? TODAY : d.iso))}
                />
              ))}
            </div>
          </section>

          <section ref={timelineRef} className="flex w-full scroll-mt-4 flex-col gap-3">
            <div className="flex w-full items-baseline">
              <h2 className="min-w-0 flex-1 heading-lg text-text-primary">Upcoming events</h2>
              <span className="body-sm text-text-tertiary-alpha">{filtered.length}</span>
            </div>
            {timeline(true)}
          </section>
        </div>
      </div>

      {/* ---------- Desktop (lg+) ---------- */}
      <div className="hidden w-full flex-col items-center lg:flex">
        <div className="relative w-full px-6 pt-2">
          <Hero weekLabel={`IZHEVSK · ${range.short.toUpperCase()}`} count={thisWeekCount} onBrowse={scrollToTimeline} onAdd={() => navigate('/add-event')} />
          <SearchBar
            category={category} setCategory={setCategory}
            district={district} setDistrict={setDistrict}
            when={when} setWhen={setWhen}
            onExplore={scrollToTimeline}
          />
        </div>

        <div className="mt-6 flex items-center gap-5 body-sm text-text-secondary">
          <span className="flex items-center gap-[6px]"><Icon name="gift" size={16} />Free to post</span>
          <span className="flex items-center gap-[6px]"><Icon name="shield" size={16} />Checked by moderators</span>
          <span className="flex items-center gap-[6px]"><Icon name="globe" size={16} />English · Русский</span>
        </div>

        <div className="mt-10 flex w-[1040px] max-w-[calc(100%-48px)] flex-col gap-5">
          <div className="flex items-center gap-3">
            <p className="body-lg text-text-secondary">Showing events in </p>
            <p className="heading-md text-text-primary">Izhevsk</p>
            <Button variant="light" size="sm" icon="locate" onClick={() => setDistrict('all')}>Use my location</Button>
          </div>
          <div className="flex w-full items-start gap-3">
            {QUICK.map((q) => (
              <button
                key={q.id}
                type="button"
                aria-pressed={quick === q.id}
                onClick={() => toggleQuick(q.id)}
                className={`flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-[18px] rounded-lg border p-4 shadow-xs transition-colors ${
                  quick === q.id
                    ? 'border-bg-inverse bg-bg-inverse text-text-on-inverse'
                    : 'border-border-card bg-bg-card text-text-primary hover:border-border-divider'
                }`}
              >
                <Icon name={q.icon} size={20} />
                <span className="label-md whitespace-nowrap">{q.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex w-[1040px] max-w-[calc(100%-48px)] flex-col items-start gap-10 pt-10 pb-20">
          <section className="flex w-full flex-col gap-4 rounded-squircle-lg border border-border-card bg-bg-card p-5 shadow-xs">
            <div className="flex w-full items-center gap-2">
              <h2 className="min-w-0 flex-1 heading-sm text-text-primary">Your week in Izhevsk</h2>
              <span className="body-md text-text-tertiary-alpha">{range.long}</span>
              <IconButton size="sm" icon="chevron-left" label="Previous week" onClick={() => setWeekStart((w) => addDays(w, -7))} />
              <IconButton size="sm" icon="chevron-right" label="Next week" onClick={() => setWeekStart((w) => addDays(w, 7))} />
            </div>
            <div className="flex w-full items-start gap-2">
              {week.map((d) => (
                <DayChip
                  key={d.iso}
                  className="min-w-0 flex-1"
                  weekday={d.weekday}
                  day={d.day}
                  hasEvents={d.hasEvents}
                  selected={selectedDay === d.iso}
                  onClick={() => setSelectedDay((s) => (s === d.iso ? TODAY : d.iso))}
                />
              ))}
            </div>
          </section>

          <div className="flex w-full items-start gap-10">
            <section ref={timelineRef} className="flex min-w-0 flex-1 scroll-mt-6 flex-col items-start gap-5">
              <div className="flex w-full items-baseline gap-3">
                <h2 className="min-w-0 flex-1 heading-xl text-text-primary">Upcoming events</h2>
                <span className="body-md text-text-tertiary-alpha">{filtered.length} events</span>
              </div>
              {timeline(false)}
            </section>

            <aside className="flex w-[340px] shrink-0 flex-col gap-4">
              <div className="flex w-full flex-col gap-3 rounded-lg border border-border-card bg-bg-card p-4">
                <div className="flex w-full items-start">
                  <h3 className="min-w-0 flex-1 heading-sm text-text-primary">Categories</h3>
                  <button type="button" onClick={resetAll} className="cursor-pointer label-sm text-brand-content">Reset</button>
                </div>
                <div className="flex w-full flex-wrap gap-2">
                  <CategoryChip icon="grid" selected={category === 'all'} onClick={() => setCategory('all')}>All</CategoryChip>
                  {CATEGORIES.map((c) => (
                    <CategoryChip key={c.id} icon={c.icon} selected={category === c.id} onClick={() => setCategory(c.id)}>
                      {c.label}
                    </CategoryChip>
                  ))}
                </div>
              </div>

              <div className="flex w-full flex-col overflow-hidden rounded-lg border border-border-card bg-bg-card">
                <PickerRow first icon="calendar" label="When" value={when} options={WHEN} onChange={setWhen} />
                <PickerRow icon="map" label="District" value={district} options={DISTRICT_OPTS} onChange={setDistrict} />
                <PickerRow icon="ticket" label="Price" value={price} options={PRICE} onChange={setPrice} />
              </div>

              <div className="flex w-full flex-col items-start gap-2 rounded-lg bg-brand-faint p-5">
                <p className="heading-sm text-text-primary">Hosting something?</p>
                <p className="body-sm text-text-secondary">Post your event in two minutes. A moderator reviews it before it goes live.</p>
                <Button size="sm" icon="plus" to="/add-event">Add event</Button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </Page>
  )
}

// Figma "Search bar" (142:6519): floating pill overlapping the hero's bottom edge.
function SearchBar({ category, setCategory, district, setDistrict, when, setWhen, onExplore }) {
  const fields = [
    {
      key: 'what', icon: 'grid', caption: 'I’m interested in', value: category, onChange: setCategory,
      options: [{ value: 'all', label: 'All events' }, ...CATEGORIES.map((c) => ({ value: c.id, label: c.label }))],
    },
    {
      key: 'where', icon: 'pin', caption: 'Where', value: district, onChange: setDistrict,
      options: [{ value: 'all', label: 'All of Izhevsk' }, ...DISTRICTS.map((d) => ({ value: d, label: d }))],
    },
    {
      key: 'when', icon: 'calendar', caption: 'When', value: when, onChange: setWhen,
      options: [{ value: 'any', label: 'Anytime' }, ...WHEN.slice(1)],
    },
  ]
  return (
    <div className="relative z-10 mx-auto -mt-8 flex w-[960px] max-w-[calc(100%-48px)] items-center overflow-hidden rounded-full border border-border-divider bg-bg-primary p-2 shadow-lg">
      {fields.map((f, i) => (
        <div key={f.key} className="contents">
          {i > 0 && <span aria-hidden className="h-7 w-px shrink-0 bg-border-divider" />}
          <label className="relative flex min-w-0 flex-1 cursor-pointer items-center gap-[10px] px-[18px]">
            <Icon name={f.icon} size={16} className="text-text-tertiary-alpha" />
            <span className="flex flex-col items-start whitespace-nowrap">
              <span className="label-xs text-text-tertiary-alpha">{f.caption}</span>
              <span className="label-md text-text-primary">{f.options.find((o) => o.value === f.value)?.label}</span>
            </span>
            <select
              aria-label={f.caption}
              value={f.value}
              onChange={(e) => f.onChange(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        </div>
      ))}
      <Button shape="full" onClick={onExplore}>Explore nearby</Button>
    </div>
  )
}
