import { standard, dot } from './cell.mjs'

const prototype = {
  194: [ ['Fe',0,0,.67296], ['Fe',2/3,1/3,.75], ['Ga',1/3,2/3,.75], ['Te',2/3,1/3,.59053] ]
}
export const fgat = prototype[194]
export const fgatNote = 'Fe₃GaTe₂ の回折データを基に Fe 欠損を除いた理想化モデルです。格子定数には入力値を使用します。'

// Only use tabulated positions with the matching setting and species.
export function suggest(g,names) {
  const same = (...symbols) => names.length===symbols.length && symbols.every(s=>names.includes(s))
  let example
  if (g === standard[g.n-1]) {
    if(g.n===194 && same('Fe','Ga','Te')) return {sites:fgat,note:fgatNote}
    if(g.n===194 && names.length===1) example=[[names[0],1/3,2/3,.25]]
    if(g.n===225 && names.length===2) example=[[names[0],0,0,0],[names[1],.5,.5,.5]]
    if(g.n===216 && names.length===2) example=[[names[0],0,0,0],[names[1],.25,.25,.25]]
    if(g.n===221 && same('Sr','Ti','O')) example=[['Sr',0,0,0],['Ti',.5,.5,.5],['O',.5,.5,0]]
    if(g.n===136 && same('Ti','O')) example=[['Ti',0,0,0],['O',.305,.305,0]]
  }
  if(example) return {sites:example,note:'構造型に基づく配置例です。実際の組成・座標を確認してください。'}

  // Prefer simple special positions. Never assign two species to the same symmetry orbit.
  const sites=[], used=new Set()
  const key=v=>v.map(x=>((Math.round(x*1e6)%1e6)+1e6)%1e6).join(',')
  function place(p){
    if(used.has(key(p)))return
    for(const op of g.ops)used.add(key([0,1,2].map(i=>dot(op.slice(3*i,3*i+3),p)+op[9+i]/12)))
    sites.push([names[sites.length],...p])
  }
  for(const p of [[0,0,0],[.5,.5,.5],[.25,.25,.25],[.5,0,0],[0,.5,0],[0,0,.5],[.5,.5,0],[1/3,2/3,.25],[0,0,.25],[.25,.25,0],[.125,.125,.125]]){
    if(sites.length===names.length) break
    place(p)
  }
  for(let i=1;sites.length<names.length;i++) place([i/53,i/61,i/71])
  return {sites,note:'対称性を確認するための仮配置です。組成比・原子間距離・構造の安定性は未検証です。'}
}
