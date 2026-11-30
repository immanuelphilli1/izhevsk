import { getEventDetails } from './eventDetails.js'

// Ticket types for the Checkout page (Figma "Checkout", 174:4842) and the
// ticket confirmation page.
//
// Prices and the tier list come from the event details content
// (./eventDetails.js, owned by the event details page) so both pages agree.
// This file adds the checkout copy (name + one-line description per tier) and
// a free tier for events without paid tickets.
//
// Tier shape here: { id, name, description, price, soldOut? }

export const MAX_PER_ORDER = 6

// Checkout-specific copy per event id → tier id. Content mirrors the Figma checkout frame.
const CHECKOUT_COPY = {
  'mother-day': {
    standard: { name: 'Standard', description: 'Seat in the hall' },
    family: { name: 'Family (2 + 2)', description: '2 adults + 2 kids, reserved row' },
    vip: { name: 'VIP table', description: 'Table for 4 with tea service' },
  },
  'angelina-mali': {
    standard: { description: 'Seat in the stalls' },
  },
}
const DEFAULT_DESCRIPTION = { standard: 'Seat in the hall', free: 'Registration only, no payment needed' }

/** Store event with the event-details overrides applied, plus venue fields. */
export function checkoutEvent(storeEvent) {
  if (!storeEvent) return null
  const { event, details } = getEventDetails(storeEvent)
  return { event, venue: details.venue, street: details.street, district: details.district }
}

/** Ticket tiers for a store event. Free events get a single free tier. */
export function ticketTiersFor(storeEvent) {
  if (!storeEvent) return []
  const { details } = getEventDetails(storeEvent)
  const copy = CHECKOUT_COPY[storeEvent.id] ?? {}
  if (!details.tiers.length) {
    return [{ id: 'free', name: 'Free entry', description: DEFAULT_DESCRIPTION.free, price: 0 }]
  }
  return details.tiers.map((t) => ({
    id: t.id,
    name: copy[t.id]?.name ?? t.label,
    description: copy[t.id]?.description ?? t.note ?? DEFAULT_DESCRIPTION[t.id] ?? '',
    price: t.price,
    soldOut: !!t.soldOut,
  }))
}

// Demo promo codes for the checkout "Enter code" field: code → % off.
export const PROMO_CODES = { IZHEVSK10: 10, UDMURTIA: 15 }

const WD_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const parse = (iso) => new Date(`${iso}T00:00:00`)

/** "Sun, 29 Nov" */
export function eventDateShort(event) {
  const d = parse(event.date)
  return `${WD_SHORT[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
}

/** "Sat, 28 Nov" for the day before the event. */
export function dayBeforeShort(event) {
  const d = parse(event.date)
  d.setDate(d.getDate() - 1)
  return `${WD_SHORT[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
}

/**
 * Normalise a ticket's `tier` into order lines. Checkout stores an array of
 * { id, name, price, quantity }; other callers may pass a tier id string.
 */
export function ticketLines(ticket, storeEvent) {
  if (Array.isArray(ticket.tier)) return ticket.tier
  const tiers = ticketTiersFor(storeEvent)
  const tier = tiers.find((t) => t.id === ticket.tier) ?? tiers.find((t) => !t.soldOut) ?? tiers[0]
  return [{ id: tier?.id ?? 'standard', name: tier?.name ?? 'Standard', price: tier?.price ?? 0, quantity: ticket.quantity ?? 1 }]
}
