// Figma "Timeline date" (117:116) + the dashed line that runs down the left
// edge of that day's cards.
export function TimelineDate({ date, weekday }) {
  return (
    <div className="flex items-center gap-2 heading-md">
      <span aria-hidden className="size-2 rounded-full bg-text-quaternary" />
      <span className="text-text-primary">{date}</span>
      <span className="text-text-tertiary-alpha">{weekday}</span>
    </div>
  )
}

export function TimelineDay({ date, weekday, children, line = true }) {
  return (
    <section className="flex w-full flex-col gap-3">
      <TimelineDate date={date} weekday={weekday} />
      <div className={`flex w-full items-stretch gap-5 ${line ? 'pl-[3px]' : ''}`}>
        {line && (
          <span
            aria-hidden
            className="w-px shrink-0"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, var(--color-border-divider) 0 4px, transparent 4px 8px)',
            }}
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
      </div>
    </section>
  )
}
