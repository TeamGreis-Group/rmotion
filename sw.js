const CACHE_NAME = 'rmotion-v9';
const CACHE_PREFIX = 'rmotion-';

const BASE_PATH = self.registration.scope.replace(/\/sw\.js$/, '').replace(self.location.origin, '') || '/';

const STATIC_ASSETS = [
  BASE_PATH,
  `${BASE_PATH}index.html`,
  `${BASE_PATH}404.html`,
  `${BASE_PATH}assets/rinor-portrait-640.webp`,
  `${BASE_PATH}dist/styles.css`,
  `${BASE_PATH}dist/inline-icons.js`,
];

function getBasePath(url) {
  const path = new URL(url).pathname;
  return path.startsWith(BASE_PATH) ? BASE_PATH : '/';
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME
            )
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const basePath = getBasePath(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  const isHtml = request.headers.get('accept')?.includes('text/html');
  const isStaticAsset =
    url.pathname.startsWith(`${basePath}dist/`) ||
    /\.(?:css|js|xml|txt|webp)$/.test(url.pathname);

  if (!isHtml && !isStaticAsset) return;

  event.respondWith(
    fetch(request, { cache: 'no-cache' })
      .then((response) => {
        if (response.ok && response.type === 'basic') {
          const responseToCache = response.clone();
          return caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, responseToCache))
            .then(() => response)
            .catch((error) => {
              console.warn('Could not update cached asset:', error);
              return response;
            });
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;

        if (isHtml) {
          const appShell = await cache.match(`${basePath}index.html`);
          if (appShell) return appShell;
        }

        return Response.error();
      })
  );
});
