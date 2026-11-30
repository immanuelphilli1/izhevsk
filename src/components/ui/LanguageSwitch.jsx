import { useState } from 'react'

// Figma "Language switch" (125:13): EN / RU segmented control.
export default function LanguageSwitch({ className = '' }) {
  const [lang, setLang] = useState('EN')
  return (
    <div role="radiogroup" aria-label="Language" className={`flex items-start rounded-md bg-component-segment-bg p-[2px] ${className}`}>
      {['EN', 'RU'].map((l) => (
        <button
          key={l}
          type="button"
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={`flex cursor-pointer items-center justify-center rounded-sm px-2 py-[3px] label-sm ${
            lang === l
              ? 'bg-component-segment-slider-bg text-text-primary drop-shadow-[0px_1px_2px_rgba(0,0,0,0.1)]'
              : 'text-text-tertiary-alpha'
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
