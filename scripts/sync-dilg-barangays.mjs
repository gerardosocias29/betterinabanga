#!/usr/bin/env node
/**
 * Sync official barangay officials for Inabanga, Bohol (PSGC 07-012-24)
 * from the public DILG Barangay Information System (BIS) API.
 *
 * Usage: node scripts/sync-dilg-barangays.mjs
 *
 * Privacy note: Personal mobile numbers and personal email addresses returned
 * by the API are intentionally NOT stored in the public repository.
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const BASE_URL = 'https://bis.dilg.gov.ph/bops/default/master-filter'
const BARANGAYS_TS = resolve('src/data/barangays.ts')

function titleCase(str = '') {
  return str
    .trim()
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\b(Jr|Sr)\b/g, '$1.')
    .replace(/\b(Ii|Iii|Iv)\b/g, (m) => m.toUpperCase())
    .replace(/\.\./g, '.')
    .replace(/\s+/g, ' ')
}

function formatName(row) {
  const first = titleCase(row.FIRSTNAME || '')
  const midRaw = (row.MIDDLENAME || '').trim()
  const middle =
    midRaw && midRaw.toUpperCase() !== 'NONE' && midRaw !== 'N/A' && midRaw !== '-'
      ? `${titleCase(midRaw.charAt(0))}.`
      : ''
  const last = titleCase(row.LASTNAME || '')
  const suffixRaw = (row.SUFFIX || '').trim()
  const suffix =
    suffixRaw && suffixRaw.toUpperCase() !== 'NONE' && suffixRaw !== 'N/A'
      ? titleCase(suffixRaw)
      : ''
  return [first, middle, last, suffix].filter(Boolean).join(' ')
}

function normalizeKey(name = '') {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
}

async function fetchBarangay(code) {
  const url = `${BASE_URL}?region=07&province=012&citymun=24&brgy=${String(code).padStart(3, '0')}`
  const res = await fetch(url, {
    headers: {
      accept: 'application/json, text/javascript, */*; q=0.01',
      referrer: 'https://dilg.gov.ph/',
    },
  })
  if (!res.ok) return []
  const data = await res.json()
  return Array.isArray(data) ? data : []
}

// Fetch codes 001..060 (Inabanga has 50 barangays; extra codes cover any non-contiguous numbering)
const results = new Map()
for (let i = 1; i <= 60; i++) {
  const rows = await fetchBarangay(i)
  if (!rows.length) continue
  const brgyName = rows[0].barangay_m
  if (!brgyName) continue

  const pbRow = rows.find((r) => /punong barangay/i.test(r.POSITION || ''))
  const kagawadRows = rows.filter((r) => /sangguniang barangay member/i.test(r.POSITION || ''))
  const skRow = rows.find((r) => /sk chairperson/i.test(r.POSITION || ''))

  results.set(normalizeKey(brgyName), {
    name: brgyName,
    punongBarangay: pbRow ? formatName(pbRow) : null,
    kagawads: kagawadRows.map(formatName).slice(0, 8),
    skChairperson: skRow ? formatName(skRow) : null,
  })
  process.stdout.write('.')
}
console.log(`\nFetched ${results.size} barangays from bis.dilg.gov.ph`)

// Read existing src/data/barangays.ts and safely update each matching barangay object
const rawTs = readFileSync(BARANGAYS_TS, 'utf8')
const match = rawTs.match(/export const barangays: Barangay\[\] = (\[[\s\S]*\]);/)
if (!match) {
  throw new Error('Could not parse barangays array from src/data/barangays.ts')
}

const list = JSON.parse(match[1])
let updated = 0
const missing = []

for (const brgy of list) {
  const key = normalizeKey(brgy.name)
  const hit = results.get(key)
  if (hit) {
    if (hit.punongBarangay) brgy.punongBarangay = hit.punongBarangay
    if (hit.kagawads.length) brgy.kagawads = hit.kagawads
    if (hit.skChairperson) brgy.skChairperson = hit.skChairperson
    brgy.dilgSourceUrl = 'https://bis.dilg.gov.ph/'
    updated++
  } else {
    missing.push(brgy.name)
  }
}

const output = `import type { Barangay } from './types.ts';

export const barangayDilgSourceUrl = 'https://bis.dilg.gov.ph/';

export const barangays: Barangay[] = ${JSON.stringify(list, null, 2)};
`

writeFileSync(BARANGAYS_TS, output, 'utf8')
console.log(`Updated ${updated}/${list.length} barangays in src/data/barangays.ts`)
if (missing.length) {
  console.log('Unmatched barangays:', missing.join(', '))
}
