/* FCOSTA — leva a chave do Google do Cofre da Central para as ferramentas do site (dez/2026).
   O site (fcostacorretor.com) e a Central (serfico21-arch.github.io) são endereços diferentes, então
   um não enxerga o que o outro guardou. Este arquivo:
   1) Botão "Trazer a chave da Central": abre uma janelinha da Central (levar-chaves.html) que manda a chave
      só para este site. Fica guardada neste aparelho (localStorage 'fcosta_chaves_google'). Nunca no código.
   2) Com a chave guardada, PTAM PRO ('pp:gkey') e Studio I.A. ('fc_gemini_key') passam a usar a do Cofre.
      A chave antiga não é apagada: fica em _fc_chave_antiga_<nome>.
   window.FCC.chave('gemini'|'maps') → a chave (ou '') · window.FCC.trazer() → Promise com a chave Gemini */
(function () {
  if (window.FCC) return;
  var CENTRAL = 'https://serfico21-arch.github.io', JANELA = CENTRAL + '/central_fcosta/levar-chaves.html';
  var LS = window.localStorage, K = 'fcosta_chaves_google';
  function dados() { try { return JSON.parse(LS.getItem(K)) || {}; } catch (e) { return {}; } }
  function boa(x) { return x && typeof x.k === 'string' && x.k.trim().length > 20; }
  function chave(s) { /* mesma regra da Central (fcosta-chaves.js): o Cofre manda */
    var D = dados(), v = D[s], n;
    if (boa(v) && v.ok) return v.k.trim();
    for (n in D) if (boa(D[n]) && D[n].ok && /^AIza/.test(D[n].k.trim())) return D[n].k.trim();
    if (boa(v)) return v.k.trim();
    for (n in D) if (boa(D[n]) && /^AIza/.test(D[n].k.trim())) return D[n].k.trim();
    return '';
  }
  function por(n, v) { /* as ferramentas do site guardam a chave em JSON */
    if (!v) return;
    try {
      var a = LS.getItem(n), novo = JSON.stringify(v);
      if (a === novo) return;
      if (a && a.length > 15 && !LS.getItem('_fc_chave_antiga_' + n)) LS.setItem('_fc_chave_antiga_' + n, a);
      LS.setItem(n, novo);
    } catch (e) {}
  }
  function aplicar() { var g = chave('gemini'); por('pp:gkey', g); por('fc_gemini_key', g); return g; }
  aplicar();

  function trazer() {
    return new Promise(function (ok, no) {
      var w = window.open(JANELA, 'fc_chaves', 'width=440,height=380');
      if (!w) return no(new Error('O navegador bloqueou a janelinha. Libere as janelas deste site e toque de novo.'));
      var fim = false, vezes = 0;
      function ouvir(e) {
        if (e.origin !== CENTRAL || !e.data || e.data.t !== 'fc-chaves') return;
        fim = true; window.removeEventListener('message', ouvir);
        if (e.data.vazio || !e.data.d) return no(new Error('O Cofre da Central está vazio neste aparelho. Cole a chave em Central › Chaves Google.'));
        try { LS.setItem(K, JSON.stringify(e.data.d)); } catch (x) {}
        var g = aplicar();
        try { window.dispatchEvent(new CustomEvent('fc-chaves', { detail: { gemini: g } })); } catch (x) {}
        g ? ok(g) : no(new Error('O Cofre não tem chave do Gemini.'));
      }
      window.addEventListener('message', ouvir);
      (function pedir() { /* a janelinha demora a carregar: pede de novo até responder */
        if (fim) return;
        if (w.closed || vezes++ > 60) { window.removeEventListener('message', ouvir); return no(new Error('A janela da Central foi fechada antes de mandar a chave.')); }
        try { w.postMessage({ t: 'fc-pedir-chaves' }, CENTRAL); } catch (x) {}
        setTimeout(pedir, 500);
      })();
    });
  }
  window.FCC = { chave: chave, trazer: trazer };

  /* Studio I.A. (agente-fcosta.html): botão no quadro da chave */
  function botaoAgente() {
    var f = document.getElementById('keyform');
    if (!f || document.getElementById('fcc-trazer')) return;
    var b = document.createElement('button');
    b.id = 'fcc-trazer'; b.type = 'button'; b.className = 'btn'; b.style.marginTop = '8px';
    b.textContent = 'Trazer a chave da Central';
    b.onclick = function () {
      b.disabled = true; b.textContent = 'Abrindo a Central…';
      trazer().then(function () { location.reload(); }, function (e) { var st = document.getElementById('keyst'); if (st) st.textContent = e.message; })
        .then(function () { b.disabled = false; b.textContent = 'Trazer a chave da Central'; });
    };
    f.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botaoAgente); else botaoAgente();
})();
