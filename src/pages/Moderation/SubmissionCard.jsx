import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EventCover from '../../components/ui/EventCover.jsx'
import EventCard from '../../components/ui/EventCard.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { ActionButton, Attr, Tag } from './parts.jsx'
import { STATUS_TAG, categoryText, submittedText, whenText } from './format.js'

// Figma "Submission" card: desktop 133:1616 (row, 96px cover, 132px action
// column) and mobile 163:4221 (stacked, 64px cover, actions in a row).
// The reject form and the preview pane open inside the card.

const REASONS = ['Missing cover image', 'Incomplete details', 'Not in Izhevsk', 'Duplicate listing']

export default function SubmissionCard({ event: e, mobile = false, panel, onPanel, onApprove, onReject, now }) {
  const status = STATUS_TAG[e.status] ?? STATUS_TAG.pending
  const submitted = e.submittedAt ? submittedText(e.submittedAt, now) : null
  const flags = e.flags ?? []
  const hostLine = mobile || !e.contact ? e.host : `${e.host} · ${e.contact}`
  const toggle = (p) => onPanel(panel === p ? null : p)

  const actions = (
    <>
      {e.status !== 'approved' && (
        <ActionButton kind="approve" icon={mobile ? undefined : 'check-14'} className={mobile ? 'min-w-0 flex-1' : 'w-full'} onClick={() => onApprove(e)}>
          Approve
        </ActionButton>
      )}
      {e.status !== 'rejected' && (
        <ActionButton
          kind="reject"
          className={mobile ? 'min-w-0 flex-1' : 'w-full'}
          aria-expanded={panel === 'reject'}
          onClick={() => toggle('reject')}
        >
          Reject
        </ActionButton>
      )}
      <ActionButton
        kind="light"
        className={mobile ? 'min-w-0 flex-1' : 'w-full'}
        aria-expanded={panel === 'preview'}
        onClick={() => toggle('preview')}
      >
        {mobile ? 'Edit' : 'Edit & preview'}
      </ActionButton>
    </>
  )

  const note = e.status === 'rejected' && e.moderationNote && (
    <p className="body-xs text-text-secondary-alpha">
      <span className="text-error-content">Note to organiser:</span> {e.moderationNote}
    </p>
  )

  const extra = panel === 'reject'
    ? <RejectForm event={e} mobile={mobile} onCancel={() => onPanel(null)} onSubmit={(n) => onReject(e, n)} />
    : panel === 'preview'
      ? <Preview event={e} mobile={mobile} />
      : null

  if (mobile) {
    return (
      <article aria-label={e.title} className="flex w-full flex-col items-start gap-3 rounded-lg border border-border-card bg-bg-card p-[14px]">
        <div className="flex w-full items-start gap-3">
          <EventCover cover={e.cover} className="size-16" />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px]">
            <div className="flex w-full flex-wrap items-start gap-[6px]">
              {e.status !== 'pending' && <Tag tone={status.tone}>{status.label}</Tag>}
              <Tag>{categoryText(e)}</Tag>
              {flags.map((f) => <Tag key={f} tone="orange" dot>{f}</Tag>)}
            </div>
            <h3 className="w-full heading-sm text-text-primary">{e.title}</h3>
          </div>
        </div>
        <div className="flex w-full flex-col items-start gap-[6px] body-md text-text-tertiary-alpha">
          <Attr icon="calendar">{whenText(e)}</Attr>
          {e.location && <Attr icon="pin">{e.location}</Attr>}
          {e.host && <Attr icon="user-check">{hostLine}</Attr>}
          {submitted && <p className="body-xs">{submitted}</p>}
          {note}
        </div>
        <div className="flex w-full items-start gap-2">{actions}</div>
        {extra}
      </article>
    )
  }

  return (
    <article aria-label={e.title} className="flex w-full flex-col rounded-squircle-lg border border-border-card bg-bg-card p-4 shadow-xs">
      <div className="flex w-full items-start gap-4">
        <EventCover cover={e.cover} className="size-24" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[6px]">
          <div className="flex flex-wrap items-start gap-[6px]">
            <Tag tone={status.tone}>{status.label}</Tag>
            <Tag>{categoryText(e)}</Tag>
            {flags.map((f) => <Tag key={f} tone="orange" dot>{f}</Tag>)}
          </div>
          <h3 className="w-full heading-md text-text-primary">{e.title}</h3>
          <div className="flex w-full flex-wrap items-start gap-x-4 gap-y-1 body-sm whitespace-nowrap text-text-tertiary-alpha">
            <Attr icon="calendar">{whenText(e)}</Attr>
            {e.location && <Attr icon="pin">{e.location}</Attr>}
            {e.host && <Attr icon="users-16">{hostLine}</Attr>}
          </div>
          {submitted && <p className="body-xs text-text-tertiary-alpha">{submitted}</p>}
          {note}
        </div>
        <div className="flex w-[132px] shrink-0 flex-col items-start gap-2">{actions}</div>
      </div>
      {extra && <div className="mt-4 border-t border-border-divider pt-4">{extra}</div>}
    </article>
  )
}

function RejectForm({ event, mobile, onCancel, onSubmit }) {
  const id = useId()
  const ref = useRef(null)
  const [note, setNote] = useState(() => (event.flags?.length ? `${event.flags.join('. ')}. ` : ''))
  const [error, setError] = useState('')
  useEffect(() => {
    const el = ref.current
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length) }
  }, [])

  const submit = (ev) => {
    ev.preventDefault()
    const text = note.trim()
    if (text.length < 5) {
      setError('Add a short note so the organiser knows what to fix.')
      ref.current?.focus()
      return
    }
    onSubmit(text)
  }
  const addReason = (r) => {
    setError('')
    setNote((n) => (n.includes(r) ? n : `${n.trim() ? `${n.trim()} ` : ''}${r}. `))
    ref.current?.focus()
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3" noValidate>
      <label htmlFor={`${id}-note`} className="label-sm text-text-primary">Note to the organiser</label>
      <div className="flex flex-wrap gap-[6px]" aria-label="Common reasons">
        {REASONS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => addReason(r)}
            className="cursor-pointer rounded-full bg-fill-subtle px-3 py-[5px] label-sm text-text-secondary-alpha transition-colors hover:bg-fill-subtle-strong"
          >
            {r}
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        id={`${id}-note`}
        rows={3}
        value={note}
        onChange={(ev) => { setNote(ev.target.value); setError('') }}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        placeholder="Explain what needs to change before the listing can go live"
        className={`w-full resize-y rounded-md border bg-component-input-bg px-[var(--inset-input-x)] py-[var(--inset-input-y)] body-md text-text-primary outline-none placeholder:text-text-placeholder focus:border-border-active ${
          error ? 'border-error-content' : 'border-component-input-border'
        }`}
      />
      {error && <p id={`${id}-err`} className="body-xs text-error-content">{error}</p>}
      <div className={`flex gap-2 ${mobile ? '' : 'justify-end'}`}>
        <ActionButton kind="light" className={mobile ? 'flex-1' : ''} onClick={onCancel}>Cancel</ActionButton>
        <button
          type="submit"
          className={`inline-flex cursor-pointer items-center justify-center rounded-md border border-error-content bg-error-content px-[var(--inset-input-sm-x)] py-[var(--inset-input-sm-y)] button-sm whitespace-nowrap text-palette-base-white transition-opacity hover:opacity-85 ${mobile ? 'flex-1' : ''}`}
        >
          Reject and send note
        </button>
      </div>
    </form>
  )
}

function Preview({ event, mobile }) {
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="label-sm text-text-primary">How it will look on the events page</p>
      <div className="w-full max-w-[560px]">
        <EventCard event={{ ...event, categoryLabel: categoryText(event) }} compact={mobile} />
      </div>
      <p className="body-xs text-text-tertiary-alpha">
        Editing a listing isn’t available in this demo yet. Approve it as is, or reject it with a note so the organiser can fix it.
      </p>
      <Link to={`/events/${event.id}`} className="inline-flex items-center gap-1 label-sm text-brand-content hover:underline">
        Open event page
        <Icon name="chevron-right" size={16} />
      </Link>
    </div>
  )
}
