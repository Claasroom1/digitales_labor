// Digitales Labor – Service Worker: macht die installierte App offline lauffähig (nur bei Aufruf über https)
const VERSION = 'labor-2026-11-29a';
const DATEIEN = ['./', './index.html', './Labor.html', './manifest.webmanifest', './app/labor.css', './app/kern.js', './app/inhalte.js', './app/malen.js', './app/figur.js', './app/physik.js', './app/physik2.js', './app/physik3.js', './app/physik4.js', './app/chemie.js', './app/chemie2.js','./app/biologie.js', './app/biologie2.js', './app/sicherheit.js', './app/technik.js','./app/technik2.js', './app/medien.js', './app/chromatografie.js', './app/naehrstoffe.js', './app/evolution.js', './app/hauselektrik.js', './app/kraftwerk.js', './app/elektrowerkzeuge.js', './app/wasserkreislauf.js', './app/wetter.js', './app/klimawandel.js', './app/magnetismus.js', './app/klima.js', './app/grafik.js', './app/grafiken/quellen.js', './app/grafiken/skelett-vorn.js', './app/grafiken/202107_Sagittal_section_through_the_elbow_joint.svg.png', './app/grafiken/Skull_of_a_dog.png', './app/grafiken/Das_Rind,_Tafel_3.jpg', './app/grafiken/Skull_of_a_wild_hoag.png', './app/grafiken/Human_skull_lateral_view.jpg', './app/grafiken/Dog_anatomy_lateral_skeleton_view_(full).jpg', './app/grafiken/Skeleton_diagram_of_a_cat.svg.png', './app/grafiken/The_Hog_-_Skeleton_of_the_Pig.png', './app/biologie3.js', './app/tiere.js', './app/physik6.js', './app/physik7.js', './app/zellen.js', './app/nerven_genetik.js', './app/pflanzen.js', './app/chemie3.js', './app/physik5.js', './app/physik8.js', './app/physik9.js', './app/chemie4.js', './app/biologie4.js', './app/biologie5.js', './app/fotoversuch.js', './app/phet.js', './app/sensoren.js', './app/atmung.js', './app/verdauung.js', './app/ohr.js', './app/periodensystem.js', './app/ionenbindung.js', './app/rosten.js', './app/branddreieck.js', './app/jahreszeiten.js', './app/mond.js', './app/radioaktivitaet.js', './app/golfstrom.js', './app/werkzeugmaschinen.js', './app/druck3d.js', './app/fahrrad.js', './app/fachwerk.js', './app/logikgatter.js','./app/icons/icon-192.png', './app/icons/icon-512.png'];
// Jede Datei einzeln speichern: fehlt eine, werden die anderen trotzdem offline verfügbar
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled(DATEIEN.map(d => c.add(d)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Erst aus dem Netz (damit Aktualisierungen ankommen), ohne Netz aus dem Zwischenspeicher.
// Auch wenn die Webseite gelöscht ist (404 o. Ä.), läuft die installierte App aus dem Zwischenspeicher weiter.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const ausSpeicher = () => caches.match(e.request, { ignoreSearch: true }).then(m => m || (e.request.mode === 'navigate' ? caches.match('./Labor.html') : undefined));
  e.respondWith(fetch(e.request).then(r => {
    if (!r.ok) return ausSpeicher().then(m => m || r);
    const k = r.clone(); caches.open(VERSION).then(c => c.put(e.request, k)); return r;
  }).catch(() => ausSpeicher().then(m => m || Response.error())));
});
