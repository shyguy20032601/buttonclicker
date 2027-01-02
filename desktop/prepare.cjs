"use strict";
const fs=require("node:fs"),path=require("node:path"),{Script}=require("node:vm");
const [repo,out]=process.argv.slice(2);
const read=f=>fs.readFileSync(path.join(repo,f),"utf8");
const html=read("index.html"),cloud=read("cloud.js"),config=read("cloud-config.js");
if(!html.includes("Version 0.15.1")||!cloud.includes("pressworks-tutorial-v1"))throw Error("Expected hosted V0.15.1");
const raw=config.trim().match(/^window\.PRESSWORKS_CONFIG\s*=\s*(\{[\s\S]+\});?$/);
if(!raw)throw Error("Unexpected cloud config");
const c=JSON.parse(raw[1]);
if(c.url!=="https://ctlafncprmakgdtwvbjx.supabase.co"||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(c.key))throw Error("Unexpected public cloud configuration.");
if(cloud.split("location.origin+location.pathname").length!==2)throw Error("Expected exactly one auth redirect.");
const web=path.join(out,"web"),build=path.join(out,"build");
fs.mkdirSync(web,{recursive:true});fs.mkdirSync(build,{recursive:true});
for(const f of ["game.js","style.css","supabase.js","cloud-config.js","supabase-license.txt","app.webmanifest","192.png","512.png"])
 fs.copyFileSync(path.join(repo,f),path.join(web,f));
fs.writeFileSync(path.join(web,"index.html"),html.replace("Version 0.15.1","Version 0.15.1 Desktop").replace(
 '<p id="accountInfo">Play as a guest or sign in to sync your saves.</p>',
 '<p id="accountInfo">Play as a guest or sign in to sync your saves.</p><p>Email confirmation and password reset links open in your browser. Return here afterwards to sign in.</p>'
));
const desktopCloud=cloud.replace("location.origin+location.pathname",JSON.stringify("https://pressworks-idle.pages.dev/"));
new Script(desktopCloud);
fs.writeFileSync(path.join(web,"cloud.js"),desktopCloud);
fs.writeFileSync(path.join(web,"offline.js"),
 '(()=>{const b=document.getElementById("offline");const show=()=>{b.textContent=navigator.onLine?"Offline ready":"Offline mode";};show();window.addEventListener("online",show);window.addEventListener("offline",show);})();\n');
fs.copyFileSync(path.join(web,"512.png"),path.join(build,"icon.png"));
console.log("Native desktop assets prepared.");
