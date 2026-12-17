<script setup>
import { withBase } from 'vitepress'
import { groups } from './menu.mjs'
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
    <div class="tool-wrap tool-body">
      <section v-for="group in groups" :key="group.text">
        <h2>{{ group.text }}</h2>
        <div class="cards">
          <a v-for="item in group.items" :key="item.link" :href="withBase(item.link)">
            <h3>{{ item.text }}<b aria-hidden="true">→</b></h3>
            <p>{{ item.summary }}</p>
          </a>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped src="./tools.css"></style>
<style scoped>
.cards {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.cards a {display:block;padding:22px;border:1px solid var(--line);border-radius:14px;
  background:var(--vp-c-bg-soft);box-shadow:var(--vp-shadow-1);transition:border-color .2s}
.cards a:hover,.cards a:focus-visible {border-color:var(--accent)}
section + section {margin-top:34px}
h2 {font-size:20px;line-height:30px;font-weight:650;margin-bottom:14px}
section:first-child h2 {color:white}
.cards h3 {display:flex;align-items:flex-start;justify-content:space-between;gap:8px;font-weight:650;font-size:18px;line-height:1.5;margin:0 0 10px}
.cards b {color:var(--accent)}
.cards b {font-size:20px}
.cards p {color:var(--muted);font-size:14px;line-height:1.8}
@media(max-width:850px){.cards {grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:570px){.cards {grid-template-columns:1fr;gap:12px}.cards a {padding:16px 20px}.cards h3 {margin:0 0 6px}}
</style>
