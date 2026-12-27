#!/usr/bin/env node
/**
 * Sync real Inabanga, Bohol GAA (General Appropriations Act) projects
 * from the official BetterGov.ph Philippine Budget Data API.
 *
 * Usage: node scripts/sync-bettergov-budget.mjs
 */

import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const API_URL = 'https://budget.bettergov.ph/api/v1/gaa/search?q=Inabanga&limit=50'
const OUT_PATH = resolve('src/data/inabangaGaa.ts')

const res = await fetch(API_URL)
if (!res.ok) throw new Error(`HTTP ${res.status}`)
const json = await res.json()

const projects = (json.data || [])
  .filter((row) => /\binabanga\b/i.test(row.name || '') && !/\bhinabangan\b/i.test(row.name || ''))
  .map((row) => {
    const latestYear = Object.entries(row.years || {})
      .filter(([, v]) => (v?.amount || 0) > 0)
      .sort(([a], [b]) => Number(b) - Number(a))[0]
    return {
      name: row.name,
      department: row.department,
      year: latestYear ? Number(latestYear[0]) : 2026,
      amount: latestYear ? Number(latestYear[1].amount) : 0,
    }
  })
  .filter((p) => p.amount > 0)
  .sort((a, b) => b.amount - a.amount)

const totalAmount = projects.reduce((sum, p) => sum + p.amount, 0)

const ts = `// Auto-generated from https://budget.bettergov.ph/api/v1/gaa/search?q=Inabanga
// Exact Philippine pesos (GAA enacted budgets).

export interface InabangaGaaProject {
  name: string
  department: string
  year: number
  amount: number
}

export const inabangaGaaMeta = {
  sourceUrl: 'https://budget.bettergov.ph/',
  apiUrl: '${API_URL}',
  fetchedAt: '${new Date().toISOString().split('T')[0]}',
  projectCount: ${projects.length},
  totalAmount: ${totalAmount},
} as const

export const inabangaGaaProjects: InabangaGaaProject[] = ${JSON.stringify(projects, null, 2)}
`

writeFileSync(OUT_PATH, ts, 'utf8')
console.log(`Saved ${projects.length} real Inabanga GAA projects (total: PHP ${totalAmount.toLocaleString('en-PH')}) to ${OUT_PATH}`)
