/* inicio.js — botão fixo "Voltar para Home" (25/12/2026, pedido do Sérgio, principalmente para quem usa
   o aplicativo FCosta da Play Store, que só mostra o site).
   Vai em todas as páginas, menos na inicial e no Painel ADM. Se a página já tem o .fc-home, só deixa igual aos outros.
   Se houver barra presa embaixo, o botão sobe para não cobrir. Não sai na impressão nem dentro de quadro. */
(function () {
  if (window.__fcInicio) return; window.__fcInicio = 1;
  if (window.self !== window.top || /^\/(index(\.html)?)?$/.test(location.pathname)) return;

  function por() {
    var a = document.querySelector('.fc-home');
    if (!a) { a = document.createElement('a'); a.className = 'fc-home'; document.body.appendChild(a); }
    a.id = 'fc-inicio'; a.href = '/'; a.setAttribute('aria-label', 'Voltar para a página inicial');
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5.5h4V20"/></svg><span>Voltar para Home</span>';

    var st = document.createElement('style');
    st.textContent =
      '.fc-home{display:inline-flex}' +
      '#fc-inicio{position:fixed!important;left:12px!important;right:auto!important;top:auto!important;bottom:calc(var(--fc-ini,12px) + env(safe-area-inset-bottom,0px))!important;z-index:45!important;width:auto!important;' +
      'align-items:center;gap:7px;min-height:44px;margin:0!important;padding:0 15px 0 12px!important;box-sizing:border-box;border:0!important;border-radius:10px!important;' +
      'background:linear-gradient(180deg,#59616a,#343a41 48%,#2c3137 52%,#1d2125)!important;color:#F0DDB2!important;-webkit-text-fill-color:#F0DDB2!important;' +
      'font:700 15px/1 "Barlow Semi Condensed",Inter,system-ui,Arial,sans-serif!important;letter-spacing:0!important;text-transform:none!important;text-decoration:none!important;white-space:nowrap;' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(0,0,0,.4),0 3px 0 #0c0e10,0 6px 10px rgba(0,0,0,.45),0 0 0 2px #0c0e11!important;transition:none!important;-webkit-tap-highlight-color:transparent}' +
      '#fc-inicio svg{width:20px;height:20px;flex:none;color:#E3CFA4}' +
      '#fc-inicio span{font:inherit!important;color:inherit!important}' +
      '#fc-inicio:active{transform:translateY(2px)}#fc-inicio:focus-visible{outline:3px solid #E3CFA4;outline-offset:3px}' +
      '@media print{#fc-inicio{display:none!important}}';
    document.head.appendChild(st);

    /* barra presa embaixo (WhatsApp do imóvel, menu de ferramenta): o botão fica logo acima dela */
    function altura() {
      var h = 0;
      [].forEach.call(document.querySelectorAll('.barra,#nav,.dock'), function (b) {
        var r = b.getBoundingClientRect();
        if (getComputedStyle(b).position === 'fixed' && r.height && r.height < 160 && r.width > innerWidth * .8 && r.bottom > innerHeight - 30) h = Math.max(h, innerHeight - r.top);
      });
      a.style.setProperty('--fc-ini', Math.round(h + 12) + 'px');
    }
    /* espaço no fim da página, para o botão não ficar em cima da última linha */
    if (document.documentElement.scrollHeight > innerHeight + 4) document.body.style.paddingBottom = (parseFloat(getComputedStyle(document.body).paddingBottom) || 0) + 62 + 'px';
    altura();
    window.addEventListener('resize', altura);
    window.addEventListener('load', altura);
  }
  /* Costinha ensinando o caminho (02/01/2027): o costinha.js só aparece nas páginas que têm recado */
  function costinha() {
    if (document.querySelector('script[src*="costinha.js"]')) return;
    var c = document.createElement('script'); c.src = '/costinha.js?v=2'; document.body.appendChild(c);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', costinha); else costinha();

  if (document.body) por(); else document.addEventListener('DOMContentLoaded', por);
})();
