import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Button, { IconButton } from '../../components/ui/Button.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { TODAY, parseDate, shortDate, weekdayOf } from '../../data/events.js'
import EventRow from './EventRow.jsx'

// Figma: "Calendar — Desktop" (130:879) and "Calendar — Mobile" (162:3218).

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WD_DESKTOP = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const WD_MOBILE = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const PANEL_ROWS = 3

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const addDays = (isoDate, n) => { const d = parseDate(isoDate); d.setDate(d.getDate() + n); return iso(d) }
const monthOf = (isoDate) => { const d = parseDate(isoDate); return { y: d.getFullYear(), m: d.getMonth() } }
const plural = (n) => `${n} event${n === 1 ? '' : 's'}`

// Mock forecast shown next to the mobile day title ("3 events · −4° light snow").
const WEATHER = ['−4° light snow', '−7° clear', '−2° cloudy', '−9° frosty', '0° sleet', '−5° snow showers', '−3° overcast']
// Index 0 lands on TODAY, as in the design.
const weatherFor = (isoDate) => {
  const days = Math.round((parseDate(isoDate) - parseDate(TODAY)) / 86_400_000)
  return WEATHER[((days % WEATHER.length) + WEATHER.length) % WEATHER.length]
}

// Monday-first weeks covering the whole month, padded with the neighbouring months' days.
function monthGrid(y, m) {
  const first = new Date(y, m, 1)
  const last = new Date(y, m + 1, 0)
  const lead = (first.getDay() + 6) % 7
  const trail = 6 - ((last.getDay() + 6) % 7)
  const start = iso(new Date(y, m, 1 - lead))
  const total = lead + last.getDate() + trail
  const days = Array.from({ length: total }, (_, i) => {
    const d = addDays(start, i)
    return { iso: d, day: parseDate(d).getDate(), inMonth: parseDate(d).getMonth() === m }
  })
  return Array.from({ length: total / 7 }, (_, w) => days.slice(w * 7, w * 7 + 7))
}

export default function Calendar() {
  const { events } = useStore()
  const navigate = useNavigate()
  const [view, setView] = useState(() => monthOf(TODAY))
  const [selected, setSelected] = useState(TODAY)
  const [expanded, setExpanded] = useState(false)

  const byDate = useMemo(() => {
    const map = new Map()
    const list = events
      .filter((e) => e.status === 'approved')
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    for (const e of list) {
      if (!map.has(e.date)) map.set(e.date, [])
      map.get(e.date).push(e)
    }
    return map
  }, [events])

  const weeks = useMemo(() => monthGrid(view.y, view.m), [view])
  const monthLabel = `${MONTHS[view.m]} ${view.y}`
  const dayEvents = byDate.get(selected) ?? []

  const shiftMonth = (n) => setView(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() } })
  const goToday = () => { setView(monthOf(TODAY)); setSelected(TODAY); setExpanded(false) }
  const select = (d) => {
    setSelected(d)
    setExpanded(false)
    const target = monthOf(d)
    if (target.y !== view.y || target.m !== view.m) setView(target)
  }

  const sel = parseDate(selected)
  const panelTitle =
    selected === TODAY ? 'Today in the city'
      : selected === addDays(TODAY, 1) ? 'Tomorrow in the city'
        : selected < TODAY ? 'Earlier in the city'
          : `${weekdayOf(selected)} in the city`
  const panelKicker = `${weekdayOf(selected)} · ${shortDate(selected)}`.toUpperCase()
  const mobileTitle = `${weekdayOf(selected)}, ${sel.getDate()} ${MONTHS[sel.getMonth()]}`
  const shownRows = expanded ? dayEvents : dayEvents.slice(0, PANEL_ROWS)

  const dayLabel = (d) => {
    const n = byDate.get(d.iso)?.length ?? 0
    const p = parseDate(d.iso)
    return `${weekdayOf(d.iso)}, ${p.getDate()} ${MONTHS[p.getMonth()]} ${p.getFullYear()}${d.iso === TODAY ? ', today' : ''}${n ? `, ${plural(n)}` : ''}`
  }

  const monthNav = (titleClass) => (
    <>
      <h2 className={`min-w-0 flex-1 text-text-primary ${titleClass}`} aria-live="polite">{monthLabel}</h2>
      <Button variant="light" size="sm" onClick={goToday}>Today</Button>
      <IconButton size="sm" icon="chevron-left" label="Previous month" onClick={() => shiftMonth(-1)} />
      <IconButton size="sm" icon="chevron-right" label="Next month" onClick={() => shiftMonth(1)} />
    </>
  )

  const emptyDay = <p className="w-full py-3 body-sm text-text-tertiary-alpha">No events on this day yet.</p>

  return (
    <Page>
      {/* ---------- Mobile (< lg) ---------- */}
      <div className="flex w-full flex-col lg:hidden">
        <MobileTopBar kind="home" onSearch={() => navigate('/')} />
        <div className="flex w-full flex-col gap-5 px-4 pt-2 pb-7">
          <header className="flex w-full flex-col items-start gap-[6px]">
            <p className="label-xs text-text-tertiary-alpha">PLAN A DAY OUT</p>
            <h1 className="heading-xl text-text-primary">City events calendar</h1>
            <p className="body-sm text-text-secondary">Every event this month. Pick a day to see what’s on.</p>
          </header>

          <section aria-label="Month" className="flex w-full flex-col gap-[6px] rounded-lg border border-border-card bg-bg-card p-3">
            <div className="flex w-full items-center gap-[6px] pl-1">{monthNav('heading-sm')}</div>
            <div className="flex w-full items-start justify-between" aria-hidden>
              {WD_MOBILE.map((w) => (
                <span key={w} className="flex w-10 justify-center py-1 label-xs text-text-tertiary-alpha">{w}</span>
              ))}
            </div>
            {weeks.map((week) => (
              <div key={week[0].iso} className="flex w-full items-start justify-between">
                {week.map((d) => (
                  <PickerDay
                    key={d.iso}
                    day={d}
                    hasEvents={byDate.has(d.iso)}
                    selected={selected === d.iso}
                    today={d.iso === TODAY}
                    label={dayLabel(d)}
                    onClick={() => select(d.iso)}
                  />
                ))}
              </div>
            ))}
          </section>

          <div className="flex w-full flex-col gap-1">
            <h2 className="truncate heading-lg text-text-primary">{mobileTitle}</h2>
            <p className="body-sm text-text-tertiary-alpha">{plural(dayEvents.length)} · {weatherFor(selected)}</p>
          </div>

          <div className="flex w-full flex-col rounded-lg border border-border-card bg-bg-card px-4">
            {dayEvents.length === 0 ? emptyDay : dayEvents.map((e) => (
              <EventRow key={e.id} event={e} meta={`${e.time} · ${e.location}`} />
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Desktop (lg+) ---------- */}
      <div className="hidden w-[1040px] max-w-[calc(100%-48px)] flex-col gap-8 pt-12 pb-20 lg:flex">
        <header className="flex w-full flex-col items-start gap-2">
          <p className="label-xs text-brand-content">PLAN A DAY OUT</p>
          <h1 className="display-title text-text-primary">City events calendar</h1>
          <p className="body-lg text-text-secondary">Every event this month, all in one place. Pick a day to narrow the list.</p>
        </header>

        <div className="flex w-full items-start gap-6">
          <section aria-label="Month" className="flex min-w-0 flex-1 flex-col gap-3 rounded-squircle-lg border border-border-card bg-bg-card p-5 shadow-xs">
            <div className="flex w-full items-center gap-2">{monthNav('heading-lg')}</div>
            <div className="flex w-full items-start gap-2 label-xs text-text-tertiary-alpha" aria-hidden>
              {WD_DESKTOP.map((w) => <span key={w} className="min-w-0 flex-1">{w}</span>)}
            </div>
            {weeks.map((week) => (
              <div key={week[0].iso} className="flex w-full items-start gap-2">
                {week.map((d) => (
                  <CalendarCell
                    key={d.iso}
                    day={d}
                    hasEvents={byDate.has(d.iso)}
                    selected={selected === d.iso}
                    today={d.iso === TODAY}
                    label={dayLabel(d)}
                    onClick={() => select(d.iso)}
                  />
                ))}
              </div>
            ))}
            <div className="flex items-center gap-[6px]">
              <span aria-hidden className="size-[6px] rounded-full bg-brand-content" />
              <span className="body-xs text-text-tertiary-alpha">Has events</span>
            </div>
          </section>

          <section aria-live="polite" className="flex w-[360px] shrink-0 flex-col gap-4 rounded-squircle-lg border border-border-card bg-bg-card p-5 shadow-xs">
            <div className="flex w-full flex-col items-start gap-1">
              <p className="label-xs text-brand-content">{panelKicker}</p>
              <h2 className="heading-lg text-text-primary">{panelTitle}</h2>
            </div>
            <div className="flex w-full flex-col">
              {dayEvents.length === 0 ? emptyDay : shownRows.map((e, i) => (
                <EventRow key={e.id} event={e} meta={`${e.time} · ${e.location}`} className={i > 0 ? 'border-t border-border-divider' : ''} />
              ))}
            </div>
            {dayEvents.length > PANEL_ROWS && (
              <Button
                className="w-full"
                iconRight={expanded ? undefined : 'arrow-right'}
                aria-expanded={expanded}
                onClick={() => setExpanded((x) => !x)}
              >
                {expanded ? 'Show fewer' : `View all ${dayEvents.length} events`}
              </Button>
            )}
          </section>
        </div>
      </div>
    </Page>
  )
}

// Figma "Calendar cell" (128:26): Default / Muted (other month) / Today (cranberry tint) / Selected (inverted).
function CalendarCell({ day, hasEvents, selected, today, label, onClick }) {
  const state = selected && !today ? 'selected' : today ? 'today' : day.inMonth ? 'default' : 'muted'
  const box = {
    default: 'border-border-divider bg-bg-card hover:border-border-primary',
    muted: 'border-bg-page bg-bg-page hover:border-border-divider',
    today: 'border-brand-content bg-brand-faint',
    selected: 'border-bg-inverse bg-bg-inverse',
  }[state]
  const text = { default: 'text-text-primary', muted: 'text-text-quaternary', today: 'text-brand-content', selected: 'text-text-on-inverse' }[state]
  const dot = { default: 'bg-brand-content', muted: 'bg-text-quaternary', today: 'bg-brand-content', selected: 'bg-text-on-inverse' }[state]
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
      className={`flex h-16 min-w-0 flex-1 cursor-pointer flex-col items-start gap-[6px] rounded-card border px-[10px] py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-active ${box}`}
    >
      <span className={`label-md ${text}`}>{day.day}</span>
      <span aria-hidden className={`size-[6px] rounded-full ${hasEvents ? dot : 'bg-transparent'}`} />
    </button>
  )
}

// Figma "Picker day" (155:590): 40×40 mobile day. Selected = inverse fill, Today = brand ring.
function PickerDay({ day, hasEvents, selected, today, label, onClick }) {
  const cls = selected
    ? 'bg-bg-inverse label-sm text-text-on-inverse'
    : today
      ? 'border border-brand-content body-sm text-brand-content'
      : day.inMonth
        ? 'body-sm text-text-primary hover:bg-fill-subtle'
        : 'body-sm text-text-quaternary hover:bg-fill-subtle'
  // Muted days carry no dot on mobile (Figma "Picker day" Muted variant).
  const dot = !hasEvents || (!day.inMonth && !selected) ? 'bg-transparent' : selected ? 'bg-text-on-inverse' : 'bg-brand-content'
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
      className={`flex size-10 shrink-0 cursor-pointer flex-col items-center justify-center gap-[2px] rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-active ${cls}`}
    >
      {day.day}
      <span aria-hidden className={`size-1 rounded-full ${dot}`} />
    </button>
  )
}
