import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { formatPrice } from '../../data/events.js'
import { TINTS } from './styles.js'

// Figma "Registration card" (121:214), "Ticket types" and "Free one-click RSVP" types.
// Header label + body: ticket options (radio group), the signed-in user row and,
// on desktop, the brand CTA. On mobile the CTA lives in the sticky bottom bar.
export default function RegistrationCard({
  tiers, selected, onSelect, user, mobile = false, checkoutTo, free, going, onToggleGoing, idPrefix,
}) {
  return (
    <section
      aria-labelledby={`${idPrefix}-reg-title`}
      className="flex w-full flex-col items-start overflow-hidden rounded-squircle-lg border border-border-card bg-bg-card shadow-xs"
    >
      <div className="flex w-full items-start bg-fill-subtle px-4 py-[7px]">
        <h2 id={`${idPrefix}-reg-title`} className="label-sm text-text-secondary-alpha">
          {free ? 'Registration' : 'Get tickets'}
        </h2>
      </div>
      <div className="flex w-full flex-col items-start gap-3 px-4 pt-3 pb-4">
        {!free && (
          <fieldset className="flex w-full flex-col items-start gap-2">
            <legend className="sr-only">Ticket type</legend>
            {tiers.map((t) => (
              <TicketOption
                key={t.id}
                tier={t}
                name={`${idPrefix}-tier`}
                mobile={mobile}
                checked={selected === t.id}
                onChange={() => onSelect(t.id)}
              />
            ))}
          </fieldset>
        )}
        <div className="flex max-w-full min-w-0 items-center gap-2">
          <Avatar size={24} initials={user.initials} gradient={TINTS.blue} />
          <span className="shrink-0 label-md text-text-primary">{user.name}</span>
          <span className="min-w-0 truncate body-md text-text-tertiary-alpha">{user.email}</span>
        </div>
        {!mobile &&
          (free ? (
            <Button
              variant={going ? 'light' : 'brand'}
              className="w-full"
              aria-pressed={going}
              onClick={onToggleGoing}
              icon={going ? 'check-14' : undefined}
            >
              {going ? 'You’re going' : 'Register'}
            </Button>
          ) : (
            <Button variant="brand" to={checkoutTo} className="w-full">
              Register
            </Button>
          ))}
      </div>
    </section>
  )
}

// Figma "Ticket option" (119:88). Selected = outlined + check; sold out = 60% and disabled.
function TicketOption({ tier, name, checked, onChange, mobile }) {
  const label = (mobile && tier.labelMobile) || tier.label
  const note = (mobile && tier.noteMobile) || tier.note
  const tone = tier.soldOut ? 'text-text-tertiary-alpha' : checked ? 'text-text-primary' : 'text-text-secondary-alpha'
  return (
    <label
      className={`flex w-full items-center gap-[10px] rounded-md py-2 pr-2 pl-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-border-active ${
        checked ? 'border border-border-active bg-bg-primary' : 'bg-fill-subtle'
      } ${tier.soldOut ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
    >
      <input
        type="radio"
        name={name}
        value={tier.id}
        checked={checked}
        disabled={tier.soldOut}
        onChange={onChange}
        className="sr-only"
      />
      {checked && <Icon name="check-circle" size={16} className="text-text-primary" />}
      <span className="flex min-w-0 flex-1 flex-col items-start">
        <span className={`w-full label-md ${tone}`}>{label}</span>
        {note && <span className="w-full body-sm text-text-tertiary-alpha">{note}</span>}
      </span>
      <span className={`shrink-0 label-md whitespace-nowrap ${tone}`}>
        {tier.soldOut ? 'Sold out' : formatPrice(tier.price)}
      </span>
    </label>
  )
}
