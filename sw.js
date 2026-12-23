const CACHE='rope-118c191c0abbca', assets={"app.js":"sha256-eu0Yp/PTh4k1jBm6yVYjIF59a8cgSi4COKLdZ+79KwM=","guide.svg":"sha256-Q8SSPscoidW0eXAwpyAA8GrWwUCKt49tDi6abqU48HM=","icon.png":"sha256-xV6aI6soY5G5dK6YlXz/sFuhwS5eLiQv63fXlc0E4hs=","icon.svg":"sha256-VLMnopXs6NhixXDTIeLtiN7iId3/c/OaY1SKXiGyBms=","icon192.png":"sha256-8dnxjzUhi6y2MEggQvD83+0HNNrShPeEflbtq3uJJaY=","index.html":"sha256-cNBlCzpyxmimuOiufH7xEDH46PG1QkDWv3ZxBRdizrM=","manifest.webmanifest":"sha256-jGuL4F26j0sej5+kX+xlRNvYl4Rj6b1EI/KzXPrPYlg=","pose.task":"sha256-WZKeHR7pUodzXd2DOxnPSsRtKbx6/du/Z1PEWWkNV0o=","style.css":"sha256-Gws3l8bRCSEYOvXTYd2jfysL2LY9HKha+XXZN8pDfXY=","wasm/vision_wasm_internal.js":"sha256-SpfiUgulBsaA7Na6as+xRoiK+g4nRtV/IFNSvG67gus=","wasm/vision_wasm_internal.wasm":"sha256-8A7Ecx+qI7PnFNAOiNTRDi31wKQn06K0rm41Jv3RTvc=","wasm/vision_wasm_nosimd_internal.js":"sha256-kn3ve0ZcUbhuSzBg+TZGrKTicSH0uPwEg3huQH6pzx8=","wasm/vision_wasm_nosimd_internal.wasm":"sha256-OCHqmx9/uMVJ7yoGTvXIV1C/N1xUWkn9buoN9EqV8fQ=","worker.js":"sha256-wdafen9Q+jH2TFNOa9qv3M4CfdO6xE+uV++Np/ryJJE="}
// CACHE and assets are injected by build.mjs. Install a complete, matching release.
self.oninstall = (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const requests = Object.entries(assets).map(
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
        if (tab.url === self.registration.scope + '?update=2.0.2')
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
      return (await cache.match(key, { ignoreSearch: true })) || fetch(request)
    })(),
  )
}
