/* sair-fixo.js — FCosta
   Deixa as páginas com login "fixas":
   - o login continua guardado neste aparelho (não sai sozinho);
   - fechar a aba ou recarregar pede confirmação;
   - o botão Voltar do navegador não tira da página;
   - a única saída é o botão dourado "Sair", sempre visível no topo.
   Uso: FCSairFixo.ligar(funcaoQueSai)  e  FCSairFixo.desligar()
   Nas páginas públicas (icones.js): FCSairFixo.ligar(fn, 'pub') mostra o Sair para todos
   e prende a página (pedido do Sérgio em 02/12/2026). */
(function () {
  if (window.FCSairFixo) return;
  var ligado = false, liberado = false, fnSair = null, btn = null, histOk = false;

  function css() {
    if (document.getElementById('fc-sair-css')) return;
    var st = document.createElement('style');
    st.id = 'fc-sair-css';
    st.textContent =
      '#fc-sair{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:12px;z-index:2147483000;' +
      'display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:0 20px 0 16px;' +
      'border:1px solid rgba(12,12,12,.25);border-radius:999px;cursor:pointer;' +
      'background:linear-gradient(135deg,#E8D3A2 0%,#C9A96E 100%);color:#0C0C0C;' +
      'font:700 16px/1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
      'box-shadow:0 6px 18px rgba(0,0,0,.45),0 0 0 3px rgba(12,12,12,.85);-webkit-tap-highlight-color:transparent}' +
      '#fc-sair svg{width:20px;height:20px;flex:none}' +
      '#fc-sair:hover{filter:brightness(1.06)}#fc-sair:active{transform:scale(.96)}' +
      '#fc-sair:focus-visible{outline:3px solid #E3CFA4;outline-offset:3px}' +
      'body.fc-sair-on .topo-in,body.fc-sair-on #top,body.fc-sair-on>header:not(.topo){padding-right:122px!important}' +
      'body.fc-sair-on .marca,body.fc-sair-on .marca span{min-width:0}body.fc-sair-on .marca{flex:1 1 auto}body.fc-sair-on .topo nav{flex:none}' +
      'body.fc-sair-on .marca b{overflow:hidden;text-overflow:ellipsis}' +
      '@media(max-width:480px){#fc-sair{padding:0 15px 0 13px;right:10px}body.fc-sair-on .topo-in,body.fc-sair-on #top,body.fc-sair-on>header:not(.topo){padding-right:108px!important}body.fc-sair-on .marca b{white-space:normal;font-size:.95rem;line-height:1.15}}' +
      'body.fc-sair-on.fc-sair-espaco{padding-top:68px!important}' +
      '#fc-sair.fc-pub{top:calc(100px + env(safe-area-inset-top,0px))}' +
      '@media print{#fc-sair{display:none!important}}';
    document.head.appendChild(st);
  }

  function criaBotao() {
    if (btn && btn.isConnected) return;
    css();
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'fc-sair';
    btn.title = 'Sair';
    btn.setAttribute('aria-label', 'Sair');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v9"/><path d="M6.6 6.6a8 8 0 1 0 10.8 0"/></svg><span>Sair</span>';
    btn.addEventListener('click', function () { if (fnSair) fnSair(); });
    (document.body || document.documentElement).appendChild(btn);
  }

  // fechar aba / recarregar: pede confirmação
  window.addEventListener('beforeunload', function (e) {
    if (!ligado || liberado) return;
    e.preventDefault(); e.returnValue = ''; return '';
  });

  // links internos do próprio site continuam funcionando sem aviso
  document.addEventListener('click', function (e) {
    if (!ligado) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.search === location.search) return; // só troca de #
    liberado = true;
    setTimeout(function () { liberado = false; }, 3000);
  }, true);

  // botão Voltar do navegador: não deixa sair da página
  // (as telas internas com # continuam voltando normalmente)
  function prendeHistorico() {
    if (histOk) return;
    histOk = true;
    try {
      history.replaceState({ fcBase: 1 }, '');
      history.pushState({ fcTopo: 1 }, '');
    } catch (e) { }
  }
  window.addEventListener('popstate', function (e) {
    if (!ligado || liberado) return;
    if (e.state && e.state.fcBase) { try { history.pushState({ fcTopo: 1 }, ''); } catch (x) { } }
  });

  window.FCSairFixo = {
    ligar: function (sair, modo) {
      // modo 'pub': site público (botão abaixo do cabeçalho, página presa)
      var pub = modo === 'pub', soBotao = modo === true;
      fnSair = sair; ligado = !soBotao; liberado = false;
      var vai = function () { criaBotao(); btn.style.display = '';
        if (soBotao || pub) { btn.classList.add('fc-pub'); if (pub) prendeHistorico(); return; }
        document.body.classList.add('fc-sair-on');
        if (!document.querySelector('.topo-in,#top,body>header')) document.body.classList.add('fc-sair-espaco'); prendeHistorico(); };
      if (document.body) vai(); else document.addEventListener('DOMContentLoaded', vai);
    },
    desligar: function () { ligado = false; if (btn) btn.style.display = 'none'; if (document.body) document.body.classList.remove('fc-sair-on'); },
    liberar: function () { liberado = true; }
  };
})();
