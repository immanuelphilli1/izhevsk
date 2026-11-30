import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/ui/Icon.jsx'
import Button from '../../components/ui/Button.jsx'
import Pill from '../../components/ui/Pill.jsx'
import EventCover from '../../components/ui/EventCover.jsx'

// Local building blocks for Figma "Profile — Mobile" (165:4615). They mirror
// library components that have no shared React version yet (Avatar 48 / Blue,
// Segmented control, Event row, Banner, Picker row without icon tile, Toggle
// row, Toggle).

// Figma "Avatar" (116:30), size 48, tint Blue: 20px semibold initials.
const BLUE = 'linear-gradient(135deg, rgb(118, 173, 255) 14.645%, rgb(5, 70, 166) 85.355%)'
export function ProfileAvatar({ initials }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-divider heading-lg text-palette-base-white"
      style={{ backgroundImage: BLUE }}
    >
      {initials}
    </span>
  )
}

// Figma "Segmented control" (106:69). `options` = [{ value, label, icon?, count? }].
// role: 'tablist' (Going/Hosting/Saved) or 'radiogroup' (Appearance).
export function Segmented({ options, value, onChange, label, role = 'radiogroup', idPrefix }) {
  const isTabs = role === 'tablist'
  return (
    <div role={role} aria-label={label} className="flex w-full items-start rounded-lg bg-component-segment-bg p-1">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role={isTabs ? 'tab' : 'radio'}
            id={idPrefix ? `${idPrefix}-tab-${o.value}` : undefined}
            aria-controls={isTabs && idPrefix ? `${idPrefix}-panel` : undefined}
            aria-selected={isTabs ? on : undefined}
            aria-checked={isTabs ? undefined : on}
            onClick={() => onChange(o.value)}
            className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-[6px] rounded-card px-3 py-[5px] label-md whitespace-nowrap transition-colors ${
              on
                ? 'bg-component-segment-slider-bg text-text-primary drop-shadow-[0px_1px_2px_rgba(0,0,0,0.1)]'
                : 'text-text-tertiary-alpha hover:text-text-secondary-alpha'
            }`}
          >
            {o.icon && <Icon name={o.icon} size={16} />}
            {o.label}
            {o.count !== undefined && ` ${o.count}`}
          </button>
        )
      })}
    </div>
  )
}

// Figma "Event row" (117:108): 40px thumb, 16/500 title, 14px tertiary meta,
// optional trailing pill. Rows stack inside a card.
export function EventRow({ to, cover, title, meta, pill }) {
  return (
    <Link to={to} className="flex w-full items-center gap-4 px-4 py-3 transition-colors hover:bg-fill-subtle focus-visible:bg-fill-subtle">
      <EventCover cover={cover} className="size-10" rounded="rounded-md" />
      <span className="flex min-w-0 flex-1 flex-col items-start">
        <span className="w-full label-md text-text-primary">{title}</span>
        <span className="w-full body-sm text-text-tertiary-alpha">{meta}</span>
      </span>
      {pill}
    </Link>
  )
}

const STATUS = {
  pending: { tone: 'purple', label: 'In review' },
  approved: { tone: 'green', label: 'Published' },
  rejected: { tone: 'brand', label: 'Rejected' },
}
export function StatusPill({ status }) {
  const s = STATUS[status] ?? STATUS.pending
  return <Pill tone={s.tone} dot>{s.label}</Pill>
}

// Figma "Banner" (152:175), tone Info, action Link.
export function InfoBanner({ title, body, actionLabel, onAction }) {
  return (
    <div role="status" className="flex w-full items-center gap-3 overflow-clip rounded-card bg-accent-blue-pale py-3 pr-3 pl-4">
      <Icon name="info" size={16} className="text-accent-blue-content" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-[2px]">
        <p className="label-sm text-text-primary">{title}</p>
        <p className="body-sm text-text-secondary">{body}</p>
      </div>
      <button
        type="button"
        onClick={onAction}
        className="flex shrink-0 cursor-pointer items-center gap-1 rounded-sm label-sm text-accent-blue-content hover:opacity-80"
      >
        {actionLabel}
        <Icon name="arrow-up-right" size={16} />
      </button>
    </div>
  )
}

// Figma "Picker row" (106:119) without the icon tile: label left, value +
// up/down chevron right. A native <select> sits over the row.
export function SettingPicker({ label, value, options, onChange }) {
  const current = options.find((o) => o.value === value)?.label ?? value
  return (
    <label className="relative flex w-full cursor-pointer items-center gap-3 border-b border-border-divider px-4 py-[9px] focus-within:bg-fill-subtle">
      <span className="min-w-0 flex-1 body-md text-text-primary">{label}</span>
      <span className="flex items-center gap-2 body-md text-text-tertiary-alpha">
        {current}
        <Icon name="chevron-updown" size={14} />
      </span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}

// Figma "Toggle" (105:66), Medium 38×24. Primary is ink in light, green in dark.
export function Toggle({ checked, onChange, labelledBy, describedBy }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-[38px] shrink-0 cursor-pointer rounded-full transition-colors ${
        checked ? 'bg-component-toggle-active-bg' : 'bg-fill-subtle-strong'
      }`}
    >
      <span
        aria-hidden
        className={`absolute top-[2px] size-5 rounded-full bg-component-toggle-knob shadow-xs transition-[left] ${
          checked ? 'left-4' : 'left-[2px]'
        }`}
      />
    </button>
  )
}

// Figma "Toggle row" (106:134).
export function ToggleRow({ title, description, checked, onChange }) {
  const id = useId()
  return (
    <div className="flex w-full items-center gap-3 border-b border-border-divider px-4 py-2">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <p id={`${id}-t`} className="body-md text-text-primary">{title}</p>
        <p id={`${id}-d`} className="body-sm text-text-tertiary-alpha">{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} labelledBy={`${id}-t`} describedBy={`${id}-d`} />
    </div>
  )
}

const initialsOf = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('')

// Inline edit form that replaces the "Me" row while editing.
export function EditProfileForm({ user, onSave, onCancel }) {
  const id = useId()
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [errors, setErrors] = useState({})

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (!name.trim()) next.name = 'Enter your name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email'
    setErrors(next)
    if (Object.keys(next).length) return
    const patch = { name: name.trim(), email: email.trim() }
    if (patch.name !== user.name) patch.initials = initialsOf(patch.name)
    onSave(patch)
  }

  const field = (key, label, value, setValue, type) => (
    <div className="flex w-full flex-col gap-1">
      <label htmlFor={`${id}-${key}`} className="label-sm text-text-secondary">{label}</label>
      <input
        id={`${id}-${key}`}
        type={type}
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
        }}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `${id}-${key}-err` : undefined}
        autoComplete={key}
        className={`w-full rounded-md border bg-component-input-bg px-[var(--inset-input-x)] py-[var(--inset-input-y)] input-md text-text-primary outline-none placeholder:text-text-placeholder focus:border-border-active ${
          errors[key] ? 'border-error-content' : 'border-component-input-border'
        }`}
      />
      {errors[key] && <p id={`${id}-${key}-err`} className="body-sm text-error-content">{errors[key]}</p>}
    </div>
  )

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label="Edit profile"
      className="flex w-full flex-col gap-3 rounded-lg border border-border-card bg-bg-card p-4"
    >
      <div className="flex items-center gap-[14px]">
        <ProfileAvatar initials={initialsOf(name) || user.initials} />
        <p className="heading-sm text-text-primary">Edit profile</p>
      </div>
      {field('name', 'Name', name, setName, 'text')}
      {field('email', 'Email', email, setEmail, 'email')}
      <div className="flex gap-2 pt-1">
        <Button type="submit" size="sm">Save</Button>
        <Button variant="light" size="sm" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  )
}
