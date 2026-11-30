// Figma "Day chip" (125:159): week strip day. Selected = inverted; dot when the day has events.
export default function DayChip({ weekday, day, hasEvents = true, selected = false, className = 'w-14', ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`flex h-[68px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[2px] rounded-card border ${
        selected ? 'border-bg-inverse bg-bg-inverse' : 'border-border-divider bg-bg-card hover:border-border-primary'
      } ${className}`}
      {...rest}
    >
      <span className={`label-micro ${selected ? 'text-text-on-inverse' : 'text-text-tertiary-alpha'}`}>{weekday}</span>
      <span className={`heading-md ${selected ? 'text-text-on-inverse' : 'text-text-primary'}`}>{day}</span>
      <span
        aria-hidden
        className={`size-1 rounded-full ${hasEvents ? (selected ? 'bg-text-on-inverse' : 'bg-brand-bg') : 'bg-transparent'}`}
      />
    </button>
  )
}
