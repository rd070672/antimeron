import { writeFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'
import { readCatalog } from './catalog.mjs'
import { requestLikes } from './likes.mjs'

const catalog = readCatalog(new URL('../../src/index.md', import.meta.url))
const links = Array.from(catalog.articles.values(), article => article.link)
const counts = {}
let updatedAt = null

// 集計先の障害時にも、前回公開した記事ごとの累計を残す。
try {
  const res = await fetch('https://bussei.wiki/ranking.json', { signal: AbortSignal.timeout(8000) })
  if (res.ok) {
    const previous = await res.json()
    for (const link of links) {
      const value = previous.counts?.[link]
      if (Number.isSafeInteger(value) && value > 0) counts[link] = value
    }
    if (Number.isFinite(Date.parse(previous.updatedAt))) updatedAt = previous.updatedAt
  }
} catch {
  console.warn('前回のランキングを取得できませんでした。')
}

// Abacus の上限（10秒に30件）に余裕を持たせ、全記事の照会は公開時だけ行う。
const batchSize = 8
let fetched = 0
let failedBatches = 0
for (let start = 0; start < links.length; start += batchSize) {
  if (start) await sleep(3600)
  const batch = links.slice(start, start + batchSize)
  const results = await Promise.allSettled(batch.map(link => requestLikes(link)))
  const before = fetched
  results.forEach((result, index) => {
    if (result.status !== 'fulfilled') return
    fetched++
    const link = batch[index]
    if (result.value > (counts[link] ?? 0)) counts[link] = result.value
  })
  failedBatches = fetched === before ? failedBatches + 1 : 0
  if (failedBatches >= 3) break
}
if (fetched) updatedAt = new Date().toISOString()
console.log('いいね数を取得した記事数', fetched, '/', links.length)
writeFileSync('ranking.json', JSON.stringify({ updatedAt, counts, partial: fetched < links.length }))
