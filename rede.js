// Salas por código usando o Firebase Realtime Database (mesma estrutura do Desenha Aí!).
//   salas/CODIGO/host       {uid, criado, online}      quem está tocando a sala
//   salas/CODIGO/inbox      pedidos dos jogadores
//   salas/CODIGO/views/UID  o que cada jogador vê (s = estado, ev = avisos, r = resposta de entrada)
//   salas/CODIGO/presenca   quem está conectado
// Se o dono sumir no meio do jogo, outro celular continua em CODIGO2, CODIGO3... sem ninguém digitar nada.
(function (G) {
  'use strict';
  const PULSO = 5000, MORTO = 22000;
  const par = new URLSearchParams(location.search);
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const mock = local && par.get('mock');
  const ACEL = mock ? +(par.get('acel') || 1) : 1;

  let pronto = null;
  function banco() {
    if (pronto) return pronto;
    pronto = mock ? G.mockDB(mock) : new Promise((ok, nao) => {
      const fb = G.firebase, cfg = G.FIREBASE_CONFIG;
      if (!fb) return nao(new Error('Sem internet para abrir a sala. Confira a conexão.'));
      const app = fb.apps.length ? fb.app() : fb.initializeApp(cfg), auth = fb.auth(app), db = fb.database(app);
      const P = fb.auth.Auth.Persistence;
      // ?aba=1 trata a aba como outra pessoa (para testar no mesmo computador)
      auth.setPersistence(par.has('aba') ? P.SESSION : P.LOCAL).catch(() => { })
        .then(() => new Promise((r) => { const u = auth.onAuthStateChanged((x) => { u(); r(x); }); }))
        .then((u) => u || auth.signInAnonymously().then((c) => c.user))
        .then((u) => {
          const ref = (p) => db.ref(p), w = (p) => (e) => console.warn('[sala]', p, e && e.message);
          ok({
            uid: u.uid, TS: fb.database.ServerValue.TIMESTAMP,
            set: (p, v) => ref(p).set(v), update: (p, v) => ref(p).update(v), push: (p, v) => ref(p).push(v), remove: (p) => ref(p).remove(),
            get: (p) => ref(p).get().then((s) => s.val()),
            onValue(p, cb) { const r = ref(p), h = r.on('value', (s) => cb(s.val()), w(p)); return () => r.off('value', h); },
            onChildAdded(p, cb) { const r = ref(p), h = r.on('child_added', (s) => cb(s.key, s.val()), w(p)); return () => r.off('child_added', h); },
            onChildRemoved(p, cb) { const r = ref(p), h = r.on('child_removed', (s) => cb(s.key), w(p)); return () => r.off('child_removed', h); },
            onDisconnectRemove: (p) => ref(p).onDisconnect().remove(), onDisconnectUpdate: (p, v) => ref(p).onDisconnect().update(v), cancelOnDisconnect: (p) => ref(p).onDisconnect().cancel(),
            onConnected(cb) { const r = ref('.info/connected'), h = r.on('value', (s) => cb(s.val() === true)); return () => r.off('value', h); },
          });
        }).catch((e) => { pronto = null; nao(new Error('Não consegui conectar: ' + (e && e.message || 'erro'))); });
    });
    return pronto;
  }
  const limpa = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  const novoCodigo = () => { const A = 'ABCDEFGHJKMNPQRTUVWXYZ', N = '23456789'; const r = (x) => x[Math.floor(Math.random() * x.length)]; return r(A) + r(A) + r(A) + r(N); };
  const sufixo = (cod, g) => g <= 1 ? cod : cod + g;

  // Sala de treino: tudo neste celular, sem internet
  function treino(o) {
    const c = { uid: 'eu', codigo: '', treino: true };
    const s = new G.Sala({ n: o.n, dono: 'eu', tempo: ACEL, out: (u, v) => setTimeout(() => { if (!c.fim) o.visao(v); }), aviso: (u, e) => setTimeout(() => { if (!c.fim) o.aviso(e); }) });
    s.entra('eu', o.nome, o.av); s.comeca(); s.inicia();
    c.acao = (b) => s.acao('eu', b); c.sair = () => { c.fim = true; s.para(); }; c._sala = s;
    return Promise.resolve(c);
  }

  // o: {codigo?, n?, nome, av, visao, aviso, status}
  async function online(o) {
    const db = await banco();
    const c = { uid: db.uid, codigo: '', fim: false };
    let passou = false, g = 1, unsub = [], sala = null, ult = null, conectado = true, pulsoEm = Date.now(), dono = null, presNo = null, checa = null, ocupado = false;
    const no = () => 'salas/' + sufixo(c.codigo, g);
    const solta = () => { unsub.forEach((u) => { try { u(); } catch { } }); unsub = []; };

    // ------------------------------------------------ tocando a sala
    function hospeda(volta) {
      solta(); const base = no(), fila = {}; let marcado = false;
      const joga = (p, v) => { fila[p] = v; if (!marcado) { marcado = true; Promise.resolve().then(() => { marcado = false; const u = Object.assign({}, fila); Object.keys(fila).forEach((k) => delete fila[k]); db.update(base + '/views', u).catch((e) => console.warn('[sala] envio', e && e.message)); }); } };
      sala = new G.Sala({
        n: volta ? volta.n : o.n, codigo: c.codigo, dono: volta ? (volta.lug[volta.chefe] || {}).uid : db.uid, volta, tempo: ACEL,
        out: (u, v) => { if (u === db.uid) { ult = v; setTimeout(() => { if (!c.fim) o.visao(v); }); } else joga(u + '/s', JSON.stringify(v)); },
        aviso: (u, e) => { if (u === db.uid) setTimeout(() => { if (!c.fim) o.aviso(e); }); else joga(u + '/ev/z' + (e.k % 10), JSON.stringify({ d: e, n: Date.now() })); },
      });
      c._sala = sala;
      const minha = sala;
      unsub.push(db.onChildAdded(base + '/presenca', (u) => minha.presenca(u, true)), db.onChildRemoved(base + '/presenca', (u) => minha.presenca(u, false)));
      unsub.push(db.onChildAdded(base + '/inbox', (k, m) => {
        db.remove(base + '/inbox/' + k);
        if (!m || !m.uid) return; let b; try { b = JSON.parse(m.corpo || '{}'); } catch { return; }
        if (!b || b.jogo !== 'truco') return;
        if (m.tipo === 'join') { const r = minha.entra(m.uid, b.nome, b.av); joga(m.uid + '/r', JSON.stringify({ req: m.req, r })); }
        else if (m.tipo === 'action') minha.acao(m.uid, b);
      }));
      unsub.push(db.onConnected((on) => {
        conectado = on; o.status(on ? '' : 'Sem internet. Tentando voltar...');
        if (on) { db.onDisconnectUpdate(base + '/host', { online: false }); db.update(base + '/host', { online: true }).catch(() => { }); minha.manda(); }
      }));
      // alguém assumiu enquanto este celular estava dormindo? vira jogador comum
      const prox = 'salas/' + sufixo(c.codigo, g + 1) + '/host';
      unsub.push(db.onValue(prox, (h) => { if (h && h.uid !== db.uid && !c.fim) { g++; minha.para(); sala = c._sala = null; segueDono(true); } }));
      let antes = Date.now();
      const pulsa = () => { const t = Date.now(), dormiu = t - antes > MORTO * ACEL; antes = t; if (dormiu) minha.manda(); const u = {}; minha.lug.forEach((l) => { if (l && l.uid && l.uid !== db.uid) u[l.uid + '/ev/hb'] = JSON.stringify({ n: t }); }); if (Object.keys(u).length) db.update(base + '/views', u).catch(() => { }); };
      const iv = setInterval(pulsa, PULSO * ACEL); unsub.push(() => clearInterval(iv));
      minha.inicia();
    }

    // ------------------------------------------------ jogando na sala de outro
    function segueDono(entrar) {
      solta(); const base = no(), eu = base + '/views/' + db.uid, vistos = {}; let primeira = true;
      pulsoEm = Date.now(); dono = undefined; passou = false;
      unsub.push(db.onValue(base + '/host', (h) => { dono = h; if (h && h.online !== false) pulsoEm = Date.now(); }));
      unsub.push(db.onValue(eu + '/s', (s) => { if (!s) return; pulsoEm = Date.now(); let v; try { v = JSON.parse(s); } catch { return; } ult = v; o.status(''); o.visao(v); }));
      unsub.push(db.onValue(eu + '/ev', (ev) => {
        const novos = [];
        for (const k in ev || {}) if (ev[k] !== vistos[k]) { vistos[k] = ev[k]; if (k === 'hb') pulsoEm = Date.now(); else if (!primeira) try { novos.push(JSON.parse(ev[k]).d); } catch { } }
        primeira = false; novos.sort((a, b) => a.k - b.k).forEach((e) => { if (e.t === 'passa') passou = true; else o.aviso(e); });
      }));
      const pres = () => { presNo = base + '/presenca/' + db.uid; db.onDisconnectRemove(presNo); db.set(presNo, true); };
      unsub.push(db.onValue(base + '/presenca/' + db.uid, (x) => { if (x === null && conectado && presNo && !c.fim) db.set(presNo, true); }));   // recarregou rápido demais
      unsub.push(db.onConnected((on) => { conectado = on; if (on) { pulsoEm = Date.now(); pres(); } else o.status('Sem internet. Tentando voltar...'); }));
      if (entrar) pede('join', { nome: o.nome, av: o.av });
      let ant = Date.now();
      checa = setInterval(() => {
        const t = Date.now(); if (t - ant > 6000 * Math.max(ACEL, .2)) pulsoEm = Math.max(pulsoEm, t - MORTO * ACEL / 2);   // este celular é que estava dormindo
        ant = t; vigia();
      }, 1000 * Math.max(ACEL, .2));
      const iv = checa; unsub.push(() => clearInterval(iv));
      const prox = 'salas/' + sufixo(c.codigo, g + 1) + '/host';
      unsub.push(db.onValue(prox, (h) => { if (h && !c.fim) { if (h.uid === db.uid) return; g++; segueDono(true); } }));
    }
    // o dono parou de dar sinal: a primeira cadeira humana ainda online herda a sala
    async function vigia() {
      if (!conectado || ocupado || c.fim || sala || !ult) return;
      const lim = MORTO * ACEL, q = passou ? lim : Date.now() - pulsoEm;
      if (q > lim * .5) o.status(ult.fase === 'lobby' ? 'Quem criou a sala saiu do app. Esperando voltar...' : 'A mesa travou. Passando para outro celular...');
      if (ult.fase === 'lobby' && !passou) return;
      const fila = ult.lug.filter((l) => l && l.uid && !l.off && l.uid !== (dono && dono.uid)).map((l) => l.uid);
      let pos = fila.indexOf(db.uid); if (pos < 0) pos = fila.length;
      if (q < lim + pos * 6000 * ACEL) return;
      ocupado = true;
      try {
        const prox = 'salas/' + sufixo(c.codigo, g + 1) + '/host', h = await db.get(prox).catch(() => null);
        if (h) { if (h.uid !== db.uid) return; } else await db.set(prox, { uid: db.uid, criado: db.TS, online: true });
        const velho = dono && dono.uid; g++;
        const v = JSON.parse(JSON.stringify(ult));
        hospeda(v); sala.presenca(db.uid, true); if (velho) sala.presenca(velho, false);
        o.status('');
      } catch (e) { console.warn('[sala] herança', e && e.message); pulsoEm = Date.now(); } finally { ocupado = false; }
    }
    function pede(tipo, b) {
      b.jogo = 'truco'; const m = { uid: db.uid, tipo, corpo: JSON.stringify(b) };
      if (tipo === 'join') m.req = Math.random().toString(36).slice(2, 10);
      db.push(no() + '/inbox', m).catch((e) => console.warn('[sala]', e && e.message)); return m.req;
    }

    c.acao = (b) => { if (sala) sala.acao(db.uid, b); else pede('action', b); };
    c.sair = () => {
      if (c.fim) return; c.fim = true;
      if (sala) {
        const outros = sala.lug.some((l) => l && l.uid && l.uid !== db.uid && !l.caiu);
        sala.sai(db.uid); if (outros) sala.aviso({ t: 'passa' }); sala.para(); const base = no();
        setTimeout(() => { solta(); if (outros) db.update(base + '/host', { online: false }); else db.remove(base).catch(() => { }); }, 300);
      } else { pede('action', { a: 'sai' }); const p = presNo; solta(); if (p) { db.cancelOnDisconnect(p); db.remove(p); } }
    };
    c._mata = () => { c.fim = true; if (sala) sala.para(); solta(); };     // só para teste: some sem avisar

    if (!o.codigo) {
      for (let i = 0; i < 25; i++) {
        const k = novoCodigo();
        try {
          if (await db.get('salas/' + k + '/host').catch(() => null)) continue;
          await db.set('salas/' + k + '/host', { uid: db.uid, criado: db.TS, online: true }); c.codigo = k; break;
        } catch (e) { c.err = e; }
      }
      if (!c.codigo) throw new Error('Não consegui criar a sala. Tente de novo.');
      hospeda(null); sala.entra(db.uid, o.nome, o.av);
      return c;
    }
    c.codigo = limpa(o.codigo);
    let h = await db.get(no() + '/host').catch(() => null);
    if (!h) throw new Error('Sala ' + c.codigo + ' não encontrada. Confira o código.');
    for (; g < 9; g++) { const x = await db.get('salas/' + sufixo(c.codigo, g + 1) + '/host').catch(() => null); if (!x) break; h = x; }
    if (h.uid === db.uid) {                             // recarregou a página sendo o dono
      const sv = G.lembra('volta'); let v = null; try { v = JSON.parse(sv); } catch { }
      if (v && v.cod === c.codigo) { hospeda(v); sala.presenca(db.uid, true); sala.entra(db.uid, o.nome, o.av); return c; }
      { o.n = v && v.n || 4; hospeda(null); sala.entra(db.uid, o.nome, o.av); return c; }
    }
    // espera a resposta; se o dono estiver no WhatsApp mandando o código, continua esperando
    segueDono(false);
    const req = pede('join', { nome: o.nome, av: o.av });
    await new Promise((ok, nao) => {
      const eu = no() + '/views/' + db.uid + '/r', t0 = Date.now(); let u = null;
      const iv = setInterval(() => {
        const q = Date.now() - t0;
        if (q > 6000) o.status('Esperando quem criou a sala voltar para o jogo...');
        if (o.cancelado && o.cancelado() || q > 180000) { fim(); c._mata(); nao(new Error('A sala ' + c.codigo + ' não respondeu. Quem criou está com o jogo aberto?')); }
      }, 400);
      const fim = () => { clearInterval(iv); if (u) u(); o.status(''); };
      u = db.onValue(eu, (s) => { if (!s) return; let r; try { r = JSON.parse(s); } catch { return; } if (r.req !== req) return; fim(); if (r.r.erro) { c._mata(); nao(new Error(r.r.erro)); } else ok(); });
    });
    return c;
  }
  G.Rede = { online, treino, limpa, aquece: () => banco().catch(() => { }) };
})(window);
