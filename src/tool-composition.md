---
layout: page
sidebar: false
aside: false
title: at.%⇔wt.%変換
description: 元素と組成を入力し、原子百分率（at.%）と質量百分率（wt.%）を相互に変換します。
tool: composition
---

<script setup>
import ToolPanel from '../.vitepress/theme/tools/ToolPanel.vue'
</script>

<ToolPanel>

## 原子数と質量の関係

元素 $i$ の原子百分率を $x_i$、質量百分率を $w_i$、相対原子質量を $A_i$ とする。原子数から質量に直すには原子量を掛け、質量から原子数の比に直すには原子量で割る。

$$
w_i=100\frac{x_i A_i}{\sum_j x_j A_j},\qquad
x_i=100\frac{w_i/A_i}{\sum_j w_j/A_j}
$$

例えば、Fe と Ni の原子数比が 3 対 1 のときは、at.% 側に 3 と 1 を入力しても 75 と 25 を入力しても同じ結果になる。Ni の原子量は Fe より大きいため、Ni の質量百分率は 25% より大きくなる。

原子量は CIAAW の2024年版簡略表に基づく84元素の代表値である。標準原子量が定められていない元素や、同位体濃縮試料には適用しない。表示値を丸めるため、合計が100%からわずかにずれる場合がある。

[標準原子量の簡略表（CIAAW）](https://www.ciaaw.org/abridged-atomic-weights.htm) ・ [元素の周期表](/elem/table)

</ToolPanel>
