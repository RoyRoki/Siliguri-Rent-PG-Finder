const CACHE_NAME = 'siliguri-rentals-v1.0.1';
const STATIC_CACHE = 'static-cache-v1.1';
const DYNAMIC_CACHE = 'dynamic-cache-v1.1';

// Cache static assets
const STATIC_ASSETS = [
  '/',
  '/static/css/main.css',
  '/static/js/main.js',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  'https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap'
];

// Cache strategies
const CACHE_FIRST_PATHS = [
  '/static/',
  '/icons/',
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com'
];

const NETWORK_FIRST_PATHS = [
  '/api/',
  '/auth/'
];

// Exclude Firestore API calls from service worker
const EXCLUDED_PATHS = [
  'firestore.googleapis.com',
  'firebase.googleapis.com',
  'googleapis.com'
];

// Check if request should be excluded from service worker
function shouldExcludeRequest(url) {
  return EXCLUDED_PATHS.some(path => url.includes(path));
}

// Install Service Worker
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker');
  
  // Skip installation in development mode
  if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
    console.log('[SW] Skipping installation in development mode');
    return;
  }
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('[SW] Static assets cached successfully');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Failed to cache static assets:', error);
      })
  );
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker');
  
  // Skip activation in development mode
  if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
    console.log('[SW] Skipping activation in development mode');
    return;
  }
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[SW] Service Worker activated');
        return self.clients.claim();
      })
  );
});

// Fetch Event Handler
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip Chrome extension requests
  if (url.protocol === 'chrome-extension:') {
    return;
  }

  // Skip development server requests (localhost)
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return;
  }

  // Skip Firestore API requests
  if (shouldExcludeRequest(request.url)) {
    return;
  }

  // Handle different caching strategies
  if (shouldCacheFirst(request.url)) {
    event.respondWith(cacheFirstStrategy(request));
  } else if (shouldNetworkFirst(request.url)) {
    event.respondWith(networkFirstStrategy(request));
  } else {
    event.respondWith(staleWhileRevalidateStrategy(request));
  }
});

// Cache First Strategy (for static assets)
async function cacheFirstStrategy(request) {
  try {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    const cache = await caches.open(STATIC_CACHE);
    cache.put(request, networkResponse.clone());
    return networkResponse;
  } catch (error) {
    console.error('[SW] Cache first strategy failed:', error);
    return caches.match('/offline.html') || new Response('Offline', { status: 503 });
  }
}

// Network First Strategy (for API calls)
async function networkFirstStrategy(request) {
  try {
    const networkResponse = await fetch(request);
    const cache = await caches.open(DYNAMIC_CACHE);
    cache.put(request, networkResponse.clone());
    return networkResponse;
  } catch (error) {
    console.error('[SW] Network first strategy failed, trying cache:', error);
    const cachedResponse = await caches.match(request);
    return cachedResponse || new Response('Offline', { status: 503 });
  }
}

// Stale While Revalidate Strategy (for regular pages)
async function staleWhileRevalidateStrategy(request) {
  try {
    const cachedResponse = await caches.match(request);
    const networkPromise = fetch(request).then((networkResponse) => {
      const cache = caches.open(DYNAMIC_CACHE);
      cache.then((c) => c.put(request, networkResponse.clone()));
      return networkResponse;
    });

    return cachedResponse || await networkPromise;
  } catch (error) {
    console.error('[SW] Stale while revalidate strategy failed:', error);
    const cachedResponse = await caches.match(request);
    return cachedResponse || new Response('Offline', { status: 503 });
  }
}

// Helper functions
function shouldCacheFirst(url) {
  return CACHE_FIRST_PATHS.some(path => url.includes(path));
}

function shouldNetworkFirst(url) {
  return NETWORK_FIRST_PATHS.some(path => url.includes(path));
}

// Background sync for offline form submissions
self.addEventListener('sync', (event) => {
  if (event.tag === 'contact-form-sync') {
    event.waitUntil(syncContactForms());
  }
});

async function syncContactForms() {
  try {
    const cache = await caches.open(DYNAMIC_CACHE);
    const requests = await cache.keys();
    
    for (const request of requests) {
      if (request.url.includes('/api/contact') && request.method === 'POST') {
        try {
          await fetch(request.clone());
          await cache.delete(request);
          console.log('[SW] Synced offline form submission');
        } catch (error) {
          console.error('[SW] Failed to sync form submission:', error);
        }
      }
    }
  } catch (error) {
    console.error('[SW] Background sync failed:', error);
  }
}

// Push notifications
self.addEventListener('push', (event) => {
  console.log('[SW] Push notification received');
  
  const options = {
    body: event.data ? event.data.text() : 'New property matches your search!',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    tag: 'property-notification',
    renotify: true,
    actions: [
      {
        action: 'view',
        title: 'View Property'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Siliguri Rentals', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'view') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Cache cleanup on quota exceeded
self.addEventListener('quotaexceeded', (event) => {
  console.log('[SW] Quota exceeded, cleaning up old caches');
  event.waitUntil(cleanupOldCaches());
});

async function cleanupOldCaches() {
  try {
    const cacheNames = await caches.keys();
    const oldCaches = cacheNames.filter(name => 
      name !== STATIC_CACHE && name !== DYNAMIC_CACHE
    );
    
    await Promise.all(oldCaches.map(name => caches.delete(name)));
    console.log('[SW] Cleaned up old caches');
  } catch (error) {
    console.error('[SW] Cache cleanup failed:', error);
  }
}