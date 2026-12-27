import {
  ArrowRight,
  Bookmark,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Droplets,
  ExternalLink,
  FileText,
  Info,
  Landmark,
  MapPin,
  MonitorSmartphone,
  Phone,
  ShieldCheck,
  TreePalm,
  Wind,
  X,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import logoMark from '../assets/logo-1x1.png'
import { BarangayMap } from '../components/BarangayMap'
import { CategoryCard } from '../components/CategoryCard'
import { OfficialCard } from '../components/OfficialCard'
import { Reveal } from '../components/Reveal'
import { SearchBox } from '../components/SearchBox'
import { SourceNote } from '../components/SourceNote'
import { StatCard } from '../components/StatCard'
import { budgetDocs } from '../data/budgetDocs'
import { categories } from '../data/categories'
import { city } from '../data/city'
import { history } from '../data/cityProfile'
import { officials } from '../data/officials'
import { stats } from '../data/stats'
import { useLanguage } from '../i18n/language'
import { LocalizedText } from '../i18n/LocalizedText'
import { removeSavedService, useSavedServices } from '../lib/savedServices'
import { usePageMeta } from '../lib/usePageMeta'
import { inabangaGaaMeta, inabangaGaaProjects } from '../data/inabangaGaa'
import { formatPeso, telHref } from '../lib/utils'

const featuredCategories = categories.slice(0, 6)
const featuredOfficials = officials.slice(0, 4)
const fdpDocs = budgetDocs.filter((doc): doc is typeof doc & { url: string } => doc.url !== null).slice(0, 4)
const briefHistory = history.slice(0, 5)
const popularSearches = ['Business permit', 'Birth certificate', 'Real property tax', 'Senior citizen ID']

const heroSlides = [
  {
    src: '/images/hero/inabanga-river.jpg',
    caption: 'Inabanga River · Bohol',
    position: 'center',
  },
  {
    src: '/images/hero/inabanga-hanging-bridge.jpg',
    fallback: '/images/hero/inabanga-bohol-2.jpg',
    caption: 'Inabanga Hanging Bridge · Bohol',
    position: 'center',
  },
  {
    src: '/images/hero/inabanga-municipal-hall.jpg',
    caption: 'Inabanga Municipal Hall · Poblacion',
    position: 'center 42%',
  },
]

const exploreLinks = [
  {
    title: 'Town profile',
    href: '/city',
    description: 'Facts, history, maps, and census figures about Inabanga.',
    icon: Landmark,
  },
  {
    title: 'Life and tourism',
    href: '/city/life',
    description: 'Inabanga River, Napo Hanging Bridge, Sua Peak, and raffia weaving.',
    icon: TreePalm,
  },
  {
    title: 'Business and investment',
    href: '/city/business',
    description: 'BOHECO I power rates, wage orders, permits, and incentives.',
    icon: Briefcase,
  },
  {
    title: 'Online services',
    href: '/online-services',
    description: 'Official portals for permits, jobs, PhilGEPS, and eGov PH.',
    icon: MonitorSmartphone,
  },
]

type WeatherState = {
  temp: number
  humidity: number
  windKmh: number
  rainChance: number
  daily: { day: string; max: number; min: number; rain: number }[]
}

const fallbackWeather: WeatherState = {
  temp: 29,
  humidity: 76,
  windKmh: 12,
  rainChance: 15,
  daily: [
    { day: 'Today', max: 31, min: 24, rain: 15 },
    { day: 'Tomorrow', max: 30, min: 24, rain: 20 },
    { day: 'Next day', max: 31, min: 25, rain: 10 },
  ],
}

function getManilaGreetingAndClock(now: Date) {
  const clock = new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .format(now)
    .replace(',', '')

  const hour = Number(
    new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      hour: 'numeric',
      hour12: false,
    }).format(now),
  )

  let greeting = 'Maayong gabii! Good evening.'
  if (hour >= 5 && hour < 12) greeting = 'Maayong buntag! Good morning.'
  else if (hour === 12) greeting = 'Maayong udto! Good noon.'
  else if (hour >= 13 && hour < 18) greeting = 'Maayong hapon! Good afternoon.'

  return { clock, greeting }
}

export function HomeV2Page() {
  const { language, translate, hasTranslation } = useLanguage()
  const reduceMotion = useReducedMotion()
  const savedServices = useSavedServices()

  const [slideIndex, setSlideIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [clockInfo, setClockInfo] = useState(() => getManilaGreetingAndClock(new Date()))
  const [weather, setWeather] = useState<WeatherState>(fallbackWeather)

  usePageMeta(
    'Better Inabanga',
    'An independent civic guide to the Municipality of Inabanga, Bohol — services, officials, all 50 barangays, budgets, transparency records, and local updates.',
  )

  useEffect(() => {
    const timer = window.setInterval(() => setClockInfo(getManilaGreetingAndClock(new Date())), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=10.0314&longitude=124.0722&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=3&timezone=Asia%2FManila',
    )
      .then((res) => res.json())
      .then((data) => {
        const times: string[] = data.daily?.time ?? []
        const daily = times.slice(0, 3).map((iso, i) => ({
          day:
            i === 0
              ? 'Today'
              : new Intl.DateTimeFormat('en-PH', { weekday: 'short', timeZone: 'Asia/Manila' }).format(new Date(iso)),
          max: Math.round(data.daily?.temperature_2m_max?.[i] ?? 30),
          min: Math.round(data.daily?.temperature_2m_min?.[i] ?? 24),
          rain: Math.round(data.daily?.precipitation_probability_max?.[i] ?? 15),
        }))
        setWeather({
          temp: Math.round(data.current?.temperature_2m ?? 29),
          humidity: Math.round(data.current?.relative_humidity_2m ?? 76),
          windKmh: Math.round(data.current?.wind_speed_10m ?? 12),
          rainChance: Math.round(data.daily?.precipitation_probability_max?.[0] ?? 15),
          daily: daily.length ? daily : fallbackWeather.daily,
        })
      })
      .catch(() => setWeather(fallbackWeather))
  }, [])

  useEffect(() => {
    if (paused || reduceMotion) return
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroSlides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [paused, reduceMotion])

  const activeSlide = heroSlides[slideIndex] ?? heroSlides[0]

  return (
    <>
      {/* Slim status bar for local weather and PST clock */}
      <div className="border-b border-line bg-surface text-xs text-ink-600">
        <div className="container-page flex min-h-9 flex-wrap items-center justify-between gap-3 py-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Cloud aria-hidden="true" className="size-3.5 text-brand-700" />
              <strong className="font-semibold text-ink-900">Inabanga, Bohol</strong>
              <span>
                {weather.temp}°C · {weather.rainChance}% rain
              </span>
            </span>
            <span className="h-3 w-px bg-line-dark" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span>PST</span>
              <strong className="font-semibold tabular-nums text-ink-900">{clockInfo.clock}</strong>
            </span>
          </div>
          <a
            href={city.facebook}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-brand-700 transition hover:text-brand-800 hover:underline"
          >
            Municipality of Inabanga Updates
            <ExternalLink aria-hidden="true" className="size-3" />
          </a>
        </div>
      </div>

      {/* Full-bleed hero slideshow */}
      <section
        className="relative isolate z-30 overflow-hidden bg-brand-950 text-white"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="pointer-events-none absolute inset-0 -z-20" aria-hidden="true">
          {heroSlides.map((slide, index) => {
            const isActive = index === slideIndex
            const bgImage = slide.fallback
              ? `url('${slide.src}'), url('${slide.fallback}')`
              : `url('${slide.src}')`
            return (
              <motion.div
                key={slide.caption}
                initial={false}
                animate={{
                  opacity: isActive ? 1 : 0,
                  scale: isActive && !reduceMotion ? 1.05 : 1,
                }}
                transition={{
                  opacity: { duration: reduceMotion ? 0 : 0.9, ease: 'easeInOut' },
                  scale: { duration: reduceMotion ? 0 : 7, ease: 'easeOut' },
                }}
                className="absolute inset-0 bg-cover bg-no-repeat"
                style={{ backgroundImage: bgImage, backgroundPosition: slide.position }}
              />
            )
          })}
        </div>

        <div
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(98deg, rgb(2 40 21 / 0.92) 0%, rgb(4 62 35 / 0.76) 55%, rgb(2 40 21 / 0.50) 100%)',
          }}
        />

        <div className="container-page relative grid gap-10 py-14 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-20">
          <div className="min-w-0">
            <Reveal>
              <p className="text-sm font-semibold text-brand-200 sm:text-base">{clockInfo.greeting}</p>
            </Reveal>

            <Reveal delay={0.06}>
              <h1
                lang={hasTranslation('Welcome to Inabanga') ? language : 'en'}
                className="mt-2 max-w-3xl text-balance text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-6xl"
              >
                {translate('Welcome to Inabanga')}
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-white/85 sm:text-lg">
                <LocalizedText text="Find municipal services, meet your officials, explore all 50 barangays, and follow public money — with links back to official sources." />
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-7 max-w-xl">
                <SearchBox
                  large
                  placeholder="Search services, offices, barangays…"
                  defaultSuggestions={popularSearches}
                />
              </div>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/85 sm:text-sm">
                <strong className="font-semibold text-white">{translate('Quick links:')}</strong>
                {popularSearches.map((term, index) => (
                  <span key={term} className="inline-flex items-center gap-2">
                    <Link
                      to={`/search?q=${encodeURIComponent(term)}`}
                      viewTransition
                      className="underline decoration-white/35 underline-offset-4 transition hover:text-white hover:decoration-white"
                    >
                      {translate(term)}
                    </Link>
                    {index < popularSearches.length - 1 ? <span aria-hidden="true">·</span> : null}
                  </span>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-bold text-brand-950 transition hover:-translate-y-0.5 hover:bg-amber-300"
                >
                  {translate('Browse services')}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </a>
                <Link
                  to="/contact"
                  viewTransition
                  className="inline-flex items-center gap-2 rounded-lg border border-white/55 bg-brand-950/35 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-white hover:bg-white/10"
                >
                  <Info aria-hidden="true" className="size-4" />
                  {translate('Report a Concern')}
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Unboxed map + sun-rays logo directly on dark panel */}
          <Reveal delay={0.16}>
            <aside className="rounded-2xl border border-white/15 bg-brand-950/55 p-6 backdrop-blur-md sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xl font-extrabold tracking-tight">{translate('Town at a glance')}</p>
                  <p className="mt-0.5 text-xs text-white/70">Municipality of Inabanga, Bohol</p>
                </div>
                <img
                  src={logoMark}
                  alt="Better Inabanga"
                  width="512"
                  height="512"
                  className="size-14 shrink-0 object-contain"
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {stats.map((stat) => (
                  <StatCard key={stat.label} {...stat} tone="dark" />
                ))}
              </div>

              <div className="mt-5 space-y-2.5 border-t border-white/12 pt-4 text-sm text-white/80">
                <p className="flex gap-2.5">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-300" />
                  <span>{city.address}</span>
                </p>
                <p className="flex gap-2.5">
                  <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-300" />
                  <a href={telHref(city.trunkline)} className="transition hover:text-white hover:underline">
                    {city.trunkline}
                  </a>
                </p>
                <p className="flex gap-2.5">
                  <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-300" />
                  <span>{city.hours}</span>
                </p>
              </div>
            </aside>
          </Reveal>
        </div>

        {/* Minimal slideshow controls */}
        <div className="container-page relative flex items-center justify-between gap-4 pb-5 text-xs text-white/85">
          <span className="font-semibold">{activeSlide?.caption}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
              aria-label="Previous photo"
              className="grid size-7 place-items-center rounded-full border border-white/35 bg-brand-950/40 text-white transition hover:border-white hover:bg-white/15"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose hero photo">
              {heroSlides.map((slide, index) => (
                <button
                  key={slide.caption}
                  type="button"
                  role="tab"
                  aria-selected={index === slideIndex}
                  aria-label={slide.caption}
                  onClick={() => setSlideIndex(index)}
                  className={`h-1 rounded-full transition-all ${
                    index === slideIndex ? 'w-8 bg-accent' : 'w-5 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev + 1) % heroSlides.length)}
              aria-label="Next photo"
              className="grid size-7 place-items-center rounded-full border border-white/35 bg-brand-950/40 text-white transition hover:border-white hover:bg-white/15"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Saved services */}
      {savedServices.length ? (
        <section className="border-b border-line bg-brand-50">
          <div className="container-page py-8 sm:py-10">
            <div id="saved" className="scroll-mt-24 flex flex-wrap items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink-950">
                <Bookmark aria-hidden="true" className="size-4 text-brand-700" />
                {translate('Your saved services')}
              </h2>
              <Link
                to="/services"
                viewTransition
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800"
              >
                {translate('All services')}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {savedServices.map((service) => (
                <li key={`${service.category}-${service.slug}`} className="flex items-stretch gap-2">
                  <Link
                    to={`/services/${service.category}/${service.slug}`}
                    viewTransition
                    className="group flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl border border-brand-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand-700"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-ink-950 group-hover:text-brand-700">
                        {service.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-ink-500">{service.office}</span>
                    </span>
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-ink-400 group-hover:text-brand-700" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeSavedService(service)}
                    aria-label={`${translate('Remove from saved services')}: ${service.title}`}
                    className="inline-flex w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink-400 transition hover:border-red-200 hover:text-red-600"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Essential Municipal Services */}
      <section>
        <div className="container-page py-14 sm:py-16">
          <div id="services" className="scroll-mt-24 flex flex-wrap items-end justify-between gap-4">
            <Reveal>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                {translate('Essential Municipal Services')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
                <LocalizedText text="Start with the services residents and businesses use most, grouped by office with downloadable forms." />
              </p>
            </Reveal>
            <Link
              to="/services"
              viewTransition
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800 hover:underline"
            >
              {translate('All services')}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCategories.map((category, index) => (
              <Reveal key={category.slug} delay={index * 0.05} className="h-full">
                <CategoryCard category={category} count={category.serviceCount} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Live Weather & Interactive Barangay Map */}
      <section className="border-y border-line bg-surface">
        <div className="container-page py-14 sm:py-16">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                  Weather &amp; Map of Inabanga
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
                  Live local weather for Poblacion ({city.coordinates.lat}°N, {city.coordinates.lng}°E) and an interactive map of all 50 barangays.
                </p>
              </div>
              <Link
                to="/government/barangays"
                viewTransition
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800 hover:underline"
              >
                Explore all 50 barangays
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(18rem,0.34fr)_minmax(0,1fr)] lg:items-start">
            <Reveal className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand-700">Live weather</p>
                    <h3 className="mt-1 text-lg font-extrabold text-ink-900">Inabanga, Bohol</h3>
                  </div>
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Cloud aria-hidden="true" className="size-5" />
                  </span>
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="text-5xl font-extrabold tracking-tight tabular-nums text-brand-900">
                    {weather.temp}°C
                  </span>
                  <span className="text-sm font-semibold text-ink-500">{weather.rainChance}% rain chance</span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-y border-line py-4 text-sm">
                  <div className="flex items-center gap-2 text-ink-700">
                    <Droplets aria-hidden="true" className="size-4 text-brand-700" />
                    <span>Humidity <strong>{weather.humidity}%</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-ink-700">
                    <Wind aria-hidden="true" className="size-4 text-brand-700" />
                    <span>Wind <strong>{weather.windKmh} km/h</strong></span>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {weather.daily.map((d) => (
                    <div key={d.day} className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-ink-800">{d.day}</span>
                      <span className="text-xs text-ink-500">{d.rain}% rain</span>
                      <span className="font-bold tabular-nums text-ink-900">
                        {d.max}° / <span className="font-medium text-ink-500">{d.min}°</span>
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-[11px] text-ink-500">Data via Open-Meteo · Updated live on visit</p>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <BarangayMap />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Full Disclosure Policy (FDP) */}
      <section>
        <div className="container-page py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Reveal>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                Full Disclosure Policy (FDP)
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
                Public budgets, procurement notices, and financial reports linked directly to official oversight portals.
              </p>
            </Reveal>
            <Link
              to="/transparency"
              viewTransition
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800 hover:underline"
            >
              Open transparency hub
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fdpDocs.map((doc, index) => (
              <Reveal key={doc.title} delay={index * 0.05} className="h-full">
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 transition hover:-translate-y-1 hover:border-brand-700 hover:shadow-float"
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition group-hover:bg-brand-800 group-hover:text-white">
                    {index === 0 ? (
                      <ShieldCheck aria-hidden="true" className="size-5" />
                    ) : (
                      <FileText aria-hidden="true" className="size-5" />
                    )}
                  </span>
                  <h3 className="mt-4 text-sm font-bold leading-snug text-ink-900">{doc.title}</h3>
                  <p className="mt-2 flex-1 text-xs leading-5 text-ink-600">{doc.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-700">
                    Open source
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </span>
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-8 rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-ink-900">
                    Verified National Budget (GAA) Projects in Inabanga
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-600">
                    {inabangaGaaMeta.projectCount} enacted projects totaling{' '}
                    <strong>{formatPeso(inabangaGaaMeta.totalAmount)}</strong> via BetterGov.ph Budget API
                  </p>
                </div>
                <Link
                  to="/transparency/projects"
                  viewTransition
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-800 hover:underline"
                >
                  View all {inabangaGaaMeta.projectCount} projects
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {inabangaGaaProjects.slice(0, 3).map((proj) => (
                  <div key={`${proj.name}-${proj.year}`} className="rounded-xl border border-line bg-white p-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-brand-700">FY {proj.year}</span>
                      <span className="font-extrabold tabular-nums text-ink-900">{formatPeso(proj.amount)}</span>
                    </div>
                    <p className="mt-2 text-xs font-semibold leading-5 text-ink-800">{proj.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Elected Municipal Officials */}
      <section className="border-y border-line bg-surface">
        <div className="container-page py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Reveal>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                Elected Municipal Officials
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
                The Mayor, Vice Mayor, and members of the Sangguniang Bayan serving Inabanga, Bohol.
              </p>
            </Reveal>
            <Link
              to="/government/officials"
              viewTransition
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800 hover:underline"
            >
              Meet all officials
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredOfficials.map((official, index) => (
              <Reveal key={official.slug} delay={index * 0.05} className="h-full">
                <OfficialCard official={official} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Brief History of Inabanga */}
      <section>
        <div className="container-page py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Reveal>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                Brief History of Inabanga
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
                Key milestones from the early river settlement of Inabangan to the Raffia Capital of Bohol.
              </p>
            </Reveal>
            <Link
              to="/city"
              viewTransition
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800 hover:underline"
            >
              Full town profile
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <ol className="mt-8 grid gap-4 md:grid-cols-5">
            {briefHistory.map((item, index) => (
              <Reveal key={item.year} delay={index * 0.05} className="h-full">
                <li className="flex h-full flex-col rounded-xl border border-line bg-white p-5 transition hover:border-brand-700 hover:shadow-card">
                  <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-brand-700">
                    {item.year}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-ink-900">{item.title}</h3>
                  <p className="mt-2 text-xs leading-5 text-ink-600">{item.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Latest Updates */}
      <section className="border-y border-line bg-surface">
        <div className="container-page py-14 sm:py-16">
          <div id="news" className="scroll-mt-24 flex flex-wrap items-end justify-between gap-4">
            <Reveal>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                {translate('Latest updates')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
                Recent municipal announcements linked to the official Municipality of Inabanga Facebook page.
              </p>
            </Reveal>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={city.facebook}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800 hover:underline"
              >
                Follow on Facebook
                <ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
              <Link
                to="/news"
                viewTransition
                className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-700 transition hover:text-brand-800 hover:underline"
              >
                {translate('All news')}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>

          <Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                {
                  name: 'Shine Inabanga',
                  desc: 'Official public announcements, events, and hotlines.',
                  href: 'https://www.facebook.com/profile.php?id=61589181557816',
                },
                {
                  name: 'Municipality of Inabanga',
                  desc: 'LGU notices, programs, and community updates.',
                  href: 'https://www.facebook.com/share/1Cp8idKP6s/?mibextid=wwXIfr',
                },
                {
                  name: 'LGU Inabanga – DRRM Office',
                  desc: 'Weather advisories, flood alerts, and rescue updates.',
                  href: 'https://www.facebook.com/share/1B9seBRR7d/?mibextid=wwXIfr',
                },
              ].map((channel) => (
                <a
                  key={channel.name}
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-float"
                >
                  <span className="inline-flex w-fit rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-brand-700">
                    Official channel
                  </span>
                  <h3 className="mt-3 flex items-center justify-between gap-2 text-base font-extrabold text-ink-950 group-hover:text-brand-700">
                    {channel.name}
                    <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-ink-400 group-hover:text-brand-700" />
                  </h3>
                  <p className="mt-1.5 flex-1 text-sm leading-6 text-ink-600">{channel.desc}</p>
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-ink-500">
              Verified news archive coming soon — placeholder entries are being replaced with direct official posts.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Explore Inabanga */}
      <section>
        <div className="container-page py-14 sm:py-16">
          <Reveal>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              {translate('Explore Inabanga')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
              Town profile, tourism, doing business in Inabanga, and verified government portals.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {exploreLinks.map((link, index) => {
              const Icon = link.icon
              return (
                <Reveal key={link.href} delay={index * 0.05} className="h-full">
                  <Link
                    to={link.href}
                    viewTransition
                    className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 transition hover:-translate-y-1 hover:border-brand-700 hover:shadow-float"
                  >
                    <span className="inline-flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition group-hover:bg-brand-800 group-hover:text-white">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-4 text-base font-bold tracking-tight text-ink-900">{translate(link.title)}</h3>
                    <p className="mt-1.5 flex-1 text-sm leading-6 text-ink-600">{translate(link.description)}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition group-hover:translate-x-1">
                      {translate('Explore')}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </span>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <div className="container-page pb-12">
        <Reveal>
          <SourceNote href={city.facebook} linkLabel="Visit the Municipality of Inabanga Facebook page">
            <LocalizedText text="This is an independent guide. Population figures use the 2024 PSA Census; dataset dates vary." />
          </SourceNote>
        </Reveal>
      </div>
    </>
  )
}
