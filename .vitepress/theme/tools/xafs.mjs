import elam from './elam.json' with {type:'json'}
import energies from './xray-data.json' with {type:'json'}
import { weights } from './weights.mjs'
import { positive,number } from './analysis.mjs'

// Elam photoabsorption and coherent/incoherent scattering tables, XrayDB 4.6.2.
// Entries are logarithms of energies (eV), mass coefficients (cm²/g) and spline data.
const edges=Object.fromEntries(energies.map(([s,e])=>[s,e]))
export function composition(text) {
  const str=text.trim().replace(/\s/g,'').replace(/[₀-₉]/g,s=>String(s.charCodeAt(0)-8320))
  if(!str || str.length>180) throw Error('化学式を入力してください。')
  let i=0
  function group(depth) {
    if(depth>8)throw Error('括弧の数を減らしてください。')
    const mass={}
    while(i<str.length && str[i]!==')'){
      let part
      if(str[i]==='('){
        i++
        part=group(depth+1)
        if(str[i++]!==')')throw Error('化学式の括弧を確認してください。')
      }else{
        const s=str.slice(i).match(/^[A-Z][a-z]?/)?.[0]
        if(!s||!elam[s]||!weights[s])throw Error('元素記号と係数を確認してください。水和物は原子数を合算します。')
        i+=s.length
        part={[s]:weights[s]}
      }
      const count=str.slice(i).match(/^(?:\d+(?:\.\d+)?|\.\d+)/)?.[0]
      if(count)i+=count.length
      const n=positive(count??1,'化学式の係数')
      for(const [s,v] of Object.entries(part))mass[s]=(mass[s]??0)+n*v
    }
    if(!Object.keys(mass).length)throw Error('化学式を確認してください。')
    return mass
  }
  const mass=group(0)
  if(i!==str.length)throw Error('化学式の括弧を確認してください。')
  const total=positive(Object.values(mass).reduce((a,b)=>a+b,0),'式量')
  return Object.fromEntries(Object.entries(mass).map(([s,m])=>[s,m/total]))
}

// For a selected edge use both tabulated limits, avoiding interpolation through the jump.
function knot(s,E) {
  const [x,y]=elam[s]
  return x.findIndex((t,i)=>t===x[i+1] && y[i+1]>y[i] && Math.abs(t-Math.log(E))<0.0001)
}
export function edgeOptions(s) {
  return ['K','L3','L2','L1'].filter(k=>{
    const E=edges[s]?.[k]
    return E>=500 && E<=120000 && knot(s,E)>=0
  })
}
function spline(t,x,y,d2){
  const j=x.findIndex(v=>v>t),i=j-1
  if(i<0)throw Error('エネルギーが数値表の範囲外です。')
  const h=x[j]-x[i],a=(x[j]-t)/h,b=1-a
  return Math.exp(a*y[i]+b*y[j]+((a**3-a)*d2[i]+(b**3-b)*d2[j])*h*h/6)
}
export function attenuation(s,E,side) {
  const [x,y,d,X,co,c2,inc,i2]=elam[s], t=Math.log(E)
  const i=side===undefined?-1:knot(s,E)
  if(side!==undefined&&i<0)throw Error('この吸収端には数値表がありません。')
  const photo=i<0?spline(t,x,y,d):Math.exp(y[i+side])
  return photo+spline(t,X,co,c2)+spline(t,X,inc,i2)
}
export function thickness(v) {
  const {target,edge}=v
  const mass=composition(v.formula)
  if(!mass[target]||!edgeOptions(target).includes(edge))throw Error('対象元素と吸収端を選んでください。')
  const E=edges[target][edge]
  const area=Math.PI*(positive(v.diameter,'直径')/20)**2
  const bn=number(v.bn,'BN の質量',0)/1000/area
  const cap=positive(v.cap,'総吸収の上限'), goal=positive(v.step,'目標ステップ')
  const density=positive(v.density,'密度')
  function coefficient(fractions,side){
    return Object.entries(fractions).reduce((sum,[s,x])=>sum+x*attenuation(s,E,s===target?side:undefined),0)
  }
  const above=coefficient(mass,1),below=coefficient(mass,0),bg=bn*coefficient(composition('BN'))
  if(bg>=cap)throw Error('BN だけで総吸収の上限を超えます。BN の質量を減らしてください。')
  const desired=goal/(above-below), limit=(cap-bg)/above
  const m=Math.min(desired,limit),mu=m*above+bg,jump=m*(above-below)
  return {m,E,jump,mu,above,below,limited:desired>limit,rows:[
    ['試料の等価厚さ',m/density*1e4,'µm'],['試料の秤量値',m*area*1000,'mg'],
    ['BN を含む総質量',(m+bn)*area*1000,'mg'],['試料の面密度',m*1000,'mg/cm²'],
    [target+' '+edge+' 端',E,'eV'],['吸収端ステップ Δμt',jump],['吸収端直後の μt',mu],
    ['吸収端直後の透過率',Math.exp(-mu)*100,'%']
  ]}
}
