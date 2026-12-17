---
layout: page
sidebar: false
aside: false
title: TEM像・電子回折
description: 結晶を異なる方位から観察し、欠損前後の像と電子回折図形を比較します。構造ファイルと入力値はブラウザ内で処理し、外部には送りません。
toolPath: /tools/tem
---

<script setup>
import StructurePanel from '../.vitepress/theme/tools/StructurePanel.vue'
import { data } from '../.vitepress/theme/tools/tem.data.js'
</script>

<StructurePanel :source="data">

## 空孔のある原子列を探す

初期表示は正方晶 BaTiO₃ の $3\times3\times3$ スーパーセルである。O2 の 54 サイトのうち 3 個を空孔とした。[結晶構造ビューア](/tools/crystal/) と同じ方法でファイルや手入力から構造を作り、欠損を導入できる。比較の基準は読み込んだ構造である。すでに空孔を含むファイルから欠損前の原子位置は復元できない。

- [001] から見た原子列を選び、[110] に切り替える。同じ空孔でも、投影方向によって重なる原子の種類と数が変わる。指数は表示中のセルを基準とする。スーパーセルでは反射の指数も変わる。
- 欠損前後は同じ表示尺度を使う。差分は像と回折図形それぞれの最大絶対差で規格化し、青で低下、橙で増加を表す。色の濃さを別の条件と比較する際は数値も確認する。
- 同じ空孔配置が周期的に繰り返される。画面内に映った円の数は、セル内の空孔数と一致するとは限らない。孤立欠陥の散漫散乱を再現するモデルではない。

## 原子列と位相像

高角環状暗視野走査透過電子顕微鏡（HAADF-STEM）の簡易像では、同じ列の原子番号 $Z_j$ の寄与を $\sum_j Z_j^{1.7}$ として足し、指定した半値幅のガウス関数でぼかす。例えば同種原子が3個重なる列で1個欠けると、ぼかす前の寄与は約33 % 低下する。指数は検出角などに依存する。[原子番号と強度の関係（東京大学）](https://repository.dl.itc.u-tokyo.ac.jp/record/52621/files/A34439.pdf#page=54)

TEM 位相像は弱位相物体近似による。電子波長を $\lambda$、空間周波数の大きさを $g$、不足焦点を正とする焦点ずれを $\Delta f$、球面収差係数を $C_{\mathrm{s}}$ とする。長さの単位を Å にそろえ、次の位相差を使う。

$$
\chi(g)=\pi\lambda g^2\left(\frac{C_{\mathrm{s}}\lambda^2g^2}{2}-\Delta f\right)
$$

投影ポテンシャルに比例する各反射の複素振幅に $2\sin\chi$ を掛け、回折半径上限までの波を逆フーリエ変換して明暗を求める。焦点ずれによって明暗は反転しうる。空孔の位置が必ず暗くなるとは限らない。[コントラスト伝達関数（abTEM）](https://abtem.github.io/doc/user_guide/walkthrough/contrast_transfer_function.html)

## 回折図形と面間隔

晶帯軸 $[uvw]$ に対して $hu+kv+lw=0$ となる零次ラウエ帯の反射を扱う。原子 $j$ の分率座標を $(x_j,y_j,z_j)$、中性原子の電子散乱因子を $f_j(g)$ として、単一散乱を仮定した強度を求める。

$$
I_{hkl}\propto\left|\sum_j f_j(g)\exp[-2\pi i(hx_j+ky_j+lz_j)]\right|^2
$$

空孔があると、波の打ち消し合いが弱まり、元の構造で消えていた反射が現れる場合もある。面間隔は $d=1/g$ である。カメラ長を $L$ とすると、小角近似で回折半径は $R\simeq L\lambda/d$ となる。実測半径から得た候補は複数の反射とその角度で照合する。加速電圧とカメラ長は半径の換算に用い、逆空間表示のスポット間隔は変えない。

多重散乱、熱振動、試料厚さによる強度振動、検出器応答は含まない。実測像から欠損率を定量するには、厚さ・収差・検出条件をそろえたマルチスライス計算などとの比較が必要である。

[消滅則（日本電子）](https://www.jeol.co.jp/words/emterms/20121023.044959.html) ・ [電子散乱因子（Lobato・Van Dyck、2014年）](https://doi.org/10.1107/S205327331401643X) ・ [係数表（abTEM、H〜Lr）](https://github.com/abTEM/abTEM/blob/main/abtem/parametrizations/data/lobato.json)

</StructurePanel>
