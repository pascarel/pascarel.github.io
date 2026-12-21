// Rulează înainte de afișare: hotărăște dacă pornește intro-ul (o dată pe sesiune).
(function (h) {
  if (!Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  h.classList.add('wait');
  var seen; try { seen = sessionStorage.getItem('intro'); } catch (e) {}
  if (!seen && !location.hash) h.classList.add('intro');
})(document.documentElement);
