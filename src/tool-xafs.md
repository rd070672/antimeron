---
layout: page
sidebar: false
aside: false
title: XAFS試料厚さ計算
description: 透過法の吸収端ステップと総吸収から、適切な試料厚さとペレットの秤量値を求めます。
toolPath: /tools/xafs
---

<script setup>
import Xafs from '../.vitepress/theme/tools/Xafs.vue'
</script>

<Xafs>

## 透過法での厚さの選び方

吸収端の前後で透過率が十分に変わり、かつ端直後にも透過光が残るようにする。試料の質量減弱係数を $a$（cm²/g）、面密度を $m$（g/cm²）とする。化学式から求めた各元素の質量分率を $w_i$ とし、光電吸収、干渉性散乱、非干渉性散乱を含めて足し合わせる。

$$
a=\sum_i w_i a_i,\qquad I/I_0=\exp(-am-B)
$$

$B$ は希釈材 BN の質量減弱係数と面密度の積である。対象元素の吸収端直前と直後の係数をそれぞれ $a_{-},a_{+}$ とする。他元素の寄与は同じエネルギーで一定とみなす。目標ステップ $J$ を満たす面密度と、総吸収の上限 $T$ から許される面密度のうち小さい値を採用する。

$$
m=\min\left(\frac{J}{a_{+}-a_{-}},\frac{T-B}{a_{+}}\right)
$$

初期値は $J=1$、$T=2.5$ とした。総吸収が 2.5 のとき透過率は約 8.2 % である。密度を $\rho$（g/cm³）、試料直径を $D$（cm）とすると、均質な箔に換算した厚さは $m/\rho$（cm）、試料質量は $\pi D^2m/4$（g）となる。

## 適用範囲

0.5〜120 keV の K・L 吸収端のうち、標準原子量と端前後の表データがそろうものを表示する。中性原子の表から得る目安であり、化学シフト、白線、粒径や厚さのむら、窓材の吸収を含めていない。[近接する別の吸収端](/tools/xray)と実際の透過強度を確認する。蛍光法では自己吸収も考慮するため、ここで求めた厚さを直接適用できない。

[SPring-8 BL14B2 の試料調製](https://support.spring8.or.jp/BL/bl14b2/xafs/help.html) ・ [Fundamentals of XAFS](https://millenia.cars.aps.anl.gov/xafs/xas_fun/xas_fundamentals.pdf#page=21) ・ [XrayDB 4.6.2 の Elam 表](https://xraypy.github.io/XrayDB/dbschema.html) ・ [CIAAW 標準原子量](https://www.ciaaw.org/abridged-atomic-weights.htm)

</Xafs>
