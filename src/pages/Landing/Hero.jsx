import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/ui/Icon.jsx'

// Figma "Featured slide" (142:6498, desktop) / "Hero slider" (144:2658, mobile).
// The hero always uses dark-mode tokens (white copy over the photo), so it is
// wrapped in a local `.dark` scope.
const SLIDE_MS = 7000

export default function Hero({ mobile = false, weekLabel, count, onBrowse, onAdd }) {
  const slides = [
    { caption: 'This week in Izhevsk', eyebrow: weekLabel, title: 'Izhevsk is busier than you think.' },
    { caption: 'Jazz night at Teatralnaya · Sat', eyebrow: 'SAT · TEATRALNAYA SQ.', title: 'Jazz night at Teatralnaya.', to: '/events/jazz-teatralnaya' },
    { caption: 'Winter fair on Central Square · Sun', eyebrow: 'SUN · CENTRAL SQUARE', title: 'Winter fair on Central Square.', to: '/events/winter-fair' },
  ]
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [tick, setTick] = useState(0) // restarts the progress animation

  useEffect(() => {
    if (paused) return
    const id = setTimeout(() => { setIndex((i) => (i + 1) % slides.length); setTick((t) => t + 1) }, SLIDE_MS)
    return () => clearTimeout(id)
  }, [index, paused, tick, slides.length])

  const go = (i) => { setIndex(i); setTick((t) => t + 1) }
  const slide = slides[index]
  const subtitle = mobile
    ? `${count} events this week, checked by moderators.`
    : `${count} events this week, posted by locals and checked by moderators.`

  const progress = (i) => (
    <span
      key={`${i}-${tick}`}
      className="absolute inset-y-0 left-0 bg-palette-base-white"
      style={
        i < index ? { width: '100%' }
          : i === index ? { width: '0%', animation: `hero-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }
          : { width: '0%' }
      }
    />
  )

  const cta = slide.to ? (
    <Link to={slide.to} className="flex items-center justify-center rounded-full border border-brand-bg bg-brand-bg px-[calc(var(--inset-input-x)-1px)] py-[calc(var(--inset-input-y)-1px)] button-md text-palette-base-white hover:opacity-90 max-lg:flex-1">
      View event
    </Link>
  ) : (
    <button type="button" onClick={onBrowse} className="flex cursor-pointer items-center justify-center rounded-full border border-brand-bg bg-brand-bg px-[calc(var(--inset-input-x)-1px)] py-[calc(var(--inset-input-y)-1px)] button-md text-palette-base-white hover:opacity-90 max-lg:flex-1">
      Browse this week
    </button>
  )

  if (mobile) {
    return (
      <section aria-roledescription="carousel" className="dark relative h-[440px] w-full overflow-hidden rounded-squircle-lg">
        <img alt="" src="/figma/landing-mobile/imgHeroSlider.png" className="absolute top-0 left-[-119.05%] h-[133.33%] w-[238.1%] max-w-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(20,5,10,0)] from-25% to-[rgba(20,5,10,0.85)] to-85%" />
        <div className="absolute inset-x-5 bottom-6 flex flex-col items-start gap-3">
          <p className="label-xs text-accent-orange-content">{slide.eyebrow}</p>
          <h1 className="display-title text-text-primary">{slide.title}</h1>
          <p className="body-sm text-text-secondary-alpha">{subtitle}</p>
          <div className="flex w-full items-start gap-2">
            {cta}
            <button type="button" onClick={onAdd} aria-label="Add your event" className="flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-component-button-light-bg p-[var(--inset-input-y)] text-component-button-light-fg">
              <Icon name="plus" size={16} />
            </button>
          </div>
          <div className="flex w-full items-start gap-[6px] pt-1">
            {slides.map((s, i) => (
              <button key={i} type="button" aria-label={s.caption} onClick={() => go(i)} className="relative h-[3px] min-w-0 flex-1 cursor-pointer overflow-hidden rounded-full bg-palette-alpha-white-24">
                {progress(i)}
              </button>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section aria-roledescription="carousel" className="dark relative h-[600px] w-full overflow-hidden rounded-modal-squircle">
      <img alt="" src="/figma/landing/imgFeaturedSlide.png" className="absolute inset-0 size-full object-cover" />
      <img alt="" src="/figma/landing/imgFeaturedSlide1.png" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[rgba(20,5,10,0.7)] via-[rgba(20,5,10,0.1)] via-55% to-[rgba(20,5,10,0)]" />
      <div className="absolute top-[150px] left-16 flex w-[680px] max-w-[calc(100%-128px)] flex-col items-start gap-4">
        <p className="label-xs text-accent-orange-content">{slide.eyebrow}</p>
        <h1 className="display-mega text-text-primary">{slide.title}</h1>
        <p className="body-lg text-text-secondary-alpha">{subtitle}</p>
        <div className="flex items-start gap-3 pt-2">
          {cta}
          <button type="button" onClick={onAdd} className="flex cursor-pointer items-center justify-center gap-[var(--space-6)] rounded-full bg-component-button-light-bg px-[var(--inset-input-x)] py-[var(--inset-input-y)] button-md text-component-button-light-fg hover:opacity-90">
            <Icon name="plus" size={16} />
            Add your event
          </button>
        </div>
      </div>
      <div className="absolute inset-x-16 top-[504px] flex h-10 items-center gap-6">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
          className="flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-component-button-light-bg p-[var(--inset-input-y)] text-text-primary"
        >
          <Icon name={paused ? 'play' : 'pause'} size={16} />
        </button>
        {slides.map((s, i) => (
          <button key={i} type="button" onClick={() => go(i)} className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-[10px]">
            <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-palette-alpha-white-24">{progress(i)}</span>
            <span className={`label-sm ${i === index ? 'text-text-primary' : 'text-text-tertiary-alpha'}`}>{s.caption}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
