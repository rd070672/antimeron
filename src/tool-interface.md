---
layout: page
sidebar: false
aside: false
title: 結晶界面設計
description: 基板と薄膜の結晶面を選び、面内の格子ミスマッチを比較します。接合モデルと参照用のスラブを CIF・POSCAR で保存できます。
toolPath: /tools/interface
---

<script setup>
import StructurePanel from '../.vitepress/theme/tools/StructurePanel.vue'
import { data } from '../.vitepress/theme/tools/interface.data.js'
</script>

<StructurePanel :source="data">

## 格子ミスマッチと面の選び方

基板と薄膜の界面に平行な二つの並進ベクトルを $u,v$ とする。各方向のミスマッチは、整合前の長さ $L$ を用い、基板を基準に次式で表す。

$$
f=\frac{L_{\mathrm{film}}-L_{\mathrm{sub}}}{L_{\mathrm{sub}}}\times100\ \%
$$

正なら薄膜の方が長く、負なら短い。例えば MgO(001) の [110] 方向の最短並進は $4.212/\sqrt{2}$ Å、Fe(001) の [100] 方向は $2.8665$ Å である。面内で45°回転した対応ではミスマッチは約 −3.75% となり、薄膜だけを基板に合わせるには約 +3.90% の伸びが必要である。[Fe/MgO の面方位と実験例](https://pmc.ncbi.nlm.nih.gov/articles/PMC10302391/)

各材料の低指数面など5面ずつを対象に、面内原始セルから指定倍率以下の部分格子を列挙し、短い基底とその近傍の向きの組み合わせを比較する。六方晶の面と方向は3指数で示し、(001) は底面 (0001) に対応する。面積倍率は原始セルの面積に対する比であり、辺の長さの比ではない。

基板と膜の面内ベクトルをそれぞれ列に並べた行列を $S,F$ とする。薄膜を基板に整合させる変形 $S F^{-1}$ の二つの特異値を $\lambda_i$ とすると、主ひずみは $\lambda_i-1$ である。絶対値の大きい方を小さくする順に候補を並べ、同じ値なら小面積を優先する。角度差もひずみに反映される。この順位は探索範囲内の幾何学的な比較であり、界面の安定性には終端、結合、欠陥や緩和も影響する。[面内格子の照合手法（Zur・McGill）](https://doi.org/10.1063/1.333084)

## 接合セルとエネルギーの求め方

基板の格子を固定し、薄膜の面内だけを一様に変形する。面間隔は向かい合う最外原子面間の高さの差、真空幅は周期境界を挟む外側の原子面間の距離である。界面の最近接距離は面内の周期性も含めて求める。接合前には終端と面内移動を変えて原子の接近を調べる。極性面や非対称スラブでは電荷補償や双極子補正も検討する。

接合構造と、そこから片側ずつを除いた二つのスラブで、原子数の対応、面内ひずみ、外面の状態および計算条件をそろえる。界面が一つの真空付きセルで、基板単独・薄膜単独・接合後の全エネルギーを $E_{\mathrm{s}},E_{\mathrm{f}},E_{\mathrm{j}}$（eV）、界面積を $A$（Å²）とすると、付着仕事 $W$（J/m²）は次式で求まる。

$$
W=16.02176634\,\frac{E_{\mathrm{s}}+E_{\mathrm{f}}-E_{\mathrm{j}}}{A}
$$

係数は 1 eV/Å² を J/m² に換算する値である。接合に使った二つの面の表面エネルギー $\gamma_{\mathrm{s}},\gamma_{\mathrm{f}}$ を同じひずみと参照条件で別途求めると、界面エネルギーは $\gamma_{\mathrm{int}}=\gamma_{\mathrm{s}}+\gamma_{\mathrm{f}}-W$ となる。緩和の条件を明示し、層厚、真空幅、波数点に対する収束を確認する。[付着仕事と界面エネルギーの計算例](https://doi.org/10.1021/acs.jpcc.0c11485)

## 格子定数の参照先

初期値は室温付近のバルクの概算値である。成長温度での比較や第一原理計算では、実測値や同じ計算条件で最適化した値に置き換える。

- [信光社の MgO 基板](https://www.shinkosha.com/product/epi_substrate/mgo/)・[SrTiO₃ 基板](https://www.shinkosha.com/product/epi_substrate/srtio3/)
- [WebElements の結晶構造表（Fe）](https://www.webelements.com/iron/crystal_structure_pdb.html)・[Si と Ge の格子定数](https://www.ioffe.ru/SVA/NSM/Semicond/SiGe/basic.html)
- [半導体の格子定数（北海道大学、表1.2）](https://eprints.lib.hokudai.ac.jp/repo/huscap/all/91024/NEMOTO_Kazuhiro.pdf#page=40)

</StructurePanel>
