/* foto-copia.js — FCosta (29/12/2026)
   Garantia das fotos: quando uma foto do Cloudinary não abre, usa a cópia guardada no próprio site
   (/fotos/nuvem/<nome>.jpg). Quem guarda a cópia é o robô .github/robo/guarda-fotos.mjs.
   Carregar antes do fotos-reserva.js. */
(function () {
  'use strict';
  if (window.fcFotoCopia) return;
  function copia(u) {
    var m = /^https?:\/\/res\.cloudinary\.com\/[^\/]+\/image\/upload\/(?:[^?#]*\/)?([A-Za-z0-9_-]+)(?:\.[A-Za-z0-9]+)?(?:[?#].*)?$/.exec(String(u || ''));
    return m ? 'https://fcostacorretor.com/fotos/nuvem/' + m[1] + '.jpg' : '';
  }
  window.fcFotoCopia = copia;
  function erro(e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    var c = copia(t.currentSrc || t.src) || copia(t.src);
    if (!c) return;                    /* a cópia também falhou: segue o tratamento normal da página */
    e.stopImmediatePropagation();
    t.removeAttribute('srcset');
    t.src = c;
  }
  document.addEventListener('error', erro, true);
  /* fotos criadas por script, ainda fora da página, não avisam o documento: escuta na própria foto */
  var d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (d && d.set && d.configurable) Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: d.enumerable, get: d.get,
    set: function (v) { if (copia(v)) this.addEventListener('error', erro, true); d.set.call(this, v); }
  });
})();
