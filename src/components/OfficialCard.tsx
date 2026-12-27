import { ExternalLink } from 'lucide-react'
import type { Official } from '../data/types'
import { LocalizedText } from '../i18n/LocalizedText'
import { useLanguage } from '../i18n/language'

interface OfficialCardProps {
  official: Official
  featured?: boolean
}

function sourceLabel(url: string) {
  if (url.includes('halalanresults')) return 'Halalan 2025 results'
  if (url.includes('facebook.com')) return 'Municipality of Inabanga page'
  return 'Official source'
}

export function OfficialCard({ official, featured = false }: OfficialCardProps) {
  const { translate } = useLanguage()
  const isUnverified = official.name.toLowerCase().includes('not yet verified')
  const showPhoto = Boolean(official.photo)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card">
      {showPhoto ? (
        <div className={`relative overflow-hidden bg-brand-50 ${featured ? 'aspect-[4/3]' : 'aspect-[4/4.4]'}`}>
          <img
            src={official.photo!}
            alt={`${translate('Portrait of')} ${official.name}`}
            loading="lazy"
            className="size-full object-cover object-top transition duration-500 group-hover:scale-[1.025]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-ink-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur">
            <LocalizedText text={official.role} />
          </span>
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        {!showPhoto ? (
          <span className="inline-flex w-fit rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-brand-800">
            <LocalizedText text={official.role} />
          </span>
        ) : null}
        <h3
          className={`text-balance font-extrabold leading-tight tracking-tight ${showPhoto ? '' : 'mt-3'} ${
            isUnverified ? 'text-ink-500' : 'text-ink-950'
          } ${featured ? 'text-xl' : 'text-base'}`}
        >
          {official.name}
        </h3>
        {official.note ? <p className="mt-2 flex-1 text-xs leading-5 text-ink-500">{official.note}</p> : null}
        {official.bioUrl ? (
          <a
            href={official.bioUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-800"
          >
            {translate(sourceLabel(official.bioUrl))}
            <ExternalLink aria-hidden="true" className="size-3" />
          </a>
        ) : (
          <p className="mt-4 text-xs font-medium text-ink-400">{translate('Pending official confirmation')}</p>
        )}
      </div>
    </article>
  )
}
