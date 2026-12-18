<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { frontmatter, page } = useData()
const enabled = computed(() =>
  page.value.relativePath === 'index.md' || frontmatter.value.pageClass === 'article-page'
)
const controls = [
  { direction: 'up', label: 'ページの先頭へ' },
  { direction: 'down', label: 'ページの末尾へ' }
] as const

function jump(direction: 'up' | 'down') {
  window.scrollTo({
    top: direction === 'up' ? 0 : document.documentElement.scrollHeight,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  })
}
</script>

<template>
  <div v-if="enabled" class="page-scroll" role="group" aria-label="ページ内の移動">
    <button v-for="{ direction, label } in controls" :key="direction" type="button"
      :aria-label="label" :title="label" @click="jump(direction)">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
        :class="direction">
        <path d="M12 4v16m-7-7 7 7 7-7" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.page-scroll {
  position: fixed;
  right: calc(16px + env(safe-area-inset-right));
  bottom: calc(20px + env(safe-area-inset-bottom));
  z-index: 10;
  display: grid;
  gap: 10px;
  pointer-events: none;
}
.page-scroll button {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  box-shadow: var(--vp-shadow-2);
  pointer-events: auto;
}
.page-scroll button:hover { background: var(--vp-c-brand-2); }
.page-scroll button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.up { transform: rotate(180deg); }
@media (max-width: 639px) {
  .page-scroll { right: calc(8px + env(safe-area-inset-right)); gap: 8px; }
  .page-scroll button { width: 44px; height: 44px; }
  .page-scroll svg { width: 24px; height: 24px; }
}
@media print {
  .page-scroll { display: none; }
}
</style>
