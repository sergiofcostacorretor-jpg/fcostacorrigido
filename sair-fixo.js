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
      '#fc-sair.fc-pub{top:calc(12px + env(safe-area-inset-top,0px));min-height:40px;padding:0 14px 0 11px;gap:6px;font-size:14.5px;' +
      'box-shadow:0 4px 14px rgba(0,0,0,.45),0 0 0 2px rgba(12,12,12,.8)}' +
      '#fc-sair.fc-pub svg{width:17px;height:17px}' +
      '.fc-sair-lugar{padding-right:var(--fc-sair-w,104px)!important;box-sizing:border-box}' +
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
    if (!a || a.hasAttribute('download')) return;
    // WhatsApp, telefone, e-mail e links que abrem outra aba: liberam a saida por alguns segundos
    var h0 = a.getAttribute('href') || '';
    if (a.target === '_blank' || /^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\b/i.test(h0) || /^(whatsapp|intent|tel|mailto|sms):/i.test(h0)) {
      liberado = true; setTimeout(function () { liberado = false; }, 5000); return;
    }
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

  // site público: põe o Sair dentro da faixa do cabeçalho (sem cobrir títulos)
  // e abre espaço à direita do cabeçalho para não ficar em cima dos botões dele.
  var hdrSair = null;
  function achaCabecalho() {
    var c = document.querySelectorAll('body>header,header.hdr,.topo,#top,.top,.topbar,.header,nav.nav,body>nav,.wh,.hero,body>section,body>div,main>section,main>div');
    var melhor = null, alt = 1e9;
    for (var i = 0; i < c.length; i++) {
      if (c[i].id === 'fc-sair') continue;
      var r = c[i].getBoundingClientRect();
      // o mais baixo que encosta no topo (cabeçalho), não o embrulho da página inteira
      if (r.top < 4 && r.bottom > 36 && r.width > innerWidth * 0.8 && r.height < alt && getComputedStyle(c[i]).display !== 'none') { melhor = c[i]; alt = r.height; }
    }
    return melhor;
  }
  function encaixa() {
    if (!btn) return;
    var h = achaCabecalho();
    if (hdrSair && hdrSair !== h) hdrSair.classList.remove('fc-sair-lugar');
    hdrSair = h;
    if (!h) { btn.style.top = ''; return; }
    var r = h.getBoundingClientRect(), bh = btn.offsetHeight || 40, w = btn.offsetWidth || 86;
    var cs = getComputedStyle(h);
    var topo = cs.position === 'fixed' || cs.position === 'sticky' ? r.top : r.top + window.scrollY;
    if (r.height <= 140) {
      // cabeçalho normal: Sair centralizado na faixa e espaço reservado à direita
      h.style.setProperty('--fc-sair-w', (w + 20) + 'px');
      h.classList.add('fc-sair-lugar');
      btn.style.top = Math.max(6, Math.round(topo + (r.height - bh) / 2)) + 'px';
    } else {
      // página sem cabeçalho (abre direto na faixa de título): desce o conteúdo para o Sair não cobrir o título
      if (!h.getAttribute('data-fc-sair')) {
        h.setAttribute('data-fc-sair', '1');
        h.style.paddingTop = (parseFloat(cs.paddingTop) || 0) + bh + 16 + 'px';
      }
      btn.style.top = Math.max(8, Math.round(topo + 10)) + 'px';
    }
  }
  var tEnc = 0;
  function encaixaDepois() { clearTimeout(tEnc); tEnc = setTimeout(encaixa, 120); }
  window.addEventListener('resize', encaixaDepois);
  window.addEventListener('load', encaixaDepois);

  window.FCSairFixo = {
    ligar: function (sair, modo) {
      // modo 'pub': site público (botão abaixo do cabeçalho, página presa)
      var pub = modo === 'pub', soBotao = modo === true;
      fnSair = sair; ligado = !soBotao; liberado = false;
      var vai = function () { criaBotao(); btn.style.display = '';
        if (soBotao || pub) { btn.classList.add('fc-pub'); encaixa(); if (pub) prendeHistorico(); return; }
        document.body.classList.add('fc-sair-on');
        if (!document.querySelector('.topo-in,#top,body>header')) document.body.classList.add('fc-sair-espaco'); prendeHistorico(); };
      if (document.body) vai(); else document.addEventListener('DOMContentLoaded', vai);
    },
    desligar: function () { ligado = false; if (btn) btn.style.display = 'none'; if (document.body) document.body.classList.remove('fc-sair-on'); },
    liberar: function () { liberado = true; },
    liberarPor: function (ms) { liberado = true; setTimeout(function () { liberado = false; }, ms || 5000); }
  };
})();
