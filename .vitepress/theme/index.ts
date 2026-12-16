import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import RelatedBooks from './components/RelatedBooks.vue'
import RelatedReading from './components/RelatedReading.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'doc-before': () => h(RelatedReading),
    'doc-footer-before': () => h(RelatedBooks)
  })
}
