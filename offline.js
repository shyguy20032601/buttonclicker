
const badge=document.getElementById('offline')
badge.textContent='Preparing offline play...'

async function startOffline(){
 await navigator.serviceWorker.register('./sw.js')
 await navigator.serviceWorker.ready
 badge.textContent='Offline ready'
}

startOffline().catch(()=>{
 badge.textContent='Online only'
})
