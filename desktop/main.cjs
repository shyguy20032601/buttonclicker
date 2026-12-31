"use strict";
const {app,BrowserWindow,protocol,session}=require("electron");
const fs=require("node:fs");
const path=require("node:path");
const ORIGIN="pressworks://game";
const files=Object.freeze({
 "/":"index.html","/index.html":"index.html",
 "/game.js":"game.js","/cloud.js":"cloud.js","/cloud-config.js":"cloud-config.js",
 "/style.css":"style.css","/supabase.js":"supabase.js","/offline.js":"offline.js",
 "/app.webmanifest":"app.webmanifest","/192.png":"192.png","/512.png":"512.png"
});
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",
 ".css":"text/css; charset=utf-8",".webmanifest":"application/manifest+json",".png":"image/png"};
function sameApp(value){
 try{
  const u=new URL(value);
  return u.protocol==="pressworks:"&&u.hostname==="game"&&!u.port&&!u.username&&!u.password;
 }catch{return false;}
}
function assetFor(value){
 try{
  const u=new URL(value);
  return sameApp(value)&&Object.hasOwn(files,u.pathname)?files[u.pathname]:null;
 }catch{return null;}
}
function createHandler(root){
 return async request=>{
  if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405});
  const file=assetFor(request.url);
  if(!file)return new Response(null,{status:404});
  try{
   const data=await fs.promises.readFile(path.join(root,file));
   return new Response(request.method==="HEAD"?null:data,{
    headers:{
     "Content-Type":types[path.extname(file)],
     "Cache-Control":"no-store",
     "X-Content-Type-Options":"nosniff",
     "Referrer-Policy":"no-referrer"
    }
   });
  }catch{return new Response(null,{status:500});}
 };
}
protocol.registerSchemesAsPrivileged([
 {scheme:"pressworks",privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}}
]);
app.setName("Pressworks Desktop");
const profile=path.join(app.getPath("appData"),"Pressworks Desktop");
fs.mkdirSync(profile,{recursive:true});
app.setPath("userData",profile);
let win;
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on("second-instance",()=>{
  if(win&&!win.isDestroyed()){if(win.isMinimized())win.restore();win.focus();}
 });
 app.whenReady().then(()=>{
  app.setAppUserModelId("com.pressworks.idle.desktop");
  const root=path.join(__dirname,"web");
  protocol.handle("pressworks",createHandler(root));
  const ses=session.defaultSession;
  ses.setPermissionRequestHandler((wc,permission,cb)=>{
   cb(permission==="clipboard-sanitized-write"&&sameApp(wc?.getURL()));
  });
  ses.setPermissionCheckHandler((wc,permission,origin)=>{
   return permission==="clipboard-sanitized-write"&&sameApp(origin);
  });
  win=new BrowserWindow({
   title:"Pressworks",width:1200,height:820,minWidth:620,minHeight:520,
   icon:path.join(root,"512.png"),autoHideMenuBar:true,show:false,
   backgroundColor:"#10161b",
   webPreferences:{
    nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,
    spellcheck:false,webviewTag:false
   }
  });
  win.webContents.setWindowOpenHandler(()=>({action:"deny"}));
  win.webContents.on("will-navigate",(event,url)=>{
   if(!sameApp(url)||!["/","/index.html"].includes(new URL(url).pathname))event.preventDefault();
  });
  win.webContents.on("will-attach-webview",event=>event.preventDefault());
  win.once("ready-to-show",()=>{if(win&&!win.isDestroyed())win.show();});
  win.on("closed",()=>{win=null;});
  win.loadURL(ORIGIN+"/").catch(err=>{console.error(err);app.quit();});
 });
 app.on("window-all-closed",()=>app.quit());
}