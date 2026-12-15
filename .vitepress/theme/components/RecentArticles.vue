<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'

type Article = { date: string; text: string; link: string; field: string }
type Field = { text: string; link: string }
const { frontmatter } = useData()
const articles = computed<Article[]>(() => frontmatter.value.recent)
const fields = computed<Field[]>(() => frontmatter.value.fields)
const selected = ref('')
const visible = computed(() => articles.value.filter(a => !selected.value || selected.value === a.field))
const groups = computed(() => {
  const days = new Map<string, Article[]>()
  for (const article of visible.value) {
    if (!days.has(article.date)) days.set(article.date, [])
    days.get(article.date)!.push(article)
  }
  return days
})
const fieldLink = computed(() => fields.value.find(f => f.text === selected.value)?.link)
function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return year + '年' + month + '月' + day + '日'
}
</script>

<template>
  <section class="recent" aria-labelledby="新着記事">
    <div class="recent-header">
      <h2 id="新着記事">新着記事<span aria-live="polite">（{{ visible.length }}件）</span></h2>
      <label class="filter">
        <select v-model="selected" aria-label="新着記事をカテゴリで絞り込む">
          <option value="">すべてのカテゴリ</option>
          <option v-for="field in fields" :key="field.text" :value="field.text">{{ field.text }}</option>
        </select>
      </label>
    </div>
    <div v-for="[date, items] in groups" :key="date" class="day">
      <time :datetime="date">{{ formatDate(date) }}更新</time>
      <ul>
        <li v-for="article in items" :key="article.link">
          <button type="button" class="badge" :data-field="article.field"
            :aria-pressed="selected === article.field"
            :aria-label="selected === article.field ? '絞り込みを解除' : article.field + 'で絞り込む'"
            @click="selected = selected === article.field ? '' : article.field">
            {{ article.field }}
          </button>
          <a :href="withBase(article.link)">{{ article.text }}</a>
        </li>
      </ul>
    </div>
    <p v-if="!visible.length && fieldLink" class="empty">
      直近{{ articles.length }}件に該当する記事はありません。
      <a :href="withBase(fieldLink)">{{ selected }}の目次を見る</a>
    </p>
    <div class="history"><a :href="withBase('/changelog')">更新履歴を見る</a></div>
  </section>
</template>

<style scoped>
.recent {
  margin-top: 64px;
  position: relative;
}
.recent-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 2px solid var(--vp-c-brand-1);
}
.recent h2 {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 22px;
  line-height: 1.5;
  scroll-margin-top: 90px;
}
.filter {
  position: relative;
  font-size: 14px;
}
.filter select {
  appearance: none;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-border);
  border-radius: 7px;
  padding: 6px 34px 6px 12px;
  line-height: 22px;
  cursor: pointer;
}
.filter::after {
  content: '';
  position: absolute;
  right: 14px;
  top: 12px;
  width: 7px;
  height: 7px;
  border-right: 1.5px solid var(--vp-c-text-2);
  border-bottom: 1.5px solid var(--vp-c-text-2);
  transform: rotate(45deg);
  pointer-events: none;
}
.day {
  display: grid;
  grid-template-columns: 11em minmax(0, 1fr);
  gap: 16px;
  padding: 17px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}
.day time {
  font-size: 14px;
  line-height: 26px;
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}
.recent ul {
  display: grid;
  gap: 14px;
  padding: 0;
  margin: 0;
  list-style: none;
}
.recent .day li {
  display: grid;
  grid-template-columns: 9em minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  margin: 0;
  padding: 0;
  line-height: 26px;
}
.day li a {
  color: var(--vp-c-text-1);
  font-weight: 600;
  text-decoration: none;
  overflow-wrap: anywhere;
}
.day li a:hover, .day li a:focus-visible {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.badge {
  --ink: var(--vp-c-brand-1);
  justify-self: start;
  padding: 2px 9px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--ink) 11%, transparent);
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
  line-height: 22px;
  white-space: nowrap;
}
.badge[data-field="実験"] { --ink: var(--vp-c-green-1); }
.badge[data-field="データサイエンス"] { --ink: var(--vp-c-purple-1); }
.badge[data-field="情報基盤"], .badge[data-field="その他"] { --ink: var(--vp-c-text-2); }
.badge[data-field="基礎・講義資料"], .badge[data-field="ノーベル賞"] { --ink: var(--vp-c-yellow-1); }
.badge:hover, .badge[aria-pressed="true"] { box-shadow: inset 0 0 0 1px currentColor; }
.recent :is(button, select, a):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.history {
  margin-top: 14px;
  text-align: right;
  font-size: 14px;
}
@media (max-width: 800px) {
  .day { grid-template-columns: 1fr; gap: 8px; }
}
@media (max-width: 560px) {
  .recent h2 { font-size: 18px; }
  .filter select { font-size: 13px; padding-left: 8px; padding-right: 26px; }
  .recent .day li { grid-template-columns: 1fr; gap: 5px; }
  .badge { font-size: 12px; }
}
</style>
