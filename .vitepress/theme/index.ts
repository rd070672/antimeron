import { h } from 'vue'
import { useData } from 'vitepress'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ArticleFavorite from './components/ArticleFavorite.vue'
import RelatedBooks from './components/RelatedBooks.vue'
import RelatedReading from './components/RelatedReading.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ArticleFavorite', ArticleFavorite)
  },
  Layout: () => h(DefaultTheme.Layout, null, {
    'doc-before': () => h(RelatedReading),
    'doc-footer-before': () => h(RelatedBooks),
    'doc-after': () => useData().frontmatter.value.relatedBooks?.length
      ? h('p', { class: 'amazon-disclosure' },
          'Amazonのアソシエイトとして、Bussei.wikiは適格販売により収入を得ています。')
      : null
  })
} satisfies Theme
