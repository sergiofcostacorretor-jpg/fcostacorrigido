/* home-extra.js — FCosta (dez/2026)
   Visual inspirado no portfólio Tijolo IA que o Sérgio aprovou, na marca Preto e Champanhe.
   Só aparência: lê o que a página inicial já montou com os dados do Painel ADM
   (contadores do catálogo, fotos dos cartões e lista de bairros da busca) e monta:
   1) faixa "em números"; 2) atalhos com foto ("Explore por categoria");
   3) "Imóveis por bairro" em pílulas; 4) fotos de fundo nas chamadas finais.
   Se algo faltar, a página continua como antes. */
(function () {
  'use strict';
  var feito = false;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function num(cat) { var s = document.querySelector('#imoveis .seg [data-n="' + cat + '"]'); return s ? (parseInt(s.textContent, 10) || 0) : 0; }
  function chave(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\/sp\.?$|\s*-\s*sp$/i, '').replace(/\s+/g, ' ').trim(); }
  function bonito(t) {
    t = String(t || '').replace(/\/SP\.?$/i, '').trim().toLowerCase();
    return t.replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/\s(De|Da|Do|Dos|Das|E)\s/g, function (m) { return m.toLowerCase(); }).replace(/\bCdhu\b/, 'CDHU');
  }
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
  function bairros() {
    var sel = document.getElementById('bLocal'); if (!sel) return [];
    var vistos = {}, out = [], fora = { 'sao paulo': 1, 'mogi das cruzes': 1, 'ferraz de vasconcelos': 1 };
    [].forEach.call(sel.options, function (o) {
      if (!o.value) return; var k = chave(o.value);
      if (!k || vistos[k] || fora[k]) return; vistos[k] = 1; out.push({ v: o.value, t: bonito(o.value) });
    });
    return out.sort(function (a, b) { return a.t.localeCompare(b.t, 'pt'); });
  }

  /* 1) faixa em números, logo depois da abertura */
  function numeros(nB) {
    var total = num('todos'); if (!total || document.getElementById('fcNum')) return;
    var s = el('section', 'fc-num'); s.id = 'fcNum'; s.setAttribute('aria-label', 'FCosta em números');
    var w = el('div', 'wrap'), g = el('div', 'fc-num-g');
    var itens = [[total, total === 1 ? 'imóvel disponível' : 'imóveis disponíveis'], [num('venda'), 'à venda'], [num('lancamento'), num('lancamento') === 1 ? 'lançamento' : 'lançamentos'], [nB, 'bairros e cidades atendidos']];
    itens.forEach(function (i) { if (!i[0]) return; var d = el('div', 'fc-num-i'); d.appendChild(el('b', '', String(i[0]))); d.appendChild(el('span', '', i[1])); g.appendChild(d); });
    w.appendChild(el('p', 'fc-num-tx', 'Atendimento próximo e transparente para quem quer comprar, vender ou alugar na Zona Leste e no Alto Tietê, do primeiro contato à entrega das chaves.'));
    w.appendChild(g); s.appendChild(w);
    var hero = document.getElementById('inicio'); if (hero && hero.parentNode) hero.parentNode.insertBefore(s, hero.nextSibling);
  }

  /* 2) atalhos com foto: Comprar, Alugar, Lançamentos, Vender */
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

  /* 3) imóveis por bairro: toque na pílula e a lista filtra por ele */
  function porBairro(lista) {
    if (lista.length < 2 || document.getElementById('fcBairros')) return;
    var s = el('section', 'sec fc-bairros'); s.id = 'fcBairros';
    var w = el('div', 'wrap'), hd = el('div', 'sec-hd'), d = el('div');
    d.appendChild(el('span', 'eyebrow', 'Onde atuo'));
    var h = el('h2'); h.appendChild(document.createTextNode('Imóveis por ')); h.appendChild(el('em', 'gold', 'bairro')); d.appendChild(h);
    hd.appendChild(d); w.appendChild(hd);
    var g = el('div', 'fc-pilulas');
    lista.forEach(function (b) {
      var bt = el('button', 'fc-pilula'); bt.type = 'button';
      bt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
      bt.appendChild(document.createTextNode(b.t));
      bt.addEventListener('click', function () {
        var sel = document.getElementById('bLocal'), form = document.getElementById('busca');
        var todos = document.querySelector('.bx-tabs [data-bcat="todos"]'); if (todos) todos.click();
        if (sel) { sel.value = b.v; sel.dispatchEvent(new Event('change', { bubbles: true })); }
        if (form) { if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', { cancelable: true })); }
      });
      g.appendChild(bt);
    });
    w.appendChild(g); s.appendChild(w);
    var ref = document.getElementById('galeria') || document.getElementById('tv-fcosta');
    var im = document.getElementById('imoveis');
    if (im && im.parentNode) im.parentNode.insertBefore(s, im.nextSibling); else if (ref) ref.parentNode.insertBefore(s, ref);
  }

  /* 4) chamadas finais com foto de fundo e botão do WhatsApp */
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
          a.href = 'https://wa.me/5511993509109?text=' + encodeURIComponent('Olá, Sérgio! Vim pelo site e quero ajuda para encontrar um imóvel.');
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
    var b = bairros();
    try { numeros(b.length); } catch (e) { }
    try { categorias(f); } catch (e) { }
    try { porBairro(b); } catch (e) { }
    try { chamadas(f); } catch (e) { }
    document.documentElement.classList.add('fc-extra');
  }

  var tentativas = 0;
  function espera() { monta(); if (!feito && ++tentativas < 60) setTimeout(espera, 500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', espera); else espera();
})();
