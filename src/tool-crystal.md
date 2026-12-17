---
layout: page
sidebar: false
aside: false
title: 結晶構造ビューア
description: CIF・POSCAR の読み込みや手入力で結晶を表示します。ファイル名・内容・入力値はブラウザ内で処理し、外部には送信しません。
toolPath: /tools/crystal/
---

<script setup>
import StructurePanel from '../.vitepress/theme/tools/StructurePanel.vue'
import { data } from '../.vitepress/theme/tools/crystal.data.js'
</script>

<StructurePanel :source="data">

## 結晶構造の組み立て方と見方

結晶系は格子の対称性を大きく分けた7種類の分類である。空間群は並進・回転・鏡映などを組み合わせた230種類の対称性を表す。番号から選ぶと、対応する結晶系と格子の中心化が設定される。

分率座標 $(x,y,z)$ の位置は、格子ベクトルを使って $\boldsymbol{r}=x\boldsymbol{a}+y\boldsymbol{b}+z\boldsymbol{c}$ と表せる。独立な原子位置に空間群の対称操作を施し、周期的に重なる点を除いて全原子位置を求める。空間群と元素数だけでは、物質の組成比や原子位置は決まらない。仮配置は対称性を確認するための例であり、物性計算には実験・計算で確かめた座標を使う。

- ユニットセルは入力格子、原始胞は元素配置を保つ最小体積の並進単位である。スーパーセルは入力格子を各軸に沿って繰り返す。境界上の複製は原子数に含めない。
- 方位 [uvw] は直接格子の方向、面 (hkl) の法線は逆格子の方向である。指定した側からセルの中心を見る。球の大きさは模式的で、結合線は原子間距離を基準に表示する。
- CIF は分率座標を用い、明示された対称操作を優先する。軸と原点の設定を確認すること。部分占有・混合サイト・磁気対称性には対応していない。POSCAR・CONTCAR は記載された全原子を使う。

構造例の Fe₃GaTe₂ は [単結晶 X 線回折の原子位置（表1）](https://doi.org/10.1107/S160057672600230X) に基づき、Fe サイトを完全占有としたモデルである。

[空間群と対称操作（spglib）](https://spglib.readthedocs.io/en/stable/) ・ [対称操作データとライセンス](/tools/crystal/groups.mjs) ・ [POSCAR 形式（VASP）](https://vasp.at/wiki/POSCAR)

</StructurePanel>
