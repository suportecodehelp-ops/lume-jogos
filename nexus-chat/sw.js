self.addEventListener('notificationclick', e => {
    e.notification.close();
    e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : clients.openWindow('./')));
});
self.addEventListener('push', e => {
    const d = e.data?.json().data || {};
    e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w.some(c => c.visibilityState === 'visible') ? null : self.registration.showNotification(d.title || 'Nexus Chat', { body: d.body || '' })));
});
