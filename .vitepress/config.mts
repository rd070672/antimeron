import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitepress'
import { mathRendering } from './math-cache.mjs'
import { readCatalog } from './theme/catalog.mjs'

const siteName = 'Bussei.wiki'
const siteOrigin = 'https://bussei.wiki'
const math = mathRendering()
const catalog = readCatalog(new URL('../src/index.md', import.meta.url))

function articleForPath(relativePath: string) {
  return catalog.articles.get(catalog.rewrites(relativePath).replace(/\.md$/, ''))
}

// https://vitepress.dev/reference/site-config
export default defineConfig({

  base: '/',
  lang: 'ja-JP',
  sitemap: { hostname: siteOrigin },
  srcDir: 'src',
  // 小分類を移動しても記事 ID と公開 URL は「分野/ファイル名」のままにする。
  rewrites: catalog.rewrites,
  buildConcurrency: 8,
  title: siteName,
  description: "材料科学と物性物理の基礎から、理論・計算・実験・データ解析の手法と応用までを解説します。",

  lastUpdated: {text: '最終更新', formatOptions: {dateStyle: 'short', timeStyle: 'medium'}},

  cleanUrls: true,
  ...math,
  markdown: {
    ...math.markdown,
    preConfig(md) {
      // 各記事のタイトル直後と本文の末尾に同じボタンを置く。
      md.core.ruler.after('block', 'article-favorite', state => {
        const article = articleForPath(state.env.relativePath ?? '')
        if (!article) return
        const heading = state.tokens.findIndex(t => t.type === 'heading_close' && t.tag === 'h1')
        const favoriteButton = () => {
          const button = new state.Token('html_block', '', 0)
          button.content = '<ArticleFavorite link="' + article.link + '" />\n'
          return button
        }
        state.tokens.splice(heading + 1, 0, favoriteButton())
        state.tokens.push(favoriteButton())
      })
    }
  },
  transformPageData({ relativePath, frontmatter }) {
    if (relativePath === 'index.md') {
      frontmatter.recent = catalog.recent(frontmatter.recent)
      frontmatter.fields = catalog.nav
    } else if (relativePath === 'favorites.md' || relativePath === 'ranking.md') {
      frontmatter.articles = Array.from(catalog.articles.values())
    } else if (articleForPath(relativePath)) {
      frontmatter.pageClass = 'article-page'
    }
  },

  // page には小分類のフォルダ名を除いた公開用のパスが渡される。
  transformHead({ page }) {
    if (page === '404.md') return []
    const path = page === 'index.md' ? '/' : '/' + page.replace(/\.md$/, '')
    const url = new URL(path, siteOrigin).href
    return [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }]
    ]
  },

  head: [
    ['script', {
      async: '',
      src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7426633673243107',
      crossorigin: 'anonymous'
    }],

    ['script', {}, `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','GTM-P94M7K39');`
    ],

    ["link", { rel: "icon", type: "image/png", href: "/images/favicon.png?v=6d335f78" }],

    ["meta", { property: "og:image", content: siteOrigin + '/images/crystal.jpg' }],
    ["meta", { property: "og:site_name", content: siteName }],
  ],

  // https://vitepress.dev/reference/default-theme-config
  themeConfig: {
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: '記事を検索', buttonAriaLabel: '記事を検索' },
              modal: {
                noResultsText: '該当する記事がありません',
                resetButtonTitle: '検索語を消去',
                footer: { selectText: '選択', navigateText: '移動', closeText: '閉じる' }
              }
            }
          }
        }
      }
    },
    returnToTopLabel: 'ページ上部へ',
    sidebarMenuLabel: '分野別記事',
    outline: { label: 'この記事の目次' },
    docFooter: { prev: '前の記事', next: '次の記事' },

    nav: [
      { text: 'ホーム', link: '/' },
      { text: '最新記事', link: '/#最新記事' },
      { text: '分野別記事', items: catalog.nav },
      { text: 'お気に入り', link: '/favorites' },
      { text: '人気記事', link: '/ranking' },
      { text: 'bussei.jp', link: 'https://bussei.jp/' },
      {
        text: 'その他',
        items: [
          { text: 'このサイトについて', link: '/about' },
          { text: '変更履歴', link: '/changelog' },
          { text: 'プライバシーポリシー', link: '/privacy' },
        ],
      },
    ],

    sidebar: [
      ...catalog.sidebar,
      { text: 'ホーム', link: '/' },
      { text: 'このサイトについて', link: '/about' },
      { text: '更新履歴', link: '/changelog' },
    ],

    socialLinks: [
      { icon: 'x', link: 'https://x.com/antimeron' },
      { icon: 'github', link: 'https://github.com/rd070672/bussei-wiki' }
    ],

    footer: {
      message: '<a href="/privacy">プライバシーポリシー</a>',
      copyright: '© 2026 - ' + siteName,
    },
  },

  // https://vitepress.dev/guide/extending-default-theme#overriding-internal-components
  vite: {
    resolve: {
      alias: [
        {
          find: /^.*\/VPHome\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/VPHome.vue', import.meta.url)
          )
        },
        {
          find: /^.*\/VPNavBarHamburger\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/components/VPNavBarHamburger.vue', import.meta.url)
          )
        }

      ]
    }
  }
})
