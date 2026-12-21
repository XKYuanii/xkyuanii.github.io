(function(){
const root=document.documentElement, cn=root.lang.startsWith('zh')
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const scenes=['night','day','amber','rain','velvet','studio'],tints=['#56d4f5','#f47ba5','#45d89a','#efc05c','#a58cf6']
const defaults={scene:'night',tint:0,dim:36,blur:20}
let settings={...defaults}
try{
 const saved=JSON.parse(localStorage.getItem('desk:v1'))
 if(saved && scenes.includes(saved.scene) && tints[saved.tint] && Number.isInteger(saved.tint)
   && saved.dim>=0 && saved.dim<=75 && saved.blur>=0 && saved.blur<=40) settings=saved
}catch{}
function render(save=true){
 const {scene,tint,dim,blur}=settings
 root.dataset.skin=scene
 root.style.setProperty('--accent',tints[tint])
 root.style.setProperty('--dim',Number(dim)/100)
 root.style.setProperty('--blur',Number(blur)+'px')
 all('[data-scene]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.scene===scene))
 all('[data-tint]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.tint)===tint))
 for(const id of ['dim','blur']){
   if(!$('#'+id))continue
   $('#'+id).value=settings[id]
   $('output[for="'+id+'"]').value=settings[id]+(id==='dim'?'%':'px')
 }
 if(save)try{localStorage.setItem('desk:v1',JSON.stringify(settings))}catch{}
}
render(false)
document.addEventListener('DOMContentLoaded',()=>{
 render(false)
 const clock=$('#time')
 if(clock){
   const pad=n=>String(n).padStart(2,'0')
   function tick(){
     const now=new Date()
     clock.textContent=pad(now.getHours())+':'+pad(now.getMinutes())
     $('#day').textContent=new Intl.DateTimeFormat(cn?'zh-CN':'en-US',{weekday:'long'}).format(now)
     $('#date').textContent=[now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('.')
     setTimeout(tick,60050-now.getSeconds()*1000-now.getMilliseconds())
   }
   tick()
 }
 const finder=$('#finder'),input=$('#finder input')
 function toggle(id){
   const dlg=document.getElementById(id)
   if(dlg.open)return dlg.close()
   dlg.showModal()
   if(dlg===finder){input.focus();input.select()}
 }
 all('[data-open]').forEach(b=>b.onclick=()=>toggle(b.dataset.open))
 all('dialog').forEach(d=>{
    d.querySelector('.close').onclick=()=>d.close()
    d.addEventListener('click',e=>{
      if(e.target.closest('a'))d.close()
      if(e.target!==d)return
      const r=d.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
    })
 })
 document.addEventListener('keydown',e=>{
   if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!$('dialog[open]')&&!e.isComposing){e.preventDefault();toggle('finder')}
 })
 input.addEventListener('input',()=>{
   let found=0
   const words=input.value.trim().toLowerCase().split(/\s+/)
   for(const a of all('.results a')){
      const hay=(a.textContent+' '+a.dataset.keys).toLowerCase()
      a.hidden=!words.every(q=>hay.includes(q))
      if(!a.hidden)found++
   }
   $('.results p').hidden=found>0
 })
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('.results a:not([hidden])')?.click()}
 let lastNight=settings.scene==='day'?'night':settings.scene
 function change(scene){
   if(scene!=='day')lastNight=scene
   settings.scene=scene
   settings.tint=[0,1,3,0,1,0][scenes.indexOf(scene)]
   render()
 }
 $('.light').onclick=()=>change(settings.scene==='day'?lastNight:'day')
 all('[data-scene]').forEach(el=>el.onclick=()=>change(el.dataset.scene))
 all('[data-tint]').forEach(el=>el.onclick=()=>{settings.tint=Number(el.dataset.tint);render()})
 for(const id of ['dim','blur'])$('#'+id).oninput=e=>{settings[id]=Number(e.target.value);render()}
 $('.reset').onclick=()=>{settings={...defaults};lastNight='night';render()}
   for(const button of document.querySelectorAll('.copy')){
     let timer
     const label=button.innerText
     button.setAttribute('aria-live','polite')
     button.addEventListener('click',async()=>{
       const code=button.closest('.snippet').querySelector('code')
       try{
         await navigator.clipboard.writeText(code.textContent.trim())
         button.innerText=cn?'已复制':'Copied'
       }catch{
         const selection=getSelection(),range=document.createRange()
         range.selectNodeContents(code)
         selection.removeAllRanges()
         selection.addRange(range)
         button.innerText=cn?'已选中，请手动复制':'Selected, copy manually'
       }
       clearTimeout(timer)
       timer=setTimeout(()=>{button.innerText=label},2400)
     })
   }
 })
})()


