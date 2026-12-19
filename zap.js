/* zap.js - FCosta
   Abre o WhatsApp com 1 toque, tambem dentro do app instalado e dos navegadores
   embutidos (Instagram, Facebook, TikTok). Cobre links wa.me e window.open('https://wa.me/...').
   Se o aparelho bloquear, mostra uma janela com Abrir, Copiar numero e dica do Chrome. */
(function () {
  if (window.__zapJs) return;
  window.__zapJs = 1;

  var UA = navigator.userAgent || '';
  var ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/i.test(UA);
  var STAND = !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true);
  var EMBUTIDO = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Bytedance|Snapchat|Line\/|MicroMessenger|Pinterest|LinkedInApp|Twitter|GSA\/|; wv\)/i.test(UA);
  var ov = null, tel = '';

  function fmt(n) {
    n = String(n || '');
    if (/^55\d{11}$/.test(n)) return '(' + n.slice(2, 4) + ') ' + n.slice(4, 9) + '-' + n.slice(9);
    if (/^55\d{10}$/.test(n)) return '(' + n.slice(2, 4) + ') ' + n.slice(4, 8) + '-' + n.slice(8);
    return '+' + n;
  }

  /* a pagina publica fica "presa" (sair-fixo.js): libera a saida por alguns segundos */
  function solta() {
    try {
      if (window.FCSairFixo) {
        if (FCSairFixo.liberarPor) FCSairFixo.liberarPor(6000); else FCSairFixo.liberar();
      }
    } catch (e) { }
  }

  function copia(t, btn) {
    function ok() { btn.textContent = 'Número copiado'; }
    function velho() {
      try {
        var a = document.createElement('textarea');
        a.value = t; a.style.position = 'fixed'; a.style.opacity = '0';
        document.body.appendChild(a); a.focus(); a.select(); document.execCommand('copy'); document.body.removeChild(a); ok();
      } catch (e) { btn.textContent = 'Número: ' + fmt(t); }
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, velho); return; } } catch (e) { }
    velho();
  }

  function estilo(el, css) { el.style.cssText = css; return el; }
  var BTN = 'display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;box-sizing:border-box;border-radius:12px;border:1px solid rgba(237,232,223,.18);background:#1c1c1a;color:#EDE8DF;font:600 16px/1.2 Inter,system-ui,sans-serif;text-decoration:none;margin-top:10px;cursor:pointer;padding:0 12px';

  function folha(url, numero) {
    tel = numero;
    if (!ov) {
      ov = estilo(document.createElement('div'), 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483500;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.7);padding:16px;box-sizing:border-box');
      var box = estilo(document.createElement('div'), 'width:100%;max-width:440px;background:#141412;border:1px solid rgba(237,232,223,.16);border-radius:18px;padding:22px 20px 16px;color:#EDE8DF;box-shadow:0 20px 60px rgba(0,0,0,.6);font-family:Inter,system-ui,sans-serif;box-sizing:border-box');
      var h = estilo(document.createElement('div'), 'font:600 19px/1.25 \'Playfair Display\',Georgia,serif;margin:0 0 6px');
      h.textContent = 'Falar com o Sérgio no WhatsApp';
      var p = estilo(document.createElement('div'), 'font-size:15px;line-height:1.5;margin:0 0 6px;color:#A39D91');
      p.textContent = 'Este navegador pode bloquear a abertura do WhatsApp. Escolha uma opção:';
      var a = estilo(document.createElement('a'), BTN + ';background:linear-gradient(135deg,#E8D3A2,#C9A96E);color:#0C0C0C;border:0');
      a.id = 'zsA'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir o WhatsApp';
      a.addEventListener('click', solta);
      var c = estilo(document.createElement('button'), BTN);
      c.type = 'button'; c.id = 'zsC';
      c.addEventListener('click', function () { copia(tel, c); });
      var d = estilo(document.createElement('div'), 'font-size:13.5px;line-height:1.5;margin:14px 0 0;color:#A39D91');
      d.textContent = 'Se não abrir: toque em ⋮ ou ··· no canto da tela e escolha “Abrir no navegador” ou “Abrir no Chrome”. Depois é só tocar no botão do WhatsApp de novo.';
      var x = estilo(document.createElement('button'), BTN + ';background:none;border:0;opacity:.75;min-height:40px');
      x.type = 'button'; x.textContent = 'Fechar';
      x.addEventListener('click', function () { ov.style.display = 'none'; });
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.style.display = 'none'; });
      box.appendChild(h); box.appendChild(p); box.appendChild(a); box.appendChild(c); box.appendChild(d); box.appendChild(x);
      ov.appendChild(box);
      document.body.appendChild(ov);
    }
    document.getElementById('zsA').href = url;
    document.getElementById('zsC').textContent = 'Copiar número ' + fmt(numero);
    ov.style.display = 'flex';
  }

  /* tenta abrir o app por esquema (whatsapp://) sem trocar a pagina; se nao sair da pagina, mostra a janela */
  function tenta(esq, url, numero, viaPagina) {
    var saiu = false;
    function v() { if (document.hidden) saiu = true; }
    function s() { saiu = true; }
    document.addEventListener('visibilitychange', v);
    window.addEventListener('pagehide', s);
    window.addEventListener('blur', s);
    var f = null;
    try {
      if (viaPagina) { location.href = esq; }
      else { f = document.createElement('iframe'); f.style.display = 'none'; f.src = esq; document.body.appendChild(f); }
    } catch (e) { }
    setTimeout(function () {
      document.removeEventListener('visibilitychange', v);
      window.removeEventListener('pagehide', s);
      window.removeEventListener('blur', s);
      try { if (f && f.parentNode) f.parentNode.removeChild(f); } catch (e) { }
      if (!saiu) folha(url, numero);
    }, 1800);
  }

  /* devolve true quando tratou o link; false deixa o navegador abrir normalmente */
  window.zapAbre = function (url) {
    var m = String(url || '').match(/^https:\/\/wa\.me\/(\d{10,15})(?:\?text=(.*))?$/);
    if (!m) return false;
    var t = m[2] ? '&text=' + m[2] : '';
    solta();
    if (ANDROID && (STAND || !EMBUTIDO)) {
      location.href = 'intent://send?phone=' + m[1] + t + '#Intent;scheme=whatsapp;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
      return true;
    }
    if (ANDROID && EMBUTIDO) { tenta('whatsapp://send?phone=' + m[1] + t, url, m[1], false); return true; }
    if (IOS && STAND) { tenta('whatsapp://send?phone=' + m[1] + t, url, m[1], true); return true; }
    if (IOS && EMBUTIDO) { tenta('whatsapp://send?phone=' + m[1] + t, url, m[1], false); return true; }
    return false;
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a) return;
    if (window.zapAbre(a.href)) e.preventDefault();
  }, true);

  var abre = window.open;
  window.open = function (u) {
    try { if (typeof u === 'string' && window.zapAbre(u)) return null; } catch (e) { }
    return abre.apply(window, arguments);
  };
})();
