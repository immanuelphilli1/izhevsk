import { useEffect, useId, useRef, useState } from 'react'
import Page from '../../components/layout/Page.jsx'
import MobileTopBar from '../../components/layout/MobileTopBar.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { useStore } from '../../context/StoreContext.jsx'
import { BackButton } from './parts.jsx'

// Figma "Moderation access denied — Desktop" (133:1847) and "— Mobile" (163:4527).
// Buttons: "Return to events" → /, "Switch account" opens an account menu
// (the demo moderator account grants moderator mode). Below the actions, a
// quiet row lets the user request access and, for the demo, continue as a
// moderator.

const MODERATOR = { name: 'Izhevsk Place moderator', email: 'moderator@izhevsk.place', initials: 'IP' }
const MOD_GRADIENT = 'linear-gradient(135deg, rgb(104, 47, 255) 14.645%, rgb(35, 18, 96) 85.355%)'

export default function AccessDenied() {
  const { user, requestModeratorAccess, grantModerator } = useStore()

  const requested = user.accessRequested
  const extras = (center) => (
    <div className={`flex w-full gap-2 ${center ? 'flex-col items-center text-center' : 'flex-wrap items-center justify-between'}`}>
      {requested ? (
        <p role="status" className="flex items-center gap-[6px] body-sm text-success-content">
          <Icon name="check-14" size={14} />
          Access requested. We’ll email {user.email} when an admin approves it.
        </p>
      ) : (
        <button
          type="button"
          onClick={requestModeratorAccess}
          className="cursor-pointer body-sm text-text-secondary-alpha underline decoration-border-divider underline-offset-4 hover:text-text-primary hover:decoration-current"
        >
          Request moderator access
        </button>
      )}
      <button
        type="button"
        onClick={() => grantModerator(true)}
        className="cursor-pointer body-xs text-text-tertiary-alpha underline-offset-4 hover:text-text-secondary-alpha hover:underline"
      >
        Demo: continue as moderator
      </button>
    </div>
  )

  return (
    <Page>
      {/* Mobile */}
      <MobileTopBar kind="detail" left={<BackButton />} />
      <div className="flex min-h-[560px] w-full flex-col items-center justify-center gap-5 px-6 py-16 lg:hidden">
        <span className="flex size-[72px] items-center justify-center rounded-full bg-fill-subtle">
          <Icon name="user-lock-32" size={32} className="text-text-primary" />
        </span>
        <div className="flex w-full flex-col items-center gap-2 text-center">
          <p className="label-xs text-text-tertiary-alpha">MODERATOR AREA</p>
          <h1 className="heading-xl text-text-primary">Moderator access required</h1>
          <p className="body-sm text-text-secondary">
            Your account ({user.email}) doesn’t have moderator permissions. Ask an admin to add you, or switch to an account that has access.
          </p>
        </div>
        <div className="flex w-full flex-col items-start gap-2">
          <Button to="/" className="w-full">Return to events</Button>
          <SwitchAccount user={user} onModerator={() => grantModerator(true)} className="w-full" />
        </div>
        {extras(true)}
      </div>

      {/* Desktop */}
      <div className="hidden w-[960px] max-w-[calc(100%-48px)] flex-col items-center justify-center pt-[120px] pb-[160px] lg:flex">
        <section
          aria-labelledby="mod-access-title"
          className="flex w-[440px] max-w-full flex-col items-start gap-4 rounded-squircle-lg border border-border-card bg-bg-card px-6 pt-7 pb-6 shadow-[0px_20px_80px_0px_rgba(0,0,0,0.06),0px_7px_29px_0px_rgba(0,0,0,0.05),0px_3px_14px_0px_rgba(0,0,0,0.04),0px_2px_7px_0px_rgba(0,0,0,0.03),0px_1px_3px_0px_rgba(0,0,0,0.02)]"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-error-pale">
            <Icon name="user-lock-32" size={32} className="text-error-content" />
          </span>
          <div className="flex w-full flex-col items-start gap-[6px]">
            <p className="label-xs text-brand-content">MODERATOR AREA</p>
            <h1 id="mod-access-title" className="heading-xl text-text-primary">Moderator access required</h1>
            <p className="body-md text-text-secondary-alpha">
              Your account ({user.email}) doesn’t have moderator permissions. Ask the Izhevsk Place admin to grant access.
            </p>
          </div>
          <div className="flex w-full items-start gap-2 pt-1">
            <Button to="/" className="min-w-0 flex-1">Return to events</Button>
            <SwitchAccount user={user} onModerator={() => grantModerator(true)} className="min-w-0 flex-1" align="right" />
          </div>
          <div className="w-full border-t border-border-divider pt-4">{extras(false)}</div>
        </section>
      </div>
    </Page>
  )
}

// "Switch account" button + account menu.
function SwitchAccount({ user, onModerator, className = '', align = 'left' }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const firstItem = useRef(null)
  const id = useId()

  useEffect(() => {
    if (!open) return undefined
    firstItem.current?.focus()
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        wrap.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={wrap} className={`relative ${className}`}>
      <Button
        variant="light"
        className="w-full border border-transparent"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={() => setOpen((o) => !o)}
      >
        Switch account
      </Button>
      {open && (
        <div
          id={`${id}-menu`}
          role="menu"
          aria-label="Accounts"
          className={`absolute top-full z-30 mt-2 flex w-[min(300px,calc(100vw-48px))] flex-col gap-[2px] rounded-card border border-border-divider bg-component-menu-bg p-1 shadow-lg backdrop-blur-[10px] ${
            align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'
          }`}
        >
          <AccountRow
            ref={firstItem}
            name={user.name}
            email={user.email}
            initials={user.initials}
            current
            onClick={() => setOpen(false)}
          />
          <AccountRow
            name={MODERATOR.name}
            email={MODERATOR.email}
            initials={MODERATOR.initials}
            gradient={MOD_GRADIENT}
            badge="Demo"
            onClick={() => { setOpen(false); onModerator() }}
          />
        </div>
      )}
    </div>
  )
}

function AccountRow({ ref, name, email, initials, gradient, current = false, badge, onClick }) {
  return (
    <button
      ref={ref}
      type="button"
      role="menuitemradio"
      aria-checked={current}
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left transition-colors hover:bg-fill-subtle focus-visible:bg-fill-subtle"
    >
      <Avatar size={32} initials={initials} gradient={gradient} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-[6px] truncate label-sm text-text-primary">
          {name}
          {badge && <span className="rounded-sm bg-fill-subtle-strong px-[5px] py-[2px] label-micro text-text-tertiary-alpha">{badge}</span>}
        </span>
        <span className="truncate body-xs text-text-tertiary-alpha">{email}</span>
      </span>
      {current && <Icon name="check-14" size={14} className="text-text-primary" />}
    </button>
  )
}
