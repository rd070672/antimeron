import { readFileSync } from 'node:fs'
import selections from './related.json' with { type: 'json' }

// 公開 ID で選び、カードの題名はリンク先の見出しに追従させる。
export function relatedArticles(sources, root) {
  const articles = new Map()
  for (const [id, path] of sources) {
    const text = readFileSync(new URL(path, root), 'utf8')
      .replace(/<!--[\s\S]*?-->|\x60{3}[\s\S]*?\x60{3}/g, '')
    const title = text.match(/^# +(.+)$/m)?.[1].replace(/\s*\{#[^}]+\}\s*$/, '').trim()
    if (!title) throw new Error('記事タイトルがありません: ' + path)
    articles.set(id, { title, text, category: path.split('/')[1] })
  }

  const result = new Map()
  for (const [id, source] of articles) {
    const [target, note] = selections[id] ?? suggest(id, source, articles)
    const article = articles.get(target)
    if (id === target || !article || !note?.trim()) {
      throw new Error('関連記事の指定を確認してください: ' + id + ' → ' + target)
    }
    result.set(id, { link: '/' + target, title: article.title, note })
  }
  return result
}

// 新規記事は執筆者が最初に参照した記事を優先。未指定なら小分類と題名の共通語で選ぶ。
function suggest(id, source, articles) {
  const field = id.split('/')[0]
  const links = source.text.matchAll(/(?<!!)\[[^\]]+\]\((\.{0,2}\/[-\w/]+)(?:#[^)]*)?\)/g)
  for (const [, path] of links) {
    const target = path.replace(/^\.\//, field + '/').replace(/^(?:\.\.)?\//, '')
    if (target !== id && articles.has(target)) return [target, readingNote(articles.get(target))]
  }
  const terms = new Set(source.title.match(/[A-Za-z0-9]+|[ァ-ヶー]+|[一-龠]{2,}/g))
  let best, high = -1
  for (const [candidate, article] of articles) {
    if (candidate === id) continue
    let score = candidate.startsWith(field + '/') ? 1 : 0
    if (score && article.category === source.category) score += 3
    for (const term of terms) if (article.title.includes(term)) score += 2
    if (score > high) { best = candidate; high = score }
  }
  if (!best) throw new Error('関連記事の候補がありません: ' + id)
  return [best, readingNote(articles.get(best))]
}

function readingNote(article) {
  const intro = article.text.split(/^# .+$/m)[1]?.trim().split(/\r?\n/)[0] ?? ''
  const sentence = intro.match(/^[^。]{8,120}。/)?.[0]
  if (sentence && !/[\x60$<>\[\]#]/.test(sentence)) return sentence
  const sections = Array.from(article.text.matchAll(/^## +(.+)$/gm), m =>
    m[1].replace(/\s*\{#[^}]+\}\s*$/, '').replace(/^\d+[.．]\s*/, '').trim()
  ).filter(s => !/参考|まとめ|[\x60$<>\[\]]/.test(s))
  return sections.slice(0, 2).join('、') || article.title
}
