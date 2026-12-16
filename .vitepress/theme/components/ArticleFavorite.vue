<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { requestLikes } from '../likes.mjs'
import { withBase } from 'vitepress'
import { useFavorites } from '../favorites'
import FavoriteButton from './FavoriteButton.vue'

const props = defineProps<{ link: string }>()
const { saved, error, setFavorite } = useFavorites([props.link])
const active = computed(() => saved.value.has(props.link))

const count = ref<number | null>(null)
const notice = ref('')
let version = 0

async function updateCount(action: 'get' | 'hit') {
  const current = ++version
  try {
    const value = await requestLikes(props.link, action)
    if (current === version) {
      count.value = value
      notice.value = ''
    }
  } catch {
    if (current !== version) return
    notice.value = action === 'hit'
      ? 'お気に入りに保存しました。いいねの加算結果を確認できません。'
      : 'いいね数を取得できません。'
  }
}

function toggle() {
  const save = !active.value
  if (!setFavorite(props.link, save)) return
  notice.value = ''
  if (!save) return
  // 解除しても記録を残す。通信が途切れた場合も二重加算を避けて再送しない。
  const key = 'bussei.wiki:liked:v1:' + props.link
  try {
    if (localStorage.getItem(key) !== null) return
    localStorage.setItem(key, '1')
  } catch {
    notice.value = 'お気に入りに保存しましたが、いいね数には反映できませんでした。'
    return
  }
  void updateCount('hit')
}

onMounted(() => updateCount('get'))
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
