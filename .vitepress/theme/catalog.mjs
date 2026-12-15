import { readFileSync } from 'node:fs'

// 分野別目次をサイドバーの原本にする。新着・コメント内のリンクは分類に含めない。
export function readCatalog(file) {
  const source = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  const sections = []
  const labels = new Map()
  const recent = new Map()
  let section, category, news = false

  for (const line of source.split(/\r?\n/)) {
    const heading = line.match(/^## (.+?)(?: \{#([^}]+)\})?$/)
    if (heading) {
      const [, text, anchor = text] = heading
      news = text === '新着記事'
      category = undefined
      section = { text, anchor, items: [] }
      if (!news) sections.push(section)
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
      const registry = news ? recent : labels
      if (registry.has(id)) throw new Error('目次の重複: ' + id)
      registry.set(id, text)
      if (news) continue
      const element = id.match(/^elem\/(\d+)-/)
      const label = element ? element[1] + '-' + text : text
      const parent = category ?? section
      parent.items.push({ text: label, link: '/' + id })
    }
  }

  if (!recent.size || recent.size > 12) throw new Error('新着記事は1〜12件です。')
  for (const [id, text] of recent) {
    if (!labels.has(id) || (!id.startsWith('elem/') && labels.get(id) !== text)) {
      throw new Error('新着記事と分野別目次の不一致: ' + id)
    }
  }
  // ランタノイドなど、表の表示順と原子番号順が異なる元素を並べ直す。
  const elements = sections.find(s => s.text === '周期表')
  elements.items.sort((a, b) => (parseInt(a.text) || 0) - (parseInt(b.text) || 0))
  return {
    nav: sections.map(({ text, anchor }) => ({ text, link: '/#' + anchor })),
    sidebar: sections.map(({ text, items }) => ({ text, collapsed: true, items }))
  }
}
