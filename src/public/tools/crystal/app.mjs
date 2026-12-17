import { groups, standard, systems, systemOf, groupName, element, numeric, parameters,
  basis, cell, primitive, supercell, det, viewDirection } from './cell.mjs'
import { parse } from './parse.mjs'
import { exportCIF, exportPOSCAR } from './export.mjs'
import { Viewer } from './render.mjs'

const $=id=>document.getElementById(id)
const root=document.documentElement
root.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'
const viewer=new Viewer($('view'))
$('theme').onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
  viewer.redraw()
}
function options(el,items,choice){
  el.replaceChildren(...items.map(([value,label])=>new Option(label,value)))
  if(items.some(([v])=>String(v)===String(choice)))el.value=choice
}
function showError(id,error){
  $(id).textContent=error?.message??''
  $(id).hidden=!error
}
function pressed(id,key,value){
  for(const b of $(id).querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset[key]===value))
}
function input(label,value){
  const el=document.createElement('input')
  el.type='text'
  el.autocomplete='off'
  el.spellcheck=false
  el.setAttribute('aria-label',label)
  el.value=value
  return el
}

const samples=[
  ['岩塩 NaCl',225,[5.64],[['Na',0,0,0],['Cl',.5,.5,.5]]],
  ['体心立方 Fe',229,[2.87],[['Fe',0,0,0]]],
  ['面心立方 Cu',225,[3.61],[['Cu',0,0,0]]],
  ['ダイヤモンド型 Si',227,[5.43],[['Si',0,0,0]]],
  ['閃亜鉛鉱型 ZnS',216,[5.41],[['Zn',0,0,0],['S',.25,.25,.25]]],
  ['ペロブスカイト型 SrTiO₃',221,[3.905],[['Sr',0,0,0],['Ti',.5,.5,.5],['O',.5,.5,0]]],
  ['六方最密 Mg',194,[3.21,5.21],[['Mg','1/3','2/3',.25]]],
  ['ルチル型 TiO₂',136,[4.59,2.96],[['Ti',0,0,0],['O',.305,.305,0]]]
]
const metrics=[
  ['a','b','c','α','β','γ'],['a','b','c',90,'β',90],['a','b','c',90,90,90],
  ['a','a','c',90,90,90],['a','a','c',90,90,120],['a','a','c',90,90,120],['a','a','a',90,90,90]
]
const defaultValues={a:5,b:5.5,c:6,α:80,β:100,γ:110}
function updateLengths(values=[]){
  const metric=metrics[+$('system').value]
  const names=[...new Set(metric.filter(v=>typeof v==='string'))]
  $('lengths').replaceChildren(...names.map((key,i)=>{
    const label=document.createElement('label')
    const el=input('格子定数 '+key,values[i]??defaultValues[key])
    el.id='metric-'+key
    label.append(key,el)
    return label
  }))
  $('constraint').textContent=[
    '長さと角度をすべて指定','α = γ = 90°、b 軸を主軸とする設定','α = β = γ = 90°',
    'a = b、α = β = γ = 90°','六方軸で a = b、α = β = 90°、γ = 120°',
    'a = b、α = β = 90°、γ = 120°','a = b = c、α = β = γ = 90°'
  ][+$('system').value]
}
function updateGroups(n){
  const sys=+$('system').value
  const centers=[...new Set(standard.filter(g=>systemOf(g.n)===sys).map(g=>g.hm[0]))]
  const centering={P:'単純',I:'体心',F:'面心',C:'底心',A:'底心',R:'菱面体'}
  const selected=n?standard[n-1].hm[0]:$('center').value
  options($('center'),[['','すべて'],...centers.map(c=>[c,c+' '+centering[c]])],selected)
  const c=$('center').value
  const list=groups.filter(g=>systemOf(g.n)===sys && (!c||g.hm[0]===c) &&
    (g===standard[g.n-1] || (g.choice==='2'&&standard[g.n-1].choice==='1')))
  options($('group'),list.map(g=>[groups.indexOf(g),groupName(g)]),n?groups.indexOf(standard[n-1]):$('group').value)
}

function refreshSelectors(){
  const names=Array.from($('species').children,(v,i)=>[i,v.value||String(i+1)])
  for(const s of $('sites').querySelectorAll('select'))options(s,names,s.value)
}
function addSite(idx=0,p=[0,0,0]){
  const row=document.createElement('div'),select=document.createElement('select')
  row.className='sites'
  select.setAttribute('aria-label','位置の元素')
  const remove=document.createElement('button')
  remove.textContent='×'
  remove.setAttribute('aria-label','この位置を削除')
  remove.onclick=()=>row.remove()
  row.append(select,...p.map((v,i)=>input('分率座標 '+'xyz'[i],v)),remove)
  $('sites').append(row)
  refreshSelectors()
  select.value=String(idx)
}
function species(names){
  $('species').replaceChildren(...names.map((name,i)=>{
    const f=input('元素 '+(i+1),name)
    f.placeholder='元素 '+(i+1)
    f.maxLength=2
    f.oninput=refreshSelectors
    return f
  }))
  refreshSelectors()
}
function changeCount(){
  const n=+$('arity').value
  const names=Array.from($('species').children,v=>v.value)
  for(const r of [...$('sites').children])if(+r.firstChild.value>=n)r.remove()
  species(Array.from({length:n},(_,i)=>names[i]??''))
  for(let i=names.length;i<n;i++)addSite(i,Array(3).fill(i===1 ? 0.5 : ''))
}
function readManual(){
  const g=groups[+$('group').value]
  const params=metrics[+$('system').value].map(v=>typeof v==='number'?v:numeric($('metric-'+v).value))
  const names=Array.from($('species').children,el=>element(el.value))
  if(new Set(names).size!==names.length)throw Error('同じ元素は1種類として、原子位置を追加してください。')
  const sites=Array.from($('sites').children,row=>({
    s:names[+row.firstChild.value],p:Array.from(row.querySelectorAll('input'),v=>numeric(v.value))
  }))
  if(!names.every(s=>sites.some(a=>a.s===s)))throw Error('各元素の原子位置を1つ以上入力してください。')
  return cell(basis(params),sites,g.ops,groupName(g),'空間群の設定は '+groupName(g)+' です。')
}
function source(mode){
  pressed('source','mode',mode)
  $('upload').hidden=mode!=='file'
  $('manual').hidden=mode!=='manual'
  showError('issue')
}
function sample(i){
  const [name,n,params,sites]=samples[i]
  $('system').value=systemOf(n)
  updateLengths(params)
  updateGroups(n)
  $('arity').value=sites.length
  $('sites').replaceChildren()
  species(sites.map(([s])=>s))
  sites.forEach(([, ...p],j)=>addSite(j,p))
  const model=readManual()
  model.name=name
  model.note=groupName(standard[n-1])+'・格子定数は説明用の近似値です。'
  load(model)
  $('sample').value=String(i)
}

let original,current,kind,version=0
function load(model){
  version++
  showError('issue')
  original=model
  $('sample').value=''
  $('cutoff').value=''
  $('file').value=''
  setCell('unit')
  viewer.reset()
}
function setCell(which){
  try{
    const next=which==='primitive'?primitive(original):which==='super'?
      supercell(original,['nx','ny','nz'].map(id=>$(id).valueAsNumber)):original
    current=next
    kind=which
    pressed('cells','kind',kind)
    $('repeat').hidden=kind!=='super'
    $('title').textContent=current.name
    $('stats').textContent=current.atoms.length.toLocaleString('ja-JP')+' 原子 · '+Number(Math.abs(det(current.base)).toPrecision(6))+' Å³'
    const p=parameters(current.base).map(v=>Number(v.toFixed(4)))
    $('measure').textContent='a, b, c = '+p.slice(0,3).join(', ')+' Å　 α, β, γ = '+p.slice(3).join('°, ')+'°'
    showError('cellError')
    showError('saveError')
    render()
  }catch(e){
    if(which==='super')$('repeat').hidden=false
    showError('cellError',e)
  }
}
function render(){
  const scene=viewer.set(current,{
    size:+$('size').value/100,edges:$('edges').checked,bonds:$('bonds').checked,
    labels:$('labels').checked,boundary:$('boundary').checked,cutoff:Math.max(0,Number($('cutoff').value))
  })
  $('legend').replaceChildren(...Array.from(scene.colors,([s,color])=>{
    const entry=document.createElement('span'),dot=document.createElement('canvas')
    dot.width=dot.height=28
    const ctx=dot.getContext('2d')
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(14,14,13,0,Math.PI*2);ctx.fill()
    entry.append(dot,s+' × '+current.atoms.filter(a=>a.s===s).length)
    return entry
  }))
  const info=[current.note]
  if($('bonds').checked)info.push(scene.dense||scene.overflow?'表示が過密なため結合線を省略。':
    '結合線は '+Number(scene.cutoff.toPrecision(5))+' Å 以下。')
  if($('labels').checked&&scene.points.length>300)info.push('表示点が300を超えるため記号を省略。')
  $('notice').textContent=info.join(' ')
}
async function openFile(file){
  if(!file)return
  const id=++version
  $('file').value=''
  try{
    if(file.size>5*1024*1024)throw Error('ファイルサイズは 5 MB 以下にしてください。')
    const text=await file.text()
    if(id!==version)return
    load(parse(text))
  }catch(e){
    if(id===version)showError('issue',new Error('読み込みを中止しました。'+e.message+' 表示は変更していません。'))
  }
}
function look(indices,normal=false){
  try{
    const base=kind==='super'?original.base:current.base
    const dir=viewDirection(base,indices,normal)
    viewer.orient(dir,base[2])
    showError('cellError')
  }catch(e){showError('cellError',e)}
}
options($('system'),systems.map((name,i)=>[i,name]))
options($('arity'),Array.from({length:12},(_,i)=>[i+1,(i+1)+' 元系']))
options($('sample'),[['','構造例を選択'],...samples.map(([name],i)=>[i,name])])
$('system').onchange=()=>{$('center').value='';updateGroups();updateLengths()}
$('center').onchange=()=>updateGroups()
$('arity').onchange=changeCount
$('addSite').onclick=()=>addSite()
$('apply').onclick=()=>{
  try{load(readManual())}catch(e){showError('issue',e)}
}
$('sample').onchange=e=>{if(e.target.value!=='')sample(+e.target.value)}
$('clear').onclick=()=>{
  source('file')
  for(const id of ['nx','ny','nz'])$(id).value='2'
  $('indices').value='1 1 1'
  $('orientation').value='axis'
  $('size').value='100'
  for(const id of ['labels','edges','boundary','bonds'])$(id).checked=id!=='labels'
  sample(0)
}
for(const b of $('source').children)b.onclick=()=>source(b.dataset.mode)
for(const b of $('cells').children)b.onclick=()=>setCell(b.dataset.kind)
$('expand').onclick=()=>setCell('super')
$('file').onchange=e=>openFile(e.target.files[0])
document.addEventListener('dragover',e=>e.preventDefault())
document.addEventListener('drop',e=>{
  e.preventDefault()
  if(e.dataTransfer.files.length){source('file');openFile(e.dataTransfer.files[0])}
})
for(const b of $('orient').querySelectorAll('button'))b.onclick=()=>{
  const indices=b.textContent.slice(1,-1).split('').map(Number)
  $('orientation').value='axis';$('indices').value=indices.join(' ');look(indices)
}
$('align').onclick=()=>look($('indices').value.trim().split(/[\s,]+/).map(Number),$('orientation').value==='normal')
$('fit').onclick=()=>viewer.reset()
$('plus').onclick=()=>viewer.magnify(1.2)
$('minus').onclick=()=>viewer.magnify(1/1.2)
for(const id of ['edges','bonds','labels','boundary','cutoff'])$(id).onchange=render
$('size').oninput=()=>{viewer.options.size=+$('size').value/100;viewer.redraw()}
$('png').onclick=()=>{
  viewer.draw()
  const link=document.createElement('a')
  link.href=$('view').toDataURL('image/png');link.download='crystal.png';link.click()
}
for (const [id, name, serialize] of [['cif','crystal.cif',exportCIF],['poscar','POSCAR',exportPOSCAR]]) {
  $(id).onclick=()=>{
    try {
      const link=document.createElement('a')
      link.download=name
      // A text/plain download can gain an unwanted .txt extension on Windows.
      link.href=URL.createObjectURL(new Blob([serialize(current)],{type:'application/octet-stream'}))
      try { link.click() } finally { setTimeout(()=>URL.revokeObjectURL(link.href),1000) }
      showError('saveError')
    } catch(e) { showError('saveError',e) }
  }
}
sample(0)
