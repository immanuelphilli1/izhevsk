// Renders an icon from /public/icons as a CSS mask so it takes the current
// text colour. Figma SVGs bake their colours in, which would break dark mode;
// scripts/make-icons.py normalises them to opaque black masks.
export default function Icon({ name, size = 16, className = '', style, label }) {
  const url = `url(/icons/${name}.svg)`
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        width: size,
        height: size,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: '100% 100%',
        maskSize: '100% 100%',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        ...style,
      }}
    />
  )
}
