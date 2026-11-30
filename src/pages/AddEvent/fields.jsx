import Icon from '../../components/ui/Icon.jsx'
import { TODAY } from '../../data/events.js'
import { PHONE_CODES } from '../../data/addEvent.js'
import { chipDate, formatPhone } from './form.js'

// Local form controls for Add event, built from the Figma components used in
// the frames: Input (99:1255), Textarea (131:1627), Option card (106:118),
// Datetime chip (154:14) and Phone input (161:163).

// Figma fields are 38px with the stroke inside. Chrome won't shrink an input's
// line box below "normal", so the box has a fixed height and the input fills it.
const BOX = 'flex h-[38px] w-full items-center gap-[var(--space-8)] overflow-hidden rounded-md border bg-component-input-bg px-[var(--inset-input-x)] transition-colors'
const boxState = (error) =>
  error
    ? 'border-error-content'
    : 'border-component-input-border hover:border-text-tertiary-alpha focus-within:border-border-active'
const CONTROL = 'h-full min-w-0 flex-1 bg-transparent input-md text-text-primary outline-none placeholder:text-text-placeholder'

function openPicker(e) {
  try {
    e.currentTarget.showPicker?.()
  } catch {
    // showPicker is unsupported or blocked: the native control still works.
  }
}

// Label + control + helper/error. `name` marks the block for scroll-to-error.
export function Field({ id, name, label, labelTone = 'secondary', gap = 'gap-2', error, helper, helperRight, children, className = '' }) {
  const showFooter = error || helper || helperRight
  return (
    <div data-field={name} className={`flex min-w-0 flex-col items-start ${className.includes('w-[') ? '' : 'w-full'} ${gap} ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className={`w-full label-sm ${labelTone === 'primary' ? 'text-text-primary' : 'text-text-secondary-alpha'}`}
        >
          {label}
        </label>
      )}
      {children}
      {showFooter && (
        <div className="flex w-full items-start gap-3 body-xs">
          {error ? (
            <p id={`${id}-error`} className="min-w-0 flex-1 text-error-content">{error}</p>
          ) : (
            helper && <p id={`${id}-helper`} className="min-w-0 flex-1 text-text-tertiary-alpha">{helper}</p>
          )}
          {helperRight && <p className="shrink-0 text-text-tertiary-alpha">{helperRight}</p>}
        </div>
      )}
    </div>
  )
}

const describedBy = (id, error, helper) => (error ? `${id}-error` : helper ? `${id}-helper` : undefined)

// `suffix` sits right after the value ("350 ₽"), so the input sizes to its content.
export function TextInput({ id, name, label, labelTone, error, helper, icon, iconClassName = 'text-text-primary', suffix, value, onChange, className, ...rest }) {
  return (
    <Field id={id} name={name} label={label} labelTone={labelTone} error={error} helper={helper} className={className}>
      <div className={`${BOX} ${boxState(error)}`}>
        {icon && <Icon name={icon} size={16} className={iconClassName} />}
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, helper)}
          className={suffix ? `${CONTROL.replace('flex-1', 'flex-none')} field-sizing-content min-w-[1ch]` : CONTROL}
          {...rest}
        />
        {suffix && <span aria-hidden className={`-ml-1 input-md ${value ? 'text-text-primary' : 'text-text-placeholder'}`}>{suffix}</span>}
      </div>
    </Field>
  )
}

export function Select({ id, name, label, error, placeholder, options, value, onChange, className }) {
  return (
    <Field id={id} name={name} label={label} error={error} className={className}>
      <div className={`relative w-full overflow-hidden rounded-md border bg-component-input-bg transition-colors ${boxState(error)}`}>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error)}
          className={`block w-full cursor-pointer appearance-none bg-transparent h-9 pr-[38px] pl-[var(--inset-input-x)] input-md outline-none ${
            value ? 'text-text-primary' : 'text-text-placeholder'
          }`}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value} className="text-text-primary">{o.label}</option>
          ))}
        </select>
        <Icon name="chevron-down" size={16} className="pointer-events-none absolute top-1/2 right-[var(--inset-input-x)] -translate-y-1/2 text-text-tertiary-alpha" />
      </div>
    </Field>
  )
}

// Figma "Textarea" (131:1627): fixed 112px field, 8/14 padding, counter helper.
export function Textarea({ id, name, label, error, value, onChange, max, placeholder }) {
  return (
    <Field id={id} name={name} label={label} error={error} helper={error ? undefined : `${value.length} / ${max}`} helperRight={error ? `${value.length} / ${max}` : undefined}>
      <div className={`h-[112px] w-full overflow-hidden rounded-md border bg-component-input-bg px-[var(--inset-input-x)] py-[7px] transition-colors ${boxState(error)}`}>
        <textarea
          id={id}
          value={value}
          maxLength={max}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, true)}
          className="block size-full resize-none bg-transparent body-md text-text-primary outline-none placeholder:text-text-placeholder"
        />
      </div>
    </Field>
  )
}

// Desktop "Date and time" input: one field that opens the native picker.
export function DateTimeField({ id, name, label, error, date, time, onChange, className }) {
  const value = date && time ? `${date}T${time}` : ''
  return (
    <Field id={id} name={name} label={label} error={error} className={className}>
      <div className={`relative ${BOX} ${boxState(error)} has-[input:focus-visible]:border-border-active`}>
        <Icon name="calendar" size={16} className="text-text-tertiary-alpha" />
        <span className={`min-w-0 flex-1 truncate input-md ${value ? 'text-text-primary' : 'text-text-placeholder'}`}>
          {value ? `${chipDate(date)} · ${time}` : 'Select date and time'}
        </span>
        <input
          id={id}
          type="datetime-local"
          value={value}
          min={`${TODAY}T00:00`}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              openPicker(e)
            }
          }}
          onChange={(e) => {
            const [d = '', t = ''] = e.target.value.split('T')
            onChange(d, t.slice(0, 5))
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
    </Field>
  )
}

// Figma "Datetime chip" (154:14): tappable date or time value over a native picker.
export function DatetimeChip({ kind, value, onChange, label, min, invalid }) {
  const text = kind === 'date' ? (value ? chipDate(value) : 'Date') : value || 'Time'
  return (
    <label
      className={`relative flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md bg-fill-subtle px-3 py-[7px] input-md whitespace-nowrap outline-offset-2 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-border-active ${
        value ? 'text-text-primary' : 'text-text-placeholder'
      } ${invalid ? 'ring-1 ring-error-content' : ''}`}
    >
      {text}
      <input
        type={kind}
        value={value}
        min={min}
        aria-label={label}
        onClick={openPicker}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  )
}

// Figma "Option card" (106:118). `indicator`: an icon name, or 'check' to show a
// filled checkmark only when selected.
export function OptionCard({ name, value, checked, onChange, title, description, icon }) {
  const isCheck = icon === 'check'
  return (
    <label
      className={`flex min-w-0 flex-1 cursor-pointer items-start gap-2 rounded-md border px-3 py-2 outline-offset-2 transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-border-active ${
        checked ? 'border-border-active' : 'border-border-divider hover:border-text-tertiary-alpha'
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="sr-only" />
      <span className="flex shrink-0 flex-col pt-1">
        <Icon
          name={isCheck ? 'check-circle-filled' : icon}
          size={16}
          className={`${checked ? 'text-text-primary' : 'text-text-tertiary-alpha'} ${isCheck && !checked ? 'opacity-0' : ''}`}
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-[2px]">
        <span className="label-md text-text-primary">{title}</span>
        <span className="w-full body-xs text-text-tertiary-alpha">{description}</span>
      </span>
    </label>
  )
}

// Figma "Phone input" (161:163): country code + number, RU +7 by default.
export function PhoneInput({ id, name, label, helper, error, country, onCountry, value, onChange }) {
  const current = PHONE_CODES.find((c) => c.value === country) ?? PHONE_CODES[0]
  return (
    <Field id={id} name={name} label={label} labelTone="primary" gap="gap-[6px]" helper={helper} error={error}>
      <div className="flex w-full items-stretch">
        <label className="relative flex shrink-0 cursor-pointer items-center gap-2 rounded-l-md border border-component-input-border bg-component-input-accessory-bg h-[38px] px-3 input-md text-text-primary has-[select:focus-visible]:border-border-active">
          {current.label}
          <Icon name="chevron-down" size={16} className="text-text-tertiary-alpha" />
          <select
            aria-label="Country code"
            value={country}
            onChange={(e) => onCountry(e.target.value)}
            className="absolute inset-0 cursor-pointer appearance-none opacity-0"
          >
            {PHONE_CODES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <div
          className={`flex min-w-0 flex-1 items-center h-[38px] rounded-r-md border-y border-r bg-component-input-bg px-3 transition-colors ${boxState(error)}`}
        >
          <input
            id={id}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={value}
            onChange={(e) => onChange(formatPhone(e.target.value, country))}
            placeholder={current.digits === 10 ? '912 345-67-89' : ''}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(id, error, helper)}
            className={CONTROL}
          />
        </div>
      </div>
    </Field>
  )
}
