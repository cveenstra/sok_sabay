// The offline copy. This is the pattern: make-worker.mjs fills in the app's name, its files
// with a mark of what is in each, and a version, and writes sw.js beside index.html.
//
// A new version is fetched in the background and waits. The page says when to change over
// (kit/updates.js), so nothing changes in the middle of a lesson. Each file has to be what
// its mark says: right after publishing, a server can still give an old file here and
// there, and a mix of old and new is never kept. The browser tries again later.
const PREFIX = "sok_sabay-";
const VERSION = "13d973ae7890";
const FILES = {
 "css/sok-sabay.css": "31e559de4a5dcb33",
 "data/course.json": "1177d30aa1972de6",
 "data/items.json": "8d47188faabd3042",
 "data/letters.json": "e43d7ec2df2019bf",
 "data/script.json": "dcd308c9f11557c0",
 "data/sentences.json": "5990f12548e1b634",
 "fonts/fira-500-1.woff2": "dab726952a35dce8",
 "fonts/fira-600-1.woff2": "a178668364be1040",
 "fonts/fonts.css": "52df72aaeb4e4344",
 "fonts/khmer-1.woff2": "689ac5df2efd2dfd",
 "icons/icon-192.png": "98408a8e200178f5",
 "icons/icon-512.png": "336715a8936d5a77",
 "icons/icon.svg": "a31cc0fc722a70b3",
 "icons/plate-180.png": "d81773bbb1107a72",
 "icons/plate-512.png": "61a8719d95fa7d65",
 "index.html": "b4aea025e4803ac9",
 "js/engine.js": "00e02c88387d425c",
 "js/kinds.js": "de47cf6b4d6681df",
 "js/krama.js": "0d8e3ce04238e8b9",
 "js/main.js": "025933bf54b36980",
 "js/sheets.js": "1546bb02c100608b",
 "js/signs.js": "fd529b917354965f",
 "js/sok-sabay.js": "aa4aadaafa95fa75",
 "js/words.js": "62dc3be50b6783c8",
 "kit/backup.js": "597c8bd94956d2b6",
 "kit/cloud.js": "96c50ddf11f75706",
 "kit/course.js": "2e141f00aab1340c",
 "kit/dice.js": "1132574f105f0955",
 "kit/frame.js": "f196243478492183",
 "kit/html.js": "f723fb8150a54d07",
 "kit/icons.js": "74858aa71a689013",
 "kit/kit.css": "1fb5d5882f6bb5da",
 "kit/names.js": "1e7712923548cd47",
 "kit/own.js": "8b741ef823bae1b7",
 "kit/pages.js": "f8bc14feaa5bda89",
 "kit/parts.js": "f4bb6eb76a3cfd81",
 "kit/patch.js": "b4e5b28dbce52fe8",
 "kit/pen.js": "7447a6553450bbde",
 "kit/progress.js": "e0dfc04f4537332d",
 "kit/search.js": "93156699b6829b9e",
 "kit/settings.js": "dd327e12ddc259ca",
 "kit/sitting.js": "1867ec1ff5148651",
 "kit/spacing.js": "87dcef7411d79030",
 "kit/speech.js": "07461b008e0ca9e2",
 "kit/start.js": "9c58a75cfd1019f2",
 "kit/state.js": "40c968ea2cdb7908",
 "kit/store.js": "ebc6f8f400e79980",
 "kit/updates.js": "39c17dd10fd146c2",
 "kit/view.js": "760faad69dc30e97",
 "manifest.webmanifest": "c9fffe614dfa0b6b"
}; // { path: the start of its SHA-256 }
const NAME = PREFIX + VERSION;
const HOME = self.registration.scope; // the files are named from here, so the app can live in any folder

const markOf = async (body) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', body))].map((b) => b.toString(16).padStart(2, '0')).join('');
async function keep(cache, [file, mark]) {
  const address = new URL(file, HOME).href, res = await fetch(new Request(address, { cache: 'reload' }));
  if (!res.ok || res.redirected) throw new Error(`${file}: ${res.status}`);
  if (!(await markOf(await res.clone().arrayBuffer())).startsWith(mark)) throw new Error(`${file}: not the file of version ${VERSION}`);
  return cache.put(address, res);
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAME).then((cache) => Promise.all(Object.entries(FILES).map((f) => keep(cache, f)))));
});
self.addEventListener('activate', (e) => {
  const old = (names) => names.filter((n) => n.startsWith(PREFIX) && n !== NAME);
  e.waitUntil(caches.keys().then((names) => Promise.all(old(names).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'change over') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const { origin, pathname } = new URL(e.request.url), plain = origin + pathname, file = plain.startsWith(HOME) ? plain.slice(HOME.length) || 'index.html' : null;
  if (e.request.method !== 'GET' || file === null || !Object.hasOwn(FILES, file)) return;
  e.respondWith(caches.open(NAME).then((cache) => cache.match(new URL(file, HOME).href)).then((hit) => hit || fetch(e.request)));
});
