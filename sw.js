const CACHE='rope-405418a84cb6c1', assets={"app.js":"sha256-evbwD46RbNF4IHJZqK78L34HVnAbwdFimpDK/zzX3qA=","guide.svg":"sha256-Q8SSPscoidW0eXAwpyAA8GrWwUCKt49tDi6abqU48HM=","icon.png":"sha256-xV6aI6soY5G5dK6YlXz/sFuhwS5eLiQv63fXlc0E4hs=","icon.svg":"sha256-VLMnopXs6NhixXDTIeLtiN7iId3/c/OaY1SKXiGyBms=","icon192.png":"sha256-8dnxjzUhi6y2MEggQvD83+0HNNrShPeEflbtq3uJJaY=","index.html":"sha256-B7bAsHAqL3nFmBpNs6mf/DBX/fV6tcOtU8Y7cT6KLUc=","manifest.webmanifest":"sha256-jGuL4F26j0sej5+kX+xlRNvYl4Rj6b1EI/KzXPrPYlg=","mobile/0-0.bin":"sha256-kcPR9cYNv19jK61PyRY+TMrubCzcb6puj9pGKzMLbEY=","mobile/0-1.bin":"sha256-g6iQ33aNFWlPC6M+zjyRfWn5d3uyQqpN13EuQHS+R44=","mobile/0-2.bin":"sha256-ezcUUXoszVo1JHY63dAh6efr9I8iQmLCtpTF3+0OB0c=","mobile/0-3.bin":"sha256-2c31PoVcLFcxy4oJoakd8dmDp9/g0s1AzFWigcWjBis=","mobile/0-4.bin":"sha256-Lp7P/2k2Ec9p1nZxh63Yl7LJTrWCuJXwG0ieR+Krs3c=","mobile/1-0.bin":"sha256-f98HTKiN9zraIyyjrK2DDz5qv+UaGaLHc7HGxTJnVG8=","mobile/1-1.bin":"sha256-kbS2A+ZPkKWc4gR/S3Cb/C9Ikf8QHVCy/bbQYRFJwPo=","mobile/1-2.bin":"sha256-nCQGpI79Ce8vEOn/VNnxKGFD18UnmvNaNc1ycw29f+4=","pose.task":"sha256-WZKeHR7pUodzXd2DOxnPSsRtKbx6/du/Z1PEWWkNV0o=","style.css":"sha256-jQBs7gPCEMIfBSWcc04ilEs+UWYt0XK/07IQ5buTTMc=","wasm/vision_wasm_internal.js":"sha256-SpfiUgulBsaA7Na6as+xRoiK+g4nRtV/IFNSvG67gus=","wasm/vision_wasm_internal.wasm":"sha256-8A7Ecx+qI7PnFNAOiNTRDi31wKQn06K0rm41Jv3RTvc=","wasm/vision_wasm_nosimd_internal.js":"sha256-kn3ve0ZcUbhuSzBg+TZGrKTicSH0uPwEg3huQH6pzx8=","wasm/vision_wasm_nosimd_internal.wasm":"sha256-OCHqmx9/uMVJ7yoGTvXIV1C/N1xUWkn9buoN9EqV8fQ=","worker.js":"sha256-q4r0QDENTJAHdQ4efnFCUNB0yHe/pviCSoau6v8Ou/A="}
// CACHE and assets are injected by build.mjs. Install a complete, matching release.
self.oninstall = (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const mobile =
        self.location.search === '?mobile=1' || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
      const requests = Object.entries(assets)
        .filter(([file]) =>
          mobile ? file !== 'pose.task' && !file.startsWith('wasm/') : !file.startsWith('mobile/'),
        )
        .map(
          ([file, integrity]) =>
            new Request(new URL(file, self.registration.scope), { cache: 'reload', integrity }),
        )
      await cache.addAll(requests)
      await self.skipWaiting()
    })(),
  )
self.onactivate = (event) =>
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      for (const key of await caches.keys()) {
        if (/^rope-[a-f0-9]{14}$/.test(key) && key !== CACHE) await caches.delete(key)
      }
      // Only an explicit upgrade link may reload a legacy tab. Leave live lessons alone.
      for (const tab of await self.clients.matchAll({ type: 'window' })) {
        if (tab.url === self.registration.scope + '?update=2.0.3')
          tab.navigate(self.registration.scope).catch(() => {})
      }
    })(),
  )
self.onfetch = (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const key = request.mode === 'navigate' ? 'index.html' : request
      const repair = new URL(request.url)
      if (repair.searchParams.has('repair') && repair.href.startsWith(self.registration.scope + 'mobile/')) {
        const file = repair.pathname.split('/').slice(-2).join('/')
        if (assets[file]) {
          const fresh = await fetch(new Request(request, { integrity: assets[file], cache: 'reload' }))
          if (fresh.ok) await cache.put(file, fresh.clone())
          return fresh
        }
      }
      return (await cache.match(key, { ignoreSearch: true })) || fetch(request)
    })(),
  )
}
