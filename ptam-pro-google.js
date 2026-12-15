/* PTAM PRO — ajuda do Google Cloud (Gemini + Busca do Google).
   A chave do Google (AIza...) é pedida uma vez e fica SÓ neste aparelho (localStorage 'pp:gkey'). Nunca no código.
   Botões: "Buscar comparáveis no Google", "Escrever a região com o Google" e "Descrever o imóvel pelas fotos".
   Carregar depois de ptam-pro-docs.js e antes de PP.iniciar(). */
(function () {
  var PP = window.PP; if (!PP) return;
  var MODELOS = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-flash-lite-latest'];
  var INFRA = ['Água', 'Esgoto', 'Energia elétrica', 'Iluminação pública', 'Rua asfaltada', 'Coleta de lixo', 'Transporte público', 'Comércio', 'Escolas', 'Postos de saúde'];

  function num(v) { if (typeof v === 'number') return v; var s = String(v || '').replace(/[^\d,.-]/g, ''); if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.'); var n = parseFloat(s); return isNaN(n) ? 0 : n; }
  function brl(n) { return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  function chave() {
    return new Promise(function (ok, no) {
      var k = PP.ls.get('gkey', '');
      if (!k && window.FCC && window.FCC.chave('gemini') !== chave.ruim) k = window.FCC.chave('gemini'); /* dez/2026: chave do Cofre da Central (chaves-central.js) */
      if (k) return ok(k);
      if (window.FCC && !chave.tentou) { /* 1ª vez neste aparelho: tenta trazer da Central; se não der, pede para colar */
        chave.tentou = true;
        return window.FCC.trazer().then(ok, function () { chave().then(ok, no); });
      }
      PP.janela({ titulo: 'Chave do Google', texto: 'Cole a chave do Google Cloud (começa com AIza). É só uma vez: fica guardada neste aparelho. Na Central: Chaves Google › copiar a chave.', campo: '', ok: 'Guardar',
        sim: function (v) { v = String(v || '').trim(); if (!/^AIza/.test(v)) { PP.aviso('A chave precisa começar com AIza.'); return no(); } PP.ls.set('gkey', v); ok(v); } });
      setTimeout(function () { var b = document.querySelector('.modal [data-x="0"]'); if (b) b.addEventListener('click', function () { no(); }); }, 0);
    });
  }
  PP.gemini = function (texto, o, i) {
    o = o || {}; i = i || 0;
    return chave().then(function (k) {
      var partes = [{ text: texto }];
      (o.fotos || []).forEach(function (src) { var m = /^data:([^;]+);base64,(.*)$/.exec(src || ''); if (m) partes.push({ inline_data: { mime_type: m[1], data: m[2] } }); });
      var corpo = { contents: [{ parts: partes }] };
      if (o.busca) corpo.tools = [{ google_search: {} }]; else corpo.generationConfig = { responseMimeType: 'application/json' };
      return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + MODELOS[i] + ':generateContent?key=' + encodeURIComponent(k), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo)
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (j.error) {
          if ((j.error.code === 503 || j.error.code === 429 || j.error.code === 404) && i + 1 < MODELOS.length) return PP.gemini(texto, o, i + 1);
          if (/key|API_KEY/i.test(j.error.message || '')) { PP.ls.del('gkey'); chave.ruim = k; throw new Error('A chave do Google não funcionou. Toque de novo e cole a chave certa.'); }
          throw new Error(j.error.code === 503 || j.error.code === 429 ? 'O Google está ocupado. Tente de novo em 1 minuto.' : 'O Google respondeu: ' + j.error.message);
        }
        var t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(function (p) { return !p.thought; }).map(function (p) { return p.text || ''; }).join('');
        try { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { throw new Error('A resposta do Google veio diferente. Tente de novo.'); }
      });
    });
  };
  function esperando(t) { PP.aviso('⏳ ' + t); }
  function falhou(e) { if (e && e.message) PP.aviso(e.message); }
  function local(d) { return [d.endereco, d.bairro, d.cidade].filter(Boolean).join(', '); }

  function comparaveis(it) {
    return function (d) {
      var onde = local(d); if (!onde) { PP.aviso('Preencha primeiro o endereço do imóvel.'); return; }
      var area = num(d.area_calc) || num(d.area_construida) || num(d.area_privativa) || num(d.area_terreno);
      var loc = /locação|aluguel|revisional/i.test(it.titulo), tipo = d.tipo_imovel || it.titulo.replace(/^PTAM – /, '');
      esperando('O Google está procurando anúncios na região (até 1 minuto)…');
      return PP.gemini('Pesquise na Busca do Google anúncios REAIS e atuais de ' + tipo + (loc ? ' PARA ALUGAR' : ' À VENDA') + ' o mais perto possível de: ' + onde +
        (area ? ', com área parecida com ' + area + ' m²' : '') + (d.dorms || d.quartos ? ', ' + (d.dorms || d.quartos) + ' dormitórios' : '') + '. Prefira o mesmo bairro; se faltar, bairros vizinhos. ' +
        'Use portais como ZAP, VivaReal, OLX, Imovelweb, QuintoAndar, Chaves na Mão. Não invente: só anúncios encontrados, com ' + (loc ? 'aluguel mensal' : 'preço') + ' e área do próprio anúncio. ' +
        'Responda SÓ com JSON: {"amostras":[{"end":"rua e bairro do anúncio","area":número m²,"preco":número em reais,"url":"link do anúncio","site":"nome do portal"}]} com 3 a 6 amostras.', { busca: true })
        .then(function (r) {
          var l = (r && r.amostras || []).filter(function (a) { return num(a.preco) > 0 && num(a.area) > 0; }).slice(0, 6);
          if (!l.length) { PP.aviso('O Google não achou anúncios com preço e área. Tente de novo ou use só o bairro.'); return; }
          d.comps = (d.comps || []).filter(function (x) { return num(x.preco) && num(x.area); });
          l.forEach(function (a) {
            d.comps.push({ end: String(a.end || 'Anúncio').slice(0, 140), fonte: String((a.site ? a.site + ' – ' : '') + (a.url || '')).slice(0, 300), area: String(Math.round(num(a.area) * 100) / 100).replace('.', ','),
              preco: brl(num(a.preco)), foto: [], fo: loc ? '0,95' : '0,90', fl: '1,00', fp: '1,00', fc: '1,00', fx: '1,00' });
          });
          PP.aviso(l.length + ' comparáveis do Google ✔ Abra os links e confira antes de usar.');
        }).catch(falhou);
    };
  }
  function regiao(d) {
    var onde = local(d); if (!onde) { PP.aviso('Preencha primeiro o endereço do imóvel.'); return; }
    esperando('O Google está pesquisando a região…');
    return PP.gemini('Pesquise na Busca do Google a região deste endereço para um Parecer Técnico de Avaliação Mercadológica (PTAM): ' + onde + '. ' +
      'Escreva em português, linguagem técnica e simples, 4 a 6 frases verdadeiras sobre: tipo de bairro (residencial/misto/comercial), comércio e serviços próximos, escolas, saúde, transporte (ônibus, trem, metrô, avenidas) e infraestrutura. Sem exageros e sem propaganda. ' +
      'Diga também quais destes serviços existem na região (números da lista): ' + INFRA.map(function (x, i) { return i + '=' + x; }).join(', ') + '. ' +
      'Responda SÓ com JSON: {"texto":"...","infra":[números]}', { busca: true })
      .then(function (r) {
        if (!r || !r.texto) { PP.aviso('O Google não achou dados desta região.'); return; }
        d.regiao = String(r.texto).replace(/\*\*/g, '').trim();
        var inf = (r.infra || []).map(Number).filter(function (n) { return n >= 0 && n < INFRA.length; });
        if (inf.length) d.infra = (d.infra || []).concat(inf).filter(function (x, i, a) { return a.indexOf(x) === i; });
        PP.aviso('Região escrita pelo Google ✔ Leia e ajuste se precisar.');
      }).catch(falhou);
  }
  function descricao(d) {
    var f = (d.fotos || []).map(function (x) { return x && x.src; }).filter(Boolean).slice(0, 8);
    if (!f.length) { PP.aviso('Coloque primeiro as fotos do imóvel.'); return; }
    esperando('O Google está olhando as fotos…');
    return PP.gemini('Você é avaliador imobiliário. Olhe as fotos deste imóvel e escreva, em português e linguagem técnica simples, a descrição para um PTAM: cômodos que aparecem, pisos, revestimentos, forro, esquadrias, acabamentos e o estado de conservação aparente. ' +
      'Só o que dá para ver nas fotos, sem inventar. 4 a 8 frases. ' + (d.descricao_imovel ? 'Já existe este texto, aproveite as informações dele: "' + d.descricao_imovel + '". ' : '') +
      'Responda SÓ com JSON: {"texto":"..."}', { fotos: f })
      .then(function (r) {
        if (!r || !r.texto) { PP.aviso('O Google não conseguiu descrever. Tente com fotos mais claras.'); return; }
        d.descricao_imovel = String(r.texto).replace(/\*\*/g, '').trim();
        PP.aviso('Descrição feita pelo Google ✔ Confira e ajuste.');
      }).catch(falhou);
  }

  /* liga os botões em todos os PTAMs e laudos (e nas calculadoras com comparáveis) */
  Object.keys(PP.itens).forEach(function (id) {
    var it = PP.itens[id];
    if (!/^(ptam-|laudo-)/.test(id)) return;
    it.acoes = it.acoes || {};
    it.acoes.google = comparaveis(it);
    it.acoes['g-regiao'] = regiao;
    it.acoes['g-desc'] = descricao;
  });
})();
