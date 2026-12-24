// Service worker нужен только для push-уведомлений: данные всегда берутся из сети.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('push', (e) => {
  let data = {}
  try { data = e.data ? e.data.json() : {} } catch { /* пустое сообщение */ }
  e.waitUntil(self.registration.showNotification(data.title || 'НОВЫЙ ЗАКАЗ 🍸', {
    body: data.body || 'Откройте панель бармена',
    tag: data.tag,
    icon: new URL('icons/icon-192.png', self.registration.scope).href,
    vibrate: [120, 60, 120],
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil((async () => {
    // На github.io рядом могут жить другие сайты: берём только вкладку бара.
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .find((c) => c.url.startsWith(self.registration.scope))
    if (!open) return self.clients.openWindow(new URL('#bar', self.registration.scope).href)
    open.postMessage({ open: 'bar' })
    return open.focus()
  })())
})
