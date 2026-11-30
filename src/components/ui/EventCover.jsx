import { COVERS } from '../../data/covers.js'

// Figma "Event cover" (116:35): square cover, 16px squircle, gradient placeholders.
// `cover` is a key of COVERS or any CSS background-image value.
export default function EventCover({ cover = 'afterglow', className = 'size-[120px]', rounded = 'rounded-lg' }) {
  return <div aria-hidden className={`shrink-0 overflow-hidden bg-cover bg-center ${rounded} ${className}`} style={{ backgroundImage: COVERS[cover] ?? cover }} />
}
