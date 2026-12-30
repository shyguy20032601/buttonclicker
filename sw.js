
const prefix='pressworks:'+self.registration.scope+':'
const key=prefix+'1798649300383'

const files=[
 './',
 'game.js',
 'style.css',
 'offline.js',
 'app.webmanifest',
 '192.png',
 '512.png'
]

const urls=files.map(f=>new URL(f,self.registration.scope).href)

self.oninstall=e=>e.waitUntil(
 caches.open(key).then(c=>c.addAll(
  urls.map(u=>new Request(u,{cache:'reload'}))
 ))
)

self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()){
  if(k.startsWith(prefix)&&k!==key)
   await caches.delete(k)
 }
 await self.clients.claim()
})())

self.onfetch=e=>{
 if(e.request.method!=='GET')return

 const url=new URL(e.request.url)
 url.search=''

 if(url.href===self.registration.scope+'index.html')
  url.href=urls[0]

 if(urls.includes(url.href))
  e.respondWith(
   caches.open(key).then(async c=>
    (await c.match(url.href))||fetch(e.request)
   )
  )
}
