<script setup>
import { computed, ref, watch } from 'vue'
import LabPanel from './LabPanel.vue'
import { evaluate } from './analysis.mjs'
import { composition, edgeOptions, thickness } from './xafs.mjs'
const sample=()=>({formula:'Fe2O3',target:'Fe',edge:'K',density:5.24,diameter:10,bn:0,step:1,cap:2.5})
const v=ref(sample())
const targets=computed(()=>{
  try{return Object.keys(composition(v.value.formula)).filter(s=>edgeOptions(s).length)}
  catch{return []}
})
const choices=computed(()=>edgeOptions(v.value.target))
watch(targets,ts=>{if(ts.length&&!ts.includes(v.value.target))v.value.target=ts[0]})
watch(choices,cs=>{if(cs.length&&!cs.includes(v.value.edge))v.value.edge=cs[0]})
const r=computed(()=>evaluate(()=>thickness(v.value)))
function example(formula,density,target,edge){
  v.value={...sample(),formula,density,target,edge}
}
</script>
<template>
  <LabPanel label="透過法の試料条件" :result="r" @reset="v=sample()">
    <template #input>
      <div class="bar">
        <button class="action" @click="v=sample()">Fe₂O₃</button>
        <button class="action" @click="example('Cu',8.96,'Cu','K')">Cu 箔</button>
        <button class="action" @click="example('Pt',21.45,'Pt','L3')">Pt 箔</button>
      </div>
      <div class="fields">
        <label class="wide">試料の化学式<input v-model="v.formula" maxlength="180" spellcheck="false"></label>
        <label>対象元素<select v-model="v.target"><option v-for="s in targets" :key="s">{{ s }}</option></select></label>
        <label>吸収端<select v-model="v.edge"><option v-for="e in choices" :key="e">{{ e }}</option></select></label>
        <label v-for="(label,k) in {density:'試料密度（g/cm³）',diameter:'直径（mm）',step:'目標 Δμt',cap:'総吸収 μt の上限',bn:'希釈材 BN（mg）'}" :key="k">
          {{ label }}<input type="number" step="any" v-model="v[k]">
        </label>
      </div>
      <p class="hint">化学式は括弧・小数に対応します。化学式を変更したら密度も入力してください。箔では BN を 0 にします。直径は円形試料の質量計算に使います。</p>
    </template>
    <template #output>
      <p class="hint">{{ r.limited?'総吸収の上限を優先したため、目標ステップに届きません。':'総吸収を上限以内に保ち、目標ステップを満たします。' }}</p>
      <p class="hint">等価厚さは試料成分のみを入力密度で換算した値です。空隙や BN を含むペレットの実厚とは異なります。</p>
      <details><summary>試料の質量減弱係数（cm²/g）</summary>端直前 {{ r.below.toPrecision(5) }}　端直後 {{ r.above.toPrecision(5) }}</details>
    </template>
    <slot />
  </LabPanel>
</template>
<style scoped src="./tools.css"></style>
<style scoped>details{font-size:14px;margin-top:18px}summary{color:var(--accent);cursor:pointer}</style>
