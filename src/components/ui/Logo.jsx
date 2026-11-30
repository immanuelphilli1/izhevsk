import { Link } from 'react-router-dom'

// "ижевскplace" wordmark, 119×22 in every frame. Coloured via currentColor.
export default function Logo({ className = 'text-text-primary', to = '/' }) {
  const url = 'url(/icons/logo.svg)'
  return (
    <Link to={to} aria-label="Izhevsk Place — home" className={`block shrink-0 ${className}`}>
      <span
        aria-hidden
        className="block h-[22.028px] w-[119.261px] bg-current"
        style={{ WebkitMaskImage: url, maskImage: url, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }}
      />
    </Link>
  )
}
