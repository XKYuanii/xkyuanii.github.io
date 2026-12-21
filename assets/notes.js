(function(){
 const root=document.documentElement
 const prefersDark=window.matchMedia('(prefers-color-scheme: dark)')
 function theme(value){root.dataset.theme=value==='dark'?'dark':'light'}
 let stored
 try {stored=localStorage.getItem('notes:theme')}catch{}
 theme(stored || (prefersDark.matches?'dark':'light'))
 document.addEventListener('DOMContentLoaded',()=>{
   document.querySelector('.theme')?.addEventListener('click',()=>{
     theme(root.dataset.theme==='dark'?'light':'dark')
     try {localStorage.setItem('notes:theme',root.dataset.theme)}catch{}
   })
   const cn=root.lang.startsWith('zh')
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
