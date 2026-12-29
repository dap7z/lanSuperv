const CACHE_NAME = 'lansuperv-pwa-v3';
const SHELL_URLS = [
    '/',
    '/style.css',
    '/chat.css',
    '/favicon.ico',
    '/manifest.webmanifest',
    '/pwa.js',
    '/assets/bootstrap.min.css',
    '/assets/bootstrap.min.js',
    '/assets/pace.css',
    '/assets/notyf.min.css',
    '/dist/bundle.js',
    '/img/clear-messages.png',
    '/img/clear-all.png',
    '/img/icon-192.png',
    '/img/icon-512.png',
    '/img/icon-512-maskable.png',
    '/img/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(
            keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )).then(() => self.clients.claim())
    );
});

function isLiveRequest(url) {
    return url.pathname === '/config.js'
        || url.pathname.indexOf('/cmd') === 0
        || url.pathname.indexOf('/webrtc') === 0;
}

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);
    if (url.origin !== self.location.origin || isLiveRequest(url)) {
        return;
    }

    event.respondWith(
        fetch(request).then((response) => {
            if (response && response.ok) {
                const copy = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
        }).catch(() => {
            return caches.match(request).then((cached) => {
                if (cached) {
                    return cached;
                }
                if (request.mode === 'navigate') {
                    return caches.match('/');
                }
                return Response.error();
            });
        })
    );
});
