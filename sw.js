const cacheName = 'notas-v2';
// Lista de arquivos que serão salvos no celular para funcionar offline
const assets = [
  './',
  './index.html',
  './manifest.json',
  './icon.png'
];

// Instala o Service Worker e guarda os arquivos no cache
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(cacheName).then((cache) => {
      // O cache.addAll falha se um dos arquivos da lista acima não existir na pasta
      return cache.addAll(assets);
    })
  );
});

// Ativa o Service Worker e limpa caches antigos se houver atualização
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== cacheName) {
          return caches.delete(key);
        }
      }));
    }).then(() => self.clients.claim())
  );
});

// Busca na rede quando houver internet e atualiza o cache; usa o cache se estiver offline
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(cacheName).then((cache) => {
            cache.put(e.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => caches.match(e.request))
  );
});
