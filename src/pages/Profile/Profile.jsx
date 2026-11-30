import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Button from '../../components/ui/Button.jsx'
import Pill from '../../components/ui/Pill.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import { TODAY, formatPrice, parseDate } from '../../data/events.js'
import {
  EditProfileForm, EventRow, InfoBanner, ProfileAvatar, Segmented, SettingPicker, StatusPill, ToggleRow,
} from './parts.jsx'

// Figma "Profile — Mobile" (165:4615, dark 165:4836). There is no desktop
// frame: the lg+ layout reuses the same sections in a 1040px column with a
// 340px settings sidebar, following the other desktop pages.

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const TOMORROW = (() => {
  const d = parseDate(TODAY)
  d.setDate(d.getDate() + 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})()
function dayLabel(iso) {
  if (iso === TODAY) return 'Today'
  if (iso === TOMORROW) return 'Tomorrow'
  const d = parseDate(iso)
  return `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`
}
const venueOf = (e) => (e.location || e.district || '').split(',')[0]
const meta = (...parts) => parts.filter(Boolean).join(' · ')
const byDate = (a, b) => (a.event.date + a.event.time).localeCompare(b.event.date + b.event.time)
// Checkout stores `tier` as order lines [{ id, name, price, quantity }];
// older/demo tickets may carry a plain tier id string.
const tierLabel = (t) => {
  if (Array.isArray(t)) return t.map((l) => `${l.name} ×${l.quantity}`).join(', ') || 'Standard'
  if (typeof t === 'string' && t) return t[0].toUpperCase() + t.slice(1)
  return 'Standard'
}

const LANGUAGES = [{ value: 'en', label: 'English' }, { value: 'ru', label: 'Русский' }]
const CITIES = ['Izhevsk', 'Sarapul', 'Votkinsk', 'Glazov'].map((c) => ({ value: c, label: c }))
const THEMES = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'monitor' },
]

const SECTION = {
  going: { title: 'Your tickets', empty: 'No tickets yet. Events you buy tickets for or join will show up here.', cta: ['Browse events', '/'] },
  hosting: { title: 'Your events', empty: 'You haven’t submitted any events yet.', cta: ['Add event', '/add-event'] },
  saved: { title: 'Saved events', empty: 'Nothing saved yet. Save events to find them here later.', cta: ['Browse events', '/'] },
}

// Names the user had before renaming in this session. Submissions are keyed
// by `submittedBy` (a name), so keep showing them after an edit.
const previousNames = new Set()

// Appearance: Light / Dark / System, handled app-wide by ThemeContext.
function useAppearance() {
  const { mode, setMode } = useTheme()
  return [mode, setMode]
}

export default function Profile() {
  const { events, tickets, saved, user, getEvent, updateUser } = useStore()
  const navigate = useNavigate()
  const listRefs = useRef([])

  const [tab, setTab] = useState('going')
  const [editing, setEditing] = useState(false)
  const [language, setLanguage] = useState('en')
  const [city, setCity] = useState('Izhevsk')
  const [reminders, setReminders] = useState(true)
  const [sounds, setSounds] = useState(true)
  const [appearance, setAppearance] = useAppearance()

  const going = useMemo(() => {
    const ticketed = new Set()
    const rows = []
    for (const t of tickets) {
      const e = getEvent(t.eventId)
      if (!e) continue
      ticketed.add(e.id)
      rows.push({
        key: t.id, to: `/tickets/${t.id}`, event: e,
        meta: meta(dayLabel(e.date), e.time, venueOf(e), Array.isArray(t.tier) ? tierLabel(t.tier) : `${tierLabel(t.tier)} ×${t.quantity}`),
      })
    }
    for (const e of events) {
      if (!e.going || ticketed.has(e.id)) continue
      rows.push({
        key: e.id, to: `/events/${e.id}`, event: e,
        meta: meta(dayLabel(e.date), e.time, e.waitlist ? 'Waitlist' : venueOf(e)),
      })
    }
    return rows.sort(byDate)
  }, [tickets, events, getEvent])

  const hosting = useMemo(
    () => events
      .filter((e) => e.submittedBy === user.name || previousNames.has(e.submittedBy))
      .sort((a, b) => (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''))
      .map((e) => ({
        key: e.id, to: `/events/${e.id}`, event: e,
        meta: meta(dayLabel(e.date), e.time, venueOf(e)),
        pill: <StatusPill status={e.status} />,
      })),
    [events, user.name],
  )

  const savedRows = useMemo(
    () => events
      .filter((e) => saved.has(e.id))
      .map((e) => ({
        key: e.id, to: `/events/${e.id}`, event: e,
        meta: meta(dayLabel(e.date), e.time, venueOf(e)),
        pill: e.price === 0 ? <Pill tone="green">Free</Pill> : <Pill>{formatPrice(e.price)}</Pill>,
      }))
      .sort(byDate),
    [events, saved],
  )

  const lists = { going, hosting, saved: savedRows }
  const rows = lists[tab]
  const inReview = hosting.find((r) => r.event.status === 'pending')?.event

  const tabs = [
    { value: 'going', label: 'Going', count: going.length },
    { value: 'hosting', label: 'Hosting', count: hosting.length },
    { value: 'saved', label: 'Saved', count: savedRows.length },
  ]

  const showInReview = () => {
    setTab('hosting')
    const el = listRefs.current.find((n) => n && n.offsetParent !== null)
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  }

  const saveProfile = (patch) => {
    if (patch.name !== user.name) previousNames.add(user.name)
    updateUser(patch)
    setEditing(false)
  }

  const signOut = () => {
    setEditing(false)
    navigate('/')
  }

  // ---------- Sections (shared by the mobile and desktop layouts) ----------

  const me = (level) =>
    editing ? (
      <EditProfileForm user={user} onSave={saveProfile} onCancel={() => setEditing(false)} />
    ) : (
      <div className="flex w-full items-center gap-[14px]">
        <ProfileAvatar initials={user.initials} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[2px]">
          {level === 1
            ? <h1 className="w-full truncate heading-lg text-text-primary">{user.name}</h1>
            : <h2 className="w-full truncate heading-lg text-text-primary">{user.name}</h2>}
          <p className="w-full body-sm break-words text-text-tertiary-alpha">
            {user.email} · {CITIES.find((c) => c.value === city)?.label}
          </p>
        </div>
        <Button variant="light" size="sm" onClick={() => setEditing(true)} aria-label="Edit profile">Edit</Button>
      </div>
    )

  const segments = (idx) => (
    <Segmented role="tablist" label="Your events" idPrefix={`profile-${idx}`} options={tabs} value={tab} onChange={setTab} />
  )

  const list = (idx) => {
    const s = SECTION[tab]
    return (
      <section
        ref={(n) => { listRefs.current[idx] = n }}
        id={`profile-${idx}-panel`}
        role="tabpanel"
        aria-labelledby={`profile-${idx}-tab-${tab}`}
        className="flex w-full scroll-mt-4 flex-col items-start gap-[10px]"
      >
        <h2 className="heading-sm text-text-primary">{s.title}</h2>
        <div className="flex w-full flex-col items-start overflow-clip rounded-lg border border-border-card bg-bg-card">
          {rows.length === 0 ? (
            <div className="flex w-full flex-col items-center gap-3 px-4 py-6 text-center">
              <p className="body-md text-text-tertiary-alpha">{s.empty}</p>
              <Button variant="light" size="sm" to={s.cta[1]}>{s.cta[0]}</Button>
            </div>
          ) : (
            rows.map((r) => (
              <EventRow key={r.key} to={r.to} cover={r.event.cover} title={r.event.title} meta={r.meta} pill={r.pill} />
            ))
          )}
        </div>
      </section>
    )
  }

  const banner = () =>
    inReview && (
      <InfoBanner
        title={`${inReview.title} is in review`}
        body="You’ll get an SMS when a moderator approves it."
        actionLabel="View"
        onAction={showInReview}
      />
    )

  const settings = () => (
    <section className="flex w-full flex-col items-start gap-[10px]">
      <h2 className="heading-sm text-text-primary">Settings</h2>
      <div className="flex w-full flex-col items-start overflow-clip rounded-lg border border-border-card bg-bg-card py-1">
        <SettingPicker label="Language" value={language} options={LANGUAGES} onChange={setLanguage} />
        <SettingPicker label="City" value={city} options={CITIES} onChange={setCity} />
        <ToggleRow
          title="Event reminders"
          description="A push 2 hours before events you’re going to"
          checked={reminders}
          onChange={setReminders}
        />
        <ToggleRow title="Sounds" description="Chat and check-in sounds" checked={sounds} onChange={setSounds} />
        <div className="flex w-full flex-col items-start gap-2 px-4 py-3">
          <p className="label-md text-text-primary">Appearance</p>
          <Segmented label="Appearance" options={THEMES} value={appearance} onChange={setAppearance} />
        </div>
      </div>
    </section>
  )

  const footerActions = () => (
    <div className="flex w-full flex-col gap-6">
      <Link
        to="/moderation"
        className="flex w-full items-center justify-center gap-[var(--space-6)] rounded-md px-[var(--inset-input-x)] py-[var(--inset-input-y)] button-md text-component-button-light-fg transition-colors hover:bg-component-button-light-bg"
      >
        Moderator area
      </Link>
      <button
        type="button"
        onClick={signOut}
        className="flex w-full cursor-pointer items-center justify-center gap-[var(--space-6)] rounded-md px-[var(--inset-input-x)] py-[var(--inset-input-y)] button-md text-error-content transition-colors hover:bg-component-button-light-bg"
      >
        Sign out
      </button>
    </div>
  )

  return (
    <Page>
      {/* ---------- Mobile (< lg) ---------- */}
      <div className="flex w-full flex-col lg:hidden">
        <MobileTopBar kind="home" onSearch={() => navigate('/')} />
        <div className="flex w-full flex-col items-start gap-6 px-4 pt-2 pb-7">
          {me(1)}
          {segments(0)}
          {list(0)}
          {banner()}
          {settings()}
          {footerActions()}
        </div>
      </div>

      {/* ---------- Desktop (lg+) — derived from the mobile frame ---------- */}
      <div className="hidden w-[1040px] max-w-[calc(100%-48px)] flex-col gap-8 pt-10 pb-20 lg:flex">
        <h1 className="display-title text-text-primary">Profile</h1>
        <div className="grid w-full grid-cols-[340px_minmax(0,1fr)] items-start gap-10">
          <aside aria-label="Account" className="flex w-full flex-col gap-6">
            <div className={editing ? '' : 'w-full rounded-squircle-lg border border-border-card bg-bg-card p-5 drop-shadow-[0px_1px_2px_rgba(0,0,0,0.1)]'}>
              {me(2)}
            </div>
            {settings()}
            {footerActions()}
          </aside>
          <div className="flex min-w-0 flex-col gap-6">
            {segments(1)}
            {banner()}
            {list(1)}
          </div>
        </div>
      </div>
    </Page>
  )
}
