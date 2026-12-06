/* XPert Lycée, version PC / web : service worker (hors ligne) + bouton « Installer l'appli » (Chrome, Edge). */
(function () {
  'use strict';
  var seul = window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches);
  document.documentElement.classList.add('web');
  if (seul) document.documentElement.classList.add('web-installee');
  function bulle(t) {
    var b = document.createElement('div'); b.className = 'web-bulle'; b.setAttribute('role', 'status'); b.textContent = t;
    document.body.appendChild(b); setTimeout(function () { b.remove(); }, 6000);
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    var dejaPret = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.xpert === 'pret') bulle(dejaPret ? 'XPert Lycée a été mise à jour.' : 'XPert Lycée est prête : elle marche maintenant aussi sans Internet.');
    });
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  // Bouton « Installer » : seulement sur l'accueil, si le navigateur le propose et que l'appli n'est pas déjà installée.
  var invite = null, accueil = /(\/|\/index\.html)$/.test(location.pathname);
  addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); invite = e;
    if (!accueil || seul || document.querySelector('.web-installer')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'web-installer';
    b.textContent = '⬇ Installer l\'appli sur cet ordinateur';
    b.onclick = function () { if (!invite) return; invite.prompt(); invite.userChoice.then(function () { invite = null; b.remove(); }); };
    document.body.appendChild(b);
  });
  addEventListener('appinstalled', function () { var b = document.querySelector('.web-installer'); if (b) b.remove(); });
  var st = document.createElement('style');
  st.textContent = '.web-installer{position:fixed;right:16px;bottom:16px;z-index:9999;border:0;border-radius:999px;padding:12px 18px;' +
    'background:#1e2054;color:#fff;font:600 15px/1.2 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}' +
    '.web-installer:hover{background:#e8501e}.web-installer:focus-visible{outline:3px solid #e8501e;outline-offset:2px}' +
    '.web-bulle{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;background:#1e2054;color:#fff;' +
    'padding:10px 16px;border-radius:10px;font:500 14px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);max-width:90vw}';
  document.head.appendChild(st);
})();
