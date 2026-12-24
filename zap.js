/* zap.js - FCosta
   Todo toque em WhatsApp abre DIRETO a conversa com o FCosta Virtual, (11) 92761-4331,
   sem janela no meio (pedido do Sergio em 24/12/2026: tirar a janela e o "Copiar numero").
   Cobre links wa.me e window.open('https://wa.me/...'), tambem no site instalado e nos
   navegadores de dentro de outros aplicativos (Facebook, Instagram, Telegram...).
   Se o aparelho nao abrir o aplicativo, vai para a pagina oficial do WhatsApp na mesma conversa. */
(function () {
  if (window.__zapJs) return;
  window.__zapJs = 1;

  var UA = navigator.userAgent || '';
  var ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/i.test(UA);
  var STAND = !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true);
  var EMBUTIDO = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Bytedance|Snapchat|Line\/|MicroMessenger|Pinterest|LinkedInApp|Twitter|GSA\/|; wv\)/i.test(UA);
  var REDE = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Bytedance|Snapchat|Line\/|MicroMessenger|Pinterest|LinkedInApp|Twitter|GSA\//i.test(UA);
  /* APP = o site aberto dentro de um aplicativo proprio (WebView), que nao e rede social.
     Ali o iframe escondido e o intent:// podem nao abrir o WhatsApp; vai pelo whatsapp:// na propria pagina. */
  var APP = ANDROID && !REDE && !STAND && (/; wv\)/i.test(UA) || marcaWebView() || (/Chrome\//.test(UA) && !window.chrome));
  var CHAVE = 'fcZapDireto';
  var tentando = false;
  var abre = window.open;

  function marcaWebView() {
    try { return navigator.userAgentData.brands.some(function (b) { return /WebView/i.test(b.brand); }); } catch (e) { return false; }
  }
  /* se o aplicativo nao aceitar whatsapp://, a pagina cai e a marca fica guardada:
     da proxima vez nao tenta de novo e usa o caminho pela internet */
  function marca(v) { try { if (v) localStorage.setItem(CHAVE, v); else localStorage.removeItem(CHAVE); } catch (e) { } }
  function falhou() { try { return !!localStorage.getItem(CHAVE); } catch (e) { return false; } }

  /* a pagina publica fica "presa" (sair-fixo.js): libera a saida por alguns segundos */
  function solta() {
    try {
      if (window.FCSairFixo) {
        if (FCSairFixo.liberarPor) FCSairFixo.liberarPor(8000); else FCSairFixo.liberar();
      }
    } catch (e) { }
  }

  /* chama o aplicativo; se a pagina continuar na frente, segue para o WhatsApp pela internet */
  function tenta(esq, url, viaPagina) {
    if (tentando) return;
    tentando = true;
    var saiu = false, caiu = false, f = null;
    function v() { if (document.hidden) { saiu = true; if (viaPagina && !caiu) marca(''); } }
    function s(e) { saiu = true; if (e && e.type === 'pagehide') caiu = true; }
    document.addEventListener('visibilitychange', v);
    window.addEventListener('pagehide', s);
    window.addEventListener('blur', s);
    try {
      if (viaPagina) location.href = esq;
      else { f = document.createElement('iframe'); f.style.display = 'none'; f.src = esq; document.body.appendChild(f); }
    } catch (e) { }
    setTimeout(function () {
      tentando = false;
      if (viaPagina && !caiu) marca('');
      document.removeEventListener('visibilitychange', v);
      window.removeEventListener('pagehide', s);
      window.removeEventListener('blur', s);
      try { if (f && f.parentNode) f.parentNode.removeChild(f); } catch (e) { }
      if (!saiu) { solta(); location.href = url; }
    }, 1200);
  }

  /* Aplicativo FCosta da Play Store (WebView): nao se sabe qual caminho ele aceita, entao tenta um por um
     e para assim que o WhatsApp abre. A pagina do WhatsApp na internet e so o ultimo recurso. */
  function escada(num, t, url) {
    if (tentando) return;
    tentando = true;
    solta();
    var fim = false, quadros = [], q = 'send/?phone=' + num + t, tarefa = 0;
    function para() {
      if (fim) return;
      fim = true; tentando = false; clearTimeout(tarefa);
      document.removeEventListener('visibilitychange', v);
      window.removeEventListener('pagehide', para);
      window.removeEventListener('blur', para);
      setTimeout(function () { quadros.forEach(function (f) { if (f.parentNode) f.parentNode.removeChild(f); }); }, 500);
    }
    function v() { if (document.hidden) { marca(''); para(); } }
    function quadro(u) {
      var f = document.createElement('iframe');
      f.style.display = 'none'; f.src = u; quadros.push(f); document.body.appendChild(f);
    }
    var passos = [
      function () { quadro('intent://' + q + '#Intent;scheme=whatsapp;package=com.whatsapp;end'); },
      function () { quadro('whatsapp://' + q); }
    ];
    /* este troca a pagina: se ja falhou uma vez neste aparelho, pula */
    if (!falhou()) passos.push(function () { marca('1'); location.href = 'whatsapp://' + q; });
    passos.push(function () {
      if (passos.length === 4) marca(''); /* a pagina nao caiu: pode tentar de novo da proxima vez */
      para(); solta();
      var w = null;
      try { w = abre.call(window, url, '_blank'); } catch (e) { }
      if (!w) location.href = url;
    });
    document.addEventListener('visibilitychange', v);
    window.addEventListener('pagehide', para);
    window.addEventListener('blur', para);
    (function anda(i) {
      if (fim) return;
      try { passos[i](); } catch (e) { }
      if (i + 1 < passos.length) tarefa = setTimeout(function () { anda(i + 1); }, 800);
    })(0);
  }

  /* devolve true quando tratou o link; false deixa o navegador abrir normalmente */
  window.zapAbre = function (url) {
    var m = String(url || '').match(/^https:\/\/wa\.me\/(\d{10,15})(?:\?text=(.*))?$/);
    if (!m) return false;
    var t = m[2] ? '&text=' + m[2] : '', esq = 'whatsapp://send?phone=' + m[1] + t;
    if (APP) { escada(m[1], t, url); return true; }
    if (ANDROID && (STAND || (!EMBUTIDO && !APP))) {
      solta();
      location.href = 'intent://send?phone=' + m[1] + t + '#Intent;scheme=whatsapp;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
      return true;
    }
    if (ANDROID) { solta(); tenta(esq, url, false); return true; }
    if (IOS && STAND) { solta(); tenta(esq, url, true); return true; }
    if (IOS && EMBUTIDO) { solta(); location.href = url; return true; }
    return false;
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a) return;
    if (window.zapAbre(a.href)) e.preventDefault();
  }, true);

  window.open = function (u) {
    try { if (typeof u === 'string' && window.zapAbre(u)) return null; } catch (e) { }
    return abre.apply(window, arguments);
  };
})();
