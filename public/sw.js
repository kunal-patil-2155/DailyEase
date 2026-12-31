const CACHE_NAME = 'dailyease-v3';
const PRECACHE_URLS = [
  '/',
  '/tools/',
  '/offline.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/category/money-finance/',
  '/category/student-life/',
  '/category/travel-vehicle/',
  '/category/home-daily-life/',
  '/category/create-convert/',
  '/category/personal-productivity/',
  '/tools/emi-calculator/',
  '/tools/gst-calculator/',
  '/tools/percentage-calculator/',
  '/tools/discount-calculator/',
  '/tools/attendance-calculator/',
  '/tools/cgpa-calculator/',
  '/tools/fuel-cost-calculator/',
  '/tools/unit-converter/',
  '/tools/sip-calculator/',
  '/tools/simple-interest-calculator/',
  '/tools/compound-interest-calculator/',
  '/tools/fd-calculator/',
  '/tools/salary-calculator/',
  '/tools/income-tax-regime-comparator/',
  '/tools/hra-exemption-calculator/',
  '/tools/gst-invoice-generator/',
  '/tools/marks-percentage-calculator/',
  '/tools/grade-calculator/',
  '/tools/exam-countdown/',
  '/tools/mileage-calculator/',
  '/tools/trip-budget-calculator/',
  '/tools/expense-splitter/',
  '/tools/electricity-cost-estimator/',
  '/tools/appliance-consumption-calculator/',
  '/tools/paint-quantity-calculator/',
  '/tools/room-area-calculator/',
  '/tools/age-calculator/',
  '/tools/date-difference-calculator/',
  '/tools/word-counter/',
  '/tools/text-utilities/',
  '/tools/qr-code-generator/',
  '/tools/image-compressor/',
  '/tools/image-resizer/',
  '/tools/exam-document-studio/',
  '/tools/jpg-to-pdf/',
  '/tools/pdf-compressor/',
  '/tools/pdf-merger/',
  '/tools/pdf-splitter/',
  '/tools/pdf-to-jpg/',
  '/tools/todo-list/',
  '/tools/habit-tracker/',
  '/tools/deadline-planner/',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          fetch(url).then((res) => {
            if (res.ok) return cache.put(url, res);
          })
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('dailyease-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('/offline.html'))
        )
    );
    return;
  }

  if (url.pathname === '/search-index.json' || url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        if (res.ok && url.pathname.startsWith('/_astro/')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, copy));
        }
        return res;
      });
    })
  );
});
