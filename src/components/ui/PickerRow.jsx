import Icon from './Icon.jsx'

// Figma "Picker row" (106:120…): icon tile, label, value + up/down chevron.
// Renders a native <select> over the value so it's a real control.
export default function PickerRow({ icon, label, value, options = [], onChange, first = false }) {
  return (
    <label
      className={`relative flex w-full cursor-pointer items-center gap-3 py-[9px] pr-[14px] pl-4 ${
        first ? '' : 'border-t border-border-divider'
      }`}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-fill-subtle text-text-tertiary-alpha">
        <Icon name={icon} size={16} />
      </span>
      <span className="min-w-0 flex-1 body-md text-text-primary">{label}</span>
      <span className="flex items-center gap-2 body-md text-text-tertiary-alpha">
        {options.find((o) => o.value === value)?.label ?? value}
        <Icon name="chevron-updown" size={14} />
      </span>
      {options.length > 0 && (
        <select
          aria-label={label}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
    </label>
  )
}
