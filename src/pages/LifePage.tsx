import { LocalizedText } from '../i18n/LocalizedText'
import {
  ArrowRight,
  Camera,
  Car,
  ExternalLink,
  Flower2,
  Landmark,
  Plane,
  Ship,
  Utensils,
  Waves,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLenis } from 'lenis/react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { SourceNote } from '../components/SourceNote'
import type { PlaceImage } from '../data/places'
import { useLanguage } from '../i18n/language'
import { usePageMeta } from '../lib/usePageMeta'

const cityTourismUrl = 'https://bohol.gov.ph/tourism/'
const inabangaPhoto = (src: string, alt: string, credit = 'Wikimedia Commons · Inabanga, Bohol'): PlaceImage => ({
  src,
  alt,
  credit,
  creditUrl: 'https://commons.wikimedia.org/wiki/Category:Inabanga',
})

const experiencePhotos = {
  river: inabangaPhoto('/images/hero/inabanga-river.jpg', 'The Inabanga River, the largest river system in Bohol.'),
  heritage: inabangaPhoto('/images/hero/inabanga-municipal-hall.jpg', 'Inabanga Municipal Hall and Jose Rizal monument in Poblacion.'),
  food: inabangaPhoto('/images/life/inabanga-bohol-3.jpg', 'Inabanga Public Market, where fresh river catches, seafood, and local goods are traded.', 'Wikimedia Commons · Inabanga, Bohol'),
  town: inabangaPhoto('/images/life/north-bohol-fault.jpg', 'North Bohol Fault rupture geosite in Inabanga, Bohol.', 'Wikimedia Commons · Inabanga, Bohol'),
  coast: inabangaPhoto('/images/life/danajon-pangapasan-island.jpg', 'Pangapasan Island in the Danajon Bank double-barrier reef off northern Bohol.', 'Wikimedia Commons · Danajon Bank, Bohol'),
}

const experiences = [
  {
    title: 'Inabanga River & Danajon Bank waters',
    summary: 'River cruises, mangrove boardwalks, and island-hopping off northern Bohol.',
    icon: Waves,
    photo: experiencePhotos.river,
    items: [
      'Boating and scenic views along the Inabanga River — the largest river system in Bohol.',
      'Island-hopping across the Danajon Bank double-barrier reef to Cuaming and Hambongan islands.',
      'Napo–Cawayan Hanging Bridge spanning roughly 155 meters across the emerald Inabanga River.',
      'Mangrove boardwalks and sunset views near the river delta and Port of U-og.',
    ],
  },
  {
    title: 'Heritage, faith, and Dagohoy history',
    summary: 'Historic parish church, 2013 earthquake rupture geosite, and caves.',
    icon: Landmark,
    photo: experiencePhotos.heritage,
    items: [
      'Saint Paul the Apostle Parish Church in Poblacion, established by Jesuit missionaries in 1744.',
      'Inabanga Rupture Site — an official geosite of the Bohol Island UNESCO Global Geopark from the 2013 earthquake.',
      'Macaban Cave along the Inabanga River, remembered in folklore and local Dagohoy Rebellion history.',
      'Inabanga Cultural and Creative Park, a family-friendly community space featuring local murals and arts.',
    ],
  },
  {
    title: 'Raffia weaving & Boholano food',
    summary: 'Handloom saguran and raffia weaving plus fresh river and sea harvests.',
    icon: Utensils,
    photo: experiencePhotos.food,
    items: [
      'Community loomweaving workshops where women artisans craft raffia, saguran, mats, bags, and hats.',
      'Fresh seafood and river catches prepared as kinilaw and tinola at local eateries.',
      'Boholano favorites such as Humba Boholana, Pancit Bam-i, puto maya ug sikwate, and native kakanin.',
    ],
  },
  {
    title: 'Highland views, waterfalls, and eco-parks',
    summary: 'Rolling hills, dragon fruit farms, and refreshing inland waterfalls.',
    icon: Flower2,
    photo: experiencePhotos.town,
    items: [
      'Sua Peak Agri-Tourism Park offering 360-degree views of Inabanga’s rolling terrain and a dragon fruit farm.',
      'Ilihan Falls, a natural waterfall destination in Barangay Ilihan.',
      'Scenic agricultural drives connecting inland and riverfront barangays across northern Bohol.',
    ],
  },
  {
    title: 'Island life and coastal exploration',
    summary: 'Vibrant island fishing communities and protected marine waters.',
    icon: Camera,
    photo: experiencePhotos.coast,
    items: [
      'Experiencing the island fishing culture of Cuaming and Hambongan.',
      'Exploring marine sanctuaries and community coastal management zones in the Camotes Sea.',
      'Golden-hour photography of wooden bancas along the Port of U-og and riverbanks.',
    ],
  },
]

type FestivalCard = {
  title: string
  image: string
  imageAlt: string
  photoCredit: string
  sourceUrl: string
  imageNote?: string
}

const festivals: FestivalCard[] = [
  {
    title: 'Feast of Saint Paul the Apostle (Town Fiesta)',
    image: '/images/hero/inabanga-municipal-hall.jpg',
    imageAlt: 'Poblacion center in Inabanga, Bohol during town celebrations.',
    photoCredit: 'Wikimedia Commons · Inabanga, Bohol',
    sourceUrl: 'https://www.facebook.com/profile.php?id=61589181557816',
    imageNote: 'Celebrated every June 29–30 in honor of Inabanga’s patron saint, Saint Paul the Apostle.',
  },
  {
    title: 'Raffia & Weaving Heritage Showcase',
    image: '/images/hero/inabanga-bohol-2.jpg',
    imageAlt: 'Inabanga town center where woven raffia and saguran crafts are traded.',
    photoCredit: 'Wikimedia Commons · Inabanga, Bohol',
    sourceUrl: 'https://bohol.gov.ph/tourism/',
    imageNote: 'Honors Inabanga’s renowned women weavers specializing in raffia, saguran, mats, and baskets.',
  },
  {
    title: 'Inabanga River Eco-Tourism',
    image: '/images/hero/inabanga-river.jpg',
    imageAlt: 'Scenic waters of the Inabanga River surrounded by lush palm groves.',
    photoCredit: 'Wikimedia Commons · Inabanga, Bohol',
    sourceUrl: 'https://bohol.gov.ph/tourism/',
    imageNote: 'Highlights conservation and community ecotourism along Bohol’s longest river.',
  },
  {
    title: 'Ubi Festival (Provincial Showcase)',
    image: '/images/life/inabanga-bohol-3.jpg',
    imageAlt: 'Inabanga Public Market where local Boholano agricultural produce and delicacies are sold.',
    photoCredit: 'Wikimedia Commons · Inabanga, Bohol',
    sourceUrl: 'https://commons.wikimedia.org/wiki/Category:Inabanga',
    imageNote: 'Inabanga farmers participate annually in Bohol’s January Ubi Festival celebrating purple yam.',
  },
]

const visitorLinks = [
  {
    label: 'Bohol Provincial Tourism',
    url: 'https://bohol.gov.ph/tourism/',
  },
  {
    label: 'PSA Inabanga Profile',
    url: 'https://www.philatlas.com/visayas/r07/bohol/inabanga.html',
  },
]

const adventureMapUrl = 'https://www.openstreetmap.org/?mlat=10.0314&mlon=124.0722#map=12/10.0314/124.0722'
const adventureMapPreviewUrl = '/images/hero/inabanga-river.jpg'

const tourismPhotos = [
  {
    src: '/images/hero/inabanga-municipal-hall.jpg',
    alt: 'Inabanga Municipal Hall and Jose Rizal monument in Poblacion.',
    label: 'Municipal Hall',
  },
  {
    src: '/images/hero/inabanga-river.jpg',
    alt: 'Calm waters and palm-lined banks of the Inabanga River.',
    label: 'Inabanga River',
  },
  {
    src: '/images/hero/inabanga-bohol-2.jpg',
    alt: 'Daily life along the main street of Poblacion, Inabanga.',
    label: 'Town Center',
  },
]

const gettingHere = [
  {
    title: 'By land',
    icon: Car,
    lines: [
      'About 69 km north of Tagbilaran City, roughly 1.5 to 2 hours via Tagbilaran North Road.',
      'Daily Ceres Liner buses and V-hire vans run between Tagbilaran, Tubigon, Inabanga, and northern Bohol.',
      'Local tricycles and habal-habal connect Poblacion to coastal and upland barangays.',
    ],
  },
  {
    title: 'By air',
    icon: Plane,
    lines: [
      'Bohol–Panglao International Airport (TAG) is the main gateway for domestic flights from Manila, Cebu, and Davao.',
      'From the airport, travel about 2 hours north by van, bus, or private vehicle via Tagbilaran City.',
      'Mactan–Cebu International Airport (CEB) is also reachable via fastcraft from Cebu City to Tubigon Port.',
    ],
  },
  {
    title: 'By sea',
    icon: Ship,
    lines: [
      'Tubigon Port (about 20 minutes west of Inabanga) serves frequent daily fastcraft and RORO trips from Cebu City.',
      'Tagbilaran Port connects Bohol to Cebu, Dumaguete, Cagayan de Oro, and other Visayas/Mindanao ports.',
      'The Port of U-og in Inabanga serves local fisherfolk and inter-island boats to Cuaming and Hambongan.',
    ],
  },
]

export function LifePage() {
  const { translate } = useLanguage()
  const lenis = useLenis()
  const [activeExperience, setActiveExperience] = useState<(typeof experiences)[number] | null>(null)
  const experienceDialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!activeExperience) return

    const bodyOverflow = document.body.style.overflow
    const rootOverflow = document.documentElement.style.overflow
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = bodyOverflow
      document.documentElement.style.overflow = rootOverflow
      lenis?.start()
    }
  }, [activeExperience, lenis])

  usePageMeta(
    'Life and tourism',
    'Things to do in Inabanga, Bohol: Inabanga River, Napo Hanging Bridge, Sua Peak, Ilihan Falls, heritage sites, raffia weaving, festivals, and how to get here.',
  )

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line bg-[linear-gradient(135deg,#f5f7ff_0%,#ffffff_70%)]">
        <div aria-hidden="true" className="dot-grid absolute inset-y-0 right-0 -z-10 w-2/3 opacity-35" />
        <div className="container-page grid gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-12 lg:py-14">
          <div>
            <Breadcrumbs items={[{ label: 'City', href: '/city' }, { label: 'Life and tourism' }]} className="mb-7" />
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-brand-700"><LocalizedText text={"Life in Inabanga · Culture & Heritage"} /></p>
            <h1 className="max-w-2xl text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink-950 sm:text-4xl lg:text-[3.25rem]">
              <LocalizedText text={"River, reef, and raffia heritage"} /></h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-ink-600 sm:text-lg">
              <LocalizedText text={"Explore Inabanga’s river tours, Danajon reef islands, raffia handloom crafts, Boholano delicacies, and vibrant community celebrations."} /></p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/city/places"
                viewTransition
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-bold text-white transition hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                <LocalizedText text={"Browse city places"} trailingSpace /><ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a
                href="#visit-map-title"
                className="inline-flex min-h-11 items-center rounded-xl border border-line-dark bg-white px-4 text-sm font-bold text-ink-800 transition hover:border-brand-300 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                <LocalizedText text={"Plan a visit"} /></a>
            </div>
          </div>

          <figure className="group relative min-h-64 overflow-hidden rounded-3xl border border-line bg-ink-950 shadow-float sm:min-h-80 lg:min-h-[360px]">
            <img
              src="/images/life/danajon-pangapasan-island.jpg"
              alt="Pangapasan Island across the Danajon Bank waters off northern Bohol."
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.03]"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/5 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
              <span className="text-lg font-extrabold text-white sm:text-xl"><LocalizedText text={"Danajon Bank waters, northern Bohol"} /></span>
              <a
                href="https://commons.wikimedia.org/wiki/File:Pangapasan_Island.jpg"
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-ink-950/55 px-3 py-1.5 text-[11px] font-semibold text-white underline decoration-white/50 underline-offset-2 backdrop-blur-sm hover:bg-ink-950/75"
              >
                <LocalizedText text={"Photo: Wikimedia Commons (CC BY-SA 4.0)"} /></a>
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="visit-map-title" className="border-b border-line bg-surface">
        <div className="container-page grid gap-6 py-8 sm:py-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-10">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-700"><LocalizedText text={"Plan your visit"} /></p>
            <h2 id="visit-map-title" className="scroll-mt-28 text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl">
              <LocalizedText text={"Find your way around the city"} /></h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-ink-600 sm:text-base sm:leading-7">
              <LocalizedText text={"Preview the City AdvenTour map for visitor spots, food, places to stay, and travel routes. It is the city’s 2022 edition, so confirm current access and business details before you go."} /></p>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label={translate('Tourism highlights')}>
              {tourismPhotos.map((photo) => (
                <figure key={photo.src} className="min-w-0 overflow-hidden rounded-xl border border-line bg-white">
                  <img
                    src={photo.src}
                    alt={translate(photo.alt)}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <figcaption className="px-2 py-1.5 text-center text-[11px] font-semibold text-ink-700 sm:px-3 sm:py-2 sm:text-xs">
                    <LocalizedText text={photo.label} />
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-ink-500">
              <LocalizedText text={"Photos:"} trailingSpace /><a href={cityTourismUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-brand-700"><LocalizedText text={"Municipal Government of Inabanga"} /></a>
            </p>
          </div>

          <a
            href={adventureMapUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={translate('Open the full City AdvenTour 2022 map in a new tab')}
            className="group block overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:border-brand-200 hover:shadow-float focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <div className="flex min-h-48 items-center justify-center bg-[#168ca3] p-2 sm:min-h-64 sm:p-3">
              <img
                src={adventureMapPreviewUrl}
                alt={translate('Preview of the official City AdvenTour map, showing visitor trails, attractions, food, lodging, services, and travel routes.')}
                loading="lazy"
                decoding="async"
                className="max-h-[360px] w-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span>
                <span className="block text-sm font-bold text-ink-950"><LocalizedText text={"City AdvenTour map · 2022"} /></span>
                <span className="mt-0.5 block text-xs text-ink-500"><LocalizedText text={"Open the full-size map"} /></span>
              </span>
              <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-brand-700 transition group-hover:translate-x-0.5" />
            </div>
          </a>
        </div>
      </section>

      <section>
        <div className="container-page py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Getting here"
              title="Three ways into the city"
              description="Inabanga sits at the center of Bohol, linked by highway, air, and sea."
            />
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {gettingHere.map((option, index) => {
              const Icon = option.icon
              return (
                <Reveal key={option.title} delay={index * 0.05} className="h-full">
                  <div className="h-full rounded-2xl border border-line bg-white p-5 shadow-card">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <h3 className="mt-4 text-lg font-extrabold tracking-tight text-ink-950"><LocalizedText text={option.title} /></h3>
                    <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-6 text-ink-600">
                      {option.lines.map((line) => (
                        <li key={line}><LocalizedText text={line} /></li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container-page py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Things to do"
              title="Coast, culture, and cuisine"
              description="The city’s attractions are grouped the way the tourism office presents them."
            />
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {experiences.map((experience, index) => {
              const Icon = experience.icon
              return (
                <Reveal key={experience.title} delay={(index % 3) * 0.05} className="h-full">
                  <div className="group h-full overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-float">
                    {experience.photo ? (
                      <figure className="relative aspect-[16/8] overflow-hidden bg-surface">
                        <img
                          src={experience.photo.src}
                          alt={translate(experience.photo.alt)}
                          loading="lazy"
                          decoding="async"
                          className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                        <figcaption className="absolute inset-x-0 bottom-0 flex justify-end bg-gradient-to-t from-ink-950/75 to-transparent px-3 pb-2 pt-6">
                          <a
                            href={experience.photo.creditUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-semibold text-white underline decoration-white/50 underline-offset-2 sm:text-[11px]"
                          >
                            <LocalizedText text={"Photo:"} trailingSpace />{experience.photo.credit}
                          </a>
                        </figcaption>
                      </figure>
                    ) : null}
                    <div className="p-5">
                      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <h3 className="mt-4 text-lg font-extrabold tracking-tight text-ink-950"><LocalizedText text={experience.title} /></h3>
                      <p className="mt-2 text-sm leading-6 text-ink-600"><LocalizedText text={experience.summary} /></p>
                      <div className="mt-4 border-t border-line pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            lenis?.stop()
                            setActiveExperience(experience)
                            experienceDialogRef.current?.showModal()
                          }}
                          className="flex min-h-8 w-full items-center justify-between gap-3 rounded-lg text-left text-sm font-bold text-brand-700 outline-none transition hover:text-brand-800 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                          aria-haspopup="dialog"
                        >
                          <span><LocalizedText text={"See places and activities"} /></span>
                          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section>
        <div className="container-page py-12 sm:py-16">
          <Reveal>
            <SectionHeading
              eyebrow="Festivals and events"
              title="Festivals and city celebrations"
              description="A mix of religious, cultural, and city-wide celebrations. Check with the city for current dates and schedules."
            />
          </Reveal>

          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {festivals.map((festival) => (
              <li
                key={festival.title}
                className="overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-float"
              >
                <figure className="relative aspect-[16/9] overflow-hidden bg-brand-50">
                  <img
                    src={festival.image}
                    alt={translate(festival.imageAlt)}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 flex justify-end bg-gradient-to-t from-ink-950/75 to-transparent px-3 pb-2 pt-7">
                    <a
                      href={festival.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-right text-[10px] font-semibold text-white underline decoration-white/50 underline-offset-2 sm:text-[11px]"
                    >
                      <LocalizedText text={"Photo:"} trailingSpace />{festival.photoCredit}
                    </a>
                  </figcaption>
                </figure>
                <div className="p-4">
                  <h3 className="text-sm font-extrabold leading-5 text-ink-900 sm:text-base">{festival.title}</h3>
                  {festival.imageNote ? <p className="mt-1.5 text-xs leading-5 text-ink-500"><LocalizedText text={festival.imageNote} /></p> : null}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {visitorLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 text-sm font-semibold text-ink-800 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-700 hover:shadow-float"
              >
                <LocalizedText text={link.label} />
                <ExternalLink
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-ink-400 transition group-hover:text-brand-700"
                />
              </a>
            ))}
          </div>

          <div className="mt-10">
            <SourceNote
              href="https://www.facebook.com/profile.php?id=61589181557816"
              linkLabel="Tourism and culture on the municipal portal"
            >
              <LocalizedText text={"Tourism information and civic highlights are published by the Municipal Government of Inabanga. The provincial tourism plan covers Inabanga and wider Bohol circuits. Confirm current schedules and access with the municipal tourism office; source pages publish their own update dates."} /></SourceNote>
          </div>

          <div className="mt-8">
            <Link
              to="/city/business"
              viewTransition
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-800"
            >
              <LocalizedText text={"See the business and investment profile"} /><ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <dialog
        ref={experienceDialogRef}
        aria-labelledby="experience-dialog-title"
        onClose={() => setActiveExperience(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) experienceDialogRef.current?.close()
        }}
        className="m-auto max-h-[90dvh] w-[min(92vw,44rem)] max-w-none overflow-hidden rounded-2xl border border-line bg-white p-0 text-ink-900 shadow-float backdrop:bg-ink-950/60"
      >
        {activeExperience ? (
          <div data-lenis-prevent className="max-h-[90dvh] overflow-y-auto overscroll-contain">
            {activeExperience.photo ? (
              <figure className="relative aspect-[16/7] overflow-hidden bg-surface">
                <img
                  src={activeExperience.photo.src}
                  alt={translate(activeExperience.photo.alt)}
                  className="size-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex justify-end bg-gradient-to-t from-ink-950/75 to-transparent px-3 pb-2 pt-6">
                  <a
                    href={activeExperience.photo.creditUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-semibold text-white underline decoration-white/50 underline-offset-2"
                  >
                    <LocalizedText text={"Photo:"} trailingSpace />{activeExperience.photo.credit}
                  </a>
                </figcaption>
                <button
                  type="button"
                  onClick={() => experienceDialogRef.current?.close()}
                  aria-label={translate('Close experience details')}
                  className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full bg-white text-ink-800 shadow-card transition hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              </figure>
            ) : null}
            <div className="p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700"><LocalizedText text={"Places and activities"} /></p>
                  <h2 id="experience-dialog-title" className="mt-1 text-xl font-extrabold tracking-tight text-ink-950 sm:text-2xl">
                    <LocalizedText text={activeExperience.title} />
                  </h2>
                </div>
                {!activeExperience.photo ? (
                  <button
                    type="button"
                    onClick={() => experienceDialogRef.current?.close()}
                    aria-label={translate('Close experience details')}
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-line text-ink-700 transition hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                  >
                    <X aria-hidden="true" className="size-5" />
                  </button>
                ) : null}
              </div>
              <p className="mt-3 text-sm leading-6 text-ink-600"><LocalizedText text={activeExperience.summary} /></p>
              <ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-6 text-ink-700 marker:text-brand-600">
                {activeExperience.items.map((item) => (
                  <li key={item}><LocalizedText text={item} /></li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  )
}
