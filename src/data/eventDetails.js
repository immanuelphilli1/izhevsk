import { categoryLabel, formatPrice } from './events.js'

// Per-event content for the event details page (/events/:id), keyed by event id.
// Figma: "Event details — Desktop" (127:342) and "Event details — Mobile" (145:3028).
//
// Shape of an entry (every field optional):
//   override     fields that replace the store event on this page (title, time, host, …)
//   hostInitials Cyrillic initials for the host avatar
//   street       street address of the venue ("Udmurtskaya St. 260")
//   venue        venue name shown in the meta row and the Location block
//   categories   category ids shown as tags (first one is used in the breadcrumb)
//   description  desktop "About event" paragraphs: [lead (primary), rest (secondary)]
//   summary      shorter single paragraph used on mobile
//   tiers        ticket types: { id, label, labelMobile?, note?, noteMobile?, price, soldOut? }
//   going        number of people going
//   attendees    names used in the "X, Y and N others" line
//
// Events without an entry get a generated fallback from `getEventDetails`.

export const ATTENDEE_AVATARS = [
  { initials: 'АК', tint: 'blue' },
  { initials: 'МИ', tint: 'green' },
  { initials: 'ЕС', tint: 'cranberry' },
  { initials: 'ДП', tint: 'orange' },
  { initials: 'ОЛ', tint: 'blue' },
  { initials: 'ВТ', tint: 'green' },
]

const DETAILS = {
  // The Figma frames show this event ("Udmurt Mother’s Day", 29 Nov).
  'mother-day': {
    override: {
      title: 'Udmurt Mother’s Day',
      time: '12:00',
      endTime: '14:00',
      host: 'DK Aksion',
      category: 'kids',
      price: 350,
    },
    hostInitials: 'ДК',
    venue: 'DK Aksion',
    street: 'Udmurtskaya St. 260',
    district: 'Oktyabrsky District',
    categories: ['kids', 'concerts'],
    description: [
      'A festive concert for Mother’s Day at the Palace of Culture “Aksion”. Celebrate the people who make our city feel like home: the afternoon brings together local performers, families and neighbours for a warm holiday concert.',
      'Children’s choirs from Oktyabrsky District, the “Italmas” folk ensemble, and a tea party in the foyer after the concert. Suitable for all ages.',
    ],
    summary:
      'A festive concert for Mother’s Day at the Palace of Culture “Aksion”: children’s choirs, the “Italmas” folk ensemble and a tea party in the foyer. Suitable for all ages.',
    tiers: [
      { id: 'standard', label: 'Standard', price: 350 },
      {
        id: 'family',
        label: 'Family (2 adults + 2 kids)',
        labelMobile: 'Family (2 + 2)',
        note: 'Best value for families',
        noteMobile: 'Reserved seat in the first two rows',
        price: 1100,
      },
      { id: 'vip', label: 'VIP table', price: 2500, soldOut: true },
    ],
    going: 124,
    attendees: ['Anna Volkova', 'Maxim I.'],
  },

  'angelina-mali': {
    hostInitials: 'УФ',
    venue: 'Udmurt Philharmonic',
    street: 'Pushkinskaya St.',
    categories: ['concerts'],
    description: [
      'Angelina, Mali and Djedje bring their joint programme to the Philharmonic stage: songs in Udmurt and Russian, folk melodies in new arrangements and a few surprises for the encore.',
      'Doors open 30 minutes before the start. The concert runs about two and a half hours with one interval.',
    ],
    summary:
      'Songs in Udmurt and Russian and folk melodies in new arrangements on the Philharmonic stage. Doors open 30 minutes before the start.',
    tiers: [
      { id: 'standard', label: 'Standard', price: 1200 },
      { id: 'balcony', label: 'Balcony', note: 'Upper tier, free seating', price: 800 },
      { id: 'front', label: 'Front rows', note: 'Rows 1–5 in the stalls', price: 2000 },
    ],
    going: 86,
    attendees: ['Daria P.', 'Oleg L.'],
  },

  'udmurtia-lens': {
    hostInitials: 'НМ',
    venue: 'National Museum of Udmurtia',
    street: 'Kommunarov St. 287',
    categories: ['exhibitions', 'kids'],
    description: [
      'Photographers from all over the republic show Udmurtia as they see it: villages and rivers, city streets, festivals and the people behind them.',
      'Free entry. Guided tours start every two hours from 12:00 in the main hall.',
    ],
    summary: 'Udmurtia through the lens of local photographers. Free entry, guided tours every two hours from 12:00.',
    going: 58,
    attendees: ['Elena S.', 'Viktor T.'],
  },
}

// Deterministic small number from an id, so fallbacks look stable between renders.
function hashId(id) {
  let h = 0
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

function initialsOf(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

// Returns the event merged with its page content: { event, details }.
// `event` is the store event with `override` applied; `details` always has
// every field filled, falling back to content generated from the event.
export function getEventDetails(storeEvent) {
  const entry = DETAILS[storeEvent.id] ?? {}
  const event = { ...storeEvent, ...entry.override }
  if (entry.override?.category) event.categoryLabel = categoryLabel(entry.override.category)

  // "Teatralnaya Sq. 1, Izhevsk" -> "Teatralnaya Sq. 1"
  const street = entry.street ?? (event.location || '').replace(/,\s*Izhevsk$/, '')
  const venue = entry.venue ?? event.host
  const district = entry.district ?? event.district
  const categories = entry.categories ?? [event.category]

  const tiers =
    entry.tiers ??
    (event.price === 0 ? [] : [{ id: 'standard', label: 'Standard', price: event.price }])

  const description = entry.description ?? [
    `Join ${event.host} for “${event.title}” in ${district ? `${district}, Izhevsk` : 'Izhevsk'}.`,
    `Starts at ${event.time}${event.endTime ? ` and runs until ${event.endTime}` : ''}. ${
      event.price === 0
        ? 'Free entry: register so the organisers know you’re coming.'
        : 'Tickets are sold online until the event starts.'
    }`,
  ]

  return {
    event,
    details: {
      hostInitials: entry.hostInitials ?? initialsOf(event.host),
      venue,
      street,
      district,
      // Meta row: "Udmurtskaya St. 260 · Oktyabrsky District, Izhevsk" (mobile drops the city).
      metaLine: [street, district && district !== street ? district : null].filter(Boolean).join(' · '),
      // Location block: "Udmurtskaya St. 260, Izhevsk".
      address: `${street}, Izhevsk`,
      categories,
      description,
      summary: entry.summary ?? description.join(' '),
      tiers,
      going: entry.going ?? 12 + (hashId(event.id) % 90),
      attendees: entry.attendees ?? ['Anna Volkova', 'Maxim I.'],
    },
  }
}

// Lowest bookable price, for the mobile "From" label.
export function fromPrice(tiers, fallback) {
  const open = tiers.filter((t) => !t.soldOut).map((t) => t.price)
  return formatPrice(open.length ? Math.min(...open) : fallback)
}
