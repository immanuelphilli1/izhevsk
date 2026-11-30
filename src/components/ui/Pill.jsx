// Figma "Pill" (117:38): 12px/500, 4/7 padding, 4px radius.
// Light = status on cards (Free, category); Solid = your RSVP (Going).
const TONES = {
  gray: 'bg-fill-subtle-strong text-text-tertiary-alpha',
  green: 'bg-success-pale text-success-content',
  'green-solid': 'bg-success-bg text-palette-base-white',
  purple: 'bg-accent-purple-pale text-accent-purple-content',
  brand: 'bg-brand-faint text-brand-content',
}

export default function Pill({ tone = 'gray', dot = false, children, className = '' }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-[5px] rounded-sm px-[7px] py-1 label-xs whitespace-nowrap ${TONES[tone]} ${className}`}>
      {dot && <span aria-hidden className="size-[6px] rounded-full bg-current" />}
      {children}
    </span>
  )
}
