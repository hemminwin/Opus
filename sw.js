const files=["audio/aleluya.m4a", "audio/brindisi.m4a", "audio/clave.m4a", "audio/ernani.m4a", "audio/etude.m4a", "audio/fifth.m4a", "audio/fugue.m4a", "audio/mazurka.m4a", "audio/minor.m4a", "audio/moldau.m4a", "audio/moon.m4a", "audio/nocturno.m4a", "audio/prelude.m4a", "audio/provenza.m4a", "audio/smbass.m4a", "audio/smbassoon.m4a", "audio/smbell.m4a", "audio/smcast.m4a", "audio/smcello.m4a", "audio/smcellog.m4a", "audio/smclarinet.m4a", "audio/smclarinetg.m4a", "audio/smcymbal.m4a", "audio/smflute.m4a", "audio/smfluteg.m4a", "audio/smhorn.m4a", "audio/smhorng.m4a", "audio/smmarimba.m4a", "audio/smoboe.m4a", "audio/smoboeg.m4a", "audio/smpizz.m4a", "audio/smtamb.m4a", "audio/smtriangle.m4a", "audio/smtrombone.m4a", "audio/smtrumpet.m4a", "audio/smtrumpetg.m4a", "audio/smtuba.m4a", "audio/smvibra.m4a", "audio/smviola.m4a", "audio/smviolin.m4a", "audio/smvioling.m4a", "audio/smxylo.m4a", "audio/sonata.m4a", "audio/spring.m4a", "audio/vals.m4a", "audio/winter.m4a", "icon180.png", "icon192.png", "icon512.png", "img/alt.webp", "img/bach.webp", "img/chopin2.webp", "img/clara.webp", "img/dance.webp", "img/ensamble.webp", "img/handel.webp", "img/instruments.webp", "img/joseph2.webp", "img/mozart.webp", "img/opera.webp", "img/salon.webp", "img/signature.svg", "img/smetana.webp", "img/theater.webp", "img/venice.webp", "img/verdi.webp", "img/vivaldi.webp", "index.html", "lector.js", "manifest.webmanifest"];
const root=self.registration.scope,cacheName='opus-02:'+root,url=p=>new URL(p,root).href
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('message',e=>e.waitUntil((async()=>{
 const port=e.ports[0];if(!port)return
 try{
 if(e.data==='remove')await caches.delete(cacheName)
 else if(e.data==='save'){
 const cache=await caches.open(cacheName)
 await cache.delete(url('opus-completo'))
 let n=0
 for(const file of files){
 const res=await fetch(url(file),{cache:'reload'})
 if(!res.ok||res.status!==200)throw Error()
 await cache.put(url(file),res)
 port.postMessage({n:++n,total:files.length})
 }
 await cache.put(url('opus-completo'),new Response('0.2'))
 }else return
 port.postMessage({done:true})
 }catch{port.postMessage({error:true})}
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 const path=req.url.split('?')[0].slice(root.length)||'index.html'
 if(!files.includes(path))return
 e.respondWith((async()=>{
 const match=await caches.match(url(path),{cacheName}).catch(()=>null)
 if(!match)return fetch(req)
 const range=req.headers.get('range')
 if(!range)return match
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range)
 if(!m)return fetch(req)
 const blob=await match.blob(),size=blob.size
 const start=m[1]?+m[1]:Math.max(0,size-Number(m[2])),end=m[1]&&m[2]?Math.min(size-1,+m[2]):size-1
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(blob.slice(start,end+1,'audio/mp4'),{status:206,headers:{'Content-Type':'audio/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size}})
})())
})
