
const badge=document.getElementById('offline')
async function setup(){
 try{
  badge.textContent='Preparing offline play...'
  const reg=await navigator.serviceWorker.register('./sw.js')
  const check=()=>{
   const w=reg.installing
   if(w)w.addEventListener('statechange',()=>{
    if(w.state==='redundant'&&!reg.active)badge.textContent='Offline setup failed. Reload online.'
   })
  }
  check()
  reg.onupdatefound=check
  await navigator.serviceWorker.ready
  const show=()=>badge.textContent=navigator.onLine?'Offline ready':'Offline'
  show()
  window.addEventListener('online',show)
  window.addEventListener('offline',show)
 }catch{badge.textContent='Online only'}
}
setup()