self.addEventListener('notificationclick', e => {
    e.notification.close();
    e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : clients.openWindow('./')));
});

async function avisar(d) {
    const janelas = await clients.matchAll({ type: 'window' });
    if (janelas.some(c => c.visibilityState === 'visible')) return;
    const nome = d.title || 'Nexus Chat';
    const ligando = d.kind === 'calling';
    const chamada = ligando || d.kind === 'call_missed';
    const tag = (chamada ? 'chamada-' : 'conversa-') + nome;
    const opcoes = { body: d.body || '', tag, renotify: true };
    if (ligando) {
        Object.assign(opcoes, { requireInteraction: true, vibrate: [600, 300, 600, 300, 600, 300, 600], actions: [{ action: 'atender', title: '📞 Atender' }] });
        return self.registration.showNotification('📞 ' + nome, opcoes);
    }
    let titulo = nome;
    if (!chamada) {
        // Uma notificação por conversa, juntando as últimas mensagens
        const antigas = await self.registration.getNotifications({ tag });
        const anterior = antigas[0]?.data || { linhas: [], total: 0 };
        if (anterior.linhas.at(-1) === opcoes.body) return;
        const dados = { linhas: [...anterior.linhas, opcoes.body].slice(-5), total: anterior.total + 1 };
        opcoes.data = dados;
        opcoes.body = dados.linhas.join('\n');
        if (dados.total > 1) titulo = `${nome} (${dados.total})`;
    }
    return self.registration.showNotification(titulo, opcoes);
}

self.addEventListener('push', e => e.waitUntil(avisar(e.data?.json().data || {})));
