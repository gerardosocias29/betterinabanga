#!/usr/bin/env node
/**
 * Fetch latest public posts from the official Inabanga / Shine Inabanga
 * Facebook page using the official Meta Graph API.
 *
 * Why Graph API? Facebook blocks automated/unauthenticated HTML scraping
 * and RSS feeds are no longer natively served. Using the official Graph API
 * keeps this compliant, reliable, and safe to schedule in GitHub Actions.
 *
 * Usage:
 *   FB_PAGE_ID="MunicipalityOfInabanga" FB_PAGE_ACCESS_TOKEN="..." node scripts/fetch-shine-inabanga-news.mjs
 *
 * Output:
 *   Writes normalized items to src/data/shine-inabanga-feed.json
 */

import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const PAGE_ID = process.env.FB_PAGE_ID || '61589181557816'
const ACCESS_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN
const LIMIT = Number(process.env.FB_POST_LIMIT || 6)
const OUT_PATH = resolve('src/data/shine-inabanga-feed.json')

if (!ACCESS_TOKEN) {
  console.log(
    [
      'Skipped live fetch: FB_PAGE_ACCESS_TOKEN is not set.',
      'To enable automated syncing from the Shine Inabanga / Municipality of Inabanga Facebook page:',
      '  1. Create a Meta App and generate a Page Access Token with pages_read_engagement.',
      '  2. Set FB_PAGE_ID and FB_PAGE_ACCESS_TOKEN in your environment (or GitHub Actions secrets).',
      '  3. Re-run: node scripts/fetch-shine-inabanga-news.mjs',
    ].join('\n'),
  )
  process.exit(0)
}

const fields = ['id', 'message', 'created_time', 'permalink_url', 'full_picture'].join(',')
const apiUrl = new URL(`https://graph.facebook.com/v21.0/${encodeURIComponent(PAGE_ID)}/posts`)
apiUrl.searchParams.set('fields', fields)
apiUrl.searchParams.set('limit', String(LIMIT))
apiUrl.searchParams.set('access_token', ACCESS_TOKEN)

try {
  const res = await fetch(apiUrl)
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Meta Graph API returned ${res.status}: ${body}`)
  }

  const json = await res.json()
  const posts = (json.data || [])
    .filter((post) => post.message && post.permalink_url)
    .map((post) => {
      const lines = post.message.trim().split('\n').filter(Boolean)
      const rawTitle = lines[0] || 'Municipality of Inabanga update'
      const title = rawTitle.length > 96 ? `${rawTitle.slice(0, 93).trim()}…` : rawTitle
      const excerpt = post.message.replace(/\s+/g, ' ').trim().slice(0, 220)
      return {
        id: post.id,
        title,
        date: post.created_time,
        excerpt: excerpt.length === 220 ? `${excerpt}…` : excerpt,
        image: post.full_picture || null,
        sourceUrl: post.permalink_url,
      }
    })

  const payload = {
    source: `https://www.facebook.com/${PAGE_ID}`,
    fetchedAt: new Date().toISOString(),
    posts,
  }

  await writeFile(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8')
  console.log(`Saved ${posts.length} posts to ${OUT_PATH}`)
} catch (err) {
  console.error('Failed to fetch Shine Inabanga Facebook posts:', err instanceof Error ? err.message : err)
  process.exit(1)
}
