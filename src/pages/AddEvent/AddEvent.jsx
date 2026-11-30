import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Button, { IconButton } from '../../components/ui/Button.jsx'
import CategoryChip from '../../components/ui/CategoryChip.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { CATEGORIES, DISTRICTS, TODAY } from '../../data/events.js'
import { DESCRIPTION_MAX, PHONE_CODES } from '../../data/addEvent.js'
import { EMPTY, FIELD_ORDER, clearDraft, defaultEnd, endOf, loadDraft, saveDraft, validate } from './form.js'
import { DatetimeChip, DateTimeField, Field, OptionCard, PhoneInput, Select, TextInput, Textarea } from './fields.jsx'
import RichTextEditor from './RichTextEditor.jsx'
import Upload from './Upload.jsx'
import { PreviewCard, SuccessCard, Tips } from './parts.jsx'

// Figma: "Add event — Desktop" (132:1345) and "Add event — Mobile" (163:3802).
// The two layouts use different controls (single date/time field vs. a
// start/end range, contact vs. phone, textarea vs. rich text editor), so only
// one is rendered at a time; both share the same form state.

const DESKTOP_MQ = '(min-width: 1024px)'
const subscribeMq = (cb) => {
  const m = window.matchMedia(DESKTOP_MQ)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}
const useIsDesktop = () => useSyncExternalStore(subscribeMq, () => window.matchMedia(DESKTOP_MQ).matches, () => true)

const CATEGORY_OPTS = CATEGORIES.map((c) => ({ value: c.id, label: c.label }))
const DISTRICT_OPTS = DISTRICTS.map((d) => ({ value: d, label: d }))
const DESC_PLACEHOLDER = 'What will happen? Who is it for? Is registration needed?'

export default function AddEvent() {
  const { addEvent } = useStore()
  const navigate = useNavigate()
  const isDesktop = useIsDesktop()
  const mobile = !isDesktop

  const [restored] = useState(() => loadDraft())
  const [form, setForm] = useState(() => ({ ...EMPTY, ...restored }))
  const [showRestored, setShowRestored] = useState(Boolean(restored))
  const [cover, setCoverState] = useState(null)
  const [coverError, setCoverError] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [scrollTarget, setScrollTarget] = useState(null)
  const [draftStatus, setDraftStatus] = useState(null) // 'saved' | 'failed'
  const [submitted, setSubmitted] = useState(null)
  const coverRef = useRef(null)

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const errors = attempted ? validate(form, { mobile }) : {}

  useEffect(() => {
    document.title = 'Add an event · Izhevsk Place'
  }, [])

  // Release the preview's object URL when it is replaced or the page unmounts,
  // unless it was handed to the store with a submitted event.
  const setCover = (next) => {
    if (coverRef.current && coverRef.current !== next) URL.revokeObjectURL(coverRef.current.url)
    coverRef.current = next
    setCoverState(next)
    setCoverError('')
  }
  useEffect(() => {
    return () => {
      if (coverRef.current) URL.revokeObjectURL(coverRef.current.url)
    }
  }, [])

  // Scroll to (and focus) the first invalid field after a failed submit.
  useEffect(() => {
    if (!scrollTarget) return
    const block = document.querySelector(`[data-field="${scrollTarget.key}"]`)
    if (!block) return
    block.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const control = block.querySelector('[aria-invalid="true"]') ?? block.querySelector('input, select, textarea, button')
    control?.focus({ preventScroll: true })
  }, [scrollTarget])

  useEffect(() => {
    if (!draftStatus) return
    const id = setTimeout(() => setDraftStatus(null), 2500)
    return () => clearTimeout(id)
  }, [draftStatus])

  useEffect(() => {
    if (!submitted) return
    window.scrollTo({ top: 0 })
    document.getElementById('sent-title')?.focus({ preventScroll: true })
  }, [submitted])

  const onSaveDraft = () => {
    setDraftStatus(saveDraft(form) ? 'saved' : 'failed')
  }

  const discardDraft = () => {
    clearDraft()
    setForm(EMPTY)
    setShowRestored(false)
    setAttempted(false)
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const errs = validate(form, { mobile })
    setAttempted(true)
    const first = FIELD_ORDER.find((k) => errs[k])
    if (first) {
      setScrollTarget({ key: first, at: Date.now() })
      return
    }
    const online = form.mode === 'online'
    const { endDate, endTime } = mobile ? endOf(form) : defaultEnd(form.date, form.time)
    const country = PHONE_CODES.find((c) => c.value === form.phoneCountry) ?? PHONE_CODES[0]
    const ev = addEvent({
      title: form.title.trim(),
      description: form.description.trim(),
      date: form.date,
      time: form.time,
      endDate,
      endTime,
      host: form.host.trim(),
      contact: mobile ? `${country.code} ${form.contact}` : form.contact.trim(),
      online,
      district: online ? 'Online' : `${form.district} District`,
      location: online ? form.link.trim() : form.address.trim(),
      category: form.category,
      price: form.admission === 'paid' ? Number(form.price) : 0,
      cover: cover ? `url("${cover.url}")` : 'afterglow',
    })
    coverRef.current = null // now owned by the stored event; keep the URL alive
    clearDraft()
    setShowRestored(false)
    setSubmitted({ ...ev, coverUrl: cover?.url })
  }

  const addAnother = () => {
    setForm(EMPTY)
    setCoverState(null)
    setCoverError('')
    setAttempted(false)
    setScrollTarget(null)
    setSubmitted(null)
  }

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/'))

  const preview = {
    title: form.title,
    date: form.date,
    time: form.time,
    host: form.host,
    location: form.mode === 'online' ? form.link : form.address || (form.district ? `${form.district} District` : ''),
    price: form.admission === 'paid' ? Number(form.price) || 0 : 0,
    cover: cover?.url,
  }

  const restoredNote = showRestored && (
    <div className="flex w-full items-center gap-3 rounded-md bg-fill-subtle px-3 py-2 body-sm text-text-secondary">
      <span className="min-w-0 flex-1">We restored your saved draft.</span>
      <button type="button" onClick={discardDraft} className="cursor-pointer label-sm text-brand-content">Discard</button>
    </div>
  )
  const draftLabel = draftStatus === 'saved' ? 'Draft saved' : draftStatus === 'failed' ? 'Couldn’t save' : 'Save draft'
  const draftLive = (
    <span className="sr-only" aria-live="polite">
      {draftStatus === 'saved' ? 'Draft saved on this device' : draftStatus === 'failed' ? 'Couldn’t save the draft on this device' : ''}
    </span>
  )

  const admission = (descFree, descPaid, iconFree, iconPaid, gap) => (
    <>
      <div role="radiogroup" aria-labelledby="admission-title" className={`flex w-full items-stretch ${gap}`}>
        <OptionCard name="admission" value="free" checked={form.admission === 'free'} onChange={set('admission')} title="Free" description={descFree} icon={iconFree} />
        <OptionCard name="admission" value="paid" checked={form.admission === 'paid'} onChange={set('admission')} title="Paid" description={descPaid} icon={iconPaid} />
      </div>
      {form.admission === 'paid' && (
        <TextInput
          id="ae-price"
          name="price"
          label={mobile ? 'Price from' : 'Price from *'}
          inputMode="numeric"
          placeholder="350"
          suffix="₽"
          value={form.price}
          onChange={(v) => set('price')(v.replace(/\D/g, '').slice(0, 6))}
          error={errors.price}
          className={mobile ? '' : 'w-[calc(50%-8px)]'}
        />
      )}
    </>
  )

  // ---------- Mobile (< lg) ----------
  if (mobile) {
    return (
      <Page tabBar={false}>
        <MobileTopBar kind="detail" left={<IconButton icon="arrow-left" label="Back" onClick={goBack} />} />
        {submitted ? (
          <div className="flex w-full flex-col px-4 pt-1 pb-10">
            <SuccessCard event={submitted} onAddAnother={addAnother} mobile />
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="flex w-full flex-col">
            <div className="flex w-full flex-col gap-5 px-4 pt-1 pb-6">
              <header className="flex w-full flex-col items-start gap-[6px]">
                <p className="label-xs text-text-tertiary-alpha">SHARE SOMETHING LOCAL</p>
                <h1 className="heading-xl text-text-primary">Add an event</h1>
                <p className="body-sm text-text-secondary">A moderator checks every listing before it goes live, usually within a day.</p>
              </header>
              {restoredNote}

              <MobileSection title="The basics">
                <TextInput id="ae-title" name="title" label="Event name *" placeholder="Add a clear event title" value={form.title} onChange={set('title')} error={errors.title} maxLength={120} />
                <RichTextEditor
                  id="ae-description"
                  name="description"
                  label="Description"
                  placeholder={DESC_PLACEHOLDER}
                  value={form.description}
                  onChange={set('description')}
                  max={DESCRIPTION_MAX}
                  error={errors.description}
                />
                <Field id="ae-category" name="category" error={errors.category}>
                  <p id="ae-category-label" className="w-full label-sm text-text-secondary-alpha">Category *</p>
                  <div role="group" aria-labelledby="ae-category-label" aria-describedby={errors.category ? 'ae-category-error' : undefined} className="flex w-full flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <CategoryChip
                        key={c.id}
                        icon={c.icon}
                        selected={form.category === c.id}
                        onClick={() => set('category')(c.id)}
                      >
                        {c.short}
                      </CategoryChip>
                    ))}
                  </div>
                </Field>
              </MobileSection>

              <MobileSection title="When" subtitle="Izhevsk time (GMT+4)">
                <DatetimeRange form={form} setForm={setForm} errors={errors} />
              </MobileSection>

              <MobileSection title="Where">
                {form.mode === 'online' ? (
                  <TextInput id="ae-link" name="link" label="Link *" icon="video" type="url" placeholder="Stream or video call link" value={form.link} onChange={set('link')} error={errors.link} />
                ) : (
                  <>
                    <Select id="ae-district" name="district" label="District *" placeholder="Choose a district" options={DISTRICT_OPTS} value={form.district} onChange={set('district')} error={errors.district} />
                    <TextInput id="ae-address" name="address" label="Venue *" icon="pin-filled" iconClassName="text-text-secondary-alpha" placeholder="Venue name and street address" value={form.address} onChange={set('address')} error={errors.address} />
                  </>
                )}
              </MobileSection>

              <MobileSection title="Cover image">
                <Upload id="ae-cover" cover={cover} onChange={setCover} error={coverError} onError={setCoverError} />
              </MobileSection>

              <MobileSection title="Admission" titleId="admission-title">
                {admission('No tickets needed', 'Set ticket prices', 'ticket', 'card', 'gap-2')}
              </MobileSection>

              <MobileSection title="Organiser">
                <TextInput id="ae-host" name="host" label="Name *" placeholder="Your name or organisation" value={form.host} onChange={set('host')} error={errors.host} autoComplete="organization" />
                <PhoneInput
                  id="ae-phone"
                  name="contact"
                  label="Phone"
                  helper="We text your ticket here. Never shown to organisers."
                  country={form.phoneCountry}
                  onCountry={set('phoneCountry')}
                  value={form.contact}
                  onChange={set('contact')}
                  error={errors.contact}
                />
              </MobileSection>

              <p className="w-full body-xs text-text-tertiary-alpha">Your event appears after moderator review. We’ll notify you by SMS.</p>
            </div>

            <div className="sticky bottom-0 z-10 flex w-full items-start gap-2 border-t border-border-divider bg-bg-page px-4 pt-3 pb-[max(28px,env(safe-area-inset-bottom))]">
              <Button variant="light" className="min-w-0 flex-1" onClick={onSaveDraft}>{draftLabel}</Button>
              <Button variant="brand" type="submit" className="min-w-0 flex-1">Send for review</Button>
              {draftLive}
            </div>
          </form>
        )}
      </Page>
    )
  }

  // ---------- Desktop (lg+) ----------
  return (
    <Page tabBar={false}>
      <div className="flex w-[1040px] max-w-[calc(100%-48px)] flex-col items-start gap-8 pt-12 pb-20">
        <header className="flex flex-col items-start gap-2">
          <p className="label-xs text-brand-content">SHARE SOMETHING LOCAL</p>
          <h1 className="display-title text-text-primary">Add an event</h1>
          <p className="body-lg text-text-secondary">Send us the details. A moderator checks every listing before it goes live.</p>
        </header>

        <div className="flex w-full items-start gap-8">
          {submitted ? (
            <div className="min-w-0 flex-1">
              <SuccessCard event={submitted} onAddAnother={addAnother} />
            </div>
          ) : (
            <form
              noValidate
              onSubmit={onSubmit}
              className="flex min-w-0 flex-1 flex-col items-start gap-6 rounded-squircle-lg border border-border-card bg-bg-card p-7 shadow-xs"
            >
              {restoredNote}
              <DesktopSection title="The basics">
                <TextInput id="ae-title" name="title" label="Event name *" placeholder="Add a clear event title" value={form.title} onChange={set('title')} error={errors.title} maxLength={120} />
                <Textarea id="ae-description" name="description" label="Description *" placeholder={DESC_PLACEHOLDER} value={form.description} onChange={set('description')} max={DESCRIPTION_MAX} error={errors.description} />
                <div className="flex w-full items-start gap-4">
                  <Select id="ae-category" name="category" label="Category *" placeholder="Choose a category" options={CATEGORY_OPTS} value={form.category} onChange={set('category')} error={errors.category} className="flex-1" />
                  <DateTimeField
                    id="ae-when"
                    name="when"
                    label="Date and time *"
                    date={form.date}
                    time={form.time}
                    onChange={(date, time) => setForm((f) => ({ ...f, date, time }))}
                    error={errors.when}
                    className="flex-1"
                  />
                </div>
              </DesktopSection>

              <Divider />

              <DesktopSection title="Where">
                <div role="radiogroup" aria-label="Where" className="flex w-full items-stretch gap-4">
                  <OptionCard name="mode" value="offline" checked={form.mode === 'offline'} onChange={set('mode')} title="Offline" description="At a venue in Izhevsk" icon="pin" />
                  <OptionCard name="mode" value="online" checked={form.mode === 'online'} onChange={set('mode')} title="Online" description="Stream or video call link" icon="video" />
                </div>
                {form.mode === 'online' ? (
                  <TextInput id="ae-link" name="link" label="Link *" icon="video" iconClassName="text-text-tertiary-alpha" type="url" placeholder="https://" value={form.link} onChange={set('link')} error={errors.link} />
                ) : (
                  <div className="flex w-full items-start gap-4">
                    <Select id="ae-district" name="district" label="District *" placeholder="Choose a district" options={DISTRICT_OPTS} value={form.district} onChange={set('district')} error={errors.district} className="flex-1" />
                    <TextInput id="ae-address" name="address" label="Address *" icon="pin" placeholder="Venue name and street address" value={form.address} onChange={set('address')} error={errors.address} className="flex-1" />
                  </div>
                )}
              </DesktopSection>

              <Divider />

              <DesktopSection title="Cover image" subtitle="Shown on the event card and page. Square crops best.">
                <Upload id="ae-cover" cover={cover} onChange={setCover} error={coverError} onError={setCoverError} />
              </DesktopSection>

              <Divider />

              <DesktopSection title="Admission" titleId="admission-title">
                {admission('Guests register with one click', 'Add ticket types and prices next', 'check', 'check', 'gap-4')}
              </DesktopSection>

              <Divider />

              <DesktopSection title="Organiser">
                <div className="flex w-full items-start gap-4">
                  <TextInput id="ae-host" name="host" label="Organiser name *" placeholder="Your name or organisation" value={form.host} onChange={set('host')} error={errors.host} autoComplete="organization" className="flex-1" />
                  <TextInput id="ae-contact" name="contact" label="Contact *" placeholder="Phone, Telegram or email" value={form.contact} onChange={set('contact')} error={errors.contact} className="flex-1" />
                </div>
              </DesktopSection>

              <div className="flex w-full items-center gap-3 pt-2">
                <p className="min-w-0 flex-1 body-sm text-text-tertiary-alpha">
                  Your event appears after moderator review, usually within a day. We’ll send an editing link to your contact.
                </p>
                <Button variant="light" onClick={onSaveDraft}>{draftLabel}</Button>
                <Button variant="brand" type="submit">Send for review</Button>
                {draftLive}
              </div>
            </form>
          )}

          <aside className="sticky top-6 flex w-[340px] shrink-0 flex-col items-start gap-5">
            <Tips />
            {!submitted && (
              <>
                <p className="label-xs text-text-tertiary-alpha">PREVIEW</p>
                <PreviewCard {...preview} />
              </>
            )}
          </aside>
        </div>
      </div>
    </Page>
  )
}

function Divider() {
  return <div aria-hidden className="h-px w-full shrink-0 bg-border-divider" />
}

function DesktopSection({ title, subtitle, titleId, children }) {
  return (
    <section aria-labelledby={titleId} className="flex w-full flex-col items-start gap-4">
      <div className="flex flex-col items-start gap-[2px]">
        <h2 id={titleId} className="heading-sm text-text-primary">{title}</h2>
        {subtitle && <p className="body-sm text-text-tertiary-alpha">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}

function MobileSection({ title, subtitle, titleId, children }) {
  return (
    <section aria-labelledby={titleId} className="flex w-full flex-col items-start gap-[14px] border-t border-border-divider pt-5">
      <div className="flex flex-col items-start gap-[2px]">
        <h2 id={titleId} className="heading-sm text-text-primary">{title}</h2>
        {subtitle && <p className="body-xs text-text-tertiary-alpha">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}

// Figma "Datetime range input" (154:235): Start / End rows of date + time chips.
// End follows start + 2 h until the organiser changes it.
function DatetimeRange({ form, setForm, errors }) {
  const end = endOf(form)
  const setStart = (patch) => setForm((f) => ({ ...f, ...patch }))
  const setEnd = (patch) =>
    setForm((f) => {
      const cur = endOf(f)
      return { ...f, endDate: cur.endDate, endTime: cur.endTime, ...patch, endTouched: true }
    })
  const error = errors.when || errors.end
  const row = 'flex w-full items-center gap-2 py-2 pr-2 pl-[var(--inset-input-x)]'
  return (
    <div data-field="when" className="flex w-full flex-col gap-2">
      <div
        className={`flex w-full flex-col overflow-hidden rounded-card border bg-component-input-bg ${
          error ? 'border-error-content' : 'border-component-input-border'
        }`}
      >
        <div className={`${row} border-b border-border-divider`}>
          <span aria-hidden className="size-2 shrink-0 rounded-full border-[1.5px] border-text-tertiary bg-text-tertiary" />
          <span className="min-w-0 flex-1 label-sm text-text-secondary">Start</span>
          <DatetimeChip kind="date" label="Start date" min={TODAY} value={form.date} onChange={(v) => setStart({ date: v })} invalid={Boolean(errors.when) && !form.date} />
          <DatetimeChip kind="time" label="Start time" value={form.time} onChange={(v) => setStart({ time: v })} invalid={Boolean(errors.when) && !form.time} />
        </div>
        <div data-field="end" className={row}>
          <span aria-hidden className="size-2 shrink-0 rounded-full border-[1.5px] border-text-tertiary" />
          <span className="min-w-0 flex-1 label-sm text-text-secondary">End</span>
          <DatetimeChip kind="date" label="End date" min={form.date || TODAY} value={end.endDate} onChange={(v) => setEnd({ endDate: v })} invalid={Boolean(errors.end)} />
          <DatetimeChip kind="time" label="End time" value={end.endTime} onChange={(v) => setEnd({ endTime: v })} invalid={Boolean(errors.end)} />
        </div>
      </div>
      {error && <p id="ae-when-error" className="body-xs text-error-content">{error}</p>}
    </div>
  )
}
