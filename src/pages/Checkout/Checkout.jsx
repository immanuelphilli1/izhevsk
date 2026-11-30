import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Button, { IconButton } from '../../components/ui/Button.jsx'
import EventCover from '../../components/ui/EventCover.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { formatPrice } from '../../data/events.js'
import { MAX_PER_ORDER, PROMO_CODES, checkoutEvent, eventDateShort, ticketTiersFor } from '../../data/ticketTiers.js'

// Figma: "Checkout — Desktop" (174:4842) and "Checkout — Mobile" (174:5918).
// The payment section is a visual mock: it never asks for card details (the
// design hands card entry to the acquirer's own secure form).

const COUNTRIES = [
  { value: 'RU', label: 'RU +7', code: '+7', digits: [10, 10] },
  { value: 'KZ', label: 'KZ +7', code: '+7', digits: [10, 10] },
  { value: 'BY', label: 'BY +375', code: '+375', digits: [9, 9] },
  { value: 'AM', label: 'AM +374', code: '+374', digits: [8, 8] },
  { value: 'OTHER', label: 'Other', code: '+', digits: [7, 14] },
]
const PAYMENT_METHODS = [
  { id: 'card', icon: 'credit-card', title: 'Bank card', caption: 'Mir, Visa, Mastercard' },
  { id: 'sbp', icon: 'qr-code', title: 'SBP · Fast Payments', caption: 'Pay from your bank app by QR' },
]
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const FORM_ID = 'checkout-form'

// "9123456789" → "912 345-67-89" (Russian grouping, as in the design).
function formatPhone(raw, country) {
  const d = raw.replace(/\D/g, '').slice(0, country.digits[1])
  if (country.code !== '+7') return d
  return [d.slice(0, 3), d.slice(3, 6) && ` ${d.slice(3, 6)}`, d.slice(6, 8) && `-${d.slice(6, 8)}`, d.slice(8, 10) && `-${d.slice(8, 10)}`].join('')
}

function validate({ name, email, phone, country, count }) {
  const errors = {}
  if (count === 0) errors.tickets = 'Choose at least one ticket.'
  if (!name.trim()) errors.name = 'Enter your full name.'
  else if (name.trim().length < 2) errors.name = 'Name looks too short.'
  if (!email.trim()) errors.email = 'Enter your email so we can send the tickets.'
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Check the email address, e.g. anna@example.ru.'
  const digits = phone.replace(/\D/g, '').length
  if (!digits) errors.phone = 'Enter your phone number.'
  else if (digits < country.digits[0] || digits > country.digits[1]) {
    errors.phone = country.code === '+7' ? 'Enter 10 digits, e.g. 912 345-67-89.' : 'Check the phone number.'
  }
  return errors
}

export default function Checkout() {
  const { id } = useParams()
  // Keyed so ticket/quantity state resets when navigating between events.
  return <CheckoutForEvent key={id} id={id} />
}

function CheckoutForEvent({ id }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { getEvent, buyTicket, user } = useStore()
  const storeEvent = getEvent(id)
  // Event with the event-details page overrides (title, time, venue) so both pages agree.
  const info = useMemo(() => checkoutEvent(storeEvent), [storeEvent])
  const event = info?.event
  const tiers = useMemo(() => ticketTiersFor(storeEvent), [storeEvent])

  // Quantity per tier. Start with one ticket of the tier picked on the event
  // page (?tier=), else the first one that isn't sold out.
  const [qty, setQty] = useState(() => {
    const wanted = tiers.find((t) => t.id === params.get('tier') && !t.soldOut)
    const first = wanted ?? tiers.find((t) => !t.soldOut)
    return first ? { [first.id]: 1 } : {}
  })
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [countryId, setCountryId] = useState('RU')
  const [phone, setPhone] = useState('')
  const [method, setMethod] = useState('card')
  const [promoInput, setPromoInput] = useState('')
  const [promo, setPromo] = useState(null) // { code, percent } once applied
  const [promoError, setPromoError] = useState('')
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [processing, setProcessing] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    document.title = event ? `Get tickets · ${event.title} · Izhevsk Place` : 'Checkout · Izhevsk Place'
  }, [event])
  useEffect(() => () => clearTimeout(timer.current), [])

  const country = COUNTRIES.find((c) => c.value === countryId)
  const count = Object.values(qty).reduce((a, b) => a + b, 0)
  const lines = tiers.filter((t) => qty[t.id] > 0).map((t) => ({ id: t.id, name: t.name, price: t.price, quantity: qty[t.id] }))
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0)
  const discount = promo ? Math.round((subtotal * promo.percent) / 100) : 0
  const total = Math.max(0, subtotal - discount)
  const paid = tiers.some((t) => t.price > 0)

  const errors = validate({ name, email, phone, country, count })
  const show = (field) => (submitted || touched[field] ? errors[field] : undefined)
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }))

  if (!event) {
    return (
      <Page>
        <MobileTopBar kind="detail" left={<IconButton icon="arrow-left" label="Back to events" to="/" />} />
        <div className="flex w-[560px] max-w-[calc(100%-32px)] flex-col items-center gap-3 py-20 text-center">
          <h1 className="heading-xl text-text-primary">Event not found</h1>
          <p className="body-sm text-text-secondary">This event may have been removed or the link is wrong.</p>
          <Button to="/">Back to events</Button>
        </div>
      </Page>
    )
  }

  const step = (tierId, delta) =>
    setQty((q) => {
      const cur = q[tierId] ?? 0
      const next = Math.max(0, Math.min(cur + delta, cur + (MAX_PER_ORDER - count)))
      return { ...q, [tierId]: next }
    })
  const select = (tierId) => {
    if ((qty[tierId] ?? 0) === 0 && count < MAX_PER_ORDER) step(tierId, 1)
  }

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase()
    if (!code) { setPromo(null); setPromoError(''); return }
    if (PROMO_CODES[code]) { setPromo({ code, percent: PROMO_CODES[code] }); setPromoError('') }
    else { setPromo(null); setPromoError('This code isn’t valid for this event.') }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (processing) return
    setSubmitted(true)
    const first = ['tickets', 'name', 'email', 'phone'].find((f) => errors[f])
    if (first) {
      document.getElementById(`checkout-${first}`)?.focus()
      return
    }
    setProcessing(true)
    // Mock payment processing.
    timer.current = setTimeout(() => {
      const ticket = buyTicket({
        eventId: event.id,
        quantity: count,
        tier: lines,
        buyer: { name: name.trim(), email: email.trim(), phone: `${country.code} ${phone}`, payment: total > 0 ? method : 'free', promo: promo?.code },
        total,
      })
      navigate(`/tickets/${ticket.id}`)
    }, 800)
  }

  const payLabel = processing ? 'Processing…' : total > 0 ? `Pay ${formatPrice(total)}` : 'Get tickets'

  const summary = (withButton) => (
    <OrderSummary
      event={event}
      venue={info.venue}
      lines={lines}
      promo={promo}
      discount={discount}
      total={total}
      paid={paid}
      button={withButton && (
        <PayButton label={payLabel} processing={processing} className="w-full" />
      )}
    />
  )

  return (
    <Page tabBar={false}>
      {/* Mobile top bar: back only */}
      <MobileTopBar kind="detail" left={<IconButton icon="arrow-left" label="Back to event" to={`/events/${event.id}`} />} />

      <div className="flex w-full flex-col items-start gap-7 px-4 pt-1 pb-[124px] lg:w-[960px] lg:max-w-[calc(100%-48px)] lg:gap-6 lg:px-0 lg:pt-8 lg:pb-20">
        <Link
          to={`/events/${event.id}`}
          className="hidden items-center justify-center gap-[var(--space-4)] rounded-md px-[var(--inset-input-sm-x)] py-[var(--inset-input-sm-y)] button-sm text-component-button-light-fg transition-opacity hover:opacity-80 lg:inline-flex"
        >
          <Icon name="arrow-left-14" size={14} />
          Back to event
        </Link>

        <header className="flex flex-col items-start gap-[6px]">
          <p className="label-xs text-text-tertiary-alpha">CHECKOUT</p>
          <h1 className="heading-xl text-text-primary lg:display-title">Get tickets</h1>
        </header>

        <div className="flex w-full items-start gap-10">
          <form id={FORM_ID} noValidate onSubmit={onSubmit} className="flex min-w-0 flex-1 flex-col gap-7 lg:gap-8">
            {/* Tickets */}
            <section aria-labelledby="checkout-tickets-h" className="flex w-full flex-col gap-3">
              <GroupHeader id="checkout-tickets-h" title="Tickets" caption={`Max ${MAX_PER_ORDER} per order`} />
              <div
                id="checkout-tickets"
                tabIndex={-1}
                role="group"
                aria-describedby={show('tickets') ? 'checkout-tickets-error' : undefined}
                className="flex w-full flex-col gap-3 outline-none"
              >
                {tiers.map((t) => (
                  <TicketOption
                    key={t.id}
                    tier={t}
                    quantity={qty[t.id] ?? 0}
                    canAdd={count < MAX_PER_ORDER}
                    onSelect={() => select(t.id)}
                    onStep={(d) => step(t.id, d)}
                  />
                ))}
              </div>
              {show('tickets') && <ErrorText id="checkout-tickets-error">{errors.tickets}</ErrorText>}
            </section>

            {/* Your details */}
            <section aria-labelledby="checkout-details-h" className="flex w-full flex-col gap-3">
              <GroupHeader id="checkout-details-h" title="Your details" caption="Tickets are sent to this email and phone" />
              <TextField
                id="checkout-name" label="Full name" value={name} onChange={setName} onBlur={blur('name')}
                error={show('name')} autoComplete="name" placeholder="Anna Volkova"
              />
              <TextField
                id="checkout-email" label="Email" type="email" value={email} onChange={setEmail} onBlur={blur('email')}
                error={show('email')} autoComplete="email" inputMode="email" placeholder="anna@example.ru"
              />
              <PhoneField
                country={country}
                onCountry={(v) => { setCountryId(v); setPhone('') }}
                value={phone}
                onChange={(v) => setPhone(formatPhone(v, country))}
                onBlur={blur('phone')}
                error={show('phone')}
              />
            </section>

            {/* Payment (visual mock; never collects card data) */}
            {paid && (
              <section aria-labelledby="checkout-payment-h" className="flex w-full flex-col gap-3">
                <h2 id="checkout-payment-h" className="heading-sm text-text-primary">Payment</h2>
                <div role="radiogroup" aria-labelledby="checkout-payment-h" className="flex w-full flex-col gap-3">
                  {PAYMENT_METHODS.map((m) => (
                    <PaymentMethod key={m.id} method={m} selected={method === m.id} onSelect={() => setMethod(m.id)} />
                  ))}
                </div>
                <div className="flex w-full flex-col gap-2">
                  <div className="flex w-full items-center gap-2">
                    <input
                      id="checkout-promo"
                      aria-label="Promo code"
                      aria-invalid={promoError ? true : undefined}
                      aria-describedby={promoError || promo ? 'checkout-promo-msg' : undefined}
                      value={promoInput}
                      onChange={(e) => { setPromoInput(e.target.value); setPromoError('') }}
                      onBlur={applyPromo}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyPromo() } }}
                      placeholder="Enter code"
                      autoComplete="off"
                      className={`${inputCls(promoError)} min-w-0 flex-1 uppercase placeholder:normal-case`}
                    />
                  </div>
                  {promoError && <ErrorText id="checkout-promo-msg">{promoError}</ErrorText>}
                  {promo && !promoError && (
                    <p id="checkout-promo-msg" className="body-xs text-success-content">
                      Code {promo.code} applied: −{promo.percent}%
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Mobile: summary inline, without the Pay button (the sticky bar is the action) */}
            <div className="w-full lg:hidden">{summary(false)}</div>

            <p className="body-xs text-text-tertiary-alpha">
              {paid
                ? 'By paying you agree to the event rules. Refunds are available up to 24 hours before the start. Payment is processed by a certified acquirer; we never see your card number.'
                : 'By registering you agree to the event rules. Cancel any time before the start.'}
            </p>
          </form>

          {/* Desktop: sticky summary column with the Pay button */}
          <aside className="sticky top-6 hidden w-[360px] shrink-0 lg:block">{summary(true)}</aside>
        </div>
      </div>

      {/* Mobile sticky pay bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-border-divider bg-bg-page px-4 pt-3 pb-[max(28px,env(safe-area-inset-bottom))] lg:hidden">
        <div className="flex shrink-0 flex-col items-start">
          <span className="body-xs text-text-tertiary-alpha">Total</span>
          <span className="display-price text-text-primary" aria-live="polite">{formatPrice(total)}</span>
        </div>
        <PayButton label={payLabel} processing={processing} className="min-w-0 flex-1" />
      </div>
    </Page>
  )
}

/* ---------- Local components ---------- */

function GroupHeader({ id, title, caption }) {
  return (
    <div className="flex flex-col items-start gap-[2px]">
      <h2 id={id} className="heading-sm text-text-primary">{title}</h2>
      {caption && <p className="body-xs text-text-tertiary-alpha">{caption}</p>}
    </div>
  )
}

function ErrorText({ id, children }) {
  return <p id={id} role="alert" className="body-xs text-error-content">{children}</p>
}

// Figma "Input" (99:1255), Medium, 1px border, 8px radius.
// Field is 40px tall as rendered in the frames. Focus = border/active, Error = error/content border + helper.
const inputCls = (error) =>
  `w-full rounded-md border bg-component-input-bg h-10 px-[var(--inset-input-x)] input-md text-text-primary outline-none transition-colors placeholder:text-text-placeholder ${
    error ? 'border-error-content' : 'border-component-input-border hover:border-border-primary focus:border-border-active'
  }`

function TextField({ id, label, value, onChange, onBlur, error, ...rest }) {
  return (
    <div className="flex w-full flex-col items-start gap-2">
      <label htmlFor={id} className="w-full label-sm text-text-secondary-alpha">{label}</label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputCls(error)}
        {...rest}
      />
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </div>
  )
}

// Figma "Phone input" (161:163): country segment + number, helper below.
function PhoneField({ country, onCountry, value, onChange, onBlur, error }) {
  const border = error ? 'border-error-content' : 'border-component-input-border'
  return (
    <div className="flex w-full flex-col items-start gap-[6px]">
      <label htmlFor="checkout-phone" className="label-sm text-text-primary">Phone</label>
      <div className="group flex w-full items-stretch">
        <div className={`relative flex shrink-0 items-center gap-2 h-10 rounded-l-md border bg-component-input-accessory-bg px-3 focus-within:border-border-active ${border}`}>
          <span className="input-md text-text-primary">{country.label}</span>
          <Icon name="chevron-down" size={16} className="text-text-tertiary-alpha" />
          <select
            aria-label="Country code"
            value={country.value}
            onChange={(e) => onCountry(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {COUNTRIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <input
          id="checkout-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          required
          placeholder={country.code === '+7' ? '912 345-67-89' : 'Phone number'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'checkout-phone-error checkout-phone-help' : 'checkout-phone-help'}
          className={`min-w-0 flex-1 h-10 rounded-r-md border-y border-r bg-component-input-bg px-3 input-md text-text-primary outline-none placeholder:text-text-placeholder focus:border-border-active ${border}`}
        />
      </div>
      {error && <ErrorText id="checkout-phone-error">{error}</ErrorText>}
      <p id="checkout-phone-help" className="body-xs text-text-tertiary-alpha">We text your ticket here. Never shown to organisers.</p>
    </div>
  )
}

// Figma "Ticket option" (119:88). Selected = outlined + check; trailing counter.
function TicketOption({ tier, quantity, canAdd, onSelect, onStep }) {
  const selected = quantity > 0
  if (tier.soldOut) {
    return (
      <div aria-disabled="true" className="flex w-full items-center gap-[10px] rounded-md bg-fill-subtle py-2 pr-2 pl-3 text-text-tertiary-alpha opacity-60">
        <div className="flex min-w-0 flex-1 flex-col items-start">
          <p className="w-full label-md">{tier.name}</p>
          <p className="w-full body-sm">{tier.description}</p>
        </div>
        <p className="shrink-0 label-md">Sold out</p>
      </div>
    )
  }
  return (
    <div
      className={`flex w-full items-center gap-[10px] rounded-md py-2 pr-2 pl-3 transition-colors ${
        selected ? 'border border-border-active bg-bg-primary' : 'bg-fill-subtle'
      }`}
    >
      {selected && <Icon name="check-circle-filled" size={16} className="text-text-primary" />}
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="flex min-w-0 flex-1 cursor-pointer flex-col items-start rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-active"
      >
        <span className={`w-full label-md ${selected ? 'text-text-primary' : 'text-text-secondary-alpha'}`}>
          {tier.name}
          <span className="sr-only">, {tier.price > 0 ? formatPrice(tier.price) : 'free'}</span>
        </span>
        <span className="w-full body-sm text-text-tertiary-alpha">
          {tier.description}
        </span>
      </button>
      <CountSelector label={tier.name} value={quantity} canAdd={canAdd} onStep={onStep} />
    </div>
  )
}

// Figma "Count selector" (119:3). Minus is dimmed at the minimum.
function CountSelector({ label, value, canAdd, onStep }) {
  const btn = 'flex size-[26px] shrink-0 cursor-pointer items-center justify-center rounded-sm bg-fill-subtle transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:hover:opacity-100'
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" aria-label={`Remove one ${label} ticket`} disabled={value === 0} onClick={() => onStep(-1)} className={btn}>
        <Icon name="minus" size={16} className={value === 0 ? 'text-text-placeholder' : 'text-text-secondary-alpha'} />
      </button>
      <span aria-live="polite" aria-label={`${value} ${label}`} className="h-6 w-9 text-center label-md text-text-primary">{value}</span>
      <button type="button" aria-label={`Add one ${label} ticket`} disabled={!canAdd} onClick={() => onStep(1)} className={btn}>
        <Icon name="plus-16" size={16} className={canAdd ? 'text-text-secondary-alpha' : 'text-text-placeholder'} />
      </button>
    </div>
  )
}

// Figma "Payment method" (173:1240): Card / SBP, radio on the right.
function PaymentMethod({ method, selected, onSelect }) {
  return (
    <label
      className={`flex w-full cursor-pointer items-center gap-3 rounded-card bg-bg-card px-[14px] py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-border-active ${
        selected ? 'border-[1.5px] border-border-active' : 'border border-border-card'
      }`}
    >
      <input type="radio" name="payment" value={method.id} checked={selected} onChange={onSelect} className="sr-only" />
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-fill-subtle">
        <Icon name={method.icon} size={16} className="text-text-primary" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-[2px]">
        <span className="label-sm text-text-primary">{method.title}</span>
        <span className="body-xs text-text-tertiary-alpha">{method.caption}</span>
      </span>
      <span
        aria-hidden
        className={`size-[18px] shrink-0 rounded-full ${
          selected ? 'border-[5.5px] border-border-active bg-palette-base-white' : 'border-[1.5px] border-border-primary'
        }`}
      />
    </label>
  )
}

function PayButton({ label, processing, className = '' }) {
  return (
    <Button
      type="submit"
      form={FORM_ID}
      variant="brand"
      aria-busy={processing}
      className={`${processing ? 'cursor-wait opacity-85' : ''} ${className}`}
    >
      {processing && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-palette-base-white border-r-transparent" />}
      {label}
    </Button>
  )
}

// Figma "Order summary" (173:1179).
function OrderSummary({ event, venue, lines, promo, discount, total, paid, button }) {
  return (
    <div className="flex w-full flex-col items-start gap-[14px] rounded-lg border border-border-card bg-bg-card p-5">
      <h2 className="heading-sm text-text-primary">Order summary</h2>
      <div className="flex w-full items-center gap-3">
        <EventCover cover={event.cover} className="size-12" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[2px]">
          <p className="w-full label-sm text-text-primary">{event.title}</p>
          <p className="body-xs text-text-tertiary-alpha">{eventDateShort(event)} · {event.time} · {venue}</p>
        </div>
      </div>
      <div className="h-px w-full bg-border-divider" />
      {lines.length === 0 && <p className="w-full body-sm text-text-tertiary-alpha">No tickets selected yet</p>}
      {lines.map((l) => (
        <SummaryRow key={l.id} label={`${l.name} × ${l.quantity}`} value={formatPrice(l.price * l.quantity)} />
      ))}
      {promo && discount > 0 && <SummaryRow label={`Promo ${promo.code}`} value={`−${formatPrice(discount)}`} />}
      {paid && <SummaryRow label="Service fee" value="No fee" valueClass="text-success-content" />}
      <div className="h-px w-full bg-border-divider" />
      <div className="flex w-full items-center text-text-primary">
        <p className="min-w-0 flex-1 label-md">Total</p>
        <p className="display-price whitespace-nowrap" aria-live="polite">{formatPrice(total)}</p>
      </div>
      {button}
      <div className="flex w-full items-center justify-center gap-[6px]">
        <Icon name="lock" size={16} className="text-text-tertiary-alpha" />
        <p className="body-xs text-text-tertiary-alpha">{paid ? 'Secure payment · Refunds up to 24 h before' : 'Free event · Cancel any time'}</p>
      </div>
    </div>
  )
}

function SummaryRow({ label, value, valueClass = 'text-text-primary' }) {
  return (
    <div className="flex w-full items-center body-sm">
      <p className="min-w-0 flex-1 text-text-secondary">{label}</p>
      <p className={`shrink-0 whitespace-nowrap ${valueClass}`}>{value}</p>
    </div>
  )
}
