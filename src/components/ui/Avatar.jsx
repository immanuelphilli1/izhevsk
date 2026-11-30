// Figma "Avatar" (116:30): circle with gradient placeholder (Cranberry tint).
export const AVATAR_GRADIENT = 'linear-gradient(135deg, rgb(249, 141, 190) 14.645%, rgb(182, 20, 93) 85.355%)'

export default function Avatar({ size = 16, initials, className = '', gradient = AVATAR_GRADIENT }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-divider text-palette-base-white ${
        size >= 32 ? 'label-sm' : 'label-micro'
      } ${className}`}
      style={{ width: size, height: size, backgroundImage: gradient }}
    >
      {initials}
    </span>
  )
}
