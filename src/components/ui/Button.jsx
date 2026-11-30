import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

// Figma "Button" (97:2685): Variant = colour intent, Size = Small (30px) / Medium (38px).
// variant: primary (dark solid) | brand (cranberry) | light (subtle fill)
// shape:   'md' (8px) or 'full' (pill)
const VARIANTS = {
  primary: 'bg-component-button-primary-bg border border-component-button-primary-bg text-component-button-primary-fg',
  brand: 'bg-brand-bg border border-brand-bg text-palette-base-white',
  // transparent border keeps light buttons the same height as primary/brand ones
  light: 'border border-transparent bg-component-button-light-bg text-component-button-light-fg',
  outline: 'border border-border-divider text-text-primary',
}
const SIZES = {
  // Figma strokes sit inside the shape; CSS borders add to it, so the 1px
  // border every variant has is subtracted from the padding (38px / 30px tall).
  sm: 'gap-[var(--space-4)] px-[calc(var(--inset-input-sm-x)-1px)] py-[calc(var(--inset-input-sm-y)-1px)] button-sm',
  md: 'gap-[var(--space-6)] px-[calc(var(--inset-input-x)-1px)] py-[calc(var(--inset-input-y)-1px)] button-md',
}

export default function Button({
  variant = 'primary', size = 'md', shape = 'md', icon, iconRight, to, href,
  className = '', children, ...rest
}) {
  const iconSize = size === 'sm' ? 14 : 16
  const cls = `inline-flex items-center justify-center whitespace-nowrap cursor-pointer transition-opacity hover:opacity-85 disabled:opacity-40 disabled:cursor-not-allowed ${
    shape === 'full' ? 'rounded-full' : 'rounded-md'
  } ${VARIANTS[variant]} ${SIZES[size]} ${className}`
  const content = (
    <>
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
      {iconRight && <Icon name={iconRight} size={iconSize} />}
    </>
  )
  if (to) return <Link to={to} className={cls} {...rest}>{content}</Link>
  if (href) return <a href={href} className={cls} {...rest}>{content}</a>
  return <button type="button" className={cls} {...rest}>{content}</button>
}

// Figma "Icon Button" (99:50): round icon-only button. size 'md' = 38px, 'sm' = 30px.
export function IconButton({ icon, label, size = 'md', className = '', to, iconClassName = 'text-component-button-light-fg', ...rest }) {
  const cls = `inline-flex shrink-0 items-center justify-center rounded-full bg-component-button-light-bg cursor-pointer transition-opacity hover:opacity-80 ${
    size === 'sm' ? 'p-[7px]' : 'p-[var(--inset-input-y)]'
  } ${className}`
  const glyph = <Icon name={icon} size={16} className={iconClassName} />
  if (to) return <Link to={to} aria-label={label} className={cls} {...rest}>{glyph}</Link>
  return <button type="button" aria-label={label} className={cls} {...rest}>{glyph}</button>
}
