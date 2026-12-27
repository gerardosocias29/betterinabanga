import { ExternalLink, Newspaper } from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { SourceNote } from '../components/SourceNote'
import { city } from '../data/city'
import { useLanguage } from '../i18n/language'
import { usePageMeta } from '../lib/usePageMeta'

const officialChannels = [
  {
    name: 'Shine Inabanga',
    description: 'Official public announcements, municipal events, and emergency hotlines.',
    href: 'https://www.facebook.com/profile.php?id=61589181557816',
  },
  {
    name: 'Municipality of Inabanga',
    description: 'LGU notices, programs, and community updates.',
    href: 'https://www.facebook.com/share/1Cp8idKP6s/?mibextid=wwXIfr',
  },
  {
    name: 'LGU Inabanga – DRRM Office',
    description: 'Weather advisories, flood alerts, and disaster preparedness notices.',
    href: 'https://www.facebook.com/share/1B9seBRR7d/?mibextid=wwXIfr',
  },
]

export function NewsPage() {
  const { translate } = useLanguage()
  usePageMeta(
    'News',
    'Official news and announcements from the Municipality of Inabanga, Bohol — coming soon.',
  )

  return (
    <>
      <PageHero
        eyebrow="From Municipal Hall"
        title="News and updates"
        description="Verified municipal announcements and direct post links are coming soon. In the meantime, follow Inabanga’s official Facebook pages below."
        crumbs={[{ label: 'News' }]}
      />

      <section>
        <div className="container-page py-12 sm:py-16">
          <Reveal>
            <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-card sm:p-12">
              <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Newspaper aria-hidden="true" className="size-7" />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
                {translate('Coming soon')}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl">
                {translate('Verified news archive is in progress')}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-ink-600 sm:text-base">
                {translate('To keep this portal accurate, we are replacing placeholder stories with verified posts and direct links from Inabanga’s official channels. For real-time announcements right now, visit the pages below.')}
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {officialChannels.map((channel, index) => (
              <Reveal key={channel.name} delay={index * 0.05} className="h-full">
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-float"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-extrabold text-ink-950 group-hover:text-brand-700">
                      {channel.name}
                    </h3>
                    <ExternalLink aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-400 transition group-hover:text-brand-700" />
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-6 text-ink-600">{translate(channel.description)}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
                    {translate('Open on Facebook')}
                  </span>
                </a>
              </Reveal>
            ))}
          </div>

          <div className="mt-10">
            <SourceNote href={city.facebook} linkLabel={translate('Visit Shine Inabanga on Facebook')}>
              {translate('Facebook does not expose an open public feed API for automatic syncing, so verified news posts are added manually.')}
            </SourceNote>
          </div>
        </div>
      </section>
    </>
  )
}
