<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

// 同じ題材を異なる視点で扱う記事に限り、もう一方の読みどころを示す。
const pairs = [
  [
    ['calc/spin-easy', 'スピンを回転と二準位系から学ぶ'],
    ['calc/spin', '回転群と場の量子論からスピンを理解する']
  ],
  [
    ['calc/wannier', 'ブロッホ状態から局在軌道を作る'],
    ['calc/wannier-2', '最局在ワニエ関数からホール応答を計算する']
  ],
  [
    ['calc/quadrupole-theory', '四重極子の定義と感受率を確認する'],
    ['calc/quadrupole', '四重極応答と磁歪の関係を調べる']
  ],
  [
    ['calc/tddft-easy', '時間依存Kohn–Sham方程式から線形応答を導く'],
    ['calc/dft-td', 'TDDFTの計算条件と光学スペクトルの読み方を確認する']
  ],
  [
    ['data/materials-informatics', '材料データベースから物性予測までを見渡す'],
    ['other/lecture-materials-informatics', '材料・計測・プロセスを横断して講義形式で学ぶ']
  ],
  [
    ['other/enter-vector', '勾配・発散・回転を物理現象と結び付ける'],
    ['data/basis-vector-analysis', 'ベクトル解析を勾配法や自動微分に応用する']
  ],
  [
    ['exp/softmag-rf-phys', '回路と伝送線路から高周波計測の原理を学ぶ'],
    ['exp/softmag-rf-measurement', '透磁率と損失の測定に使う機器を選ぶ']
  ]
]

const { page } = useData()
const related = computed(() => {
  const path = page.value.relativePath.replace(/\.md$/, '')
  for (const [a, b] of pairs) {
    if (path === a[0]) return b
    if (path === b[0]) return a
  }
})
</script>

<template>
  <nav v-if="related" class="related-reading" aria-label="関連する解説">
    関連記事
    <a :href="withBase('/' + related[0])">{{ related[1] }}</a>
  </nav>
</template>

<style scoped>
.related-reading {
  margin-bottom: 20px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}
.related-reading a {
  margin-left: 0.6em;
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
