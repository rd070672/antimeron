export const tools = [
  { text: '磁化・磁場単位変換', link: '/tools/magnetic-units', category: '磁気', summary: '磁化と磁場の値を SI 単位系と CGS 単位系の間で換算します。' },
  { text: 'FMR・ダンピング定数解析', link: '/tools/fmr', category: '磁気', summary: '強磁性共鳴の磁場と周波数を換算し、磁場掃引の線幅からダンピング定数 α を求めます。' },
  { text: '磁歪・磁気弾性定数変換', link: '/tools/magnetostriction', category: '磁気', summary: '弾性定数と磁気弾性定数から、指定方向の磁歪と磁気弾性エネルギー密度を求めます。' },
  { text: '磁壁幅・交換長計算', link: '/tools/domain-wall', category: '磁気', summary: '交換スティフネスや異方性から磁壁の幅と交換長を見積もります。' },
  { text: '結晶構造ビューア', link: '/tools/crystal/', category: '結晶構造・回折', summary: 'CIF・POSCAR や手入力から結晶を立体表示し、原子空孔を配置します。' },
  { text: '粉末XRDシミュレーション', link: '/tools/xrd', category: '結晶構造・回折', summary: '結晶構造とX線の波長から粉末回折パターンを描き、ピークの面指数と面間隔を調べます。' },
  { text: 'TEM像・電子回折', link: '/tools/tem', category: '結晶構造・回折', summary: '方位や欠損による像と回折図形の変化を比較し、原子対分布関数（ePDF）を解析します。' },
  { text: 'at.%⇔wt.%変換', link: '/tools/composition', category: '材料設計', summary: '元素の原子量を使い、原子百分率と質量百分率を相互に換算します。' },
  { text: '混合エンタルピー計算', link: '/tools/mixing', category: '材料設計', summary: '合金の混合エンタルピーを見積もり、指定範囲で最小・最大となる組成を提案します。' },
  { text: '結晶界面設計', link: '/tools/interface', category: '材料設計', summary: '基板と薄膜の面を比較して接合セルを作り、界面エネルギーを求めます。' },
  { text: 'X線吸収端・蛍光X線', link: '/tools/xray', category: 'X線分光', summary: '周期表から元素を選び、吸収端と蛍光線のエネルギーを調べます。' },
  { text: 'XAFS試料厚さ計算', link: '/tools/xafs', category: 'X線分光', summary: '透過法の吸収端ステップと総吸収から、適切な試料厚さとペレットの秤量値を求めます。' },
  { text: '平均自由行程計算', link: '/tools/mean-free-path', category: '輸送・電磁気', summary: '固体中の電子の非弾性散乱、金属の電気伝導、気体分子の衝突をモデル別に見積もります。' },
  { text: '表皮深さ計算', link: '/tools/skin-depth', category: '輸送・電磁気', summary: '周波数や抵抗率を変えて、電磁場が導体に浸透する深さを求めます。' }
]

export const groups = [...new Set(tools.map(t => t.category))].map(text => ({
  text, items: tools.filter(t => t.category === text)
}))
