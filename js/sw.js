
const CACHE_NAME = 'recipeBox-v1';

const BASE_PATH = '/RID/';

const urlsToCache = [
    BASE_PATH,
    BASE_PATH + 'index.html'
];

// INSTALL
self.addEventListener('install', event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .then(() => self.skipWaiting())
    );

});

// FETCH
self.addEventListener('fetch', event => {

    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request)
            .then(response => {

                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, copy);
                    });
                }

                return response;

            })
            .catch(async () => {

                const cached = await caches.match(event.request);

                if (cached) return cached;

                if (event.request.mode === 'navigate') {
                    return caches.match(BASE_PATH + 'index.html');
                }

                return Response.error();

            })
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
