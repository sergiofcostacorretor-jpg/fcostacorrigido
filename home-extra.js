/* home-extra.js — FCosta (dez/2026)
   Visual inspirado no portfólio Tijolo IA que o Sérgio aprovou, na marca Preto e Champanhe.
   Só aparência: lê o que a página inicial já montou com os dados do Painel ADM
   (contadores do catálogo e fotos dos cartões) e monta:
   1) atalhos com foto; 2) foto de fundo na chamada "Anunciar".
   30/12/2026: a faixa em números e "Imóveis por bairro" saíram para deixar a home mais simples.
   Se algo faltar, a página continua como antes. */
(function () {
  'use strict';
  var feito = false;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function num(cat) { var s = document.querySelector('#imoveis .seg [data-n="' + cat + '"]'); return s ? (parseInt(s.textContent, 10) || 0) : 0; }
  /* fotos dos cartões do catálogo, separadas por tipo de negócio */
  function fotos() {
    var f = { venda: [], lancamento: [], aluguel: [] };
    document.querySelectorAll('#imoveis .card, #destaques .card').forEach(function (c) {
      var img = c.querySelector('.card-media img.f'), tag = c.querySelector('.tag');
      if (!img || !tag || !/^https:/.test(img.src)) return;
      var k = /lan[cç]/i.test(tag.textContent) ? 'lancamento' : /alug/i.test(tag.textContent) ? 'aluguel' : 'venda';
      if (f[k].indexOf(img.src) < 0) f[k].push(img.src);
    });
    return f;
  }
  /* 1) atalhos com foto: Comprar, Alugar, Lançamentos, Vender */
  function categorias(f) {
    var mapa = { '/comprar': ['venda', num('venda')], '/alugar': ['aluguel', num('aluguel')], '/lancamentos': ['lancamento', num('lancamento')], '/avaliacao': ['venda', -1] };
    var usadas = {};
    document.querySelectorAll('#caminhos .path').forEach(function (p) {
      var m = mapa[p.getAttribute('href')]; if (!m) return;
      var lista = f[m[0]] || [], foto = '';
      for (var i = 0; i < lista.length; i++) { if (!usadas[lista[i]]) { foto = lista[i]; usadas[foto] = 1; break; } }
      if (!foto) { var r = f.venda.concat(f.lancamento); for (var j = r.length - 1; j >= 0; j--) { if (!usadas[r[j]]) { foto = r[j]; usadas[foto] = 1; break; } } }
      if (m[0] === 'aluguel' && m[1] < 1) foto = '';
      p.classList.add('fc-cat');
      if (foto) { p.style.setProperty('--fc-foto', 'url("' + foto.replace(/"/g, '%22') + '")'); p.classList.add('tem-foto'); }
      if (!p.querySelector('.fc-cat-n')) {
        var n = m[1] > 0 ? m[1] + (m[1] === 1 ? ' imóvel' : ' imóveis') : (m[1] === -1 ? 'Avaliação gratuita' : 'Consulte');
        p.appendChild(el('span', 'fc-cat-n', n));
        var seta = el('span', 'fc-cat-seta'); seta.setAttribute('aria-hidden', 'true');
        seta.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>';
        p.appendChild(seta);
      }
    });
  }

  /* 2) chamada final com foto de fundo e botão do WhatsApp */
  function chamadas(f) {
    var todas = f.venda.concat(f.lancamento), faixas = document.querySelectorAll('.faixa');
    faixas.forEach(function (fx, i) {
      if (fx.classList.contains('fc-foto')) return;
      var foto = todas[(todas.length - 1 - i * 2 + todas.length * 4) % (todas.length || 1)];
      fx.classList.add('fc-foto');
      if (foto) fx.style.setProperty('--fc-foto', 'url("' + foto.replace(/"/g, '%22') + '")');
      var h = fx.querySelector('h2');
      if (h && /achou/i.test(h.textContent)) {
        var acts = fx.querySelector('.acts');
        if (acts && !acts.querySelector('.fc-wa')) {
          var a = el('a', 'btn fc-wa');
          a.href = 'https://wa.me/5511927614331?text=' + encodeURIComponent('Olá, Sérgio! Vim pelo site e quero ajuda para encontrar um imóvel.');
          a.target = '_blank'; a.rel = 'noopener';
          a.innerHTML = '<svg class="ic f"><use href="#i-wa"/></svg>Chamar no WhatsApp';
          acts.insertBefore(a, acts.firstChild);
        }
      }
    });
  }

  function monta() {
    if (feito) return;
    var total = num('todos'); if (!total) return;
    var f = fotos(); if (!f.venda.length && !f.lancamento.length) return;
    feito = true;
    try { categorias(f); } catch (e) { }
    try { chamadas(f); } catch (e) { }
    document.documentElement.classList.add('fc-extra');
  }

  var tentativas = 0;
  function espera() { monta(); if (!feito && ++tentativas < 60) setTimeout(espera, 500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', espera); else espera();
})();
