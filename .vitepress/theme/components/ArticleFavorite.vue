<script setup lang="ts">
import { withBase } from 'vitepress'
import { useArticleFavorite } from '../useArticleFavorite'
import FavoriteButton from './FavoriteButton.vue'

const props = defineProps<{ link: string }>()
const { active, count, error, notice, toggle } = useArticleFavorite(props.link)
</script>

<template>
  <div class="article-favorite">
    <FavoriteButton :active="active" :count="count" @click="toggle" />
    <a v-if="active" :href="withBase('/favorites')">お気に入りを見る</a>
    <span v-if="error" role="alert">{{ error }}</span>
    <span v-else-if="notice" role="status">{{ notice }}</span>
  </div>
</template>

<style scoped>
.article-favorite {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
  margin: 16px 0;
  font-size: 14px;
}
.article-favorite a {
  color: #007580;
  font-weight: 600;
}
:global(.dark .article-favorite a) { color: #61dbe8; }
</style>
