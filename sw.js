// 푸시 알림을 받아서 띄우는 일만 한다. 파일을 저장해 두지 않으므로 앱 화면이 옛 버전으로 남는 일은 없다.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data ? e.data.json() : {} } catch (err) { d = {} }
  e.waitUntil((async () => {
    // 아이폰은 푸시를 받으면 반드시 알림을 띄워야 한다 (안 띄우면 권한을 거둬 간다)
    await self.registration.showNotification(d.title || '운동 기록', {
      body: d.body || '',
      tag: d.tag || 'rest',
      renotify: true,
      icon: 'icon-192.png',
      data: d,
    })
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    wins.forEach((w) => w.postMessage({ type: 'push-received', data: d, at: Date.now() }))
  })())
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (wins.length) return wins[0].focus()
    return self.clients.openWindow('./')
  })())
})
