<script setup>
import { withBase } from 'vitepress'
import { tools } from './menu.mjs'
</script>

<template>
  <main class="physics-tool">
    <header class="tool-hero">
      <div class="tool-wrap">
        <p class="tool-label">Tools</p>
        <h1>ツール一覧</h1>
        <p class="tool-desc">単位換算から結晶構造の解析まで、ブラウザ上で計算できます。</p>
      </div>
    </header>
    <div class="tool-wrap tool-body cards">
      <a v-for="item in tools" :key="item.link" :href="withBase(item.link)">
        <span>{{ item.category }}<b aria-hidden="true">→</b></span>
        <h2>{{ item.text }}</h2>
        <p>{{ item.summary }}</p>
      </a>
    </div>
  </main>
</template>

<style scoped src="./tools.css"></style>
<style scoped>
.cards {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.cards a {display:block;padding:22px;border:1px solid var(--line);border-radius:14px;
  background:var(--vp-c-bg-soft);box-shadow:var(--vp-shadow-1);transition:border-color .2s}
.cards a:hover,.cards a:focus-visible {border-color:var(--accent)}
.cards span {display:flex;align-items:center;justify-content:space-between;color:var(--accent);font-size:14px;font-weight:600}
.cards b {font-size:20px}
.cards h2 {font-size:19px;font-weight:650;margin:16px 0 8px;line-height:1.5}
.cards p {color:var(--muted);font-size:14px;line-height:1.8}
@media(max-width:850px){.cards {grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:570px){.cards {grid-template-columns:1fr;gap:12px}.cards a {padding:16px 20px}.cards h2 {margin:6px 0}}
</style>
