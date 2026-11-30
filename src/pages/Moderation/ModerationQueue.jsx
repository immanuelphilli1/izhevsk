import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import SubmissionCard from './SubmissionCard.jsx'
import { BackButton, StatusTabs } from './parts.jsx'

// Figma "Moderation — Desktop" (133:1533) and "Moderation — Mobile" (163:4172).
// Pending = events.filter(status === 'pending'), newest submission first.
// Approve/reject go through setStatus(); approved events then show up on the
// landing page and calendar on their own.

const TITLE = 'Review queue'
const INTRO = 'Approve listings that are complete, local and accurate. Rejections send the organiser your note.'

const EMPTY = {
  pending: { title: 'All caught up', text: 'No listings are waiting for review. New submissions from “Add event” will appear here.' },
  approved: { title: 'Nothing approved yet', text: 'Listings you approve go live on the events page and show up here.' },
  rejected: { title: 'No rejected listings', text: 'Listings you reject are kept here with the note you sent the organiser.' },
}

const byDate = (a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
const bySubmitted = (a, b) => (Date.parse(b.submittedAt) || 0) - (Date.parse(a.submittedAt) || 0)

export default function ModerationQueue() {
  const { events, setStatus } = useStore()
  const [tab, setTab] = useState('pending')
  // One open panel at a time: { id, kind: 'reject' | 'preview' }
  const [panel, setPanel] = useState(null)
  const [notice, setNotice] = useState(null)
  // The notice renders in both the mobile and desktop trees; focus the visible one.
  const noticeRefs = useRef(new Set())
  const [now, setNow] = useState(() => Date.now())

  // Keep "Submitted N minutes ago" fresh.
  useEffect(() => {
    const t = setInterval(() => { setNow(Date.now()) }, 60000)
    return () => { clearInterval(t) }
  }, [])

  useEffect(() => {
    if (!notice) return
    for (const el of noticeRefs.current) if (el.offsetParent !== null) el.focus()
  }, [notice])

  const lists = useMemo(() => ({
    pending: events.filter((e) => e.status === 'pending').sort(bySubmitted),
    approved: events.filter((e) => e.status === 'approved').sort(byDate),
    rejected: events.filter((e) => e.status === 'rejected').sort(bySubmitted),
  }), [events])

  const list = lists[tab]
  const counts = { pending: lists.pending.length, approved: lists.approved.length, rejected: lists.rejected.length }
  const desktopTabs = [
    { id: 'pending', label: `Pending · ${counts.pending}` },
    { id: 'approved', label: `Approved · ${counts.approved}` },
    { id: 'rejected', label: `Rejected · ${counts.rejected}` },
  ]
  // Mobile has room for the count on the selected segment only ("Pending 3").
  const mobileTabs = desktopTabs.map((t) => ({
    id: t.id,
    label: t.id === tab ? `${t.id[0].toUpperCase()}${t.id.slice(1)} ${counts[t.id]}` : `${t.id[0].toUpperCase()}${t.id.slice(1)}`,
  }))

  const changeTab = (t) => { setTab(t); setPanel(null) }

  const decide = (e, status, note) => {
    const prev = { status: e.status, note: e.moderationNote }
    setStatus(e.id, status, note)
    setPanel(null)
    setNotice({ id: e.id, title: e.title, status, prev })
  }
  const undo = () => {
    if (!notice) return
    setStatus(notice.id, notice.prev.status, notice.prev.note)
    setNotice(null)
  }

  const cardProps = (e) => ({
    event: e,
    now,
    panel: panel?.id === e.id ? panel.kind : null,
    onPanel: (kind) => setPanel(kind ? { id: e.id, kind } : null),
    onApprove: (ev) => decide(ev, 'approved'),
    onReject: (ev, note) => decide(ev, 'rejected', note),
  })

  const noticeBar = notice && (
    <div
      ref={(el) => {
        if (!el) return undefined
        noticeRefs.current.add(el)
        return () => { noticeRefs.current.delete(el) }
      }}
      tabIndex={-1}
      role="status"
      className={`flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-card py-3 pr-3 pl-4 outline-none ${
        notice.status === 'approved' ? 'bg-success-pale text-success-content' : 'bg-error-pale text-error-content'
      }`}
    >
      <Icon name={notice.status === 'approved' ? 'check-14' : 'shield'} size={16} />
      <p className="min-w-0 flex-1 body-sm">
        {notice.status === 'approved'
          ? <>“{notice.title}” is approved and now live on the events page.</>
          : <>“{notice.title}” was rejected. The organiser will get your note.</>}
      </p>
      <div className="flex items-center gap-3 label-sm">
        {notice.status === 'approved' && (
          <Link to={`/events/${notice.id}`} className="underline-offset-2 hover:underline">View</Link>
        )}
        <button type="button" onClick={undo} className="cursor-pointer underline-offset-2 hover:underline">Undo</button>
        <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss" className="cursor-pointer px-1 text-[18px] leading-none opacity-70 hover:opacity-100">×</button>
      </div>
    </div>
  )

  const empty = (
    <div className="flex w-full flex-col items-center gap-3 rounded-squircle-lg border border-border-card bg-bg-card px-6 py-12 text-center shadow-xs">
      <span className="flex size-14 items-center justify-center rounded-full bg-fill-subtle">
        <Icon name={tab === 'pending' ? 'check-14' : tab === 'approved' ? 'ticket' : 'shield'} size={24} className="text-text-secondary-alpha" />
      </span>
      <h2 className="heading-md text-text-primary">{EMPTY[tab].title}</h2>
      <p className="max-w-[420px] body-md text-text-tertiary-alpha">{EMPTY[tab].text}</p>
      <div className="flex flex-wrap justify-center gap-2 pt-1">
        <Button variant="light" size="sm" to="/">Back to events</Button>
        {tab === 'pending' && <Button variant="light" size="sm" icon="plus-14" to="/add-event">Add event</Button>}
      </div>
    </div>
  )

  return (
    <Page>
      {/* Mobile */}
      <MobileTopBar kind="detail" left={<BackButton />} />
      <div className="flex w-full flex-col items-start gap-4 px-4 pt-1 pb-7 lg:hidden">
        <header className="flex w-full flex-col items-start gap-[6px]">
          <p className="label-xs text-text-tertiary-alpha">MODERATOR AREA</p>
          <h1 className="heading-xl text-text-primary">{TITLE}</h1>
          <p className="body-sm text-text-secondary">{INTRO}</p>
        </header>
        <StatusTabs idPrefix="mod-m" tabs={mobileTabs} value={tab} onChange={changeTab} className="w-full" />
        {noticeBar}
        <section id="mod-m-panel" role="tabpanel" aria-labelledby={`mod-m-tab-${tab}`} className="flex w-full flex-col gap-4">
          {list.length === 0 ? empty : list.map((e) => <SubmissionCard key={e.id} mobile {...cardProps(e)} />)}
        </section>
      </div>

      {/* Desktop */}
      <div className="hidden w-[960px] max-w-[calc(100%-48px)] flex-col items-start gap-7 pt-12 pb-20 lg:flex">
        <header className="flex w-full flex-col items-start gap-2">
          <p className="label-xs text-brand-content">MODERATOR AREA</p>
          <h1 className="display-title text-text-primary">{TITLE}</h1>
          <p className="body-lg text-text-secondary">{INTRO}</p>
        </header>
        <StatusTabs idPrefix="mod-d" tabs={desktopTabs} value={tab} onChange={changeTab} className="w-[448px] max-w-full" />
        {noticeBar}
        <section id="mod-d-panel" role="tabpanel" aria-labelledby={`mod-d-tab-${tab}`} className="flex w-full flex-col gap-7">
          {list.length === 0 ? empty : list.map((e) => <SubmissionCard key={e.id} {...cardProps(e)} />)}
        </section>
      </div>
    </Page>
  )
}
