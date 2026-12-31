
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
;(()=>{
 // pressworks-install-v1
 const $=id=>document.getElementById(id);
 const ua=navigator.userAgent;
 const windows=/Windows NT/i.test(ua);
 const mac=/Macintosh/i.test(ua)&&navigator.maxTouchPoints<2;
 if((!windows&&!mac)||/Electron/i.test(ua)||location.protocol!=="https:"||matchMedia("(display-mode: standalone)").matches)return;
 const settings=$("desktopInstallSettings"),offer=$("installOffer");
 const buttons=[$("desktopInstall"),$("installFromSettings")];
 settings.hidden=false;
 if(mac)$("macInstallTop").hidden=false;
 $("installHelp").textContent=windows?"Install the web app when your browser offers it, or choose the native Windows beta installer.": "Choose the Mac beta installer for Apple silicon (arm64) or Intel (x64).";
 let pending=null,finished=false,declined=false;
 const hide=()=>{pending=null;offer.hidden=true;buttons.forEach(b=>b.hidden=true);};
 window.addEventListener("beforeinstallprompt",e=>{
  if(!windows)return;
  e.preventDefault();pending=e;buttons.forEach(b=>b.hidden=false);
  if(finished&&!declined)offer.hidden=false;
 });
 document.addEventListener("pressworks-tutorial-finished",()=>{
  finished=true;if(pending&&!declined)offer.hidden=false;
 });
 async function install(){
  if(!pending)return;
  const prompt=pending;hide();
  try{await prompt.prompt();await prompt.userChoice;}catch(e){console.warn("Install prompt unavailable",e);}
 }
 [...buttons,$("installOfferYes")].forEach(b=>b.addEventListener("click",install));
 $("installOfferNo").addEventListener("click",()=>{declined=true;offer.hidden=true;});
 window.addEventListener("appinstalled",()=>{hide();settings.hidden=true;});
})();
