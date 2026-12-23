
const name='rope-9c9eafb8bee0d9', files=["app.js","guide.svg","icon.png","icon.svg","icon192.png","index.html","manifest.webmanifest","pose.task","style.css","worker.js","wasm/vision_wasm_internal.js","wasm/vision_wasm_internal.wasm","wasm/vision_wasm_nosimd_internal.js","wasm/vision_wasm_nosimd_internal.wasm"]
oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)))
onactivate=e=>e.waitUntil((async()=>{for(let k of await caches.keys())if(k.startsWith('rope-')&&k!==name)await caches.delete(k);await clients.claim()})())
onfetch=e=>{if(e.request.method==='GET')e.respondWith((async()=>{let c=await caches.open(name);return await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true})||fetch(e.request)})())}
