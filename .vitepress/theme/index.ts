import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ArticleFavorite from './components/ArticleFavorite.vue'
import PageScroll from './components/PageScroll.vue'
import RelatedBooks from './components/RelatedBooks.vue'
import RelatedReading from './components/RelatedReading.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ArticleFavorite', ArticleFavorite)
  },
  Layout: () => h(DefaultTheme.Layout, null, {
    'layout-bottom': () => h(PageScroll),
    'doc-before': () => h(RelatedReading),
    'doc-footer-before': () => h(RelatedBooks)
  })
} satisfies Theme
