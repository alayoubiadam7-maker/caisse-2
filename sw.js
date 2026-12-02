// Rend la caisse installable comme une application, et affiche ses notifications.
// Aucune donnée de paiement n'est gardée sur le téléphone : tout passe par internet.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response(
      '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>Caisse | Corpus Clinic</title><body style="font-family:system-ui;background:#F2F2F7;color:#1C1C1E;display:grid;place-items:center;min-height:90vh;text-align:center;padding:20px">' +
      '<div><h1 style="font-size:24px">Pas de connexion internet</h1><p>La caisse a besoin d\'internet. Vérifiez le Wi-Fi ou les données mobiles, puis rouvrez l\'application.</p></div>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }));
});

// Notification reçue (chiffrée par le script Google, déchiffrée ici par le téléphone).
self.addEventListener('push', function (e) {
  var m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { m = { t: 'Caisse', b: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(m.t || 'Caisse Corpus Clinic', {
    body: m.b || '', tag: m.tag || undefined, icon: 'icone-192.png', badge: 'icone-192.png',
    data: { url: './#activite' }
  }));
});

// Notification touchée : ouvre la caisse sur l'onglet Activité.
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || './#activite', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (liste) {
    for (var i = 0; i < liste.length; i++) {
      if (liste[i].url.indexOf(self.registration.scope) === 0 && 'focus' in liste[i]) {
        liste[i].navigate(url).catch(function () {});
        return liste[i].focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
