import {$,icon} from '../assets/base.js'
const t=window.stmT || ((en)=>en)
const form=$('#leadForm'),button=$('button[type=submit]',form),status=$('.status',form)
const ready=button.innerHTML.replace('Send inquiry',t('Send inquiry','提交咨询'))
form.action='https://api.formhalo.com/v1/f/speak-too-much'
form.elements.website.name='_gotcha'
$('#policy').innerHTML=`${t('Delivered through','咨询信息由')} <a target="_blank" rel="noopener noreferrer" href="https://formhalo.com/en/legal/privacy/">FormHalo</a>${t('. Inquiries stay in the form dashboard for seven days. Kai receives an email copy.',' 代为发送，并在表单后台保留 7 天。Kai 教练会收到一份邮件副本。')}`
let attempt='',key='',sending=false
const nameError=t('Enter your name.','请填写姓名。')
const emailError=t('Enter a complete email address.','请填写完整的邮箱地址。')
function updateBusy(){
 const dirty=['name','email','message'].some(name=>form.elements[name].value.trim())||form.elements.interest.selectedIndex>0
 window.stmBusy?.(dirty||sending)
}
button.disabled=false
form.addEventListener('input',e=>{
 e.target.setCustomValidity('')
 status.textContent=''
 updateBusy()
})
form.addEventListener('change',updateBusy)
form.addEventListener('invalid',e=>{
 if(e.target.name==='name')e.target.setCustomValidity(nameError)
 if(e.target.name==='email')e.target.setCustomValidity(emailError)
},true)
form.addEventListener('submit',async e=>{
 e.preventDefault()
 if(sending)return
 const values=new URLSearchParams(new FormData(form))
 for(const field of ['name','email','message'])values.set(field,values.get(field).trim())
 if(!values.get('name')){form.elements.name.setCustomValidity(nameError);form.reportValidity();return}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.get('email'))){form.elements.email.setCustomValidity(emailError);form.reportValidity();return}
 sending=true
 updateBusy()
 if(attempt!==values.toString()){
   attempt=values.toString();key=globalThis.crypto?.randomUUID?.()||''
 }
 button.disabled=true;button.textContent=t('Sending…','正在发送……');status.textContent=''
 form.setAttribute('aria-busy','true')
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),22000)
 try{
   const response=await fetch(form.action,{method:'POST',body:values,headers:{Accept:'application/json',...(key?{'Idempotency-Key':key}:{})},signal:abort.signal,credentials:'omit'})
   const data=await response.json()
   if(!response.ok||data.status!=='received'||!data.id)throw Error(String(response.status))
   form.reset()
   window.stmBusy?.(false)
   $('#app').innerHTML=`<div class="ack" role="status" tabindex="-1">${icon('circle-check')}<h2>${t('Thanks for reaching out.','谢谢你联系我！')}</h2><p>${t('Your inquiry has been sent. Kai will reply to the email address you provided.','咨询已提交。Kai 教练会通过你填写的邮箱回复你。')}</p><a href="/#practice-games" class="btn dark">${t('All activities','全部练习')}</a></div>`
   $('.ack').focus()
 }catch(err){
   status.textContent=err.message==='429'
     ? t('The form is busy. Please wait a few minutes and try again. Your message is still here.','表单暂时繁忙，请稍等几分钟再试。你填写的内容仍在本页。')
     : t('We couldn’t confirm delivery. Your message is still here. Check your connection and try again.','暂时无法确认是否发送成功。你填写的内容仍在本页。请检查网络连接后重试。')
   button.disabled=false;button.innerHTML=ready;sending=false
   updateBusy()
 }finally{clearTimeout(timer);form.removeAttribute('aria-busy')}
})
