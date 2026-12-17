<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { frontmatter } = useData()
const related = computed(() => frontmatter.value.relatedReading)
</script>

<template>
  <aside v-if="related" class="article-reference related-reading" aria-label="関連記事">
    <p>関連記事</p>
    <p><a :href="withBase(related.link)">{{ related.title }}</a></p>
    <p>{{ related.note }}</p>
  </aside>
</template>
