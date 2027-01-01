import {formats as baseFormats, plans as structures, wordsIn} from './plans.js'
import {formats as zhFormats, plans as zhPlans} from './plans-zh.js'
export {assemble, wordsIn} from './plans.js'

// Localize only supplied copy. User-authored lines, section keys, and draft
// assembly never depend on the UI language, including on a shared worksheet.
export const zh=globalThis.stmLang==='zh'
export const t=(en,cn)=>globalThis.stmT?.(en,cn)??(zh?cn:en)
export const formats=zh?Object.fromEntries(Object.entries(baseFormats).map(([key,item])=>[key,{...item,...zhFormats[key]}])):baseFormats
export const plans=zh?structures.map(original=>{
 const [name,plan,tip,...steps]=zhPlans[original.id]
 return {...original,name,plan,tip,steps:original.steps.map((step,i)=>{
   const [title,coach,...fields]=steps[i]
   return {...step,title,coach,fields:step.fields.map((field,j)=>({...field,label:fields[j][0],example:fields[j][1]}))}
 })}
}):structures
export const planBy=id=>plans.find(p=>p.id===id)
export const firstFor=format=>plans.find(p=>p.format===format)

// A native mobile picker cannot wrap long titles. The worksheet itself
// still presents each complete section title, including the worked example.
const compactLabels={
 'Put something in the way':'The obstacle',
 'Let a detail take you back':'A detail from the past',
 'Solve the earlier problem':'The earlier solution',
 'Come back to the decision':'Back to the decision',
 'Bring the two voices together':'Two voices meet',
 'Show the agreement in action':'Test the agreement',
 'Give us a test we can follow':'Define success',
 'Bring back the first mistake':'The first mistake',
 'Tell us what puzzled you':'Your puzzle',
 'Walk us through the evidence':'The evidence',
 'Replace the belief with a better question':'A better question',
 'Help your listeners choose':'Help people choose',
 'Explain the earlier process':'The old process',
 'Separate a prediction from a fact':'Fact or prediction?',
 'Offer a specific response':'A specific response',
 'Test it against evidence':'Test the evidence',
 'Make the strongest case for each side':'Both sides’ best case',
 'Turn the value into a habit':'A new habit',
 'Connect it to the question':'Connect to the topic',
 'Give the object a job today':'Its purpose today'
}
export const jumpTitle=title=>compactLabels[title]||title
export const outlineTerms=id=>{
 const entry=structures.find(p=>p.id===id)
 return [entry.name,zhPlans[id][0],baseFormats[entry.format].name,zhFormats[entry.format].name]
}

// Count the script itself regardless of interface language. Punctuation
// doesn't consume a unit. Estimate mixed scripts from both component rates.
export function measure(text){
 const han=(text.match(/\p{Script=Han}/gu)||[]).length
 const words=wordsIn(text)-han
 const characters=t(han+' Chinese character'+(han===1?'':'s'),han+' 字')
 const spoken=t(words+' word'+(words===1?'':'s'),words+' 词')
 const label=han&&words?characters+' + '+spoken:han?characters:words?spoken:t('0 words','0 字')
 return {han,words,label}
}
