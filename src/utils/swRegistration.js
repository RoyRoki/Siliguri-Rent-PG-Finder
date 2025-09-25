// Service Worker Registration and Management
export class SWManager {
  constructor() {
    this.registration = null;
    this.isOnline = navigator.onLine;
    this.setupOnlineStatusListeners();
  }

  async registerSW() {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported');
      return null;
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      this.registration = registration;
      
      console.log('SW registered successfully:', registration.scope);
      
      // Handle updates
      this.handleSWUpdates(registration);
      
      // Setup message listener
      this.setupMessageListener();
      
      return registration;
    } catch (error) {
      console.error('SW registration failed:', error);
      return null;
    }
  }

  handleSWUpdates(registration) {
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          // New content available
          this.showUpdateNotification();
        }
      });
    });
  }

  showUpdateNotification() {
    // You can integrate this with your notification system
    if (window.confirm('New version available! Reload to update?')) {
      window.location.reload();
    }
  }

  setupMessageListener() {
    navigator.serviceWorker.addEventListener('message', (event) => {
      const { type, payload } = event.data;
      
      switch (type) {
        case 'SW_CACHE_UPDATED':
          console.log('Cache updated:', payload);
          break;
        case 'SW_OFFLINE_FORM_QUEUED':
          this.showOfflineFormNotification();
          break;
        default:
          console.log('SW message:', type, payload);
      }
    });
  }

  setupOnlineStatusListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('App is online');
      this.syncOfflineData();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('App is offline');
      this.showOfflineNotification();
    });
  }

  async syncOfflineData() {
    if (!this.registration) return;

    try {
      await this.registration.sync.register('contact-form-sync');
      console.log('Background sync registered');
    } catch (error) {
      console.error('Background sync registration failed:', error);
    }
  }

  showOfflineNotification() {
    // Show offline indicator in UI
    const offlineIndicator = document.createElement('div');
    offlineIndicator.id = 'offline-indicator';
    offlineIndicator.className = 'fixed top-0 left-0 right-0 bg-amber-500 text-white text-center py-2 text-sm z-50';
    offlineIndicator.textContent = 'You are currently offline. Some features may be limited.';
    
    document.body.appendChild(offlineIndicator);
  }

  hideOfflineNotification() {
    const indicator = document.getElementById('offline-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  showOfflineFormNotification() {
    console.log('Form data saved for later submission');
    // You can show a toast notification here
  }

  // Push notification methods
  async subscribeToPushNotifications() {
    if (!this.registration) return null;

    try {
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(process.env.REACT_APP_VAPID_PUBLIC_KEY)
      });

      console.log('Push subscription successful:', subscription);
      return subscription;
    } catch (error) {
      console.error('Push subscription failed:', error);
      return null;
    }
  }

  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  // Install prompt for PWA
  async showInstallPrompt() {
    return new Promise((resolve) => {
      let deferredPrompt = null;

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show custom install UI
        const installBanner = this.createInstallBanner();
        document.body.appendChild(installBanner);

        const installBtn = installBanner.querySelector('#install-app-btn');
        const dismissBtn = installBanner.querySelector('#dismiss-install-btn');

        installBtn.addEventListener('click', async () => {
          installBanner.remove();
          deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          resolve(outcome === 'accepted');
          deferredPrompt = null;
        });

        dismissBtn.addEventListener('click', () => {
          installBanner.remove();
          localStorage.setItem('installPromptDismissed', Date.now().toString());
          resolve(false);
        });
      });

      // Auto-dismiss if not shown within 5 seconds
      setTimeout(() => {
        resolve(false);
      }, 5000);
    });
  }

  createInstallBanner() {
    const banner = document.createElement('div');
    banner.id = 'install-banner';
    banner.className = 'fixed bottom-4 left-4 right-4 bg-primary-600 text-white rounded-xl p-4 shadow-lg z-50 md:max-w-md md:left-auto';
    
    banner.innerHTML = `
      <div class="flex items-center justify-between">
        <div class="flex-1 mr-4">
          <h3 class="font-semibold text-sm mb-1">Install Siliguri Rentals</h3>
          <p class="text-xs text-primary-100">Add to home screen for quick access</p>
        </div>
        <div class="flex space-x-2">
          <button id="install-app-btn" class="bg-white text-primary-600 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-gray-100 transition-colors">
            Install
          </button>
          <button id="dismiss-install-btn" class="text-primary-100 hover:text-white px-2 py-1.5 text-xs transition-colors">
            ✕
          </button>
        </div>
      </div>
    `;

    return banner;
  }

  // Performance monitoring
  startPerformanceMonitoring() {
    // Monitor Core Web Vitals
    this.observeLCP();
    this.observeFID();
    this.observeCLS();
  }

  observeLCP() {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        console.log('LCP:', entry.startTime);
        // Send to analytics
      }
    });
    observer.observe({ entryTypes: ['largest-contentful-paint'] });
  }

  observeFID() {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        console.log('FID:', entry.processingStart - entry.startTime);
        // Send to analytics
      }
    });
    observer.observe({ entryTypes: ['first-input'] });
  }

  observeCLS() {
    let cls = 0;
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          cls += entry.value;
          console.log('CLS:', cls);
          // Send to analytics
        }
      }
    });
    observer.observe({ entryTypes: ['layout-shift'] });
  }
}

// Initialize SW Manager
export const swManager = new SWManager();

// Auto-register service worker
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    swManager.registerSW();
    swManager.startPerformanceMonitoring();
    
    // Show install prompt after 30 seconds if not dismissed in last 7 days
    const lastDismissed = localStorage.getItem('installPromptDismissed');
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    
    if (!lastDismissed || parseInt(lastDismissed) < sevenDaysAgo) {
      setTimeout(() => {
        swManager.showInstallPrompt();
      }, 30000);
    }
  });
}