<script setup>
import { useData, withBase } from 'vitepress'
import { tools } from './menu.mjs'
const { frontmatter }=useData()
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
      <slot />
      <div class="vp-doc notes"><slot name="notes" /></div>
      <nav aria-label="他のツール">
        <a v-for="item in tools.filter(t=>t.link!==frontmatter.toolPath)" :key="item.link"
           :href="withBase(item.link)">{{ item.text }} <span aria-hidden="true">→</span></a>
      </nav>
    </main>
  </div>
</template>

<style scoped src="./tools.css"></style>
<style scoped>
@media(max-width:375px) { .tool-wrap {width:calc(100% - 20px)} }
</style>
