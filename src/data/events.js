import calendarSeed from './seeds/calendar.js'
import archiveSeed from './seeds/archive.js'
import moderationSeed from './seeds/moderation.js'
import eventDetailsSeed from './seeds/eventDetails.js'
import profileSeed from './seeds/profile.js'

// Mock data for the frontend-only build. Content mirrors the Figma frames
// (file "Izhevsk Place", 30 · App screens). Dates are fixed to the week shown
// in the designs: "today" is Sunday 29 Nov 2026.

export const TODAY = '2026-11-29'

export const CATEGORIES = [
  { id: 'concerts', label: 'Concerts & music', short: 'Concerts', icon: 'stars' },
  { id: 'theatre', label: 'Theatre & cinema', short: 'Theatre', icon: 'video' },
  { id: 'sports', label: 'Sports & outdoors', short: 'Sports', icon: 'sports' },
  { id: 'exhibitions', label: 'Exhibitions & fairs', short: 'Exhibitions', icon: 'palette' },
  { id: 'kids', label: 'Kids & family', short: 'Kids & family', icon: 'heart' },
]

// Categories that exist on submitted/archived events but aren't offered as
// landing filters (the Figma filter set is the five above). Used for labels.
const EXTRA_CATEGORIES = [
  { id: 'nightlife', label: 'Nightlife & parties', short: 'Nightlife', icon: 'moon' },
  { id: 'tech', label: 'Tech & IT', short: 'Tech', icon: 'monitor' },
]
export const ALL_CATEGORIES = [...CATEGORIES, ...EXTRA_CATEGORIES]
export const categoryLabel = (id) => ALL_CATEGORIES.find((c) => c.id === id)?.label ?? id
export const categoryShort = (id) => ALL_CATEGORIES.find((c) => c.id === id)?.short ?? id

export const DISTRICTS = ['Oktyabrsky', 'Leninsky', 'Pervomaysky', 'Industrialny', 'Ustinovsky']

export function formatPrice(price) {
  if (price === 0) return 'Free'
  // Thousands separated by a space, as in the designs ("1 200 ₽").
  return `${String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const parseDate = (iso) => new Date(`${iso}T00:00:00`)
export const weekdayOf = (iso) => WEEKDAYS[parseDate(iso).getDay()]
export const shortDate = (iso) => { const d = parseDate(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]}` }

const base = [
  {
    id: 'mother-day', title: 'Удмуртский день матери', date: '2026-11-29', time: '19:00', endTime: '21:00', live: true,
    host: 'Udmurt House of Friendship', district: 'Oktyabrsky District', location: 'Oktyabrsky District, Izhevsk',
    category: 'concerts', price: 500, cover: 'afterglow', going: true,
  },
  {
    id: 'paper-workshop', title: 'Мастерская бумаги', date: '2026-11-29', time: '19:00', endTime: '21:00',
    host: 'Paper Workshop Izhevsk', district: 'Oktyabrsky District', location: 'Oktyabrsky District, Izhevsk',
    category: 'kids', price: 300, cover: 'meadow',
  },
  {
    id: 'angelina-mali', title: 'Анжелина, Мали и Джедже', date: '2026-11-30', time: '19:00', endTime: '21:30',
    host: 'Udmurt Philharmonic', district: 'Oktyabrsky District', location: 'Udmurt Philharmonic, Pushkinskaya St.',
    category: 'concerts', price: 1200, cover: 'violet',
  },
  {
    id: 'udmurtia-lens', title: 'Выставка «Удмуртия в объективе»', date: '2026-11-30', time: '11:00', endTime: '19:00',
    host: 'National Museum of Udmurtia', district: 'Pervomaysky District', location: 'Kommunarov St. 287, Izhevsk',
    category: 'exhibitions', price: 0, cover: 'ocean',
  },
  {
    id: 'ice-skating', title: 'Вечерний каток на Центральной', date: '2026-12-01', time: '18:00', endTime: '22:00',
    host: 'Izhevsk City Park', district: 'Leninsky District', location: 'Central Square, Izhevsk',
    category: 'sports', price: 0, cover: 'ocean',
  },
  {
    id: 'theatre-premiere', title: 'Премьера «Снегурочка»', date: '2026-12-03', time: '19:00', endTime: '21:30',
    host: 'Russian Drama Theatre', district: 'Oktyabrsky District', location: 'Teatralnaya Sq. 1, Izhevsk',
    category: 'theatre', price: 900, cover: 'afterglow',
  },
  {
    id: 'kids-lab', title: 'Научная лаборатория для детей', date: '2026-12-04', time: '12:00', endTime: '14:00',
    host: 'Izhevsk Science Club', district: 'Ustinovsky District', location: 'Ustinovsky District, Izhevsk',
    category: 'kids', price: 400, cover: 'meadow',
  },
  {
    id: 'jazz-teatralnaya', title: 'Jazz night at Teatralnaya', date: '2026-12-05', time: '20:00', endTime: '23:00',
    host: 'Teatralnaya Jazz Club', district: 'Oktyabrsky District', location: 'Teatralnaya Sq., Izhevsk',
    category: 'concerts', price: 800, cover: 'violet',
  },
  {
    id: 'winter-fair', title: 'Winter fair on Central Square', date: '2026-12-06', time: '10:00', endTime: '20:00',
    host: 'City of Izhevsk', district: 'Leninsky District', location: 'Central Square, Izhevsk',
    category: 'exhibitions', price: 0, cover: 'meadow',
  },
]

export const events = [...base, ...calendarSeed, ...archiveSeed, ...moderationSeed, ...eventDetailsSeed, ...profileSeed].map((e) => ({ status: 'approved', ...e, categoryLabel: categoryLabel(e.category), categoryShort: categoryShort(e.category) }))
