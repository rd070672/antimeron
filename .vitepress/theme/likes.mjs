// 記事と集計ジョブで同じ公開パスからキーを作る。
export async function requestLikes(link, action = 'get') {
  const bytes = new TextEncoder().encode(link.replace(/^\//, ''))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const key = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('')
  const res = await fetch('https://abacus.jasoncameron.dev/' + action + '/bussei.wiki-hearts/' + key, {
    cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
    keepalive: action === 'hit', signal: AbortSignal.timeout(8000)
  })
  const data = await res.json()
  if (action === 'get' && res.status === 404 && data.error === 'Key not found') return 0
  if (!res.ok || !Number.isSafeInteger(data.value) || data.value < 0) {
    throw new Error('Invalid like count: ' + res.status)
  }
  return data.value
}
