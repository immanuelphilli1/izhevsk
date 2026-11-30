import { TODAY, parseDate } from '../../data/events.js'
import { DESCRIPTION_MIN, PHONE_CODES } from '../../data/addEvent.js'

// Form state, validation and draft storage for the Add event page.

export const EMPTY = {
  title: '',
  description: '',
  category: '',
  date: '',
  time: '',
  endDate: '',
  endTime: '',
  endTouched: false,
  mode: 'offline', // offline | online
  district: '',
  address: '',
  link: '',
  admission: 'free', // free | paid
  price: '',
  host: '',
  contact: '',
  phoneCountry: 'RU',
}

// Order in which errors are reported, so we can scroll to the first one.
export const FIELD_ORDER = [
  'title', 'description', 'category', 'when', 'end', 'district', 'address', 'link', 'price', 'host', 'contact',
]

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad = (n) => String(n).padStart(2, '0')

// "Sun, 29 Nov" (Figma "Datetime chip" format).
export function chipDate(iso) {
  if (!iso) return ''
  const d = parseDate(iso)
  return `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`
}

// End defaults to start + 2 h (Figma "Datetime range input").
export function defaultEnd(date, time) {
  if (!date || !time) return { endDate: date, endTime: '' }
  const [h, m] = time.split(':').map(Number)
  const d = parseDate(date)
  d.setHours(h + 2, m)
  return {
    endDate: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    endTime: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  }
}

// Effective end values: the organiser's own once they touched them, else start + 2 h.
export function endOf(form) {
  if (form.endTouched) return { endDate: form.endDate || form.date, endTime: form.endTime }
  return defaultEnd(form.date, form.time)
}

export const phoneDigits = (s) => s.replace(/\D/g, '')

// 912 345-67-89
export function formatPhone(raw, country) {
  const max = PHONE_CODES.find((c) => c.value === country)?.digits ?? 10
  const d = phoneDigits(raw).slice(0, max)
  if (max !== 10) return d
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)]
  let out = parts[0]
  if (parts[1]) out += ` ${parts[1]}`
  if (parts[2]) out += `-${parts[2]}`
  if (parts[3]) out += `-${parts[3]}`
  return out
}

export function validate(form, { mobile }) {
  const e = {}
  if (!form.title.trim()) e.title = 'Add a title for your event'
  const desc = form.description.trim()
  if (!desc) e.description = 'Tell people what will happen'
  else if (desc.length < DESCRIPTION_MIN) e.description = `Add a few more details: at least ${DESCRIPTION_MIN} characters`
  if (!form.category) e.category = 'Choose a category'
  if (!form.date || !form.time) e.when = mobile ? 'Pick a start date and time' : 'Select a date and start time'
  else if (form.date < TODAY) e.when = 'Pick a date from today onwards'
  if (mobile && form.date && form.time) {
    const { endDate, endTime } = endOf(form)
    if (!endTime) e.end = 'Pick an end time'
    else if (`${endDate}T${endTime}` <= `${form.date}T${form.time}`) e.end = 'The end must be after the start'
  }
  if (form.mode === 'offline') {
    if (!form.district) e.district = 'Choose a district'
    if (!form.address.trim()) e.address = 'Add the venue name and street address'
  } else if (!/^https?:\/\/\S+\.\S+/.test(form.link.trim())) {
    e.link = 'Add a link that starts with https://'
  }
  if (form.admission === 'paid') {
    const n = Number(form.price)
    if (!form.price || !Number.isInteger(n) || n <= 0) e.price = 'Enter a price in roubles'
  }
  if (!form.host.trim()) e.host = 'Add the organiser’s name'
  if (mobile) {
    const max = PHONE_CODES.find((c) => c.value === form.phoneCountry)?.digits ?? 10
    if (phoneDigits(form.contact).length !== max) e.contact = 'Enter the full phone number'
  } else if (!form.contact.trim()) {
    e.contact = 'Add a phone number, Telegram or email'
  }
  return e
}

const DRAFT_KEY = 'izhevsk-place:add-event-draft'

export function loadDraft() {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data || typeof data !== 'object') return null
    // Only keep known string/boolean fields.
    const out = {}
    for (const k of Object.keys(EMPTY)) {
      if (typeof data[k] === typeof EMPTY[k]) out[k] = data[k]
    }
    return out
  } catch {
    return null
  }
}

export function saveDraft(form) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(form))
    return true
  } catch {
    return false
  }
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY)
  } catch {
    // Storage unavailable: nothing to clear.
  }
}
