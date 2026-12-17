<script setup>
import { withBase } from 'vitepress'
defineProps({ items: { type: Array, required: true }, home: Boolean })
</script>

<template>
  <div class="cards" :class="{ home }">
    <a v-for="item in items" :key="item.link" :href="withBase(item.link)">
      <span v-if="home" class="category">{{ item.category }}</span>
      <h3>{{ item.text }}</h3>
      <p>{{ item.summary }}</p>
    </a>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
.cards.home {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.cards a {
  position: relative;
  display: block;
  padding: 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
  box-shadow: var(--vp-shadow-1);
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: border-color .2s;
}
.cards a::after {
  content: '→';
  position: absolute;
  top: 22px;
  right: 20px;
  line-height: 24px;
  color: var(--vp-c-brand-1);
  font-size: 20px;
}
.cards a:hover, .cards a:focus-visible { border-color: var(--vp-c-brand-1); }
.cards a:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.cards a:hover h3, .cards a:focus-visible h3 { color: var(--vp-c-brand-1); }
.cards h3 {
  margin: 0 24px 10px 0;
  font-weight: 650;
  font-size: 18px;
  line-height: 1.5;
  text-wrap: balance;
}
.cards p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.75;
}
.home a { padding: 17px 18px 19px; }
.home a::after { top: 14px; right: 16px; }
.category {
  display: block;
  margin: 0 22px 8px 0;
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
.home h3 { margin: 0 0 6px; font-size: 16px; }
@media (max-width: 959px) {
  .cards.home { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 850px) {
  .cards, .cards.home { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 570px) {
  .cards, .cards.home { grid-template-columns: 1fr; gap: 12px; }
  .cards a { padding: 16px 18px; }
  .cards a::after { top: 15px; right: 16px; }
  .cards h3 { margin-bottom: 6px; }
  .category { margin-bottom: 4px; }
}
</style>
