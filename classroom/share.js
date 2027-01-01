import {groups, library} from './share-codes.js'

// Load only on an instructor's request. All choices are fixed public pages.
// There is no URL entry field and no private worksheet data in a QR code.
export function sharing({activities,plans,activity,icon,qr,t,zh,copyPublic}){
  const items={...activities,...library}
  const guide=document.querySelector('#run-class')
  const labels={
    browse:t('Main pages','常用页面'),
    speech:t('Speech','演讲'),
    communication:t('Communication','沟通'),
    debate:t('Debate','辩论'),
    tools:t('Tools','工具'),
    formats:t('Timer formats','计时赛制'),
    plans:t('Quick practice plans','短期练习计划'),
    courses:t('Four-week courses','四周练习课程'),
    worksheets:t('Blank worksheets','空白练习单'),
    sets:t('Photo practice sets','看图练习'),
    pairs:t('Timed pair lessons','双人计时课')
  }
  const title=t('Share by QR','分享二维码')
  const close=t('Close QR code','关闭二维码')
  const names=new Map()
  for(const a of document.querySelectorAll('.works a,.iv a,.links a')){
    const url=new URL(a.href)
    url.searchParams.delete('lang')
    names.set(url.pathname+url.search,(a.querySelector('b')||a).textContent.replaceAll('↗','').trim())
  }
  const label=key=>{
    if(key.startsWith('pair-'))return plans[key.slice(5)].title
    return items[key].name?.[+zh]||names.get(items[key].path)||items[key].path
  }
  guide.setAttribute('role','presentation')
  guide.innerHTML=`<dialog class="lc-project lc-share" aria-labelledby="lc-share-heading">
      <div><h2 id="lc-share-heading">${title}</h2>
       <button type="button" data-act="close" aria-label="${close}">${icon('close')}</button></div>
      <div class="lc-pick">
        <label>${t('Category','分类')}
          <select id="lc-category" autofocus>${Object.entries(labels).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select>
        </label>
        <label>${t('What to share','分享内容')}<select id="lc-page"></select></label>
      </div>
      <div id="lc-image"></div>
      <div class="lc-code-links">
        <a href="/" target="_blank" rel="noopener" class="lc-open">${t('Open','打开')}${icon('arrow')}</a>
        <button type="button" data-act="copy">${icon('copy')}${t('Copy link','复制链接')}</button>
        <button type="button" data-act="zoom" aria-pressed="false">${icon('scan')}${t('Display','展示')}</button>
      </div>
      <div role="status" class="lc-copy-status"></div>
    </dialog>`
  const find=sel=>guide.querySelector(sel)
  const box=find('.lc-share'), category=find('#lc-category'), page=find('#lc-page')
  const display=find('#lc-image'), zoom=find('[data-act="zoom"]'), caption=find('#lc-share-heading')
  const link=find('.lc-open')
  const active=()=>activity(page.value,items)
  function update(){
    find('.lc-copy-status').replaceChildren()
    const item=active()
    display.innerHTML=qr(page.value,items)
    link.href=item.href
    link.setAttribute('aria-label',t('Open','打开')+' · '+label(page.value)+t(' (new tab)','（新标签页）'))
  }
  function list(){
    const current=groups[category.value]
    page.replaceChildren()
    if(category.value==='worksheets'){
      const headings=document.querySelectorAll('.works h3')
      for(const [i,el] of [...headings].entries()){
        const group=document.createElement('optgroup')
        group.label=el.textContent
        for(const key of current.slice(i*5,i*5+5))group.append(new Option(label(key),key))
        page.append(group)
      }
    }else{
      for(const key of current)page.append(new Option(label(key),key))
    }
    page.value=current[0]
    update()
  }
  function enlarge(large){
    box.classList.toggle('lc-enlarged',large)
    find('.lc-pick').hidden=large
    caption.textContent=large?label(page.value):title
    zoom.setAttribute('aria-pressed',String(large))
    zoom.innerHTML=icon(large?'back':'scan')+(large?t('Choose','选择'):t('Display','展示'))
    box.scrollTop=0
  }
  function restore(){
    enlarge(false)
    find('.lc-copy-status').replaceChildren()
    guide.hidden=true
    document.querySelector('.lc-choose')?.focus({preventScroll:true})
  }
  function hide(){
    if(typeof box.close==='function')box.close()
    else{box.removeAttribute('open');restore()}
  }
  box.addEventListener('close',restore)
  box.addEventListener('click',e=>{
    if(e.target===box){
      const r=box.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()
    }
  })
  category.addEventListener('change',list)
  page.addEventListener('change',update)
  find('[data-act="copy"]').addEventListener('click',()=>{void copyPublic(active().link,box)})
  find('[data-act="close"]').addEventListener('click',hide)
  zoom.addEventListener('click',()=>enlarge(!box.classList.contains('lc-enlarged')))
  list()
  return ()=>{
    guide.hidden=false
    if(typeof box.showModal==='function')box.showModal()
    else{box.setAttribute('open','');box.scrollIntoView({block:'center'});category.focus()}
  }
}
