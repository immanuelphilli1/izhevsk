import { shortDate, weekdayOf } from '../../data/events.js'

// Text helpers for the moderation views.

// Labels for categories that the shared CATEGORIES list doesn't know yet.
const EXTRA_CATEGORY_LABELS = { nightlife: 'Nightlife & parties' }
export const categoryText = (e) => EXTRA_CATEGORY_LABELS[e.category] ?? e.categoryLabel ?? e.category

// "Sat, 19 Dec · 11:00 – 18:00"
export function whenText(e) {
  if (!e.date) return e.time ?? ''
  const day = `${weekdayOf(e.date).slice(0, 3)}, ${shortDate(e.date)}`
  if (!e.time) return day
  return `${day} · ${e.time}${e.endTime ? ` – ${e.endTime}` : ''}`
}

// "Submitted 2 hours ago" / "Submitted yesterday"
export function submittedText(iso, now = Date.now()) {
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return null
  const min = Math.max(0, Math.round((now - t) / 60000))
  if (min < 1) return 'Submitted just now'
  if (min < 60) return `Submitted ${min} minute${min === 1 ? '' : 's'} ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `Submitted ${h} hour${h === 1 ? '' : 's'} ago`
  if (h < 48) return 'Submitted yesterday'
  return `Submitted ${Math.floor(h / 24)} days ago`
}

export const STATUS_TAG = {
  pending: { tone: 'purple', label: 'Pending review' },
  approved: { tone: 'green', label: 'Approved' },
  rejected: { tone: 'red', label: 'Rejected' },
}
