"use strict";(()=>{const e=e=>document.getElementById(e),t=localStorage,n="pressworks-active-account",a="pressworks-account:",o=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,r=e=>!e?guestStore():({getItem:n=>t.getItem((e?a+e+":":"")+n),setItem:(n,o)=>t.setItem((e?a+e+":":"")+n,o),removeItem:n=>t.removeItem((e?a+e+":":"")+n)});let i=!1,s=t.getItem(n);o.test(s||"")||(s=null);const c=r(s),l={...c,setItem:(e,t)=>{i||c.setItem(e,t)},removeItem:e=>{i||c.removeItem(e)}},u="cloud-meta";let d,f,g,m,w=!1,h=null,v=null,p=!1,y=!1;const S=t=>{e("cloudStatus").textContent=t},E=t=>{e("accountMessage").textContent=t},k=e=>e?.message||"Connection failed. Try again.",I=t=>{const n=e(t);n.open||n.showModal()},C=e=>JSON.stringify(e.state),b=e=>{if("string"!=typeof e)throw Error("Missing save");return d.decode(e),e};function A(e=c){const t=JSON.parse(e.getItem(u)||'{"rev":0,"ack":null,"pending":null}');if(!Number.isSafeInteger(t.rev)||t.rev<0)throw Error("Invalid sync metadata. Export your save.");return t}function O(e,t=c){t.setItem(u,JSON.stringify(e))}function _(e,t=c){const n=b(C(e)),a=t.getItem(d.SAVE_KEY);a&&a!==n&&t.setItem(d.IMPORT_ROLLBACK_KEY,a),t.setItem(d.BACKUP_KEY,n),t.setItem(d.SAVE_KEY,n),O({rev:e.revision,ack:n,pending:null},t)}const P=["lastAt","playMs","runPlayMs","balance","earned","runEarned","offlineMs","runOfflineMs","offlineEarned","runOfflineEarned","comboCount","comboUntil"];function x(e,t,n){return t&&e.pending&&t.write_id===e.pending.id?{kind:"ack",meta:{rev:t.revision,ack:e.pending.raw,pending:null}}:(t?.revision||0)===e.rev?{kind:"same",meta:e}:!t||e.pending||n!==e.ack&&!function(e,t,n){try{if(!e||!t||!n)return!1;const a=JSON.parse(e),o=JSON.parse(t),r=n.state;if(r.lastAt<o.lastAt||r.earned<o.earned||r.cores<o.cores||r.prestiges<o.prestiges)return!1;for(const e of P)delete a[e],delete o[e];return JSON.stringify(a)===JSON.stringify(o)}catch{return!1}}(e.ack,n,t)?{kind:"conflict",meta:e}:{kind:"adopt",meta:e}}async function K(e){const{data:t,error:n}=await g.from("pressworks_saves").select("revision,state,write_id,updated_at").eq("user_id",e).maybeSingle();if(n)throw n;if(m?.user.id!==e)throw Error("Account changed");return t&&b(C(t)),t}async function N(){const e=await g.auth.getSession();if(e.error)throw e.error;return m=e.data.session,m}function L(e){h=e||{missing:!0},S("Save conflict — open Account")}function R(e){try{const t=JSON.parse(e);return"Lifetime Cores: "+t.cores+" · Prestiges: "+t.prestiges+" · Credits earned: "+Number(t.earned).toExponential(2)+" · "+new Date(t.lastAt).toLocaleString()}catch{return"Save unavailable"}}function Y(){if(h){if(h.missing)return E("The cloud save disappeared. Local progress is safe. Export a backup; automatic sync is paused."),void I("accountDialog");f&&!f.blocked()&&f.save(),e("localSummary").textContent="This device: "+R(c.getItem(d.SAVE_KEY)),e("remoteSummary").textContent="Cloud: "+R(C(h)),e("conflictMessage").textContent="The other save will be kept as a local backup.",e("accountDialog").open&&e("accountDialog").close(),I("cloudConflict")}}function D(){return v||(v=async function(){if(i||!s||!f||!g||w||p||h||f.blocked())return!1;try{if(!navigator.onLine)throw Error("Offline");if(await N(),m?.user.id!==s)return S("Sign in to sync"),!1;if(f.save(),"true"===e("saveStatus").dataset.error)throw Error("Local save failed");const t=b(c.getItem(d.SAVE_KEY));let n=A();if(!n.pending&&t===n.ack)return S("Cloud saved"),!0;n.pending||(n.pending={id:crypto.randomUUID(),raw:t,expected:n.rev},O(n));const a=n.pending;S("Syncing…");const{data:o,error:r}=await g.rpc("pressworks_commit",{expected:a.expected,snapshot:JSON.parse(b(a.raw)),mutation:a.id});if(r)throw r;if(m?.user.id!==s)throw Error("Account changed");if(null===o){const e=await K(s),a=x(n,e,t);return"ack"===a.kind?(O(a.meta),S("Cloud saved"),!0):(L(e),!1)}if(!Number.isSafeInteger(o)||o!==a.expected+1)throw Error("Unexpected cloud revision");return O({rev:o,ack:a.raw,pending:null}),S(c.getItem(d.SAVE_KEY)===a.raw?"Cloud saved":"Saved locally · syncing soon"),!0}catch(e){return S("Saved locally · sync paused"),E(k(e)),!1}}().finally((()=>{v=null})),v)}async function M(){const a=m?.user.id;if(!a||!o.test(a))throw Error("Sign in first.");if(a===s)return V(),void setTimeout(D,0);const c=r(a),l=await K(a),u=c.getItem(d.SAVE_KEY);if(!u&&l)_(l,c);else if(!u&&!l){if(f&&(f.save(),"true"===e("saveStatus").dataset.error))throw Error("Save locally first.");const t=r(null),n=d.loadGame(t);if(n.blocked)throw Error("Guest save unreadable. Restore its backup first.");(n.state.earned>0||n.state.cores>0||n.state.manualPresses>0)&&confirm("Move a copy of your guest progress into this new account? Cancel starts a fresh account. Export your guest game before switching if you want a separate copy.")&&c.setItem(d.SAVE_KEY,JSON.stringify(n.state)),O({rev:0,ack:null,pending:null},c)}f&&!f.blocked()&&f.save(),t.setItem(n,a),i=!0,location.reload()}function V(){const t=!!m,n=t&&m.user.id===s;e("accountForm").hidden=t&&!w,e("accountActions").hidden=!t&&!s,e("accountEmail").hidden=w,e("accountEmail").previousElementSibling.hidden=w;for(const t of["accountLogin","accountRegister","accountRecover"])e(t).hidden=w;e("accountNewPassword").hidden=!w,e("accountSync").hidden=w||!t&&!!s,e("accountSync").textContent=n?"Sync now":"Continue to account",e("accountInfo").textContent=w?"Set a new password.":n?"Signed in as "+m.user.email:s?"Local account profile. Sign in to resume syncing.":t?"Signed in. Continue to load your account.":"Play as a guest or sign in to sync your saves.",g||(e("accountForm").hidden=!0,E("Cloud accounts are unavailable here. Guest play still works."))}function J(t){return async n=>{if(n?.preventDefault(),!p){p=!0;for(const t of e("accountDialog").querySelectorAll("button"))t.disabled=!0;try{E(""),await t()}catch(n){E(k(n))}finally{p=!1;for(const t of e("accountDialog").querySelectorAll("button"))t.disabled=!1;V()}}}}function T(){const t=e("accountEmail").value.trim(),n=e("accountPassword").value;if(!e("accountEmail").checkValidity()||n.length<8)throw Error("Enter a valid email and at least 8 password characters.");return e("accountPassword").value="",{email:t,password:n}}const U=()=>location.origin+location.pathname;async function G(){e("accountOpen").onclick=()=>{V(),h&&!h.missing?Y():I("accountDialog")},e("accountForm").onsubmit=J((async()=>{const{data:e,error:t}=await g.auth.signInWithPassword(T());if(t)throw t;m=e.session,await M()})),e("accountRegister").onclick=J((async()=>{const handle=document.getElementById("signup14").value.trim();if(!/^[A-Za-z0-9_]{3,18}$/.test(handle))throw Error("Choose a username of 3-18 letters, digits or underscores.");const{data:e,error:t}=await g.auth.signUp({...T(),options:{data:{pwname:handle},emailRedirectTo:U()}});if(t)throw t;m=e.session,m?await M():E("Check your email, confirm the account, then sign in.")})),e("accountRecover").onclick=J((async()=>{if(!e("accountEmail").checkValidity())throw Error("Enter your email address first.");const{error:t}=await g.auth.resetPasswordForEmail(e("accountEmail").value.trim(),{redirectTo:U()});if(t)throw t;E("If an account exists, check your email for the reset link.")})),e("accountNewPassword").onclick=J((async()=>{const t=e("accountPassword").value;if(t.length<8)throw Error("Use at least 8 characters.");e("accountPassword").value="";const{error:n}=await g.auth.updateUser({password:t});if(n)throw n;w=!1,E("Password updated."),await M()})),e("accountSync").onclick=J((async()=>{if(h)return void Y();if(m?.user.id!==s||!s)return void await M();p=!1;const e=await D();E(e?"Cloud sync complete.":"Cloud sync pending. Your local save is retained.")})),e("accountLogout").onclick=J(logout),e("keepLocal").onclick=async()=>{if(h&&!h.missing&&!v)try{if(f.save(),f.blocked()||"true"===e("saveStatus").dataset.error)throw Error("Local save failed.");const t=h,n=b(c.getItem(d.SAVE_KEY));c.setItem(d.IMPORT_ROLLBACK_KEY,C(t));const a=JSON.parse(n);a.lastAt=Math.max(a.lastAt,t.state.lastAt),c.setItem(d.SAVE_KEY,JSON.stringify(a)),O({rev:t.revision,ack:null,pending:null}),h=null,i=!0,location.reload()}catch(t){e("conflictMessage").textContent=k(t)}},e("keepRemote").onclick=()=>{if(h&&!h.missing&&!v)try{f.save(),_(h),h=null,i=!0,location.reload()}catch(t){e("conflictMessage").textContent=k(t)}};try{const e=window.PRESSWORKS_CONFIG;if(window.supabase&&e?.url&&e?.key){g=window.supabase.createClient(e.url,e.key,{auth:{persistSession:!0,autoRefreshToken:!0,detectSessionInUrl:!0},global:{fetch:(e,t={})=>fetch(e,{...t,signal:t.signal||AbortSignal.timeout(12e3)})}}),g.auth.onAuthStateChange(((e,t)=>{m=t,"PASSWORD_RECOVERY"===e&&(w=!0,y&&(V(),I("accountDialog")))}));try{await N()}catch{}}try{await async function(){const e=c.getItem(d.SAVE_KEY);if(!s)return;if(!g||m?.user.id!==s||w){if(!e)throw Error("Connect to the internet and sign in to load this account.");return}const t=await K(s),n=A(),a=x(n,t,e);if("ack"===a.kind)O(a.meta);else if(!e&&t)_(t);else if("adopt"===a.kind)_(t);else if("conflict"===a.kind)L(t);else if(!e&&!t&&0!==n.rev)throw Error("Cloud save missing.")}()}catch(e){if(s&&!c.getItem(d.SAVE_KEY))throw e;S("Saved locally · sync paused")}y=!0,d.start(),V(),community(),(w||!s&&m)&&setTimeout((()=>I("accountDialog")),500)}catch(t){S("Save loading paused"),E(k(t)),e("accountOpen").onclick=()=>I("accountDialog"),V(),I("accountDialog")}}function guestStore(){
 const tab=sessionStorage

 if(!t.getItem('pw14migrated')&&!t.getItem(n)){
  for(const key of Object.keys(t)){
   if(/^pressworks-(save-|backup-|import-rollback-|tutorial-)/.test(key)){
    tab.setItem('pw14:'+key,t.getItem(key))
   }
  }
  t.setItem('pw14migrated','1')
 }

 return {
  getItem:k=>tab.getItem('pw14:'+k),
  setItem:(k,v)=>tab.setItem('pw14:'+k,v),
  removeItem:k=>tab.removeItem('pw14:'+k)
 }
};function community(){
 const $=document.getElementById.bind(document)
 const box=$('social')
 const list=$('results')
 const msg=$('feedback')
 const mode=$('category')
 const q=$('search14')
 const signed=()=>s&&m?.user.id===s&&!w

 let page=0,seq=0,me,role={}

 async function rpc(op,arg='',pg=0){
  if(!signed())throw Error('Sign in through Account first.')
  const {data,error}=await g.rpc('pw14_api',{op,arg,pg})
  if(error)throw Error(error.code==='PGRST202'?'Rankings unavailable. Please try again later.':error.message)
  return data
 }

 function run(fn,out=msg){
  return async()=>{
   out.textContent=''
   try{
    await fn()
   }catch(err){
    out.textContent=err.message||'Connection unavailable'
   }
  }
 }

 async function refresh(){
  if(!signed())return
  me=await rpc('me')

  const info=await g.rpc('pw141',{
   query_name:null,
   page_no:0
  })

  role=info.data||{}

  $('dev14').hidden=!role.dev
  $('share14').textContent='Share Stats'+(me.unread?' ('+me.unread+')':'')
  $('myName').textContent='@'+me.name+(role.dev?' [DEV]':'')
  $('toggle14').textContent='Receive stats from other players: '+(me.inbox?'On':'Off')
 }

 const fmt=x=>typeof x==='number'
  ?(x>=1e9?x.toExponential(3):x.toLocaleString())
  :x??'-'

 function line(parent,text,tag='p'){
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
 }

 async function show(){
  const id=++seq,op=mode.value
  const board=categories.includes(op)
  $('pages14').hidden=true

  for(const btn of tabs.children)
   btn.setAttribute('aria-pressed',btn.textContent===op)

  list.replaceChildren()
  msg.textContent='Loading...'

  q.hidden=op!=='Players'
  $('send14').hidden=op!=='Share'
  $('find14').hidden=board

  await refresh()

  if(op==='Share'){
   msg.textContent='Share a snapshot of your synced statistics with registered players.'
   return
  }

  let data

  if(op==='Players'&&role.dev){

   const res=await g.rpc('pw141',{
    query_name:q.value.trim(),
    page_no:page
   })

   if(res.error)throw res.error

   data=res.data

  }else{
   data=await rpc(op,q.value.trim(),page)
  }

  if(id!==seq)return

  const rows=data.rows||data

  $('pages14').hidden=!page&&rows.length<25

  if(board){
   const header=line(list,'','div')
   header.className='rank14'

   for(const text of ['Rank','Player',op])
    line(header,text,'span')
  }

  msg.textContent=data.total!=null?data.total+' registered players - '+rows.length+' shown':data.rank
   ?'Your global rank #'+data.rank
   :rows.length?'Select a player to compare':'No results'

  $('prev14').disabled=!page
  $('next14').disabled=rows.length<25

  for(const r of rows){
   const card=line(list,'','details')

   if(board){
    const head=line(card,'','summary')
    head.className='rank14'

    if(r.name===me.name)
     head.classList.add('mine14')

    line(head,'#'+r.place,'span')
    line(head,r.name+(r.name===me.name?' (you)':'')+(r.name===role.name?' [DEV]':''),'span')
    line(head,fmt(r.stats[op]),'span')
   }else

   line(
    card,
    (r.place?'#'+r.place+'  ':'')+
    '@'+r.name+
    (r.place?'   '+fmt(r.stats[op]):'')+
    (r.target?' to @'+r.target:''),
    'summary'
   )

   if(r.stamp)line(card,new Date(r.stamp).toLocaleString())

   const table=line(card,'','table')

   function row(...values){
    const tr=line(table,'','tr')
    for(const x of values)line(tr,fmt(x),'td')
   }

   row('Progress','Player','You')

   for(const [key,value] of Object.entries(r.stats)){
    if(key==='Mastery'){
     for(const b of new Set([
      ...Object.keys(value||{}),
      ...Object.keys(me.stats.Mastery||{})
     ])){
      row(b,value?.[b],me.stats.Mastery?.[b])
     }
    }
    else if(key==='Last sync'){
     line(
      card,
      value?'Synced '+new Date(value).toLocaleString():'No cloud save yet'
     )
    }
    else if(value&&typeof value==='object'){

     line(card,key,'strong')

     line(
      card,
      Array.isArray(value)
       ?value.join(', ')||'-'
       :Object.entries(value)
        .map(([a,b])=>a+' '+b)
        .join(', ')||'-'
     )

    }else row(key,value,me.stats[key])
   }
  }

  if(op==='Inbox')await refresh()
 }

 const categories=[
  'Cores',
  'Credits',
  'Prestiges',
  'Presses',
  'Engineering',
  'Collection'
 ]

 const tabs=$('rankTabs')

 for(const name of categories){
  const btn=line(tabs,name,'button')

  btn.onclick=run(()=>{
   mode.value=name
   page=0
   return show()
  })
 }

 function open(op){
  const board=op==='Cores'

  tabs.hidden=!board
  mode.hidden=board||op==='Players'

  $('title14').textContent=board?'Leaderboards':op==='Players'?'Developer panel':'Share Stats'

  for(const option of mode.options)
   option.hidden=categories.includes(option.value)||option.value==='Players'

  q.value=''
  mode.value=op
  page=0
  box.showModal()
  run(show)()
 }

 $('dev14').onclick=()=>{
  if(role.dev){
   $('accountDialog').close()
   open('Players')
  }
 }

 $('community').onclick=()=>open('Cores')
 $('share14').onclick=()=>open('Share')

 mode.onchange=$('find14').onclick=run(()=>{
  page=0
  return show()
 })

 $('prev14').onclick=run(()=>{
  page=Math.max(0,page-1)
  return show()
 })

 $('next14').onclick=run(()=>{
  page++
  return show()
 })

 for(const id of ['post14','direct14']){
  $(id).onclick=run(async()=>{
   const to=id==='post14'?'':$('to14').value.trim()

   if(id==='direct14'&&!to)
    throw Error('Enter a username first.')

   if(!confirm(
    to?'Send stats to @'+to+'?':'Post stats to all registered players?'
   ))return

   if(v)await v

   if(!signed()||!await D()||!await D())
    throw Error('Sync pending. Try again.')

   await rpc('send',to)
   msg.textContent='Shared! See History.'
  })
 }

 $('rename14').onclick=run(async()=>{
  await rpc('rename',$('change14').value.trim())
  await refresh()
  E('Username saved.')
 },$('accountMessage'))

 $('toggle14').onclick=run(async()=>{
  await rpc('toggle')
  await refresh()
 },$('accountMessage'))

 if(s){
  refresh().catch(()=>{})

  setInterval(()=>{
   if(!document.hidden)refresh().catch(()=>{})
  },60000)
 }
 else{
  $('guest14').hidden=false

  const sig=raw=>JSON.stringify(
   JSON.parse(raw),
   (k,val)=>[
    'lastAt',
    'playMs',
    'runPlayMs',
    'comboUntil',
    'comboCount'
   ].includes(k)?undefined:val
  )

  new MutationObserver(()=>{
   if($('exportFeedback').textContent==='Save copied.'){
    sessionStorage.setItem(
     'pw14copy',
     sig($('exportText').value)
    )
   }
  }).observe($('exportFeedback'),{
   childList:true,
   subtree:true
  })

  window.addEventListener('beforeunload',ev=>{
   if(i||!f||f.blocked()||/Electron/.test(navigator.userAgent))
    return

   const raw=f.snapshot()
   const a=JSON.parse(raw)

   if(
    (a.earned||a.manualPresses||a.cores)&&
    sig(raw)!==sessionStorage.getItem('pw14copy')
   ){
    ev.preventDefault()
    ev.returnValue=true
   }
  })
 }
};async function logout(){
 if(v)await v

 if(f&&!f.blocked()){
  f.save()

  if(e('saveStatus').dataset.error==='true')
   throw Error('Local save failed. Export first.')

  if(s&&g&&m?.user.id===s&&!h&&navigator.onLine){
   p=false
   try{
    if(await D())await D()
   }
   finally{
    p=true
   }
  }
 }

 t.setItem('pw14migrated','1')

 for(const key of Object.keys(sessionStorage)){
  if(key.startsWith('pw14:')||key==='pw14copy'){
   sessionStorage.removeItem(key)
  }
 }

 i=true

 try{
  await g?.auth.signOut({scope:'local'})
 }catch{}

 const token='sb-ctlafncprmakgdtwvbjx-auth-token'

 for(const key of Object.keys(t)){
  if(key===token||key.startsWith(token+'-')){
   t.removeItem(key)
  }
 }

 t.removeItem(n)

 try{
  history.replaceState(null,'',location.pathname)
 }catch{}

 location.reload()
};window.PressworksCloud={storage:l,boot:function(t){d=t,navigator.locks?navigator.locks.request("pressworks-v011",{ifAvailable:!0},(t=>t?(G(),new Promise((()=>{}))):(S("Game open in another tab"),e("notice").hidden=!1,void(e("notice").textContent="Close the other Pressworks tab, then reload.")))).catch((()=>G())):G()},attach:function(e){f=e,S(h?"Save conflict — open Account":s?"Saved locally":"Guest"),s&&(setTimeout(D,1500),setInterval(D,3e4),window.addEventListener("online",D),window.addEventListener("offline",(()=>S("Offline · saved locally"))),document.addEventListener("visibilitychange",(()=>{document.hidden&&D()})))}}})();

/* V0.13 Quick start. Does not write the game save or award currencies. */
;(()=>{
 const cloud=window.PressworksCloud;
 if(!cloud||typeof cloud.attach!=="function")return;
 const originalAttach=cloud.attach;
 const key="pressworks-tutorial-v1";
 const steps=[
  {title:"Welcome to Pressworks!",text:"Press the big red button to earn credits. Try clicking it now. Everything you earn during this tutorial is yours to keep.",target:"#mainButton"},
  {title:"Make credits automatically",text:"Open Generators and save up 20 credits for an Auto Tapper. Machines generate credits for you, even when you stop pressing.",tab:"generators",target:"#generatorList .item-card"},
  {title:"Upgrade your workshop",text:"Open Upgrades to improve your presses and machines. Keep reinvesting your credits to unlock stronger generators.",tab:"upgrades",target:"#upgradeList"},
  {title:"Rebuild and explore",text:"Once you earn enough run credits, Prestige gives you permanent Cores in exchange for rebuilding your workshop. Cores buy lasting upgrades, and further prestiges unlock new biomes.",tab:"prestige",target:"#prestige"},
  {title:"Your progress is safe",text:"Pressworks saves automatically and earns reduced income while closed. Use Account to sync between devices. Select Finish to keep playing, or replay this guide in Settings.",target:"#accountOpen"}
 ];
 let initialized=false;
 cloud.attach=function(api){
  originalAttach.call(this,api);
  if(initialized)return;
  initialized=true;
  const $=id=>document.getElementById(id);
  const popup=$("tutorialPopup"),replay=$("replayTutorial");
  if(!popup||!replay)return;
  try{
   if(api.blocked()){replay.disabled=true;return;}
   let state=null,focusTarget=null;
   try{state=JSON.parse(cloud.storage.getItem(key)||"null");}catch{}
   const persist=()=>{try{cloud.storage.setItem(key,JSON.stringify(state));}catch{}};
   const clearFocus=()=>{if(focusTarget)focusTarget.classList.remove("tutorial-focus");focusTarget=null;};
   function render(){
    clearFocus();
    const step=steps[state.step];
    $("tutorialStep").textContent=(state.step+1)+" / "+steps.length;
    $("tutorialTitle").textContent=step.title;
    $("tutorialText").textContent=step.text;
    $("tutorialBack").disabled=state.step===0;
    $("tutorialNext").textContent=state.step===steps.length-1?"Finish":"Next";
    popup.hidden=false;
    document.body.classList.add("tutorial-active");
    persist();
   }
   function close(status){
    clearFocus();
    state={status,step:state.step};
    persist();
    popup.hidden=true;
    document.body.classList.remove("tutorial-active");
    if(status==="done")document.dispatchEvent(new Event("pressworks-tutorial-finished"));
   }
   $("tutorialNext").addEventListener("click",()=>{
    if(state.step===steps.length-1)close("done");
    else{state.step++;render();}
   });
   $("tutorialBack").addEventListener("click",()=>{if(state.step>0){state.step--;render();}});
   $("tutorialSkip").addEventListener("click",()=>close("skipped"));
   $("tutorialShow").addEventListener("click",()=>{
    clearFocus();
    const step=steps[state.step];
    if(step.tab)document.querySelector('.tab[data-view="'+step.tab+'"]')?.click();
    focusTarget=document.querySelector(step.target);
    if(focusTarget){
     focusTarget.classList.add("tutorial-focus");
     focusTarget.scrollIntoView({block:"center",inline:"nearest"});
    }
   });
   replay.addEventListener("click",()=>{
    state={status:"active",step:0};
    render();
    popup.scrollIntoView({block:"start"});
   });
   const saved=JSON.parse(api.snapshot());
   const fresh=saved.earned===0&&saved.balance===0&&saved.manualPresses===0&&saved.cores===0&&saved.prestiges===0&&
    Object.values(saved.owned||{}).every(n=>n===0)&&!(saved.upgrades||[]).length;
   if(state?.status==="active"&&Number.isInteger(state.step)&&state.step>=0&&state.step<steps.length)render();
   else if(fresh&&state?.status!=="done"&&state?.status!=="skipped"){
    state={status:"active",step:0};
    render();
   }
  }catch(error){console.warn("Quick start unavailable:",error);popup.hidden=true;document.body.classList.remove("tutorial-active");}
 };
})();
