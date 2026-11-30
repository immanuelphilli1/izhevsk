// Figma "Live badge" (117:39): shown before the time while an event is happening now.
export default function LiveBadge({ className = 'label-md' }) {
  return (
    <span className={`inline-flex items-center gap-[6px] text-accent-orange-default ${className}`}>
      <span aria-hidden className="size-[6px] rounded-full bg-accent-orange-default" />
      LIVE
    </span>
  )
}
