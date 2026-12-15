
const CACHE_NAME = 'recipeID-v3';

const BASE_PATH = '/RID/';

// Wichtige Dateien deiner Website
const urlsToCache = [
    '/RID/',
    '/RID/index.html',
    '/RID/manifest.json',
    '/RID/chef.png'
];


// =====================================
// INSTALL
// =====================================

self.addEventListener('install', event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .then(() => self.skipWaiting())
    );

});


// =====================================
// FETCH
// =====================================

self.addEventListener('fetch', event => {

    const request = event.request;

    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    // Nur eigene Website-Dateien
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        caches.match(request)
            .then(async cachedResponse => {

                if (cachedResponse) {
                    return cachedResponse;
                }

                try {

                    const response = await fetch(request);

                    if (response.ok) {

                        const cache = await caches.open(CACHE_NAME);

                        cache.put(request, response.clone());

                    }

                    return response;

                } catch (error) {

                    // Offline-Fallback für Seiten
                    if (request.mode === 'navigate') {

                        return caches.match(
                            BASE_PATH + 'index.html'
                        );

                    }

                    return new Response(
                        'Diese Datei ist offline nicht verfügbar.',
                        {
                            status: 503,
                            headers: {
                                'Content-Type': 'text/plain'
                            }
                        }
                    );

                }

            })
    );

});


// =====================================
// ACTIVATE
// =====================================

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
