// A sala: cadeiras, turnos, pausas e robôs. Roda no celular de quem criou (ou herdou) a sala.
// Cada jogador só recebe a própria mão.
(function (G) {
  'use strict';
  const FRASES = ['Truco, ladrão!', 'Desce, pangaré!', 'Cadê o zap?', 'Vai amarelar?', 'Chora não, bebê', 'Tem café no bule!', 'Garçom, mais uma!', 'Confia, parceiro', 'Essa foi na sorte', 'Tô só esquentando', 'Joga logo, uai!', 'Respeita a mesa!'];
  const ITENS = ['tomate', 'cerveja', 'coxinha', 'lenco'];
  const VEZ = 40000, RESP = 30000, SUMIU = 12000;

  class Sala {
    // out(uid, visao), aviso(uid|null, evento)
    constructor(o) {
      this.o = o; this.t = o.tempo || 1;            // t < 1 acelera nos testes
      this.n = o.n; this.codigo = o.codigo || ''; this.dono = o.dono; this.fase = 'lobby';
      this.lug = Array.from({ length: o.n }, () => null); this.j = null; this.timers = {}; this.prazo = 0; this.seqAv = 0;
      if (o.volta) this.restaura(o.volta);
    }
    restaura(v) {                                    // herdou a sala: placar continua e a mão é dada de novo (no fim da partida, começa outra)
      this.lug = v.lug.map((l) => l && Object.assign({}, l, { caiu: l.bot ? 0 : this.agora() })); this.fase = v.fase === 'lobby' ? 'lobby' : 'jogo';
      if (this.fase === 'jogo') { this.j = new G.Jogo(this.n, { pts: v.fase === 'fim' ? [0, 0] : v.pts.slice(), partidas: v.partidas.slice(), dono: (v.dono + this.n - 1) % this.n }); }
    }
    agora() { return Date.now(); }
    inicia() { if (this.fase === 'jogo' && this.j.fase === 'pronto') { this.j.novaMao(); } this.anda(); this.tick = setInterval(() => this.confere(), 1000); }
    para() { clearInterval(this.tick); Object.values(this.timers).forEach(clearTimeout); this.timers = {}; this.morta = true; }
    timer(k, ms, f) { clearTimeout(this.timers[k]); this.timers[k] = setTimeout(() => { delete this.timers[k]; if (!this.morta) f(); }, ms * this.t); }
    seat(uid) { return this.lug.findIndex((l) => l && l.uid === uid); }
    nomeLivre(nome, s) { let x = nome, k = 2; while (this.lug.some((l, i) => l && i !== s && l.nome === x)) x = nome + ' ' + (k++); return x; }
    avLivre() { const u = this.lug.map((l) => l && l.av); const a = G.AV.LISTA.filter((x) => !u.includes(x)); return a[Math.floor(Math.random() * a.length)]; }

    entra(uid, nome, av) {
      nome = String(nome || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 12) || 'Sem nome';
      if (!G.AV.A[av]) av = 'ze';
      let s = this.seat(uid);
      if (s < 0) {
        s = this.lug.findIndex((l) => !l); if (s < 0) s = this.lug.findIndex((l) => l && l.bot && !l.uid);
        if (s < 0) return { erro: 'A mesa já está cheia' };
        this.lug[s] = { uid, nome: this.nomeLivre(nome, s), av, bot: false, caiu: 0 };
        this.aviso({ t: 'entrou', s, nome: this.lug[s].nome });
      } else Object.assign(this.lug[s], { nome: this.nomeLivre(nome, s), av, caiu: 0, aus: false });
      this.anda(); return { ok: 1, s };
    }
    presenca(uid, on) {
      const s = this.seat(uid); if (s < 0) return;
      const l = this.lug[s];
      if (on) { if (l.caiu || l.aus) { l.caiu = 0; l.aus = false; this.anda(); } }
      else if (!l.caiu) { l.caiu = this.agora(); this.manda(); }
    }
    sai(uid) {
      const s = this.seat(uid); if (s < 0) return;
      const nome = this.lug[s].nome;
      if (this.fase === 'lobby') this.lug[s] = null; else this.lug[s] = this.robo();
      this.aviso({ t: 'saiu', s, nome });
      if (uid === this.dono) { const h = this.lug.find((l) => l && l.uid); this.dono = h ? h.uid : null; }
      this.anda();
    }
    robo() { const av = this.avLivre(); return { uid: null, nome: G.AV.A[av].curto || G.AV.A[av].nome, av, bot: true, caiu: 0 }; }
    auto(s) { const l = this.lug[s]; return !l || l.bot || !!l.aus || (l.caiu && this.agora() - l.caiu > SUMIU * this.t); }
    confere() {                                       // alguém caiu e passou do tempo? o robô assume
      const k = this.lug.map((l, i) => this.auto(i)).join(); if (k !== this.kAuto) { this.kAuto = k; this.anda(); }
    }

    acao(uid, b) {
      const s = this.seat(uid); if (s < 0 || !b) return;
      const l = this.lug[s]; if (l.aus || l.caiu) { l.aus = false; l.caiu = 0; this.anda(); }
      if (b.a === 'oi') return;
      const j = this.j;
      if (b.a === 'frase' && FRASES[b.i]) { if (this.calma(s)) this.aviso({ t: 'frase', s, i: b.i | 0 }); return; }
      if (b.a === 'item' && ITENS.includes(b.q) && this.lug[b.p] && b.p !== s) { if (this.calma(s)) this.aviso({ t: 'item', s, q: b.q, p: b.p | 0 }); return; }
      if (b.a === 'sai') return this.sai(uid);
      if (this.fase === 'lobby') {
        if (b.a === 'senta' && b.s >= 0 && b.s < this.n) { const x = this.lug[b.s]; if (!x || x.bot) { this.lug[b.s] = l; this.lug[s] = x || null; } this.anda(); }
        if (b.a === 'comeca' && uid === this.dono) this.comeca();
        return;
      }
      if (b.a === 'denovo' && j.fase === 'fim') { j.novaPartida(); this.anda(); return; }
      // "m" = número da mão/jogada: ignora toque atrasado
      if (b.m !== this.marca()) { this.manda(); return; }
      let r = null;
      if (b.a === 'joga') r = j.joga(s, b.i | 0, !!b.cob);
      else if (b.a === 'truco') r = j.truco(s);
      else if (b.a === 'resp') r = j.responde(s, b.r);
      else if (b.a === 'onze') r = j.onzeResp(s, !!b.joga);
      if (r) this.anda();
    }
    calma(s) { const l = this.lug[s], t = this.agora(); if (t - (l.fala || 0) < 900 * this.t) return false; l.fala = t; return true; }
    comeca() {
      for (let i = 0; i < this.n; i++) if (!this.lug[i]) this.lug[i] = this.robo();
      this.fase = 'jogo'; this.j = new G.Jogo(this.n); this.j.novaMao(); this.anda();
    }
    marca() { const j = this.j; return j && j.vazas ? [this.partida || 0, j.dono, j.pts[0], j.pts[1], j.vazas.length, j.mesa.length, j.fase, j.pedido ? j.pedido.v : 0].join('.') : 'lobby'; }

    // Depois de qualquer mudança: avisa, agenda o próximo passo e manda as visões
    anda() {
      if (this.morta) return;
      ['passo', 'limite', 'robo'].forEach((k) => { clearTimeout(this.timers[k]); delete this.timers[k]; });
      this.prazo = 0; this.pensa = null;
      this.kAuto = this.lug.map((l, i) => this.auto(i)).join();
      const j = this.j;
      if (j && this.fase === 'jogo') {
        const ev = j.ev.splice(0); ev.forEach((e) => this.aviso(e));
        const f = j.fase;
        if (f === 'vazaFim') this.timer('passo', 1900, () => { j.segue(); this.anda(); });
        else if (f === 'maoFim') this.timer('passo', 3200, () => { j.novaMao(); this.anda(); });
        else if (f === 'joga') this.espera([j.vez], VEZ, ev.some((e) => e.t === 'dar') ? 1500 : 900, (s) => { const a = G.Robo.joga(j, s); return a.a === 'truco' ? j.truco(s) : j.joga(s, a.i); });
        else if (f === 'pedido') this.espera(this.doTime(1 - j.pedido.s % 2), RESP, 1900, (s) => j.responde(s, G.Robo.responde(j, s)));
        else if (f === 'onze') this.espera(this.doTime(j.onze), RESP, 2400, (s) => j.onzeResp(s, G.Robo.onze(j, s)));
      }
      this.manda();
    }
    doTime(t) { return this.lug.map((_, i) => i).filter((i) => i % 2 === t); }
    espera(quem, limite, pausa, f) {
      const gente = quem.filter((s) => !this.auto(s));
      const fez = (s) => { if (f(s)) this.anda(); };
      if (!gente.length) { this.timer('robo', pausa + Math.random() * 900, () => fez(quem[0])); return; }
      this.prazo = this.agora() + limite * this.t;
      this.timer('limite', limite, () => { gente.forEach((s) => { this.lug[s].aus = true; }); this.aviso({ t: 'demorou', s: gente[0] }); fez(gente[0]); });
    }

    visao(s) {
      const j = this.j, v = { jogo: 'truco', cod: this.codigo, n: this.n, eu: s, fase: this.fase, chefe: this.seat(this.dono), m: this.marca(),
        lug: this.lug.map((l, i) => l && { uid: l.uid, nome: l.nome, av: l.av, bot: l.bot, off: !!l.caiu, aus: !!l.aus, auto: !!this.auto(i) }) };
      if (!j) return v;
      Object.assign(v, { fase: j.fase, pts: j.pts, partidas: j.partidas, dono: j.dono });
      if (j.fase === 'pronto' || !j.vazas) return v;
      const par = s >= 0 && this.n === 4 ? (s + 2) % 4 : -1;
      Object.assign(v, {
        vira: j.vira, valor: j.valor, vez: j.vez, vazas: j.vazas, ganhou: j.ganhou, qtd: j.maos.map((m) => m.length),
        mao: s < 0 ? [] : j.ferro ? j.maos[s].map(() => '?') : j.maos[s],
        mesa: j.mesa.map((m) => ({ s: m.s, c: m.cob ? null : m.c })), pedido: j.pedido, onze: j.onze, ferro: j.ferro, res: j.res,
        falta: this.prazo ? Math.max(0, this.prazo - this.agora()) : 0,
        pode: s >= 0 && j.podeTruco(s), cobre: s >= 0 && j.podeCobrir(s),
      });
      if (j.fase === 'onze' && par >= 0 && s % 2 === j.onze) v.maoPar = j.maos[par];
      return v;
    }
    manda() { if (this.morta) return; this.lug.forEach((l, s) => { if (l && l.uid) this.o.out(l.uid, this.visao(s)); }); }
    aviso(e) { e.k = ++this.seqAv; this.lug.forEach((l) => { if (l && l.uid) this.o.aviso(l.uid, e); }); }
  }
  Object.assign(G, { Sala, FRASES, ITENS });
})(typeof window !== 'undefined' ? window : globalThis);
