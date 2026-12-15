import { readFileSync } from 'node:fs'

// 分野別目次をサイドバーの原本にする。コメント内のリンクは分類に含めない。
export function readCatalog(file) {
  const source = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  const sections = []
  const labels = new Map()
  let section, category

  for (const line of source.split(/\r?\n/)) {
    const heading = line.match(/^## (.+?)(?: \{#([^}]+)\})?$/)
    if (heading) {
      const [, text, anchor = text] = heading
      category = undefined
      section = { text, anchor, items: [] }
      sections.push(section)
      continue
    }
    if (!section) continue
    const summary = line.match(/^<summary(?: id="[^"]+")?>([^<]+)<\/summary>$/)
    if (summary) {
      category = { text: summary[1], collapsed: true, items: [] }
      section.items.push(category)
    }
    if (line === '</details>') category = undefined
    for (const [, text, id] of line.matchAll(/\[([^\]]+)\]\(([\w-]+\/[\w/-]+)\)/g)) {
      if (labels.has(id)) throw new Error('目次の重複: ' + id)
      const element = id.match(/^elem\/(\d+)-/)
      const label = element ? element[1] + '-' + text : text
      const parent = category ?? section
      const item = { text: label, link: '/' + id }
      labels.set(id, { ...item, field: section.text })
      parent.items.push(item)
    }
  }

  // 新着欄の題名とカテゴリは、保存フォルダではなく分野別目次から取得する。
  function recent(entries) {
    const rows = Object.entries(entries ?? {})
    if (!rows.length || rows.length > 12) throw new Error('新着記事は1〜12件です。')
    return rows.map(([id, date]) => {
      if (!labels.has(id)) throw new Error('新着記事が分野別目次にありません: ' + id)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date) {
        throw new Error('新着記事の日付を確認してください: ' + id)
      }
      return { ...labels.get(id), date }
    }).sort((a, b) => b.date.localeCompare(a.date))
  }
  // ランタノイドなど、表の表示順と原子番号順が異なる元素を並べ直す。
  const elements = sections.find(s => s.text === '周期表')
  elements.items.sort((a, b) => (parseInt(a.text) || 0) - (parseInt(b.text) || 0))
  return {
    recent,
    nav: sections.map(({ text, anchor }) => ({ text, link: '/#' + anchor })),
    sidebar: sections.map(({ text, items }) => ({ text, collapsed: true, items }))
  }
}
