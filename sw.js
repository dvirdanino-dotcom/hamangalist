// The service worker of the game. tools/pwa/build-sw.mjs fills in the two constants below and
// writes the result to dist/sw.js. It keeps a copy of the whole game, so it opens with no network.
/* global self, caches, fetch, URL, Request */
const VERSION = "ec5a0481aeb5";
const FILES = ["assets/assistant-hebrew-400-normal-B18Ux13Q.woff","assets/assistant-hebrew-400-normal-BaQtOmbn.woff2","assets/assistant-hebrew-700-normal-D7ACPilb.woff","assets/assistant-hebrew-700-normal-DbcUQTwo.woff2","assets/assistant-latin-400-normal-BKD5Gqji.woff","assets/assistant-latin-400-normal-CDF-mh-3.woff2","assets/assistant-latin-700-normal-Bh4ZScKg.woff2","assets/assistant-latin-700-normal-CguIzUmX.woff","assets/assistant-latin-ext-400-normal-BcqNq6r3.woff","assets/assistant-latin-ext-400-normal-CJRdOknU.woff2","assets/assistant-latin-ext-700-normal-BKDtlU5N.woff2","assets/assistant-latin-ext-700-normal-D7H1VhBc.woff","assets/atlas/hi/main-0.webp","assets/atlas/hi/main-1.webp","assets/atlas/hi/main.json","assets/atlas/lo/main-0.webp","assets/atlas/lo/main-1.webp","assets/atlas/lo/main.json","assets/audio/arena12_base.mp3","assets/audio/arena12_drums.mp3","assets/audio/arena12_extra.mp3","assets/audio/arena12_melody.mp3","assets/audio/arena2_base.mp3","assets/audio/arena2_drums.mp3","assets/audio/arena2_extra.mp3","assets/audio/arena2_melody.mp3","assets/audio/arena3_base.mp3","assets/audio/arena3_drums.mp3","assets/audio/arena3_extra.mp3","assets/audio/arena3_melody.mp3","assets/audio/arena4_base.mp3","assets/audio/arena4_drums.mp3","assets/audio/arena4_extra.mp3","assets/audio/arena4_melody.mp3","assets/audio/arena5_base.mp3","assets/audio/arena5_drums.mp3","assets/audio/arena5_extra.mp3","assets/audio/arena5_melody.mp3","assets/audio/lose.mp3","assets/audio/menu_base.mp3","assets/audio/menu_drums.mp3","assets/audio/menu_melody.mp3","assets/audio/sfx_amit_cheer.wav","assets/audio/sfx_angry.wav","assets/audio/sfx_bell.wav","assets/audio/sfx_burn.wav","assets/audio/sfx_click.wav","assets/audio/sfx_coin.wav","assets/audio/sfx_combo1.wav","assets/audio/sfx_combo2.wav","assets/audio/sfx_combo3.wav","assets/audio/sfx_fan.wav","assets/audio/sfx_flame.wav","assets/audio/sfx_flip.wav","assets/audio/sfx_gavel.wav","assets/audio/sfx_heart.wav","assets/audio/sfx_murmur_aunt.wav","assets/audio/sfx_murmur_friend.wav","assets/audio/sfx_murmur_judge.wav","assets/audio/sfx_murmur_kid.wav","assets/audio/sfx_murmur_neighbor.wav","assets/audio/sfx_murmur_uncle.wav","assets/audio/sfx_pickup.wav","assets/audio/sfx_place.wav","assets/audio/sfx_pop.wav","assets/audio/sfx_reject.wav","assets/audio/sfx_sear.wav","assets/audio/sfx_serve.wav","assets/audio/sfx_sizzle.wav","assets/audio/sfx_star.wav","assets/audio/sfx_thermo.wav","assets/audio/sfx_topping.wav","assets/audio/sfx_trash.wav","assets/audio/sfx_warn.wav","assets/audio/sfx_whoosh.wav","assets/audio/sfx_wind.mp3","assets/audio/win.mp3","assets/images/hi/bg1_far.jpg","assets/images/hi/bg1_mid.webp","assets/images/hi/bg1_near.jpg","assets/images/hi/bg2_far.jpg","assets/images/hi/bg2_mid.webp","assets/images/hi/bg2_near.jpg","assets/images/hi/bg3_far.jpg","assets/images/hi/bg3_mid.webp","assets/images/hi/bg3_near.jpg","assets/images/hi/bg4_far.jpg","assets/images/hi/bg4_mid.webp","assets/images/hi/bg4_near.jpg","assets/images/hi/bg5_far.jpg","assets/images/hi/bg5_mid.webp","assets/images/hi/bg5_near.jpg","assets/images/hi/table.jpg","assets/images/lo/bg1_far.jpg","assets/images/lo/bg1_mid.webp","assets/images/lo/bg1_near.jpg","assets/images/lo/bg2_far.jpg","assets/images/lo/bg2_mid.webp","assets/images/lo/bg2_near.jpg","assets/images/lo/bg3_far.jpg","assets/images/lo/bg3_mid.webp","assets/images/lo/bg3_near.jpg","assets/images/lo/bg4_far.jpg","assets/images/lo/bg4_mid.webp","assets/images/lo/bg4_near.jpg","assets/images/lo/bg5_far.jpg","assets/images/lo/bg5_mid.webp","assets/images/lo/bg5_near.jpg","assets/images/lo/table.jpg","assets/index-CSufApcu.css","assets/index-feIdwiDs.js","assets/manifest.json","assets/secular-one-hebrew-400-normal-64rITXLy.woff","assets/secular-one-hebrew-400-normal-BGED0j6b.woff2","assets/secular-one-latin-400-normal-CKrzmbp4.woff","assets/secular-one-latin-400-normal-CoYDZDMD.woff2","assets/secular-one-latin-ext-400-normal-ChZZHYFY.woff2","assets/secular-one-latin-ext-400-normal-DpHswjTA.woff","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png","index.html","manifest.webmanifest"];

// The page registers sw.js?res=hi or sw.js?res=lo, and only the art of that resolution is kept.
const RES = new URL(self.location.href).searchParams.get('res') === 'lo' ? 'lo' : 'hi';
const OTHER = RES === 'lo' ? 'hi' : 'lo';
const PREFIX = 'hamangalist-';
const CACHE = `${PREFIX}${VERSION}-${RES}`;
const BATCH = 6;

async function fill() {
  const cache = await caches.open(CACHE);
  const wanted = FILES.filter((file) => !file.includes(`/${OTHER}/`));
  for (let i = 0; i < wanted.length; i += BATCH) {
    // no-cache asks the server whether the file changed, so a new version never keeps an old file.
    await Promise.all(wanted.slice(i, i + BATCH).map((file) => cache.add(new Request(file, { cache: 'no-cache' }))));
  }
}

async function clean() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
  await self.clients.claim();
}

async function answer(request) {
  const cache = await caches.open(CACHE);
  // The stored copy is right whatever the query string or the headers of the request are.
  const hit = request.mode === 'navigate' ? await cache.match('index.html') : await cache.match(request, { ignoreSearch: true, ignoreVary: true });
  return hit ?? fetch(request);
}

self.addEventListener('install', (event) => event.waitUntil(fill()));
self.addEventListener('activate', (event) => event.waitUntil(clean()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(answer(request));
});
