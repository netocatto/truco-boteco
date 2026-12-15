// Regras do truco paulista + robô. Sem tela e sem rede: só estado -> estado.
(function (G) {
  'use strict';
  const ORDEM = '4567QJKA23';            // da mais fraca para a mais forte
  const NAIPES = 'dshc';                 // ouros < espadas < copas < paus (só para manilhas)
  const PROX = { 1: 3, 3: 6, 6: 9, 9: 12 };
  const NOME = { 3: 'Truco', 6: 'Seis', 9: 'Nove', 12: 'Doze' };
  const manilha = (vira) => ORDEM[(ORDEM.indexOf(vira[0]) + 1) % 10];
  const forca = (c, vira) => c[0] === manilha(vira) ? 100 + NAIPES.indexOf(c[1]) : ORDEM.indexOf(c[0]);
  const time = (s) => s % 2;

  function baralho(rnd) {
    const b = []; for (const r of ORDEM) for (const n of NAIPES) b.push(r + n);
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }

  // Cada mudança devolve { ok } ou { erro }, e empilha avisos em st.ev (para som e animação).
  class Jogo {
    constructor(n, opt) {
      opt = opt || {};
      this.rnd = opt.rnd || (() => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch { return Math.random(); } });
      this.n = n; this.ev = [];
      this.pts = opt.pts || [0, 0];
      this.partidas = opt.partidas || [0, 0];
      this.dono = opt.dono != null ? opt.dono : Math.floor(this.rnd() * n);   // quem dá as cartas
      this.fase = 'pronto';
    }
    novaPartida() { this.pts = [0, 0]; this.novaMao(); }
    novaMao() {
      const b = baralho(this.rnd);
      this.dono = (this.dono + 1) % this.n;
      this.maos = Array.from({ length: this.n }, () => b.splice(0, 3));
      this.vira = b.pop();
      this.valor = 1; this.ultimoPedido = null;      // time que pediu por último
      this.mesa = []; this.vazas = []; this.antes = [];
      this.primeiro = (this.dono + 1) % this.n; this.vez = this.primeiro;
      this.pedido = null; this.res = null;
      const onze = [0, 1].filter((t) => this.pts[t] === 11);
      this.ferro = onze.length === 2; this.onze = onze.length === 1 ? onze[0] : null;
      this.fase = this.onze != null ? 'onze' : 'joga';
      this.ev.push({ t: 'dar', ferro: this.ferro, onze: this.onze });
    }
    podeTruco(s) {
      return this.fase === 'joga' && this.vez === s && !this.ferro && this.onze == null &&
        !!PROX[this.valor] && this.ultimoPedido !== time(s);
    }
    podeCobrir(s) { return this.fase === 'joga' && this.vez === s && this.vazas.length > 0 && !this.ferro; }
    joga(s, i, coberta) {
      if (this.fase !== 'joga' || this.vez !== s) return { erro: 'Não é a sua vez' };
      if (!this.maos[s][i]) return { erro: 'Carta inválida' };
      const c = this.maos[s].splice(i, 1)[0];
      const cob = !!coberta && this.vazas.length > 0 && !this.ferro;
      this.mesa.push({ s, c, cob });
      this.ev.push({ t: 'carta', s, c: cob ? null : c, zap: !cob && c === manilha(this.vira) + 'c' });
      if (this.mesa.length < this.n) { this.vez = (s + 1) % this.n; return { ok: 1 }; }
      // fecha a vaza
      let best = -1, quem = [];
      for (const m of this.mesa) {
        const f = m.cob ? -1 : forca(m.c, this.vira);
        if (f > best || !quem.length) { best = f; quem = [m.s]; } else if (f === best) quem.push(m.s);
      }
      const times = new Set(quem.map(time));
      const g = times.size > 1 ? -1 : time(quem[0]);
      this.vazas.push(g); this.ganhou = g < 0 ? null : quem[0];
      this.comeca = quem[quem.length - 1];           // "quem amarra, torna"
      this.ev.push({ t: 'vaza', g, s: this.ganhou });
      this.fase = 'vazaFim';
      return { ok: 1 };
    }
    // Chamado depois da pausa para todo mundo ver as cartas
    segue() {
      if (this.fase !== 'vazaFim') return;
      const r = Jogo.resultado(this.vazas);
      if (r !== null) return this.fechaMao(r, 'cartas');
      this.antes.push(this.mesa); this.mesa = []; this.vez = this.comeca; this.fase = 'joga';
    }
    // null = continua; 0/1 = time; -1 = ninguém pontua
    static resultado(v) {
      const w = [v.filter((x) => x === 0).length, v.filter((x) => x === 1).length];
      if (w[0] === 2) return 0; if (w[1] === 2) return 1;
      if (v.length >= 2 && v.includes(-1)) { const p = v.find((x) => x >= 0); if (p !== undefined) return p; }
      if (v.length === 3) return -1;
      return null;
    }
    fechaMao(t, como, pontos) {
      const p = t < 0 ? 0 : (pontos || this.valor);
      if (t >= 0) this.pts[t] = Math.min(12, this.pts[t] + p);
      this.res = { t, p, como }; this.pedido = null;
      const fim = t >= 0 && this.pts[t] >= 12;
      if (fim) this.partidas[t]++;
      this.fase = fim ? 'fim' : 'maoFim';
      this.ev.push({ t: fim ? 'fim' : 'mao', g: t, p, como });
    }
    truco(s) {
      if (!this.podeTruco(s)) return { erro: 'Agora não dá para pedir' };
      this.pede(s); return { ok: 1 };
    }
    pede(s) {
      const v = PROX[this.pedido ? this.pedido.v : this.valor];
      this.pedido = { s, v }; this.ultimoPedido = time(s); this.fase = 'pedido';
      this.ev.push({ t: 'truco', s, v });
    }
    responde(s, r) {
      if (this.fase !== 'pedido' || time(s) === time(this.pedido.s)) return { erro: 'Não é com você' };
      if (r === 'aceita') { this.valor = this.pedido.v; this.ev.push({ t: 'aceita', s, v: this.valor }); this.pedido = null; this.fase = 'joga'; return { ok: 1 }; }
      if (r === 'corre') { this.ev.push({ t: 'corre', s }); const p = this.pedido.v === 3 ? 1 : this.pedido.v - 3; this.fechaMao(time(this.pedido.s), 'correu', p); return { ok: 1 }; }
      if (r === 'aumenta') { if (!PROX[this.pedido.v]) return { erro: 'Já está em doze' }; this.valor = this.pedido.v; this.pede(s); return { ok: 1 }; }
      return { erro: 'Resposta inválida' };
    }
    onzeResp(s, joga) {
      if (this.fase !== 'onze' || time(s) !== this.onze) return { erro: 'Não é com você' };
      if (joga) { this.valor = 3; this.fase = 'joga'; this.ev.push({ t: 'onzeJoga', s }); }
      else { this.ev.push({ t: 'corre', s }); this.fechaMao(1 - this.onze, 'correu', 1); }
      return { ok: 1 };
    }
  }

  // ---------------------------------------------------------------- robô
  // Só usa o que um jogador na cadeira dele veria.
  const peso = (c, vira) => { const f = forca(c, vira); return f >= 100 ? [.8, .87, .94, 1][f - 100] : [0, .02, .05, .08, .12, .18, .26, .4, .55, .7][f]; };
  function confianca(j, s) {
    const t = time(s), m = j.maos[s].map((c) => peso(c, j.vira));
    for (const x of j.mesa) if (x.s === s) m.push(x.cob ? 0 : peso(x.c, j.vira));
    m.sort((a, b) => b - a);
    const meu = j.vazas.filter((x) => x === t).length, seu = j.vazas.filter((x) => x === 1 - t).length;
    let v = j.vazas.length === 0 ? (m[0] || 0) * .55 + (m[1] || 0) * .45 : (m[0] || 0);
    if (meu && !seu) v = .35 + v * .65;
    if (seu && !meu) v = v * .5 + (m[1] || 0) * .5;
    return v;
  }
  const Robo = {
    joga(j, s) {
      const r = j.rnd(), t = time(s), mao = j.maos[s];
      if (j.ferro) return { a: 'joga', i: Math.floor(r * mao.length) };
      const conf = confianca(j, s);
      if (j.podeTruco(s)) {
        const falta = 12 - j.pts[1 - t];
        const quer = conf > .72 ? .6 : conf > .58 ? .25 : .05;             // às vezes blefa
        if (r < quer && !(falta <= 1 && conf < .7)) return { a: 'truco' };
      }
      const f = mao.map((c, i) => ({ i, f: forca(c, j.vira) })).sort((a, b) => a.f - b.f);
      if (!j.mesa.length) {
        if (j.vazas.length === 0) return { a: 'joga', i: f[f.length - 1].f >= 102 ? f[1].i : f[f.length - 1].i };
        return { a: 'joga', i: f[f.length - 1].i };
      }
      let best = -1, dono = -1;
      for (const m of j.mesa) { const x = m.cob ? -1 : forca(m.c, j.vira); if (x > best) { best = x; dono = m.s; } else if (x === best && time(m.s) !== time(dono)) dono = -1; }
      const ultimo = j.mesa.length === j.n - 1;
      if (dono >= 0 && time(dono) === t && (ultimo || best >= 8)) return { a: 'joga', i: f[0].i };
      const ganha = f.find((x) => x.f > best); if (ganha) return { a: 'joga', i: ganha.i };
      const empata = f.find((x) => x.f === best); if (empata && j.vazas[0] !== 1 - t) return { a: 'joga', i: empata.i };
      return { a: 'joga', i: f[0].i };
    },
    responde(j, s) {
      const conf = confianca(j, s), r = j.rnd(), v = j.pedido.v;
      const corte = { 3: .36, 6: .5, 9: .6, 12: .66 }[v];
      if (PROX[v] && conf > .78 && r < .5) return 'aumenta';
      if (12 - j.pts[1 - time(s)] <= (v === 3 ? 1 : v - 3)) return 'aceita';   // correr já entrega a partida
      return conf > corte || r < .1 ? 'aceita' : 'corre';
    },
    onze(j, s) {
      const p = j.n === 4 ? (s + 2) % 4 : null;
      const m = j.maos[s].concat(p == null ? [] : j.maos[p]).map((c) => peso(c, j.vira)).sort((a, b) => b - a);
      return (m[0] + m[1]) / 2 > (j.n === 4 ? .5 : .33) || j.pts[1 - time(s)] >= 11 || j.rnd() < .1;
    },
  };
  Object.assign(G, { Jogo, Robo, TRUCO: { ORDEM, NAIPES, PROX, NOME, manilha, forca, time, baralho } });
})(typeof window !== 'undefined' ? window : globalThis);
