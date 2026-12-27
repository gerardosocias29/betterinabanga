import { ArrowRight, ExternalLink, Landmark, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'
import { SourceNote } from '../components/SourceNote'
import { inabangaGaaMeta, inabangaGaaProjects } from '../data/inabangaGaa'
import { usePageMeta } from '../lib/usePageMeta'
import { formatNumber, formatPeso } from '../lib/utils'

const years = Array.from(new Set(inabangaGaaProjects.map((p) => p.year))).sort((a, b) => b - a)

export function ProjectsPage() {
  const [query, setQuery] = useState('')
  const [selectedYear, setSelectedYear] = useState<'all' | number>('all')

  usePageMeta(
    'National budget projects in Inabanga',
    'Enacted General Appropriations Act (GAA) infrastructure and national government projects in Inabanga, Bohol, sourced from BetterGov.ph Philippine Budget Data API.',
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return inabangaGaaProjects.filter((project) => {
      if (selectedYear !== 'all' && project.year !== selectedYear) return false
      if (!q) return true
      return (
        project.name.toLowerCase().includes(q) ||
        project.department.toLowerCase().includes(q) ||
        String(project.year).includes(q)
      )
    })
  }, [query, selectedYear])

  const filteredTotal = useMemo(() => filtered.reduce((sum, p) => sum + p.amount, 0), [filtered])

  return (
    <>
      <PageHero
        eyebrow="Transparency"
        title="Projects in Inabanga"
        description="Enacted national budget (GAA) projects mentioning Inabanga, Bohol — pulled directly from the BetterGov.ph Philippine Budget Data API in exact Philippine pesos."
        crumbs={[{ label: 'Transparency', href: '/transparency' }, { label: 'Projects' }]}
      >
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-700">
            {formatNumber(inabangaGaaMeta.projectCount)} verified projects
          </span>
          <span className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-700">
            {formatPeso(inabangaGaaMeta.totalAmount)} total enacted GAA
          </span>
          <span className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-700">
            Updated {inabangaGaaMeta.fetchedAt}
          </span>
        </div>
      </PageHero>

      <section className="border-b border-line bg-surface">
        <div className="container-page py-8">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-ink-500">Showing projects</p>
              <p className="mt-2 text-3xl font-extrabold tabular-nums text-brand-900">{formatNumber(filtered.length)}</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-ink-500">Filtered budget total</p>
              <p className="mt-2 text-3xl font-extrabold tabular-nums text-brand-900">{formatPeso(filteredTotal)}</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-ink-500">Latest fiscal year</p>
              <p className="mt-2 text-3xl font-extrabold tabular-nums text-brand-900">{years[0] ?? 2026}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex flex-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 py-2.5 shadow-sm focus-within:border-brand-700">
              <Search aria-hidden="true" className="size-4 shrink-0 text-ink-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search project name, barangay, or agency…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-400"
              />
            </label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by year">
              <button
                type="button"
                onClick={() => setSelectedYear('all')}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                  selectedYear === 'all'
                    ? 'bg-brand-800 text-white'
                    : 'border border-line bg-white text-ink-700 hover:border-brand-300'
                }`}
              >
                All years
              </button>
              {years.map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => setSelectedYear(year)}
                  className={`rounded-lg px-3 py-2 text-xs font-bold tabular-nums transition ${
                    selectedYear === year
                      ? 'bg-brand-800 text-white'
                      : 'border border-line bg-white text-ink-700 hover:border-brand-300'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container-page py-12 sm:py-16">
          {filtered.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((project, index) => (
                <Reveal key={`${project.name}-${project.year}`} delay={(index % 4) * 0.03} className="h-full">
                  <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition hover:border-brand-700">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800">
                        FY {project.year}
                      </span>
                      <span className="text-base font-extrabold tabular-nums text-brand-900">
                        {formatPeso(project.amount)}
                      </span>
                    </div>
                    <h2 className="mt-3 text-base font-bold leading-snug text-ink-950">{project.name}</h2>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-ink-500">
                      <Landmark aria-hidden="true" className="size-3.5 shrink-0 text-brand-700" />
                      {project.department}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center">
              <p className="text-sm font-semibold text-ink-700">No projects matched your filter.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setSelectedYear('all')
                }}
                className="mt-3 rounded-lg bg-brand-800 px-4 py-2 text-xs font-bold text-white hover:bg-brand-900"
              >
                Reset filters
              </button>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm text-ink-600">
              Looking for local municipal disclosures, bid bulletins, or COA audit reports?
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/transparency"
                viewTransition
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800"
              >
                Open transparency hub
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a
                href={inabangaGaaMeta.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-700 hover:text-brand-800"
              >
                budget.bettergov.ph
                <ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            </div>
          </div>

          <div className="mt-6">
            <SourceNote href={inabangaGaaMeta.apiUrl} linkLabel="Open raw BetterGov.ph Budget API JSON">
              These enacted GAA line items reflect national government appropriations specifically mentioning
              “Inabanga” (false-positive “Hinabangan, Samar” records excluded). Amounts are in exact Philippine pesos.
            </SourceNote>
          </div>
        </div>
      </section>
    </>
  )
}
