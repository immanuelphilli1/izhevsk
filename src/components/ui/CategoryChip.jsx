import Icon from './Icon.jsx'

// Figma "Category chip" (125:170): filter chip. Selected = inverted.
export default function CategoryChip({ icon, selected = false, children, className = '', ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`inline-flex shrink-0 cursor-pointer items-center gap-[6px] rounded-full py-[7px] pr-3 pl-[10px] label-sm whitespace-nowrap transition-colors ${
        selected ? 'bg-bg-inverse text-text-on-inverse' : 'bg-fill-subtle text-text-secondary-alpha hover:bg-fill-subtle-strong'
      } ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  )
}
