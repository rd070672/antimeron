<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { useFavorites } from '../favorites'
import FavoriteButton from './FavoriteButton.vue'

const props = defineProps<{ link: string }>()
const { saved, error, setFavorite } = useFavorites([props.link])
const active = computed(() => saved.value.has(props.link))
</script>

<template>
  <div class="article-favorite">
    <FavoriteButton :active="active" @click="setFavorite(link, !active)" />
    <a v-if="active" :href="withBase('/favorites')">お気に入りを見る</a>
    <span v-if="error" role="alert">{{ error }}</span>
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
