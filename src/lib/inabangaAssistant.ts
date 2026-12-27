import { barangays } from '../data/barangays'
import { city } from '../data/city'
import { hotlines } from '../data/hotlines'
import { inabangaGaaMeta, inabangaGaaProjects } from '../data/inabangaGaa'
import { offices } from '../data/offices'
import { officials } from '../data/officials'
import { services } from '../data/services'
import { formatNumber, formatPeso, normalize } from './utils'

export interface AssistantSource {
  label: string
  href: string
  external?: boolean
}

export interface AssistantReply {
  text: string
  sources: AssistantSource[]
  followUp?: string
}

export const defaultSuggestions = [
  'Who is the Punong Barangay of Badiang?',
  'What are the emergency hotlines?',
  'Who is the Mayor and Vice Mayor?',
  'Population of Inabanga in 2024?',
  'How do I get a business permit?',
  'What are the GAA projects in Inabanga?',
]

function findBarangay(q: string) {
  // Match longest barangay name first so "Liloan Norte" beats "Liloan"
  const sorted = [...barangays].sort((a, b) => b.name.length - a.name.length)
  return sorted.find((b) => {
    const n = normalize(b.name)
    const plain = n.replace(/ñ/g, 'n')
    const qPlain = q.replace(/ñ/g, 'n')
    return new RegExp(`\\b${plain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(qPlain)
  })
}

export function answerInabangaQuestion(rawQuery: string): AssistantReply {
  const q = normalize(rawQuery)
  if (!q) {
    return {
      text: 'Ask me about Inabanga’s 50 barangays, officials, emergency hotlines, services, population, or national budget projects.',
      sources: [{ label: 'Town profile', href: '/city' }],
    }
  }

  // 1. Specific Barangay lookup
  const brgy = findBarangay(q)
  if (brgy) {
    const isCaptain = /\b(captain|punong|kapitan|leader|head|chair|sk|kagawad|council|official)\b/i.test(q)
    const isPop = /\b(pop|population|people|resident|rank|census|size|how many)\b/i.test(q)
    const lines: string[] = []
    if (isCaptain || !isPop) {
      lines.push(
        `Barangay ${brgy.name} (${brgy.district}):`,
        `• Punong Barangay: ${brgy.punongBarangay}`,
        `• SK Chairperson: ${brgy.skChairperson ?? 'Not listed'}`,
        `• Kagawads: ${brgy.kagawads.join(', ')}`,
      )
    }
    if (isPop || !isCaptain) {
      lines.push(
        `• 2024 POPCEN population: ${formatNumber(brgy.population2024)} (rank #${brgy.rank} of 50, ${brgy.share} share)`,
        `• 2020 Census: ${formatNumber(brgy.population2020)} (${brgy.change} change, ${brgy.apgr}/yr)`,
      )
    }
    return {
      text: lines.join('\n'),
      sources: [
        { label: `Barangay ${brgy.name} profile`, href: `/government/barangays/${brgy.slug}` },
        { label: 'PSA PSGC', href: 'https://psa.gov.ph/classification/psgc/barangays/0701224000', external: true },
        { label: 'DILG BIS', href: 'https://bis.dilg.gov.ph/', external: true },
      ],
      followUp: isCaptain
        ? `What is the population of ${brgy.name}?`
        : `Who is the Punong Barangay of ${brgy.name}?`,
    }
  }

  // 2. Emergency Hotlines
  if (/\b(hotline|emergency|mdrrmo|bfp|fire|pnp|police|tarsier|rescue|ambulance|boheco|power|outage|call|number|phone)\b/i.test(q)) {
    const primary = hotlines.slice(0, 5)
    const lines = primary.map((h) => `• ${h.label}: ${h.numbers.join(' / ')}`)
    return {
      text: `Official emergency hotlines for Inabanga (sourced from Shine Inabanga):\n${lines.join('\n')}\n\nFor life-threatening emergencies, you can also dial 911 or 117.`,
      sources: [
        { label: 'All Emergency Hotlines', href: '/hotlines' },
        { label: 'Shine Inabanga', href: city.facebook, external: true },
      ],
      followUp: 'What are the Municipal Hall office hours?',
    }
  }

  // 3. Mayor, Vice Mayor, Councilors / Officials
  if (/\b(mayor|vice mayor|official|councilor|kagawad|sb |sanggunian|ancla|cenabre|who leads|government)\b/i.test(q)) {
    const mayor = officials.find((o) => /mayor/i.test(o.role) && !/vice/i.test(o.role))
    const vice = officials.find((o) => /vice mayor/i.test(o.role))
    const councilors = officials.filter((o) => /councilor|member/i.test(o.role))
    return {
      text: [
        'Current elected officials of Inabanga, Bohol (2025–2028):',
        mayor ? `• Mayor: ${mayor.name}` : '',
        vice ? `• Vice Mayor: ${vice.name}` : '',
        councilors.length
          ? `• Sangguniang Bayan Members: ${councilors.map((c) => c.name).join(', ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n'),
      sources: [
        { label: 'Elected Officials', href: '/government/officials' },
        { label: 'Election History', href: 'https://dynasties.bettergov.ph/province/bohol/inabanga', external: true },
      ],
      followUp: 'What are the 50 barangays of Inabanga?',
    }
  }

  // 4. News / Announcements
  if (/\b(news|announcement|latest|update|post|facebook|shine inabanga)\b/i.test(q)) {
    return {
      text: 'The verified Better Inabanga news archive is coming soon while placeholder posts are replaced with direct links. For real-time announcements right now, check Shine Inabanga, Municipality of Inabanga, or LGU Inabanga – DRRM Office on Facebook.',
      sources: [
        { label: 'News page', href: '/news' },
        { label: 'Shine Inabanga', href: city.facebook, external: true },
        { label: 'Municipality of Inabanga', href: 'https://www.facebook.com/share/1Cp8idKP6s/?mibextid=wwXIfr', external: true },
      ],
      followUp: 'What are the emergency hotlines?',
    }
  }

  // 5. GAA / Infrastructure Projects / Budget
  if (/\b(gaa|project|budget|fund|money|revenue|expenditure|dpwh|philgeps|fdp|disclosure|coa|blgf|procurement|bid)\b/i.test(q)) {
    const top = inabangaGaaProjects.slice(0, 3)
    const total = formatPeso(inabangaGaaMeta.totalAmount)
    return {
      text: [
        `Inabanga has ${inabangaGaaProjects.length} national GAA-funded projects tracked from BetterGov Budget Data, totaling ${total}:`,
        ...top.map((p) => `• ${p.name} — ${formatPeso(p.amount)}`),
        '',
        `FY2024 municipal summary: ${formatPeso(city.revenue2024)} revenue / ${formatPeso(city.expenditures2024)} expenditures.`,
      ].join('\n'),
      sources: [
        { label: 'Projects tracker', href: '/transparency/projects' },
        { label: 'Budget & disclosures', href: '/transparency/budget' },
        { label: 'BetterGov Budget API', href: 'https://budget.bettergov.ph/', external: true },
      ],
      followUp: 'Where can I view Open PhilGEPS records?',
    }
  }

  // 6. Town facts / Population / ZIP / Hours / Address / Location
  if (/\b(population|zip|postal|address|location|where|hour|open|area|class|income|psgc|district|barangay count|how many barangay|history|raffia)\b/i.test(q)) {
    return {
      text: [
        'Municipality of Inabanga, Bohol (PSGC: 0701224000):',
        `• Classification: ${city.incomeClass} (${city.district})`,
        `• Population (2024 POPCEN): ${formatNumber(city.population2024)} · 2020 Census: ${formatNumber(city.population2020)}`,
        `• Land area: ${city.landAreaKm2} km² across ${city.barangayCount} barangays in ${city.districtCount} districts`,
        `• Address: ${city.address}`,
        `• Municipal Hall hours: ${city.hours}`,
      ].join('\n'),
      sources: [
        { label: 'Town profile', href: '/city' },
        { label: 'All 50 Barangays', href: '/government/barangays' },
      ],
      followUp: 'Who is the Punong Barangay of Poblacion?',
    }
  }

  // 7. Search Services & Offices
  const tokens = q.split(/\s+/).filter((t) => t.length >= 3 && !['how', 'what', 'where', 'when', 'who', 'the', 'can', 'for', 'get', 'about', 'with', 'from', 'and', 'inabanga', 'municipal'].includes(t))
  if (tokens.length > 0) {
    const matchedServices = services
      .map((s) => {
        const hay = normalize(`${s.title} ${s.summary} ${s.office}`)
        const score = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0)
        return { s, score }
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)

    if (matchedServices.length > 0) {
      const top = matchedServices[0]!.s
      const lines = matchedServices.map(
        (m) => `• ${m.s.title} — ${m.s.office}${m.s.classification ? ` (${m.s.classification})` : ''}`,
      )
      return {
        text: `Here are the closest matching municipal services:\n${lines.join('\n')}\n\nNote: Confirm the latest forms, requirements, and fees directly at the issuing office in Municipal Hall.`,
        sources: matchedServices.map((m) => ({
          label: m.s.title.length > 32 ? `${m.s.title.slice(0, 30)}…` : m.s.title,
          href: `/services/${m.s.slug}`,
        })),
        followUp: `What office handles ${top.title.toLowerCase()}?`,
      }
    }

    const matchedOffices = offices
      .map((o) => {
        const hay = normalize(`${o.name} ${o.sector} ${o.head}`)
        const score = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0)
        return { o, score }
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)

    if (matchedOffices.length > 0) {
      return {
        text: `Matching municipal offices:\n${matchedOffices.map((m) => `• ${m.o.name}`).join('\n')}`,
        sources: matchedOffices.map((m) => ({
          label: m.o.name.length > 32 ? `${m.o.name.slice(0, 30)}…` : m.o.name,
          href: `/government/offices/${m.o.slug}`,
        })),
      }
    }
  }

  return {
    text: 'I couldn’t find an exact match in Better Inabanga’s local records. Try asking about a specific barangay (e.g., “Badiang” or “Nabuad”), emergency hotlines, Mayor/Vice Mayor, 2024 population, a municipal service (e.g., “business permit”), or GAA projects.',
    sources: [
      { label: 'Search portal', href: '/search' },
      { label: 'Browse services', href: '/services' },
    ],
    followUp: 'What are the emergency hotlines?',
  }
}
