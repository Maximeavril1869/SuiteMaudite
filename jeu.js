/* SuiteMaudite — moteur pur. Être le premier à aligner 1 à 10 malgré les coups des autres. */
(function (root, f) { var x = f(); if (typeof module !== 'undefined' && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  var NB = [0, 9, 9, 8, 7, 7, 6, 6, 5, 4, 4];
  /* att = attaque (peut être parée) ; cible : 'c' une carte précise, 'j' un joueur */
  var SP = {
    j1: { nb: 8, s: '+1', n: 'Joker', d: 'Remplace n\'importe quel numéro' }, j2: { nb: 5, s: '+2', n: 'Double joker', d: 'Remplace deux numéros qui se suivent, jamais au départ' },
    x2: { nb: 4, s: '×2', n: 'Deux coups', d: 'Pioche 2 cartes et joue 2 fois' }, r1: { nb: 5, s: '✂', n: 'Retirer', d: 'Retire une carte au choix d\'une suite adverse', att: 1, cible: 'c' },
    r2: { nb: 4, s: '−2', n: 'Retirer 2', d: 'Retire les 2 dernières cartes d\'une suite adverse', att: 1, cible: 'j' }, v1: { nb: 5, s: '🖐', n: 'Voler', d: 'Vole une carte au choix d\'une suite adverse', att: 1, cible: 'c' },
    vd: { nb: 6, s: '🪝', n: 'Voler la dernière', d: 'Vole la dernière carte d\'une suite adverse', att: 1, cible: 'j' }, pl: { nb: 2, s: '⇄', n: 'Changer de place', d: 'Échange ta suite avec celle d\'un adversaire', att: 1, cible: 'j' },
    mn: { nb: 2, s: '🃏', n: 'Changer de main', d: 'Échange ta main avec celle d\'un adversaire', att: 1, cible: 'j' }, st: { nb: 4, s: 'STOP', n: 'Parade', d: 'Annule une attaque contre toi, hors de ton tour' } };
  function newRound(G) {
    var d = [], k, i;
    for (k = 1; k <= 10; k++) for (i = 0; i < NB[k]; i++) d.push(k);
    for (k in SP) for (i = 0; i < SP[k].nb; i++) d.push(k);
    melange(d);
    var deb = G.mem.deb == null ? rnd(G.n) : (G.mem.deb + 1) % G.n; G.mem.deb = deb;
    G.R = { phase: 'jeu', turn: deb, coups: 1, pio: d, def: [], main: G.seats.map(function () { return d.splice(0, 8); }), suite: G.seats.map(function () { return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; }), att: null };
    G.R.main.forEach(tri); debut(G);
  }
  function ordre(c) { return typeof c === 'number' ? c : 20 + Object.keys(SP).indexOf(c); }
  function tri(h) { h.sort(function (a, b) { return ordre(a) - ordre(b); }); }
  function pioche(G, p, n) { var R = G.R; while (n-- > 0) { if (!R.pio.length) { R.pio = melange(R.def); R.def = []; } if (R.pio.length) R.main[p].push(R.pio.pop()); } tri(R.main[p]); }
  function debut(G) { var R = G.R; R.coups = 1; R.phase = 'jeu'; pioche(G, R.turn, 9 - R.main[R.turn].length); }
  /* Suite : 10 cases ; 0 = vide, nombre ou 'j1' ; un double joker occupe deux cases 'j2' puis 'j2b'. */
  function trou(s) { return s.indexOf(0); }
  function pose(s, c) {      // indice où la carte se pose, ou -1
    var t = trou(s); if (t < 0) return -1;
    if (c === t + 1 || c === 'j1') return t;
    if (c === 'j2' && t > 0 && t < 9 && !s[t + 1]) return t;
    return -1;
  }
  function met(s, c) { var t = pose(s, c); s[t] = c; if (c === 'j2') s[t + 1] = 'j2b'; }
  function unites(s) { var u = []; s.forEach(function (c, i) { if (c && c !== 'j2b') u.push(i); }); return u; }
  function ote(s, i) { var c = s[i]; s[i] = 0; if (c === 'j2') s[i + 1] = 0; return c; }
  function deuxDer(s) { var u = unites(s); if (u.length < 2) return null; var b = u[u.length - 1], a = u[u.length - 2]; return a + (s[a] === 'j2' ? 2 : 1) === b ? [a, b] : null; }
  function cibles(G, p, c) {      // cibles possibles d'une attaque : [{q, i?}]
    var R = G.R, o = [];
    G.seats.forEach(function (x, q) {
      if (q === p) return; var s = R.suite[q], u = unites(s);
      if (c === 'r1' || c === 'v1') u.forEach(function (i) { o.push({ q: q, i: i }); });
      else if (c === 'r2') { if (deuxDer(s)) o.push({ q: q }); }
      else if (c === 'vd') { if (u.length) o.push({ q: q }); }
      else if (c === 'pl') { if (u.length || unites(R.suite[p]).length) o.push({ q: q }); }
      else if (c === 'mn') o.push({ q: q });
    });
    return o;
  }
  function jouable(G, p, c) { if (c === 'st') return false; if (c === 'x2') return true; if (SP[c] && SP[c].att) return cibles(G, p, c).length > 0; return pose(G.R.suite[p], c) >= 0; }
  function attend(G) { var R = G.R; return R.phase === 'over' ? [] : R.phase === 'parade' ? [R.att.q] : [R.turn]; }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function coup(G) {
    var R = G.R, w = serie(G.n).filter(function (p) { return trou(R.suite[p]) < 0; });
    if (w.length) {
      var g = G.totals.map(function (t, p) { return w.indexOf(p) >= 0 ? 1 : 0; }); G.rounds.push(g); G.totals = G.totals.map(function (t, p) { return t + g[p]; });
      R.phase = 'over'; R.gagnant = w; G.over = Math.max.apply(null, G.totals) >= G.opt.manches; return;
    }
    R.phase = 'jeu'; if (--R.coups <= 0) { R.turn = (R.turn + 1) % G.n; debut(G); }
  }
  function resout(G) {
    var R = G.R, a = R.att, s = R.suite[a.q], p = a.p, c, z, qui = nom(G, p), sur = nom(G, a.q);
    R.att = null;
    function prend(c) { if (pose(R.suite[p], c) >= 0) { met(R.suite[p], c); return ' et la pose'; } R.main[p].push(c); tri(R.main[p]); return ''; }
    if (a.c === 'r1') { c = ote(s, a.i); R.def.push(c); G.note = qui + ' retire une carte à ' + sur + '.'; }
    if (a.c === 'r2') { deuxDer(s).reverse().forEach(function (i) { R.def.push(ote(s, i)); }); G.note = qui + ' retire 2 cartes à ' + sur + '.'; }
    if (a.c === 'v1') { c = ote(s, a.i); G.note = qui + ' vole une carte à ' + sur + prend(c) + '.'; }
    if (a.c === 'vd') { z = unites(s); c = ote(s, z[z.length - 1]); G.note = qui + ' vole la dernière carte de ' + sur + prend(c) + '.'; }
    if (a.c === 'pl') { z = R.suite[p]; R.suite[p] = s; R.suite[a.q] = z; G.note = qui + ' prend la place de ' + sur + '.'; }
    if (a.c === 'mn') { z = R.main[p]; R.main[p] = R.main[a.q]; R.main[a.q] = z; G.note = qui + ' échange sa main avec ' + sur + '.'; }
    coup(G);
  }
  function act(G, p, a) {
    var R = G.R, h = R.main[p], c;
    if (!a) return false;
    if (R.phase === 'parade') {
      if (a.t === 'pare') { h.splice(h.indexOf('st'), 1); R.def.push('st'); pioche(G, p, 1); G.note = nom(G, p) + ' pare l\'attaque de ' + nom(G, R.att.p) + ' !'; R.att = null; coup(G); return true; }
      if (a.t === 'subit') { resout(G); return true; } return false;
    }
    c = a.c; if (h.indexOf(c) < 0) return false;
    if (a.t === 'jette') { h.splice(h.indexOf(c), 1); R.def.push(c); G.note = nom(G, p) + ' défausse une carte.'; coup(G); return true; }
    if (a.t !== 'joue' || !jouable(G, p, c)) return false;
    if (SP[c] && SP[c].att) {
      if (!cibles(G, p, c).some(function (x) { return x.q === a.q && (x.i == null || x.i === a.i); })) return false;
      h.splice(h.indexOf(c), 1); R.def.push(c); R.att = { p: p, q: a.q, c: c, i: a.i };
      if (R.main[a.q].indexOf('st') >= 0) { R.phase = 'parade'; G.note = nom(G, p) + ' attaque ' + nom(G, a.q) + ' : ' + SP[c].n + '.'; } else resout(G);
      return true;
    }
    h.splice(h.indexOf(c), 1);
    if (c === 'x2') { R.def.push(c); pioche(G, p, 2); R.coups += 2; G.note = nom(G, p) + ' joue deux coups.'; } else { met(R.suite[p], c); G.note = nom(G, p) + ' avance sa suite.'; }
    coup(G); return true;
  }
  function avance(s) { var t = trou(s); return (t < 0 ? 10 : t) + unites(s).length * .15; }
  /* Niveau fort : les 5 meilleurs coups sont essayés sur des mains adverses et une pioche tirées au sort. */
  function bot(G, p) {
    var R = G.R; if (G.seats[p].bot < 3 || R.phase === 'parade') return simple(G, p);
    var l = simple(G, p, true).slice(0, 5), pts = l.map(function () { return 0; }), base = JSON.stringify(G), pool = R.pio.slice(), i;
    if (l.length < 2 || l[0].v > 18) return l[0].a;
    R.main.forEach(function (h, q) { if (q !== p) pool = pool.concat(h); });
    for (i = 0; i < (G.n > 4 ? 10 : 40); i++) {
      var d = melange(pool.slice()), mains = R.main.map(function (h, q) { return q === p ? h : d.splice(0, h.length); });
      l.forEach(function (x, k) {
        var g = JSON.parse(base), n = 0, q; g.R.main = mains.map(function (h) { return h.slice(); }); g.R.pio = d.slice(); g.seats.forEach(function (z) { z.bot = 2; });
        act(g, p, x.a); while (g.R.phase !== 'over' && n++ < 45) { q = attend(g)[0]; act(g, q, simple(g, q)); }
        if (g.R.phase === 'over') pts[k] += g.R.gagnant.indexOf(p) >= 0 ? 1 : 0;
        else { var av = g.R.suite.map(function (s) { return Math.pow(1.6, avance(s)); }); pts[k] += av[p] / av.reduce(function (a, b) { return a + b; }, 0); }
      });
    }
    return l[pts.indexOf(Math.max.apply(null, pts))].a;
  }
  function simple(G, p, liste) {
    var R = G.R, niv = G.seats[p].bot, h = R.main[p], s = R.suite[p], me = avance(s), tout = [];
    if (R.phase === 'parade') return { t: R.att.c === 'mn' && niv > 1 && Math.random() < .5 ? 'subit' : R.att.c === 'pl' && avance(R.suite[R.att.p]) > me ? 'subit' : 'pare' };
    var best = null, bs = -99;
    function essaie(a, v) { v += Math.random() * (niv === 1 ? 4.5 : niv === 2 ? .5 : .2); tout.push({ a: a, v: v }); if (v > bs) { bs = v; best = a; } }
    h.forEach(function (c, k) {
      if (h.indexOf(c) !== k) return;
      if (typeof c === 'number' && jouable(G, p, c)) essaie({ t: 'joue', c: c }, 6 + (trou(s) === 9 ? 20 : 0));
      else if (c === 'j1' && jouable(G, p, c)) essaie({ t: 'joue', c: c }, 4 + (trou(s) >= 6 ? 1.5 : 0) + (trou(s) === 9 ? 20 : 0));
      else if (c === 'j2' && jouable(G, p, c)) essaie({ t: 'joue', c: c }, 5.6 + (trou(s) === 8 ? 20 : 0));
      else if (c === 'x2') essaie({ t: 'joue', c: c }, 6.5);
      else if (SP[c] && SP[c].att) cibles(G, p, c).forEach(function (x) {
        var a = avance(R.suite[x.q]), v = (a > 7 ? a * .75 + 2.5 : a > 5 ? a * .6 : a * .22) * (G.n > 3 && Math.random() > 1.5 / (G.n - 1) ? .15 : 1);      // à plusieurs, chacun laisse souvent les autres attaquer
        if (c === 'r1') v += (x.i === 0 ? .6 : 0) + (10 - x.i) * .05;
        if (c === 'v1') v += .3 + (R.suite[x.q][x.i] === trou(s) + 1 || R.suite[x.q][x.i] === 'j1' ? 2 : 0);
        if (c === 'vd') v += .4; if (c === 'pl') v = (a - me) * 1.7; if (c === 'mn') v = 1.9 - h.filter(function (y) { return typeof y === 'number' ? y > trou(s) : 1; }).length * .4;
        essaie({ t: 'joue', c: c, q: x.q, i: x.i }, v); });
      var g = typeof c === 'number' ? (c <= trou(s) && s[c - 1] ? 1.6 : 1 - Math.abs(c - trou(s)) * .05) : c === 'mn' ? .8 : -4;
      if (typeof c === 'number' && h.indexOf(c) !== h.lastIndexOf(c)) g += .7;
      essaie({ t: 'jette', c: c }, g);
    });
    return liste ? tout.sort(function (a, b) { return b.v - a.v; }) : best;
  }
  return { id: 'suitemaudite', nom: 'SuiteMaudite', format: 1, SP: SP, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 1; },
    texteSolo: '2 à 6 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux',
    options: [{ k: 'manches', titre: 'Manches gagnantes', choix: [[1, '1'], [2, '2'], [3, '3']], def: 1 }], delai: function () { return 1300; },
    newRound: newRound, attend: attend, act: act, bot: bot, cibles: cibles, jouable: jouable,
    winners: function (G) { var m = Math.max.apply(null, G.totals); return serie(G.n).filter(function (p) { return G.totals[p] === m; }); } };
});
