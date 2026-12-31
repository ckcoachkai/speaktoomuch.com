import {$,icon} from '../assets/base.js'
const form=$('#leadForm'), button=$('button[type=submit]',form),status=$('.status',form)
const ready=button.innerHTML
form.action='https://api.formhalo.com/v1/f/speak-too-much'
form.elements.website.name='_gotcha'
$('#policy').innerHTML='Delivered through <a target="_blank" rel="noopener noreferrer" href="https://formhalo.com/en/legal/privacy/">FormHalo</a>. Inquiries stay in the form dashboard for seven days. Kai receives an email copy.'
let attempt='',key='',sending=false
button.disabled=false
form.addEventListener('input',e=>{e.target.setCustomValidity('');status.textContent=''})
form.addEventListener('submit',async e=>{
 e.preventDefault()
 if(sending)return
 const values=new URLSearchParams(new FormData(form))
 for(const field of ['name','email','message'])values.set(field,values.get(field).trim())
 if(!values.get('name')){form.elements.name.setCustomValidity('Enter your name.');form.reportValidity();return}
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.get('email'))){form.elements.email.setCustomValidity('Enter a complete email address.');form.reportValidity();return}
 sending=true
 if(attempt!==values.toString()){
   attempt=values.toString();key=globalThis.crypto?.randomUUID?.()||''
 }
 button.disabled=true;button.textContent='Sending…';status.textContent=''
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),22000)
 try{
   const response=await fetch(form.action,{method:'POST',body:values,headers:{Accept:'application/json',...(key?{'Idempotency-Key':key}:{})},signal:abort.signal,credentials:'omit'})
   const data=await response.json()
   if(!response.ok||data.status!=='received'||!data.id)throw Error(String(response.status))
   form.reset()
   $('#app').innerHTML=`<div class="ack" role="status" tabindex="-1">${icon('circle-check')}<h2>Thanks for reaching out.</h2><p>Your inquiry has been sent. Kai will reply to the email address you provided.</p><a href="../#tools" class="btn dark">Back to the tools</a></div>`
   $('.ack').focus()
 }catch(err){
   status.textContent=err.message==='429'?'The form is busy. Please wait a few minutes and try again. Your message is still here.':'We couldn’t confirm delivery. Your message is still here. Check your connection and try again.'
   button.disabled=false;button.innerHTML=ready;sending=false
 }finally{clearTimeout(timer)}
})
