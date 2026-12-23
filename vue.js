/* SuiteMaudite — affichage. */
(function () {
  'use strict';
  var J = window.Jeu, SP = J.SP;
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(c, x, at) {
    var sp = SP[c], t = at ? 'button' : 'div';
    return '<' + t + ' class="c ' + (sp ? (sp.att ? 'att' : c === 'st' ? 'stop' : 'aide') : 'num') + ' ' + (x || '') + '"' + (at || '') + '>' + (sp ? '<span class="sy' + (sp.s.length > 2 ? ' long' : '') + '">' + sp.s + '</span><span class="p">' + sp.n + '</span>' : c) + '</' + t + '>';
  }
  function suite(s, cib, sel) {
    return '<div class="suite">' + s.map(function (c, i) {
      var can = cib && cib.some(function (x) { return x.i === i; });
      return '<' + (can ? 'button' : 'div') + ' class="case' + (c ? (SP[c] || c === 'j2b' ? ' jk' : ' ok') : '') + (can ? ' can' : '') + '"' + (can ? sel(i) : '') + '>' + (i + 1) + '</' + (can ? 'button' : 'div') + '>'; }).join('') + '</div>';
  }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, o = '', mine = '', ac = '', msg, tour = R.phase === 'jeu' && c.actif, cb = tour && S.c && SP[S.c] && SP[S.c].att ? J.cibles(G, me, S.c) : [];
    G.seats.forEach(function (s, p) {
      if (p === me) return;
      var z = cb.filter(function (x) { return x.q === p; }), entier = z.length && z[0].i == null;
      o += '<div class="opp large' + (R.turn === p ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + (G.opt.manches > 1 ? G.totals[p] + ' manche' + (G.totals[p] > 1 ? 's' : '') : R.main[p].length + ' cartes') + '</em></div>' +
        suite(R.suite[p], z, function (i) { return A({ t: 'joue', c: S.c, q: p, i: i }); }) + (entier ? '<button class="btn sun vise"' + A({ t: 'joue', c: S.c, q: p }) + '>Viser ' + c.nom(p) + '</button>' : '') + '</div>';
    });
    if (R.phase === 'over') msg = 'Manche terminée';
    else if (R.phase === 'parade') msg = c.actif ? c.nom(R.att.p) + ' t\'attaque : ' + SP[R.att.c].n.toLowerCase() + ' !' : c.nom(R.att.q) + ' peut parer…';
    else if (!c.actif) msg = 'Au tour de ' + c.nom(R.turn) + '…';
    else if (S.c && SP[S.c]) msg = SP[S.c].n + ' : ' + SP[S.c].d.toLowerCase();
    else msg = R.coups > 1 ? 'Encore ' + R.coups + ' coups à jouer' : 'Joue ou défausse une carte';
    if (me >= 0) {
      mine = '<div class="maSuite"><div class="titreMain">Ta suite</div>' + suite(R.suite[me]) + '</div><div class="main">' + R.main[me].map(function (x, i) {
        var ok = tour && J.jouable(G, me, x); return carte(x, (ok ? 'can ' : '') + (tour && !ok ? 'non ' : '') + (S.k === i ? 'on' : ''), tour ? Se(i + ':' + x) : ''); }).join('') + '</div>';
      if (c.actif && R.phase === 'parade') ac = '<button class="btn sun"' + A({ t: 'pare' }) + '>Jouer STOP</button><button class="btn ghost"' + A({ t: 'subit' }) + '>Laisser faire</button>';
      if (tour && S.c != null) {
        var ok = J.jouable(G, me, S.c), at = SP[S.c] && SP[S.c].att;
        ac = (at ? (ok ? '<button class="btn sun" disabled>Touche ta cible en haut</button>' : '') : ok ? '<button class="btn sun"' + A({ t: 'joue', c: S.c }) + '>Jouer</button>' : '') + '<button class="btn ghost"' + A({ t: 'jette', c: S.c }) + '>Défausser</button>';
      }
    }
    return { sous: 'Premier à 1 → 10', opps: o, table: '', msg: msg, mine: mine, actions: ac };
  }
  window.Vue = { rend: rend, sel: function (S, s) { var k = +s.split(':')[0], v = s.split(':')[1]; if (S.k === k) { S.k = S.c = null; return; } S.k = k; S.c = isNaN(+v) ? v : +v; },
    hero: function () { return [1, 2, 3, 'j1', 'v1'].map(function (x) { return carte(x); }).join(''); },
    regles: '<h4>But</h4><p>Être le premier à compléter devant soi la suite de 1 à 10, dans l\'ordre.</p><h4>À ton tour</h4><p>Tu pioches une carte, puis tu en joues une : le prochain numéro de ta suite ou une carte spéciale. Tu peux aussi défausser. Si on t\'a retiré une carte, il faut d\'abord reboucher le trou.</p><h4>Cartes spéciales</h4><ul>' +
      Object.keys(SP).map(function (k) { return '<li><b>' + SP[k].s + ' ' + SP[k].n + '</b> (' + SP[k].nb + ') : ' + SP[k].d.toLowerCase() + '.</li>'; }).join('') + '</ul><p>Une carte volée se pose tout de suite si elle convient à ta suite, sinon elle va dans ta main et tu ne pioches pas au tour suivant.</p>' };
})();
