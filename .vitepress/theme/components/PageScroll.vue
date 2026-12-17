<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const { frontmatter, page } = useData()
const enabled = computed(() =>
  page.value.relativePath === 'index.md' || frontmatter.value.pageClass === 'article-page'
)
const scrollable = ref(false)
const goUp = ref(false)
const label = computed(() => goUp.value ? 'ページの先頭へ' : 'ページの末尾へ')
let observer: ResizeObserver

function update() {
  const distance = document.documentElement.scrollHeight - window.innerHeight
  scrollable.value = distance > 1
  // 短いページでも末尾では必ず上向きにする。
  goUp.value = window.scrollY >= Math.min(160, distance / 2)
}

function jump() {
  window.scrollTo({
    top: goUp.value ? 0 : document.documentElement.scrollHeight,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  })
}

onMounted(() => {
  update()
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  observer = new ResizeObserver(update)
  observer.observe(document.body)
})
watch(() => page.value.relativePath, update, { flush: 'post' })
onUnmounted(() => {
  observer.disconnect()
  window.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
})
</script>

<template>
  <button v-if="enabled && scrollable" type="button" class="page-scroll"
    :aria-label="label" :title="label" @click="jump">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
      :class="{ up: goUp }">
      <path d="M12 4v16m-7-7 7 7 7-7" />
    </svg>
  </button>
</template>

<style scoped>
.page-scroll {
  position: fixed;
  right: calc(16px + env(safe-area-inset-right));
  bottom: calc(20px + env(safe-area-inset-bottom));
  z-index: 10;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  box-shadow: var(--vp-shadow-2);
}
.page-scroll:hover { background: var(--vp-c-brand-2); }
.page-scroll:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.up { transform: rotate(180deg); }
@media print {
  .page-scroll { display: none; }
}
</style>
