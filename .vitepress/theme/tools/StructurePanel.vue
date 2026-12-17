<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useData, withBase } from 'vitepress'
import { tools } from './menu.mjs'

defineProps({ source: String })
const { frontmatter, isDark } = useData()
const panel = ref()
const height = ref(820)
const loaded = ref(false)
function setTheme() {
  panel.value?.contentWindow?.postMessage({ dark: isDark.value }, '*')
}
function fit(event) {
  if (event.source !== panel.value?.contentWindow) return
  const h = event.data?.height
  if (Number.isInteger(h) && h > 0) height.value = h + 2
}
watch(isDark, setTheme)
onMounted(() => {
  window.addEventListener('message', fit)
  loaded.value = true
})
onBeforeUnmount(() => window.removeEventListener('message', fit))
</script>

<template>
  <div class="physics-tool">
    <header class="tool-hero">
      <div class="tool-wrap">
        <p class="tool-label">Tools</p>
        <h1>{{ frontmatter.title }}</h1>
        <p class="tool-desc">{{ frontmatter.description }}</p>
      </div>
    </header>
    <main class="tool-wrap tool-body">
      <iframe v-if="loaded" ref="panel" :srcdoc="source" :height="height" :title="frontmatter.title"
        sandbox="allow-scripts allow-downloads" @load="setTheme"></iframe>
      <div class="vp-doc notes"><slot /></div>
      <nav aria-label="他のツール">
        <a v-for="item in tools.filter(t => t.link !== frontmatter.toolPath)" :key="item.link"
          :href="withBase(item.link)">{{ item.text }} <span aria-hidden="true">→</span></a>
      </nav>
    </main>
  </div>
</template>

<style scoped src="./tools.css"></style>
<style scoped>
iframe { width:100%; border:0; display:block; }
</style>
