import {activities} from './lesson-codes.js'
import {lessonPlans} from './lesson-plans.js'

const $=s=>document.querySelector(s)
const url=new URL(location.href)
const lang=window.stmLang||(url.searchParams.get('lang')==='zh'?'zh':'en')
const zh=lang==='zh', t=(en,cn)=>zh?cn:en
const plans=lessonPlans(t), id=url.searchParams.get('lesson')
const duration=plan=>plan.steps.reduce((sum,s)=>sum+s.seconds,0)/60
const minutes=n=>n+t(' min',' 分钟')
const timeOf=sec=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
const guide='./?lang='+lang+'#lessons'
const path=id=>'./?lesson='+id+'&lang='+lang
const attr=(s)=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="22" height="22">${{
  speech:'<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-4 0h8"/>',
  listening:'<path d="M14 8a4 4 0 0 0-8 0v4a3 3 0 0 1-3 3m0-7a7 7 0 0 1 14 0c0 5-5 6-5 10a4 4 0 0 1-8 0m3-6a2 2 0 0 1 4 0m8-10q5 5 0 11"/>',
  debate:'<path d="M12 3v17m-5 1h10M3 7l18-3m-16 3-4 8q4 4 8 0Zm14-2-4 8q4 4 8 0ZM1 15h8m6-2h8"/>',
  next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  print:'<path d="M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM18 11.5h1"/>',
  rewind:'<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  play:'<path d="m6 4 13 8-13 8Z" fill="currentColor"/>',
  arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
  set:'<path d="M4 5h15M4 11h10M4 17h6M18 14v8m-4-4h8"/>',
  scan:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M8 8h8v8H8z"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 4V3H3v12h1"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  phone:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18.5h2"/>',
  board:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 17l-2 4m10-4 2 4M7 9h10m-10 4h5"/>'
}[name]}</svg>`

async function copyPublic(link,box){
  const status=box.querySelector('.lc-copy-status')
  try{
    await navigator.clipboard.writeText(link)
    if(box.open)status.textContent=t('Link copied','链接已复制')
  }catch{
    if(!box.open||!status.isConnected)return
    status.innerHTML=`<label>${t('Select and copy the link','选中并复制链接')}<input readonly value="${attr(link)}"></label>`
    const input=status.querySelector('input')
    input.focus();input.select()
  }
}

function prepareSharing(){
  // Copying a link on the teacher's device must keep its language on a new device.
  for(const anchor of document.querySelectorAll('main a[href]')){
    const u=new URL(anchor.href)
    if(u.origin!==location.origin||u.pathname===location.pathname||!u.pathname.endsWith('/'))continue
    u.searchParams.set('lang',lang)
    anchor.href=u.pathname+u.search+u.hash
  }
  for(const [selector,key] of [['.hero .qr img','home'],['.reach .qr img','contact']]){
    const img=$(selector)
    if(!img)continue
    const code=qr(key).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(code)
  }
  const controls=$('.class-actions')
  if(!controls)return
  const old=$('.qr-toggle')
  if(old)old.hidden=true
  const show=document.createElement('button')
  show.type='button'
  show.className='lc-choose'
  show.setAttribute('aria-haspopup','dialog')
  show.innerHTML=icon('scan')+t('Share by QR','分享二维码')
  controls.append(show)
  let launch,opening=false
  show.addEventListener('click',async()=>{
    if(opening)return
    opening=true
    show.setAttribute('aria-busy','true')
    try{
      if(!launch){
        const {sharing}=await import('./share.js')
        launch=sharing({activities,plans,activity,icon,qr,t,zh,copyPublic})
      }
      launch()
    }catch{
      if(old)old.hidden=false
      show.hidden=true
      const msg=document.createElement('p')
      msg.setAttribute('role','status')
      msg.textContent=t('QR menu unavailable. Copy an exercise link below.','暂时无法显示二维码菜单。请复制下方的练习链接。')
      controls.after(msg)
    }finally{show.removeAttribute('aria-busy');opening=false}
  })
}

function launchers(){
  const intro=$('#tools .hero')
  intro.querySelector('h1').textContent=t('Classroom guide','课堂指南')
  intro.querySelector('p').textContent=t('Teach with phones or paper. Print a one-page plan for each lesson.','用手机或纸笔都能练。每节课配一页可打印的教案。')
  const picker=$('#lessons')
  picker.innerHTML=`<h2>${t('Run a pair lesson','双人计时课')}</h2>
    <div class="lc-links">${Object.entries(plans).map(([key,plan])=>`
    <a href="${attr(path(key))}" data-topic="${key}">
      <i class="lc-icon">${icon(key)}</i><span><small>${plan.category} · ${minutes(duration(plan))}</small>
      <strong>${plan.title}</strong></span>${icon('right')}</a>`).join('')}</div>
    <a class="lc-set" href="/practice/?build=set">
      ${icon('set')}<span><strong>${t('Make a practice set','自选练习组合')}</strong><small>${t('Pick up to six exercises. Share one QR code or print a worksheet.','最多选六题，扫码分享或打印成练习单。')}</small></span>${icon('next')}
    </a>`
  picker.hidden=false
  prepareSharing()
  // The guide's original print layout and all deep links remain available.
  if(location.hash==='#lessons')picker.scrollIntoView({block:'start'})
}

function activity(key,items=activities){
  const item=items[key]
  const href=item.path+(item.path.includes('?')?'&':'?')+'lang='+lang
  return {name:item.name?.[+zh],matrix:item.codes[+zh],href,link:'https://speaktoomuch.com'+href}
}
function qr(key,items=activities){
  const [n,encoded]=activity(key,items).matrix
  const bits=atob(encoded)
  let d=''
  for(let i=0;i<n*n;i++){
    if(bits.charCodeAt(i>>3)&(1<<(i&7)))d+='M'+(i%n)+' '+Math.floor(i/n)+'h1v1h-1z'
  }
  return `<svg class="lc-code" viewBox="0 0 ${n} ${n}" aria-hidden="true" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${d}"/></svg>`
}

function run(plan){
  const host=$('#run-class')
  const last=plan.steps.length
  const total=minutes(duration(plan))
  const lesson=plan.title+' · '+total
  const defaultState={lesson:id, step:-1, phone:true, topic:0, ms:0, end:0, switched:false}
  const prev=history.state?.classTime
  const valid=prev&&prev.lesson===id&&Number.isInteger(prev.step)&&prev.step>=-1&&prev.step<=last&&
    typeof prev.phone==='boolean'&&Number.isInteger(prev.topic)&&prev.topic>=0&&prev.topic<(plan.topics?.length||1)&&
    Number.isSafeInteger(prev.ms)&&prev.ms>=0&&prev.ms<=3600000&&Number.isSafeInteger(prev.end)&&prev.end>=0&&prev.end<=Date.now()+3600000
  const state=valid?{lesson:id,step:prev.step,phone:prev.phone,topic:prev.topic,ms:prev.ms,end:prev.end,switched:prev.switched===true}:defaultState
  const save=()=>{try{history.replaceState({...history.state,classTime:state},'')}catch{}}
  const cue=kind=>{if($('.lc-nav .stm-sound')?.getAttribute('aria-pressed')==='true')window.stmCue?.(kind)}
  const step=()=>plan.steps[state.step]
  const scanLabel=t('Scan to open the game','扫码打开练习')
  const cueText=(s,phone=state.phone)=>phone?s.phone:s.cue!=null?plan.topics[state.topic][1+s.cue]:s.paper
  const initialLanguage=t('中文 · Switch to Chinese','English · 切换到英文')
  const sheetTitle=t('Print lesson','打印教案')
  let timer, lastSeconds=-1, lastStatus='', dialogLauncher
  document.body.classList.add('in-class')
  host.dataset.topic=id
  host.innerHTML=`<div class="lc-nav">
    <a href="${attr(guide)}" class="lc-guide" data-guide>${icon('back')}${t('Lessons','全部课程')}</a>
    <button type="button" data-act="print" aria-label="${sheetTitle}" title="${sheetTitle}">${icon('print')}<span>${sheetTitle}</span></button>
    <button type="button" data-act="lang" aria-label="${initialLanguage}" lang="${t('zh-Hans','en')}">${t('中文','English')}</button>
    </div><div id="lc-view"></div>
    <dialog class="lc-project" aria-labelledby="lc-project-title"></dialog>
    <div class="lc-sheet"></div>`
  const shared=$('header .stm-sound')
  if(shared)$('[data-act="lang"]').before(shared)
  host.hidden=false
  const view=$('#lc-view')
  const box=$('.lc-project')
  const sheet=$('.lc-sheet')
  const activityLabel=t('Open activity','打开活动')
  const showCode=t('Enlarge QR code','放大二维码')
  const withPhone=t('One phone per pair','每组一部手机'), board=t('No phones','不用手机')
  const open=key=>`<a class="lc-open" href="${activity(key).href}" target="_blank" rel="noopener" aria-label="${activityLabel+' · '+attr(activity(key).name)+t(' (new tab)','（新标签页）')}">${activityLabel}${icon('arrow')}</a>`
  function code(key,label){
    const act=activity(key)
    return `<div class="lc-scan">
      <div><button type="button" data-act="project" data-game="${key}" title="${showCode}" aria-label="${attr(showCode+' · '+act.name)}">${qr(key)}</button></div>
      <div class="lc-scan-caption"><small>${label}</small><strong>${attr(act.name)}</strong>
      <div class="lc-code-links">${open(key)}
      <button data-act="project" data-game="${key}" type="button" title="${showCode}">${t('Zoom QR','放大')}</button></div></div>
    </div>`
  }
  function largeCode(trigger){
    dialogLauncher=trigger
    const key=trigger.dataset.game, item=activity(key)
    box.innerHTML=`<div><h2 id="lc-project-title">${attr(item.name)}</h2>
       <button type="button" autofocus data-act="close" aria-label="${t('Close QR code','关闭二维码')}">${icon('close')}</button></div>
       ${step()?`<p class="lc-scan-time"><span>${step().title}</span> <b role="timer">${timeOf(Math.ceil(state.ms/1000))}</b></p>`:''}
       ${qr(key)}
       <div class="lc-code-links">${open(key)}
       <button type="button" data-act="copy" data-game="${key}">${icon('copy')}${t('Copy link','复制链接')}</button></div>
       <div role="status" class="lc-copy-status"></div>`
    if(typeof box.showModal==='function')box.showModal()
    else {box.setAttribute('open','');box.scrollIntoView({block:'center'});box.querySelector('button').focus()}
  }
  function closeCode(){
    if(box.open&&typeof box.close==='function')box.close()
    else box.removeAttribute('open')
    dialogLauncher?.focus()
  }
  const modeChooser=()=>`<div class="lc-mode" role="group" aria-label="${t('Class setup','课堂安排')}">
    <button type="button" data-act="phone" aria-pressed="${state.phone}">${icon('phone')}${withPhone}</button>
    <button type="button" data-act="paper" aria-pressed="${!state.phone}">${icon('board')}${board}</button>
  </div>`
  function overview(){
    const getReady=!state.phone&&plan.topics?`<label class="lc-select">${t('Topic set','选择主题')}
      <select id="lc-topic">${plan.topics.map(([name],i)=>`<option value="${i}"${i===state.topic?' selected':''}>${name}</option>`).join('')}</select></label>`:''
    return `<div class="lc-intro">
      <div class="lc-info">
        <div class="lc-lead"><i class="lc-icon">${icon(id)}</i>${plan.category} · ${total}</div>
        <h1 tabindex="-1">${plan.title}</h1><p>${plan.goal}</p>
        ${modeChooser()}
        <div class="lc-ready">${state.phone?
          code(plan.activity,scanLabel):
          `<div class="lc-board-text">${getReady}<p>${plan.paper}</p></div>`}</div>
      </div>
      <div class="lc-overview">
        <h2>${t('Lesson plan','课堂流程')}</h2>
        <ol>${plan.steps.map((s,i)=>`<li><span>${i+1}</span>${s.title}<b>${minutes(s.seconds/60)}</b></li>`).join('')}</ol>
        <button type="button" class="lc-primary" data-act="start">${icon('play')}${t('Start lesson','开始上课')}</button>
        <p>${t('Keep the timer on this screen. You start each activity.','本页负责计时。大家准备好后，由你启动下一环节。')}</p>
      </div>
    </div>`
  }
  const roles=s=>s.roles.map(([label,text])=>`<div class="lc-role"><dt>${label}</dt><dd>${text}</dd></div>`).join('')
  function running(){
    const s=step(), next=plan.steps[state.step+1]
    const instruction=cueText(s)
    const status=state.step+1+' / '+last
    const action=next?t('Next activity','下一步'):t('Finish lesson','完成课程')
    return `<div class="lc-progress"><strong>${plan.title}</strong>
      <div class="lc-stages" aria-hidden="true">${plan.steps.map((_,i)=>`<i class="${i<=state.step?'lit':''}"></i>`).join('')}</div>
      <span>${t('Step ','第 ')+status+t('',' 步')}</span></div>
      <div class="lc-stage">
        <div class="lc-instructions"><h1 tabindex="-1">${s.title}</h1>
        ${instruction?`<p class="lc-task">${instruction}</p>`:''}
        <dl>${roles(s)}</dl>
        ${state.step===0&&state.phone?code(plan.activity,scanLabel):''}</div>
        <div class="lc-clock-stack">
          <div class="lc-clock">
            <div role="status" class="lc-status" aria-atomic="true"></div>
            <div class="lc-digits" role="timer" aria-live="off"></div>
            <div class="lc-controls">
              <button type="button" data-act="pause"></button>
              <button type="button" data-act="add" title="${t('Add 30 seconds','增加 30 秒')}">${t('+30 sec','+30 秒')}</button>
              <button type="button" data-act="reset" aria-label="${t('Reset this timer','重置本轮计时')}" title="${t('Reset this timer','重置本轮计时')}">${icon('rewind')}</button>
            </div>
          </div>
          <button class="lc-primary" type="button" data-act="next">${action}${icon('next')}</button>
          ${next?`<p class="lc-upnext">${t('Next','接下来')} · ${next.title} · ${minutes(next.seconds/60)}</p>`:''}
        </div>
      </div>
      <div class="lc-foot">
        <button type="button" data-act="previous">${icon('back')}${state.step?t('Previous','上一步'):t('Setup','课前设置')}</button>
        ${state.phone?`<button type="button" data-act="project" class="${state.step===0?'lc-small-qr':''}" data-game="${plan.activity}">${icon('scan')}${t('Show QR','显示二维码')}</button>`:''}
        <button type="button" data-act="${state.phone?'paper':'phone'}">${state.phone?t('No phones','改用无手机模式'):t('Use phones','改用手机')}</button>
      </div>`
  }
  function finish(){
    const keys=Object.keys(plans), other=keys[(keys.indexOf(id)+1)%keys.length]
    return `<div class="lc-finish"><div class="lc-info">
      <div class="lc-lead"><i class="lc-icon">${icon('check')}</i>${lesson}</div>
      <h1 tabindex="-1">${t('One last check','最后核对一下')}</h1>
      <p>${plan.check}</p>
      <div class="lc-finish-links"><button type="button" data-act="again" class="lc-primary">${icon('rewind')}${t('Repeat lesson','再来一遍')}</button>
      <a href="${attr(path(other))}">${plans[other].title}${icon('next')}</a></div>
      </div>
      <div class="lc-homework"><h2>${t('Try it at home','课后练习')}</h2><p>${plan.followCue}</p>
       ${code(plan.follow,t('Individual practice','单人练习'))}</div></div>`
  }
  function printView(){
    const paper=!state.phone
    function printedCode(key,label) {
      const item=activity(key)
      return `<a href="${attr(item.link)}">${qr(key)}<span>${label}<b>${attr(item.name)}</b><small>${attr(item.link.slice(8))}</small></span></a>`
    }
    sheet.innerHTML=`<div class="lc-paper-top"><span>Speak Too Much</span><b>${plan.category} · ${total}</b></div>
      <h1>${plan.title}</h1><p class="lc-paper-lead">${plan.goal}</p>
      <div class="lc-paper-setup">
        <strong>${paper?board:withPhone}${paper&&plan.topics?' · '+plan.topics[state.topic][0]:''}</strong>
        <p>${t('Pair up as A and B. In a group of three, the third person listens and gives feedback.','两人一组，分甲乙。若有三人组，第三位同学负责倾听并给出反馈。')}</p>
        <p>${paper?t('Read each prompt only when the turn starts.','轮到相应环节时再公布题目。'):t('One phone per pair. Open the first code below.','每组一部手机，扫下方第一个二维码。')}</p>
      </div>
      <div class="lc-paper-steps">${plan.steps.map((s,i)=>`<div>
        <span>${minutes(s.seconds/60)}</span>
        <article><h2>${i+1}. ${s.title}${s.swap?' · '+t('A first, then B','甲先开始，再换乙'):''}</h2>
          ${cueText(s)?`<p class="lc-paper-cue">${cueText(s)}</p>`:''}
          <dl>${roles(s)}</dl>
        </article></div>`).join('')}</div>
      <div class="lc-paper-end"><p><strong>${t('Check','核对')}</strong> ${plan.check}</p>
      <p><strong>${t('At home','课后')}</strong> ${plan.followCue}</p></div>
      <div class="lc-paper-codes">${printedCode(plan.activity,paper?t('Optional game','可选游戏'):t('In class','课上'))}
      ${printedCode(plan.follow,t('At home','课后'))}</div>
      <div class="lc-paper-notes"><p>${t('A line worth keeping','值得保留的一句话')}</p>
      <p>${t('One change for next time','下次试试这样改')}</p></div>`
  }

  // Count down against the actual deadline, including when the tab was hidden.
  // Keep only the clock and selected options in this tab's history entry.
  function sync(chime=true){
    if(!step())return
    if(state.end){
      state.ms=Math.min(3600000,Math.max(0,state.end-Date.now()))
      if(step().swap&&!state.switched&&state.ms>0&&state.ms<=step().seconds*500){
        state.switched=true
        lastStatus=''
        save()
        if(chime&&state.ms>step().seconds*500-2500&&!document.hidden)cue('tap')
      }
      if(!state.ms){
        const recent=Date.now()-state.end<2500
        state.end=0
        clearInterval(timer)
        save()
        if(chime&&recent&&!document.hidden)cue('bell')
      }
    }
    const seconds=Math.ceil(state.ms/1000), status=state.end?'active':seconds?'paused':'done'
    if(seconds!==lastSeconds){
      lastSeconds=seconds
      $('.lc-digits').textContent=timeOf(seconds)
      if(box.open&&box.querySelector('[role="timer"]'))box.querySelector('[role="timer"]').textContent=timeOf(seconds)
      $('[data-act="add"]').disabled=state.ms>3570000
    }
    if(status===lastStatus)return
    lastStatus=status
    $('.lc-clock').dataset.status=status
    if(status==='done'&&document.activeElement===$('[data-act="reset"]'))$('[data-act="pause"]').focus({preventScroll:true})
    const focus=step().swap
      ?state.switched?t('Switch · B’s turn','交换 · 轮到乙'):t('A first · Switch halfway','甲先开始 · 过半交换')
      :t('Time left','剩余时间')
    $('.lc-status').textContent=status==='done'?t('Time’s up','时间到'):status==='paused'?t('Paused','暂停中'):focus
    const button=$('[data-act="pause"]')
    button.innerHTML=status==='active'?icon('pause')+t('Pause','暂停'):status==='paused'?icon('play')+t('Resume','继续'):icon('rewind')+t('Repeat','重来')
    $('.lc-clock-stack').classList.toggle('expired',status==='done')
    $('[data-act="reset"]').hidden=status==='done'
  }
  function keepTime(){
    clearInterval(timer)
    sync(false)
    if(state.end)timer=setInterval(sync,175)
  }
  function render(target='h1'){
    clearInterval(timer)
    lastStatus='';lastSeconds=-1
    view.innerHTML=state.step===-1?overview():state.step===last?finish():running()
    document.title=(step()?.title||plan.title)+' · '+t('Classroom guide','课堂指南')+' · Speak Too Much'
    if(step())keepTime()
    save()
    if(target==='h1')window.scrollTo({top:0,behavior:'instant'})
    view.querySelector(target)?.focus({preventScroll:target==='h1'})
  }
  function go(index){
    state.step=Math.min(last,Math.max(-1,index))
    state.switched=false
    state.ms=(step()?.seconds||0)*1000
    state.end=step()?Date.now()+state.ms:0
    cue(state.step===last?'success':step()?'start':'tap')
    render()
  }
  function changeClock(kind){
    sync(false)
    if(kind==='pause'){
      if(state.end){state.end=0;cue('stop')}
      else{if(!state.ms){state.ms=step().seconds*1000;state.switched=false}state.end=Date.now()+state.ms;cue('start')}
    }else if(kind==='add'){
      const run=state.end||!state.ms
      state.ms=Math.min(3600000,state.ms+30000)
      if(run)state.end=Date.now()+state.ms
      cue('tap')
    }else{
      state.ms=step().seconds*1000
      state.end=0
      state.switched=false
      cue('tap')
    }
    save()
    keepTime()
  }
  function print(){
    if(state.end)changeClock('pause')
    printView()
  }
  function changeLanguage(){
    const next=zh?'en':'zh'
    const url=new URL(location.href)
    url.searchParams.set('lang',next)
    save()
    try{
      history.replaceState(history.state,'',url)
      if(window.stmSwitch)window.stmSwitch(next)
      else location.reload()
    }catch{location.assign(url)}
  }
  host.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-act]')
    if(!btn)return
    const action=btn.dataset.act
    if(action==='project')return largeCode(btn)
    if(action==='close')return closeCode()
    if(action==='copy')return void copyPublic(activity(btn.dataset.game).link,box)
    if(action==='print'){print();window.print();return}
    if(action==='lang')return changeLanguage()
    if(action==='phone'||action==='paper'){
      state.phone=action==='phone'
      cue('tap')
      render(step()?'.lc-foot button:last-child':`[data-act="${action}"]`)
      return
    }
    if(action==='again'){
      if(plan.topics)state.topic=(state.topic+1)%plan.topics.length
      return go(-1)
    }
    if(action==='start')return go(0)
    if(!step())return
    if(action==='previous')return go(state.step-1)
    if(action==='next')return go(state.step+1)
    if(['pause','add','reset'].includes(action))changeClock(action)
  })
  host.addEventListener('change',e=>{
    if(e.target.id==='lc-topic'&&plan.topics?.[e.target.selectedIndex]){
      state.topic=e.target.selectedIndex
      save()
    }
  })
  box.addEventListener('click',e=>{
    if(e.target===box){
      const r=box.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeCode()
    }
  })
  host.querySelector('[data-guide]').addEventListener('click',e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&state.end)changeClock('pause')
  })
  window.addEventListener('beforeprint',print)
  window.addEventListener('afterprint',()=>{sheet.replaceChildren()})
  window.addEventListener('pageshow',()=>{if(step())keepTime()})
  window.addEventListener('pagehide',()=>{clearInterval(timer);save()})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&step())keepTime()})
  render()
}

function start(){
  if(Object.hasOwn(plans,id))run(plans[id])
  else launchers()
}
if(document.readyState==='loading'||document.readyState==='interactive')document.addEventListener('DOMContentLoaded',start,{once:true})
else start()
