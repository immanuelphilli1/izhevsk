import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconButton } from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'

// Small pieces shared by the moderation views (Figma 133:1533, 163:4172).

// Figma "Pill" (117:38), Light style. The shared Pill has no orange/red tones,
// so the moderation statuses use this local copy with the same metrics.
const TONES = {
  gray: 'bg-fill-subtle-strong text-text-tertiary-alpha',
  purple: 'bg-accent-purple-pale text-accent-purple-content',
  green: 'bg-success-pale text-success-content',
  orange: 'bg-accent-orange-pale text-accent-orange-content',
  red: 'bg-error-pale text-error-content',
}
export function Tag({ tone = 'gray', dot = false, children }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-[5px] rounded-sm px-[7px] py-1 label-xs whitespace-nowrap ${TONES[tone]}`}>
      {dot && <span aria-hidden className="size-[6px] rounded-full bg-current" />}
      {children}
    </span>
  )
}


// Figma "Event attribute" (117:52): 16px icon + tertiary text.
export function Attr({ icon, children, className = '' }) {
  return (
    <span className={`flex min-w-0 items-center gap-[6px] ${className}`}>
      <Icon name={icon} size={16} className="text-text-tertiary-alpha" />
      <span className="min-w-0">{children}</span>
    </span>
  )
}

// Small (30px) buttons from Figma "Button" (97:2685) in the moderation colours.
const ACTION = {
  approve: 'border border-success-bg bg-success-bg text-palette-base-white',
  reject: 'border border-error-content text-error-content',
  'reject-solid': 'border border-error-content bg-error-content text-palette-base-white',
  light: 'border border-transparent bg-component-button-light-bg text-component-button-light-fg',
}
export function ActionButton({ kind = 'light', icon, className = '', children, ...rest }) {
  return (
    <button
      type="button"
      className={`inline-flex cursor-pointer items-center justify-center gap-[var(--space-4)] rounded-md px-[var(--inset-input-sm-x)] py-[var(--inset-input-sm-y)] button-sm whitespace-nowrap transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 ${ACTION[kind]} ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
    </button>
  )
}

// Figma "Segmented control" (106:69) used as status tabs.
export function StatusTabs({ tabs, value, onChange, className = '', idPrefix }) {
  const refs = useRef([])
  const onKey = (e, i) => {
    let next = null
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length
    if (next === null) return
    e.preventDefault()
    onChange(tabs[next].id)
    refs.current[next]?.focus()
  }
  return (
    <div role="tablist" aria-label="Submission status" className={`flex items-start rounded-lg bg-component-segment-bg p-1 ${className}`}>
      {tabs.map((t, i) => {
        const selected = t.id === value
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${t.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-[6px] rounded-card px-3 py-[5px] label-md whitespace-nowrap transition-colors ${
              selected
                ? 'bg-component-segment-slider-bg text-text-primary drop-shadow-[0px_1px_2px_rgba(0,0,0,0.1)]'
                : 'text-text-tertiary-alpha hover:text-text-secondary-alpha'
            }`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

// Mobile top bar back button. Figma uses the arrow glyph (not the chevron the
// shared MobileTopBar defaults to). Falls back to "/" when there's no history.
export function BackButton() {
  const navigate = useNavigate()
  return (
    <IconButton
      icon="arrow-left"
      label="Back"
      onClick={() => { if (window.history.length > 1) navigate(-1); else navigate('/') }}
    />
  )
}
