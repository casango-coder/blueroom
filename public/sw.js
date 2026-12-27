self.addEventListener('install', (event) => {
    self.skipWaiting();
});
self.addEventListener('fetch', (event) => {
    // Deja que las peticiones normales sigan su curso
});