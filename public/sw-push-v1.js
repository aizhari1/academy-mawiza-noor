/*
 * Service worker للإشعارات فقط.
 * مفيش fetch handler ومفيش كاش ومفيش precache: الشغلانة الوحيدة إنه يستقبل push
 * ويفتح الرابط اللي جواه. عشان كده وجوده أو غيابه مش بيغيّر طريقة تحميل التطبيق.
 * لو احتجنا نسخة جديدة، بنغيّر اسم الملف (sw-push-v2.js) ونسجّله من SettingsPanel.
 */
self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { title: 'إشعار', body: event.data ? event.data.text() : '' }
  }
  const title = data.title || 'إشعار'
  const options = {
    body: data.body || '',
    icon: data.icon || undefined,
    badge: data.badge || undefined,
    data: { url: data.url || '/' },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (event.notification.data && event.notification.data.url) || '/'
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const client of all) {
        if (client.url.includes(self.location.origin)) {
          await client.focus()
          if ('navigate' in client) await client.navigate(url)
          return
        }
      }
      await self.clients.openWindow(url)
    })()
  )
})
