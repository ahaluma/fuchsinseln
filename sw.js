// Speichert das ganze Spiel beim ersten Besuch. Bei jeder Änderung an Dateien VERSION erhöhen.
// Die Seite selbst liegt unter './', weil Cloudflare index.html dorthin umleitet.
const VERSION = 'fuchsinseln-72';
const FILES = ['./', 'style.css', 'manifest.webmanifest', 'manifest.en.webmanifest', 'manifest.ne.webmanifest', 'js/main.js', 'js/core.js', 'js/world.js', 'js/way.js', 'js/puzzles.js', 'js/lands.js', 'js/obstacles.js', 'js/machines.js', 'js/jungle.js', 'js/stairs.js', 'js/market.js', 'js/water.js', 'js/dive.js', 'js/clock.js', 'js/chart.js', 'js/luck.js', 'js/shapes.js', 'js/forms.js', 'js/space.js', 'js/station.js', 'js/sea.js', 'js/park.js', 'js/track.js', 'js/coaster.js', 'js/gifts.js', 'js/lux.js', 'js/friends.js', 'js/book.js', 'js/stars.js', 'js/fleet.js', 'js/far.js', 'js/atlas.js', 'js/album.js', 'js/post.js', 'js/mars.js', 'js/wild.js', 'js/wildart.js', 'js/harbor.js', 'js/sky.js', 'js/closet.js', 'js/parents.js', 'js/math.js', 'js/practice.js', 'js/next.js', 'js/sites.js', 'js/pen.js', 'js/blocks.js', 'js/isletasks.js', 'js/grove.js', 'js/build.js', 'js/hedge.js', 'js/pier.js', 'js/shore.js', 'js/rail.js', 'js/tasks.js', 'js/i18n.js', 'js/art.js', 'js/audio.js', 'js/store.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fuchsinseln-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
