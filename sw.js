
const CACHE_NAME = 'recipeID-v4';
const BASE_PATH = '/RID/';

const urlsToCache = [
    '/RID/',
    '/RID/index.html',
    '/RID/rezepte.html',
    '/RID/favoriten.html',
    '/RID/einkaufsliste.html',
    '/RID/chef.png',
    '/RID/css/style_index.css'
    '/RID/css/style_rezepte.css'
    '/RID/css/style_einkaufsliste.css'
    '/RID/css/style_favoriten.css'
    
];

// INSTALL
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .then(() => self.skipWaiting())
    );
});

// ACTIVATE
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// FETCH
self.addEventListener('fetch', event => {
    const request = event.request;

    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    // Nur Dateien aus RecipeID
    if (url.origin !== self.location.origin) return;
    if (!url.pathname.startsWith(BASE_PATH)) return;

    event.respondWith(
        caches.match(request).then(async cachedResponse => {

            if (cachedResponse) {
                return cachedResponse;
            }

            try {
                const response = await fetch(request);

                if (response.ok) {
                    const cache = await caches.open(CACHE_NAME);
                    await cache.put(request, response.clone());
                }

                return response;

            } catch (error) {

                if (request.mode === 'navigate') {
                    return await caches.match('/RID/index.html');
                }

                return new Response(
                    'Diese Datei ist offline nicht verfügbar.',
                    { status: 503 }
                );
            }
        })
    );
});
