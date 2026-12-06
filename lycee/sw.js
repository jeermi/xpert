/* XPert Lycée, version PC / web : service worker. Met toute l'appli en cache à la première visite,
   puis la sert depuis le cache (marche hors ligne). Chaque mise en ligne modifiée change VERSION : l'ancien cache est supprimé. */
'use strict';
var VERSION = '1.5-9e2bdde63a', CACHE = 'xpert-lycee-' + VERSION, FICHIERS = ["./", "1re-allemand.html", "1re-amc.html", "1re-anglais.html", "1re-arts-plastiques.html", "1re-bio-eco.html", "1re-cinema.html", "1re-danse.html", "1re-enseignement-scientifique.html", "1re-eppcs.html", "1re-espagnol.html", "1re-francais.html", "1re-grec.html", "1re-hggsp.html", "1re-histoire-des-arts.html", "1re-histoire-geo-emc.html", "1re-hlp.html", "1re-italien.html", "1re-latin.html", "1re-llcer-allemand.html", "1re-llcer-anglais.html", "1re-llcer-espagnol.html", "1re-llcer-italien.html", "1re-maths.html", "1re-musique.html", "1re-nsi.html", "1re-physique-chimie.html", "1re-ses.html", "1re-si.html", "1re-svt.html", "1re-theatre.html", "2nde-allemand.html", "2nde-anglais.html", "2nde-emc.html", "2nde-espagnol.html", "2nde-francais.html", "2nde-histoire-geo.html", "2nde-italien.html", "2nde-maths.html", "2nde-physique-chimie.html", "2nde-ses.html", "2nde-snt.html", "2nde-svt.html", "apple-touch-icon.png", "avatars.js", "banque.js", "commun.css", "commun.js", "entrainement.html", "fonts/1772d8b1c110.woff2", "fonts/3bfb1872b7d7.woff2", "fonts/7903fe30d647.woff2", "fonts/8aaa1aea42ab.woff2", "fonts/8f419e32b049.woff2", "fonts/9a488dd59275.woff2", "fonts/effb1ea2f9ac.woff2", "fonts/f6667783d2bb.woff2", "fonts/fonts.css", "hub.js", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "icon.png", "icons/1re-allemand.png", "icons/1re-amc.png", "icons/1re-anglais.png", "icons/1re-arts-plastiques.png", "icons/1re-bio-eco.png", "icons/1re-cinema.png", "icons/1re-danse.png", "icons/1re-enseignement-scientifique.png", "icons/1re-eppcs.png", "icons/1re-espagnol.png", "icons/1re-francais.png", "icons/1re-grec.png", "icons/1re-hggsp.png", "icons/1re-histoire-des-arts.png", "icons/1re-histoire-geo-emc.png", "icons/1re-hlp.png", "icons/1re-italien.png", "icons/1re-latin.png", "icons/1re-llcer-allemand.png", "icons/1re-llcer-anglais.png", "icons/1re-llcer-espagnol.png", "icons/1re-llcer-italien.png", "icons/1re-maths.png", "icons/1re-musique.png", "icons/1re-nsi.png", "icons/1re-physique-chimie.png", "icons/1re-ses.png", "icons/1re-si.png", "icons/1re-svt.png", "icons/1re-theatre.png", "icons/2nde-allemand.png", "icons/2nde-anglais.png", "icons/2nde-emc.png", "icons/2nde-espagnol.png", "icons/2nde-francais.png", "icons/2nde-histoire-geo.png", "icons/2nde-italien.png", "icons/2nde-maths.png", "icons/2nde-physique-chimie.png", "icons/2nde-ses.png", "icons/2nde-snt.png", "icons/2nde-svt.png", "icons/tle-allemand.png", "icons/tle-amc.png", "icons/tle-anglais.png", "icons/tle-arts-plastiques.png", "icons/tle-bio-eco.png", "icons/tle-cinema.png", "icons/tle-danse.png", "icons/tle-enseignement-scientifique.png", "icons/tle-eppcs.png", "icons/tle-espagnol.png", "icons/tle-grec.png", "icons/tle-hggsp.png", "icons/tle-histoire-des-arts.png", "icons/tle-histoire-geo-emc.png", "icons/tle-hlp.png", "icons/tle-italien.png", "icons/tle-latin.png", "icons/tle-llcer-allemand.png", "icons/tle-llcer-anglais.png", "icons/tle-llcer-espagnol.png", "icons/tle-llcer-italien.png", "icons/tle-maths.png", "icons/tle-musique.png", "icons/tle-nsi.png", "icons/tle-philosophie.png", "icons/tle-physique-chimie.png", "icons/tle-ses.png", "icons/tle-si.png", "icons/tle-svt.png", "icons/tle-theatre.png", "index.html", "jeux.html", "labo.css", "labo.js", "manifest.webmanifest", "methode.html", "progres.js", "progression.html", "tle-allemand.html", "tle-amc.html", "tle-anglais.html", "tle-arts-plastiques.html", "tle-bio-eco.html", "tle-cinema.html", "tle-danse.html", "tle-enseignement-scientifique.html", "tle-eppcs.html", "tle-espagnol.html", "tle-grec.html", "tle-hggsp.html", "tle-histoire-des-arts.html", "tle-histoire-geo-emc.html", "tle-hlp.html", "tle-italien.html", "tle-latin.html", "tle-llcer-allemand.html", "tle-llcer-anglais.html", "tle-llcer-espagnol.html", "tle-llcer-italien.html", "tle-maths.html", "tle-musique.html", "tle-nsi.html", "tle-philosophie.html", "tle-physique-chimie.html", "tle-ses.html", "tle-si.html", "tle-svt.html", "tle-theatre.html", "web.js"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // fichier par fichier (par lots) : un fichier en échec ne bloque pas les autres, il sera mis en cache à sa première ouverture
    var i = 0, lot = 8;
    function suite() {
      var l = FICHIERS.slice(i, i + lot); i += lot;
      if (!l.length) return Promise.resolve();
      return Promise.all(l.map(function (f) {
        return fetch(new Request(f, { cache: 'reload' })).then(function (r) { if (r.ok) return c.put(f, r); }).catch(function () {});
      })).then(suite);
    }
    return suite();
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('xpert-lycee-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    return self.clients.matchAll({ type: 'window' });
  }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ xpert: 'pret', version: VERSION }); }); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (m) {
      if (m) return m;
      return fetch(r).then(function (rep) {
        if (rep.ok && r.url.indexOf(self.registration.scope) === 0) c.put(r, rep.clone());
        return rep;
      }).catch(function () {
        if (r.mode === 'navigate') return c.match('index.html');
        return new Response('', { status: 504 });
      });
    });
  }));
});
