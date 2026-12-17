<script setup>
import { useData } from 'vitepress'
import { groups } from './menu.mjs'
import ToolCards from './ToolCards.vue'

const { frontmatter } = useData()
</script>

<template>
  <main class="physics-tool">
    <header class="tool-hero">
      <div class="tool-wrap">
        <p class="tool-label">Tools</p>
        <h1>{{ frontmatter.title }}</h1>
        <p class="tool-desc">{{ frontmatter.description }}</p>
      </div>
    </header>
    <div class="tool-wrap tool-body">
      <section v-for="group in groups" :key="group.text">
        <h2>{{ group.text }}</h2>
        <ToolCards :items="group.items" />
      </section>
    </div>
  </main>
</template>

<style scoped src="./tools.css"></style>
<style scoped>
section + section {margin-top:34px}
h2 {font-size:20px;line-height:30px;font-weight:650;margin-bottom:14px}
section:first-child h2 {color:white}
</style>
