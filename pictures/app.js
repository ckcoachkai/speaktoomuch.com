import {$,$$,asset,read,shuffleBag,esc,icon,options,val,startBtn,retry} from '../assets/base.js'
import {runRound} from '../assets/round.js'
const app=$('#app'),url=s=>asset+'photos/'+s.id+'.webp'
let scene,other,next,chosen,view=0,selectedSeconds=90
const three=import('./photo3.js').catch(()=>null)
async function draw3(el){
 const version=++view
 const card=$(el);if(!card)return
 const image=$('img',card)
 try{await image.decode()}catch{return}
 const engine=await three
 if(version===view&&card.isConnected)engine?.display(card,image)
}
const photo=s=>`<img src="${url(s)}" alt="${esc(s.alt)}" decoding="async">`
const button=(s,n)=>`<button class="pick-photo" data-choice="${n}">${photo(s)}<span>Choose photo ${n===0?'A':'B'} ${icon('arrow-right')}</span></button>`
function fresh(){
 chosen=false;scene=next();other=next()
 while(other===scene)other=next()
 render()
}
function questions(){
 return val('mode')==='normal'?scene.q:[
 'Where might this be? Point out two clues in the picture.',scene.ask,
 'What can you see that supports your idea? What else might explain it?',
 'What does this remind you of in your own life? Tell me about one moment.'
 ]
}
function showPhoto(){
 const dlg=document.createElement('dialog')
 dlg.className='large-photo';dlg.innerHTML=`${photo(scene)}<button class="btn dark small">${icon('x')} Close</button><a class="photo-credit" target="_blank" rel="noopener" href="../credits/?photo=${scene.id}">Photo credit ${icon('arrow-up-right')}</a>`
 document.body.append(dlg);dlg.showModal()
 dlg.onclick=e=>{if(!e.target.closest('a'))dlg.close()};dlg.onclose=()=>dlg.remove()
}
function render(){
 const v=val('mode')==='vericant',pair=v&&!chosen
 const frame=$('#frames')
 if(pair){
   ++view;three.then(t=>t?.detach())
   frame.innerHTML=`<div class="pair">${button(scene,0)}${button(other,1)}</div><div class="actions"><button class="btn small redraw">${icon('shuffle')} New pair</button><p class="fine">Choose one photo to begin.</p></div>`
   $$('.pick-photo',frame).forEach(b=>b.onclick=()=>{if(+b.dataset.choice)[scene,other]=[other,scene];chosen=true;render();$('#prompt').focus({preventScroll:true})})
 }else{
   frame.innerHTML=`<button id="photo-frame" class="photo-frame" aria-label="Enlarge the photo">${photo(scene)}<span class="zoom">${icon('maximize')}</span></button><div class="actions">${v?'<button class="btn small swap">Choose again</button>':'<details class="caption"><summary>Photo description</summary>'+esc(scene.alt)+'</details>'}<button class="btn small redraw">${icon('shuffle')} ${v?'New pair':'New photo'}</button></div>`
   $('#photo-frame').onclick=showPhoto;draw3('#photo-frame')
   if(v)$('.swap').onclick=()=>{chosen=false;render()}
 }
 $('.redraw').onclick=fresh
 const prompt=v?'Describe what you see in this photo. What do you think is happening?':scene.story
 $('#prompt').innerHTML=pair?`<p class="eyebrow">Interview practice</p><h2>Pick one of the two photos.</h2><p>Start with what you can see. Then explain what makes you think so. A partner can ask the follow-ups one at a time.</p>`:`<p class="eyebrow">${v?'Interview prompt':'Your story prompt'}</p><h2>${esc(prompt)}</h2>
 <details class="help"><summary>${icon('lightbulb')} Four ${v?'follow-up':'story'} questions ${icon('chevron-down')}</summary><ol>${questions().map(q=>'<li>'+esc(q)+'</li>').join('')}</ol></details>`
 $('#timing').innerHTML=options('duration','Speaking time',(v?[60,90,120,150,180]:[60,90,120,180]).map(t=>[t,t+'s']),!v&&selectedSeconds===150?120:selectedSeconds)
 $('#timing').onchange=()=>selectedSeconds=Number(val('duration'))
 $('#start').hidden=pair;$('#source-note').hidden=!v
 $('#start').onclick=()=>start(prompt,v)
}
function start(prompt,v){
 const qs=questions(), src=scene
 let i=-1
 runRound({title:v?'Picture interview':'Picture Stories',theme:'photo-round',prep:3,seconds:Number(val('duration')),
  setup(stage){
    stage.innerHTML=`<div class="photo-stage"><div class="photo-frame live-photo">${photo(src)}</div><section><div><p class="eyebrow" id="type">${v?'Describe the scene':'Your story prompt'}</p><h2 aria-live="polite">${esc(prompt)}</h2></div><div class="buttons"><button class="btn small cue">${v?'Next question':'Story hint'} ${icon('arrow-right')}</button><button class="btn small main-prompt" hidden>Original prompt</button></div></section></div>`
    draw3('.live-photo')
    function update(){
     $('#type').textContent=i<0?(v?'Describe the scene':'Your story prompt'):(v?'Follow-up ':'Story hint ')+(i+1)+' of 4'
     $('.photo-stage h2').textContent=i<0?prompt:qs[i]
     $('.main-prompt').hidden=i<0
     $('.cue').innerHTML=(i===3?'First question':v?'Next question':'Story hint')+' '+icon('arrow-right')
    }
    $('.cue').onclick=()=>{i=(i+1)%4;update()}
    $('.main-prompt').onclick=()=>{i=-1;update()}
  },
  finish:()=>`<p>${v?'Did you point to a detail before explaining what it might mean?':'What changed between the first sentence and the last?'}</p>${photo(src)}`,
  onClose(){draw3('#photo-frame')},again(){fresh();$('#frames').scrollIntoView({block:'nearest'})}
 })
}
async function init(){
 next=shuffleBag(await read('prompts.json'))
 app.innerHTML=`<p class="lead">Start with the picture. Tell an original story or describe what you notice in an interview.</p><div class="stage-config photos"><div id="frames"></div><div class="settings-stack">${options('mode','Practice mode',[['normal','Normal'],['vericant','Vericant-style']],'normal')}<div id="prompt" tabindex="-1"></div><div id="timing"></div>${startBtn('Start speaking')}</div></div><div class="tips" id="source-note" hidden>${icon('circle-help')}<span>Independent practice based on the <a href="https://www.vericant.com/the-vericant-interview/" target="_blank" rel="noopener">Vericant interview format</a>. The photo conversation lasts about 150 seconds for K–12 or 180 seconds for university applicants, including follow-ups. These are practice materials only.</span></div>`
 $$('input[name=mode]').forEach(b=>b.onchange=()=>{selectedSeconds=val('mode')==='vericant'?150:90;fresh()})
 const params=new URL(location.href).searchParams
 if(params.get('mode')==='vericant'){
   $('input[name=mode][value=vericant]').checked=true
   selectedSeconds=150
 }
 const seconds=Number(params.get('seconds'))
 if([60,90,120,180].includes(seconds))selectedSeconds=seconds
 fresh()
}
init().catch(()=>retry())
