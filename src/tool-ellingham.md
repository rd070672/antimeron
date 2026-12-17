---
layout: page
sidebar: false
aside: false
title: エリンガム図
description: 炭化物・酸化物・窒化物の標準生成ギブズエネルギーを温度に対して描きます。鉄やチタンの反応を重ね、指定した温度で数値を比較できます。
toolPath: /tools/ellingham
---

<script setup>
import Ellingham from '../.vitepress/theme/tools/Ellingham.vue'
</script>

<Ellingham>

## 基準量と図の読み方

金属 M と軽元素 X から $\mathrm{M}_{x}\mathrm{X}_{y}$ を 1 mol 生成するときの標準生成ギブズエネルギーを $\Delta_{\mathrm{f}}G^\circ$ とする。初期表示では取り込まれる C、O、N の原子 1 mol 当たりにそろえる。炭素の標準状態は黒鉛、酸素と窒素はそれぞれ気体の O₂ と N₂ である。

$$
\Delta G^\circ_{\mathrm{原子基準}}=\frac{\Delta_{\mathrm{f}}G^\circ}{y}
$$

例えば Fe₄N を 1 mol 作る反応は $4\mathrm{Fe}+\tfrac{1}{2}\mathrm{N}_{2}\rightarrow\mathrm{Fe}_{4}\mathrm{N}$ である。N₂ を 1 mol 消費する基準では反応式全体を 2 倍する。O₂ についても同じ換算を行い、炭化物は黒鉛 1 mol 基準を保つ。CO と CO₂ は気体の生成物として、消費した酸素量で換算する。

## 実際の雰囲気との関係

反応の進む向きは $\Delta G=\Delta G^\circ+RT\ln Q$ で決まる。$R$ は気体定数、$T$ は絶対温度、$Q$ は反応式の係数に従い活量から求める反応商である。純粋な凝縮相の活量を 1 とし、気体 X₂ を 1 mol 消費して固体のみを作る場合、理想気体近似では $Q=p^\circ/p_{\mathrm{X}_{2}}$ となる。

したがって C・O・N を含む系で生成物を予測するには、炭素活量、酸素・窒素分圧、合金中の金属の活量も必要になる。アンモニアによる窒化では NH₃ と H₂ の分圧が関わる。Fe₄N と Fe₂N は定比化合物として近似しており、組成幅や局所平衡、反応速度は扱わない。

## データと計算条件

- [NIST-JANAF 熱化学表](https://janaf.nist.gov/) の標準圧力は 0.1 MPa である。各物質の表で $\Delta_{\mathrm{f}}G^\circ$ のある温度点を直線で補間し、300～2000 K を表示する。固液両相をつないだ表では融解を含む。相転移付近の折れ曲がりは補間で丸まる。結晶相のみの表には準安定な領域も含む。SiC と Si₃N₄ は α 相を採用した。
- [Duta ほかの表1](https://d-nb.info/1365041573/34#page=3) によると、300～900 K で化合物 1 mol 当たりの生成ギブズエネルギーは Fe₄N で $-17.25+0.0586T$、Fe₂N で $-6.23+0.0446T$ である。単位は kJ/mol、温度は K である。[Fe₄N と窒素分圧の関係](https://www.mdpi.com/2079-6412/13/2/257) も参照されたい。
- Fe₃C は [Hallstedt ほかの評価](https://doi.org/10.1016/j.calphad.2010.01.004) に基づき、セメンタイトのギブズエネルギーから α 鉄 3 mol と黒鉛 1 mol の値を引いた。[熱力学パラメーター](https://github.com/pycalphad/pycalphad/blob/develop/pycalphad/tests/databases/cfe_broshe.tdb) の常圧項と磁気寄与を用い、α 鉄を基準にできる 300～1100 K に表示を限定した。

</Ellingham>
