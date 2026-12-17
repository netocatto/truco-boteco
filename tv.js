// Truco na TV: a TV é a dona da mesa (regras, robôs e tempo vêm de jogo.js e sala.js) e nunca mostra a mão de ninguém.
(function (G) {
  'use strict';
  const $ = (id) => document.getElementById(id), esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'), { AV, Som, TRUCO, Sessao } = G;
  const cache = {}, poe = (id, h) => { if (cache[id] !== h) { cache[id] = h; $(id).innerHTML = h; } };
  const NP = { d: 'ouros', e: '', s: 'espadas', h: 'copas', c: 'paus' };
  const PATH = { h: '<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/>', d: '<path d="M12 1 20.500 12 12 23 3.500 12z"/>', s: '<path d="M12 2C5 8 2 11 2 15a4.800 4.800 0 0 0 8.600 3L9 22h6l-1.600-4A4.800 4.800 0 0 0 22 15c0-4-3-7-10-13z"/>', c: '<circle cx="12" cy="6.800" r="4.800"/><circle cx="6.600" cy="14" r="4.800"/><circle cx="17.400" cy="14" r="4.800"/><path d="M10.500 11h3L15 22H9z"/>' };
  const np = (n, c) => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${PATH[n]}</svg>`;
  function carta(c, w, st, o) {
    o = o || {}; const el = o.bt != null ? 'button' : 'div';
    const at = `style="--w:${w}px;${st || ''}" ${o.bt != null ? `data-i="${o.bt}" ${o.dis ? 'disabled' : ''}` : ''}`;
    if (!c || c === '?') return `<${el} class="ct costa ${o.cl || ''}" aria-label="carta virada" ${at}>${np('d', '')}</${el}>`;
    return `<${el} class="ct ${'dh'.includes(c[1]) ? 'vm' : ''} ${o.cl || ''}" aria-label="${c[0]} de ${NP[c[1]]}" ${o.bt == null ? 'role="img"' : ''} ${at}><span>${c[0]}</span>${np(c[1], 'm')}${np(c[1], 'g')}${o.ex || ''}</${el}>`;
  }
  const ITEM = {
    tomate: ['Tomate', '<path d="M6 30Q6 14 24 15 42 14 42 30 42 44 24 44T6 30z" fill="#e0301e"/><path d="M34 18q8 4 8 12 0 14-18 14 14-6 14-16 0-6-4-10z" fill="#b3201a"/><path d="M24 17l-11-3 8-3 1-7 5 6 8-1-5 6 4 6-7-3-6 5z" fill="#2f8f3a"/>'],
    cerveja: ['Brinde', '<path d="M9 14h22v28q0 3-3 3H12q-3 0-3-3z" fill="#f0a21a"/><path d="M31 20h6q5 0 5 5v8q0 5-5 5h-6v-5h5v-8h-5z" fill="#dfe8ea"/><path d="M14 22v16M20 22v16M26 22v16" stroke="#ffd978" stroke-width="3"/><path d="M7 16q-3-7 4-8 3-6 9-3 7-3 9 3 6 2 3 8z" fill="#fff"/>'],
    coxinha: ['Coxinha', '<path d="M24 3q4 8 10 16 7 9 5 16-3 10-15 10T9 35q-2-7 5-16Q20 11 24 3z" fill="#d98a2b"/><path d="M30 14q12 15 8 23-3 8-14 8 10-8 10-16 0-8-4-15z" fill="#b56a1a"/><g fill="#f3c06d"><circle cx="19" cy="26" r="1.800"/><circle cx="25" cy="33" r="1.800"/><circle cx="17" cy="36" r="1.800"/><circle cx="25" cy="20" r="1.500"/></g>'],
    lenco: ['Chora!', '<path d="M6 22h36v18q0 3-3 3H9q-3 0-3-3z" fill="#3d8fd0"/><path d="M6 22h36v6H6z" fill="#2a6fa8"/><ellipse cx="24" cy="23" rx="11" ry="3.500" fill="#173c5c"/><path d="M15 23q-2-12 5-18 3 5 6 1 6 4 8 0-1 9-1 17-9 4-18 0z" fill="#fff"/><path d="M22 22q-1-8 1-13" stroke="#cfdbe2" stroke-width="2" fill="none"/>'],
  };
  const item = (q) => `<svg viewBox="0 0 48 48" aria-hidden="true">${ITEM[q][1]}</svg>`;
  const burst = (n, r1, r2, c, dy) => { let p = ''; for (let k = 0; k < 2 * n; k++) { const r = k % 2 ? r2 : r1, a = k * Math.PI / n; p += (k ? 'L' : 'M') + (195 + r * Math.cos(a)).toFixed(0) + ' ' + (150 + dy + r * .72 * Math.sin(a)).toFixed(0); } return `<path d="${p}z" fill="${c}"/>`; };
  const grito = (t) => `<div class="grito"><svg viewBox="0 0 390 300" aria-hidden="true">${burst(15, 192, 148, '#8d0f12', 10)}${burst(15, 186, 144, '#ffd21f', 0)}</svg><h2>${t}</h2></div>`;

  const palitos = (n) => { let s = '', x = 0; for (let k = 0; k < n; k++) { if (k % 5 < 4) { s += `<path d="M${x} 2v20" stroke="#f3d79b" stroke-width="3"/><circle cx="${x}" cy="3" r="2.600" fill="#e2483d"/>`; x += 7; } else { s += `<path d="M${x - 32} 18L${x - 3} 6" stroke="#f3d79b" stroke-width="3"/>`; x += 5; } } return `<svg width="84" height="24" viewBox="-4 0 84 24" aria-hidden="true">${s}</svg>`; };

  // música: o trecho que repete começa em 0,5 s. Alguns navegadores só liberam o som depois de um toque ou tecla
  var MUS = (function () {
    var D = 49.65517241379311, AC = window.AudioContext || window.webkitAudioContext, ac, g, tem = false, M = { on: true }; try { M.on = localStorage.getItem('truco_musica') !== '0'; } catch (e) { } if (!AC) { M.troca = M.toque = function () { }; return M; } ac = new AC(); g = ac.createGain(); g.gain.value = .2; g.connect(ac.destination);
    function pega() { if (tem) return; tem = true; var x = new XMLHttpRequest(); x.open('GET', 'som/viola.mp3?v=1'); x.responseType = 'arraybuffer'; x.onerror = function () { tem = false; }; x.onload = function () { if (x.status !== 200) return x.onerror(); ac.decodeAudioData(x.response, function (b) { var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = .5 + D; s.connect(g); s.start(0, .5); M.toca = true; }, x.onerror); }; x.send(); }
    function liga() { if (!M.on || document.hidden) return; pega(); if (ac.state !== 'running') ac.resume(); }
    M.troca = function (v) { M.on = v; try { localStorage.setItem('truco_musica', v ? '1' : '0'); } catch (e) { } if (v) liga(); else ac.suspend(); };
    ['keydown', 'pointerup', 'click'].forEach(function (t) { addEventListener(t, liga); }); document.addEventListener('visibilitychange', function () { if (document.hidden) ac.suspend(); else liga(); }); addEventListener('pagehide', function () { ac.suspend(); }); M.toque = function (b) { if (ac.state !== 'running') return; [b ? 660 : 900, b ? 990 : 0].forEach(function (h, i) { if (!h) return; var o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = h; v.gain.setValueAtTime(.22, t); v.gain.exponentialRampToValueAtTime(.001, t + (b ? .22 : .07)); o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + .25); }); }; M.estado = function () { return ac.state; }; liga(); return M;
  })();

  // ---------------------------------------------------------------- a mesa
  let T = null, sala = null, v = null, saindo = false; const evs = [], reqs = {}, some = {}, pend = {};
  class Mesa extends G.Sala {
    constructor(o) { super(o); this.modo = o.volta ? o.volta.modo : 'ind'; this.fila = []; }
    gente() { return this.lug.filter((l) => l && l.uid); }
    como() { return this.modo === 'ind' && this.gente().length <= 2 ? 'ind' : 'dup'; }
    // no meio da partida ou com a mesa cheia, a pessoa espera a próxima
    chega(uid, nome, av) {
      this.fila = this.fila.filter((f) => f.uid !== uid);
      if (this.seat(uid) < 0 && (this.fase === 'jogo' || this.gente().length >= 4)) { this.fila.push({ uid, nome, av }); return; }
      Sessao.ordem(uid); this.entra(uid, nome, av); this.lidera();
    }
    lidera() { if (this.fase !== 'lobby') return; const g = this.gente().sort((a, b) => Sessao.ordem(a.uid) - Sessao.ordem(b.uid)); this.dono = g.length ? g[0].uid : null; this.manda(); }
    sai(uid) { this.fila = this.fila.filter((f) => f.uid !== uid); super.sai(uid); if (this.fase === 'jogo' && !this.gente().length) this.lobby(); else this.lidera(); }
    lobby() {
      Object.values(this.timers).forEach(clearTimeout); this.timers = {}; const g = this.lug; this.fase = 'lobby'; this.j = null; this.n = 4; this.lug = [0, 1, 2, 3].map((i) => g[i] && g[i].uid ? Object.assign(g[i], { aus: false }) : null); this.prazo = 0;
      const f = this.fila; this.fila = []; f.forEach((x) => this.chega(x.uid, x.nome, x.av)); this.gente().filter((l) => l.caiu).forEach((l) => this.sai(l.uid)); this.lidera(); this.anda();
    }
    comeca() { if (this.como() === 'ind') { const g = this.gente(); this.n = 2; this.lug = [g[0], g[1] || null]; } else this.n = 4; super.comeca(); }
    acao(uid, b) {
      const s = this.seat(uid); if (s < 0) { if (b.a === 'sai') this.fila = this.fila.filter((f) => f.uid !== uid); return; } const chefe = uid === this.dono;
      if (b.a === 'modo') { if (chefe && this.fase === 'lobby' && (b.q === 'dup' || b.q === 'ind' && this.gente().length <= 2)) { this.modo = b.q; this.manda(); } return; }
      if (b.a === 'lobby') { if (chefe && this.fase === 'jogo') this.lobby(); return; }
      if (b.a === 'menu') { if (chefe) menu(); return; }
      if (b.a === 'denovo') { if (!chefe || !this.j || this.j.fase !== 'fim') return; if (this.fila.length) return this.lobby(); }
      if (b.a === 'senta' && this.como() === 'ind') return;
      super.acao(uid, b);
    }
    visao(s) {
      const x = super.visao(s); x.tv = 1; x.modo = this.como(); x.gente = this.gente().length;
      if (this.fase === 'lobby' && x.modo === 'ind') { const q = [0, 1, 2, 3].filter((i) => this.lug[i]); x.n = 2; x.lug = [x.lug[q[0]] || null, x.lug[q[1]] || null]; x.eu = q.indexOf(s); x.chefe = q.indexOf(x.chefe); }
      return x;
    }
    manda() {
      if (this.morta || !T || !T.cod) return; super.manda(); this.fila.forEach((f) => manda(f.uid)); pinta(this.visao(-1));
      const j = this.j; try { sessionStorage.setItem('truco_tv', JSON.stringify({ cod: T.cod, em: Date.now(), n: this.n, modo: this.modo, chefe: this.dono, lug: this.lug, fase: this.fase === 'lobby' ? 'lobby' : j.fase, pts: j ? j.pts : 0, partidas: j ? j.partidas : 0, dono: j ? j.dono : 0 })); } catch { }
    }
    aviso(e) { e.k = ++this.seqAv; evs.push(e); if (evs.length > 10) evs.shift(); this.gente().forEach((l) => manda(l.uid)); aviso(e); }
  }
  // junta tudo o que mudou no mesmo instante em uma mensagem só
  function manda(uid) {
    if (pend[uid]) return; pend[uid] = setTimeout(() => {
      delete pend[uid]; if (!reqs[uid] || saindo) return; const s = sala.seat(uid);
      if (s >= 0) T.envia(uid, { req: reqs[uid], v: sala.visao(s), ev: evs }); else if (sala.fila.some((f) => f.uid === uid)) T.envia(uid, { req: reqs[uid], espera: sala.fase === 'jogo' ? 'A partida já começou. Você entra na próxima, se tiver lugar.' : 'A mesa está cheia: são 4 lugares. Você entra quando vagar um.' });
    }, 0);
  }
  function msg(uid, b) { if (b.a === 'entra') { reqs[uid] = b.req; clearTimeout(some[uid]); sala.chega(uid, Sessao.limpaNome(b.nm), b.av); manda(uid); } else sala.acao(uid, b); }
  function presenca(uid, on) { clearTimeout(some[uid]); if (sala.fase === 'jogo' && sala.seat(uid) >= 0) return sala.presenca(uid, on); if (!on) some[uid] = setTimeout(() => sala.sai(uid), 4000); }
  function menu() { if (saindo) return; saindo = true; try { sessionStorage.removeItem('truco_tv'); } catch { } sala && sala.para(); T.fecha().then(() => { location.href = '../'; }); }

  // ---------------------------------------------------------------- a tela. Medidas em rem: 100 x 56,25
  const COR = ['#1f6b46', '#1d4f9c'], CX = 62, CY = 28.1, L4 = [[CX, 50.4, 'b'], [93.6, CY, 'l'], [CX, 5.8, 'b'], [30.4, CY, 'l']], L2 = [L4[3], L4[1]], C4 = [[0, 11], [15, 0], [0, -11], [-15, 0]], C2 = [C4[3], C4[1]];
  const lug = (s) => (v.n === 2 ? L2 : L4)[s], onde = (s) => (v.n === 2 ? C2 : C4)[s], nomes = (t) => v.lug.map((l, i) => l && i % 2 === t ? l.nome : '').filter(Boolean).join(' e '), vp = () => v.n === 4;
  const carta2 = (c, w, x, y, cl, ex) => carta(c, w, `left:${(x - w / 2).toFixed(2)}rem;top:${(y - w * .7).toFixed(2)}rem;${ex || ''}`, { cl }).replace(`--w:${w}px`, `--w:${w}rem`);
  function pinta(x) {
    v = x; const lob = v.fase === 'lobby', joga = !lob && v.vazas; $('sala').hidden = !lob; $('mesa').hidden = lob; $('menu').hidden = !lob && v.fase !== 'fim';
    if (lob) {
      const cad = (s) => { const l = v.lug[s]; return `<div class="cad ${l ? '' : 'vaga'}">${l ? AV.tampa(l.av, COR[s % 2]) + `<b>${esc(l.nome)}</b>` : '<b>' + (v.gente ? 'Lugar livre' : 'Puxe uma cadeira') + '</b>'}</div>`; };
      poe('cads', v.n === 2 ? `<div class="dup"><h3>1 contra 1</h3>${cad(0)}${cad(1)}</div>` : `<div class="dup"><h3>Dupla 1</h3>${cad(0)}${cad(2)}</div><div class="dup"><h3>Dupla 2</h3>${cad(1)}${cad(3)}</div>`);
      const ch = v.lug[v.chefe]; $('txt').textContent = !v.gente ? 'Aponte a câmera do celular para o código. As cartas ficam no celular.' : `${ch ? ch.nome : ''} escolhe 1 contra 1 ou duplas e começa.` + (v.gente < v.n ? ' Robôs completam a mesa.' : ''); $('fim').hidden = true; return;
    }
    if (!joga) return;
    const bol = [0, 1, 2].map((i) => `<i class="${v.vazas[i] === undefined ? '' : 'v' + v.vazas[i]}"></i>`).join(''), mn = TRUCO.manilha(v.vira);
    const tm = (t) => `<div class="tm t${t}"><span>${esc(nomes(t))}</span><div><b>${v.pts[t]}</b>${palitos(v.pts[t])}</div></div>`;
    poe('placar', tm(0) + tm(1) + `<div class="vale"><small>a mão vale</small><b>${v.valor}</b><div class="bol">${bol}</div></div><div class="mn"><small>${v.ferro ? 'mão de ferro' : v.onze != null ? 'mão de onze' : 'manilha'}</small><b>${mn}</b></div>` + (v.partidas[0] + v.partidas[1] ? `<p>Partidas: ${v.partidas[0]} x ${v.partidas[1]}</p>` : ''));
    const at = v.lug.map((_, i) => i).filter((i) => v.fase === 'joga' ? i === v.vez : v.fase === 'pedido' ? i % 2 !== v.pedido.s % 2 : v.fase === 'onze' ? i % 2 === v.onze : false);
    poe('lugares', v.lug.map((l, s) => { const [x, y, q] = lug(s); return `<div class="lug ${q} ${at.includes(s) ? 'vez' : ''} ${l.off || l.aus ? 'off' : ''}" style="left:${x}rem;top:${y}rem">${AV.tampa(l.av, COR[s % 2], v.fase === 'pedido' && v.pedido.s === s)}<div><b>${esc(l.nome)}</b>${l.auto ? '<em>robô</em>' : ''}<span class="mini">${'<i></i>'.repeat(v.qtd[s])}</span></div></div>`; }).join(''));
    let h = carta2('?', 6, CX - 2.2, CY - .4, '') + carta2(v.vira, 6, CX + 1.6, CY, '', '--r:8deg;'); const ids = [], antes = cache.na || '';
    v.mesa.forEach((m) => { const [a, b] = onde(m.s), [lx, ly] = lug(m.s), id = [v.dono, v.vazas.length, m.s, v.pts].join('.'), fim = v.mesa.length === v.n; ids.push(id); h += carta2(m.c, 7.2, CX + a, CY + b, (antes.includes('|' + id + '|') ? '' : 'nova ') + (!fim || v.ganhou == null ? '' : m.s === v.ganhou ? 'ganhou g' + m.s % 2 : 'perdeu'), `--r:${[-3, 6, 4, -7][m.s]}deg;--dx:${lx - CX - a}rem;--dy:${ly - CY - b}rem;`); });
    poe('cartas', h); cache.na = '|' + ids.join('|') + '|';
    if (v.fase === 'fim') { const g = v.res.t, cs = v.lug.filter((l, i) => i % 2 === g); poe('fim', `<h2 style="font-size:${Math.min(6.4, 150 / (nomes(g).length + 11))}rem">${esc(nomes(g))} ${cs.length > 1 ? 'ganharam' : 'ganhou'}!</h2><p>${v.pts[g]} a ${v.pts[1 - g]}. A conta é de ${esc(nomes(1 - g))}.</p><div class="tc">${cs.map((l) => AV.tampa(l.av, COR[g], true)).join('')}</div><p>${esc((v.lug[v.chefe] || {}).nome || '')} escolhe no celular se tem outra.</p>`); } $('fim').hidden = v.fase !== 'fim';
    rel();
  }
  let fimEm = 0, mRel = ''; function rel() { if (!v || v.fase === 'lobby') { $('pil').textContent = ''; return; } if (v.m !== mRel) { mRel = v.m; fimEm = v.falta ? Date.now() + v.falta : 0; } const q = Math.ceil((fimEm - Date.now()) / 1000), cd = fimEm && q >= 0 && q <= 12 ? ` ${q}` : ''; $('pil').textContent = v.fase === 'joga' ? 'Vez de ' + v.lug[v.vez].nome + cd : v.fase === 'pedido' ? nomes(1 - v.pedido.s % 2) + ': aceita, aumenta ou corre?' + cd : v.fase === 'onze' ? nomes(v.onze) + ': mão de onze. Vai jogar?' + cd : ''; }
  setInterval(rel, 500);

  let cT = 0; function cartaz(h, ms) { clearTimeout(cT); $('cartaz').innerHTML = h; $('cartaz').hidden = false; cT = setTimeout(() => { $('cartaz').hidden = true; }, ms); }
  const faixa = (a, b, ms) => cartaz(`<div class="faixa"><h2 style="font-size:${Math.min(5, 128 / a.length)}rem">${a}</h2>${b ? `<p>${b}</p>` : ''}</div>`, ms || 2200);
  function balao(s, t) { const [x, y, q] = lug(s), d = document.createElement('div'); d.className = 'balao'; d.textContent = t; d.dataset.s = s; $('baloes').querySelectorAll(`[data-s="${s}"]`).forEach((b) => b.remove()); const alto = q === 'b' && y > CY; d.style.left = x + (q === 'b' ? -9 : 0) + 'rem'; d.style.top = (q === 'l' ? y - 12.5 : alto ? y - 8.6 : y + 5.4) + 'rem'; $('baloes').append(d); setTimeout(() => d.remove(), 2900); }
  function voa(e) {
    const a = lug(e.s), b = lug(e.p), d = document.createElement('div'); d.className = 'voa'; d.innerHTML = item(e.q); const px = (q) => q[0] - (q[2] === 'b' ? 5 : 0); d.style.left = px(b) + 'rem'; d.style.top = b[1] + 'rem'; $('baloes').append(d);
    const dx = px(a) - px(b), dy = a[1] - b[1], fim = () => { Som.toca(e.q); d.classList.add('bateu'); setTimeout(() => d.remove(), 1300); };
    if (d.animate) d.animate([{ transform: `translate(${dx}rem,${dy}rem) scale(.6)` }, { transform: `translate(${dx / 2}rem,${dy / 2 - 9}rem) rotate(200deg) scale(1.5)`, offset: .5 }, { transform: 'rotate(360deg) scale(1.2)' }], { duration: 750, easing: 'ease-in' }).onfinish = fim; else fim();
  }
  function aviso(e) {
    if (!v || v.fase === 'lobby') { if (e.t === 'entrou') Som.toca('vez'); if (e.t === 'dar') Som.toca('dar'); return; }
    const l = e.s != null ? v.lug[e.s] : null, tom = l ? AV.A[l.av].tom : 1, n = l ? esc(l.nome) : '', dois = vp();
    switch (e.t) {
      case 'saiu': faixa(esc(e.nome) + ' saiu', 'Um robô sentou no lugar.', 1800); break;
      case 'dar': Som.toca('dar'); if (e.ferro) faixa('Mão de ferro', '11 a 11. Ninguém vê as próprias cartas. Quem levar, ganha.', 2800); break;
      case 'carta': Som.toca(e.zap ? 'zap' : 'carta'); if (e.zap) { setTimeout(() => balao(e.s, 'Zap!'), 60); Som.fala('Zap!', tom, true); } break;
      case 'vaza': if (e.g < 0) faixa('Cangou!', 'Empatou a rodada.', 1500); else setTimeout(() => Som.toca('ganha'), 350); break;
      case 'truco': { Som.toca('truco'); const N = TRUCO.NOME[e.v]; setTimeout(() => Som.fala(e.v === 3 ? 'Trucooo, ladrão!' : N + ', ladrão!', tom, true), 260); cartaz(`<div class="quem">${AV.tampa(l.av, COR[e.s % 2], true)}${grito(N + '!')}</div>`, 1900); break; }
      case 'aceita': Som.toca('aceita'); faixa('Aceitou!', `${n} topou. A mão vale ${e.v}.`, 1500); Som.fala('Desce!', tom, true); break;
      case 'corre': Som.toca('corre'); balao(e.s, 'Corro!'); break;
      case 'onzeJoga': faixa('Mão de onze', 'Vão jogar. Vale 3, sem truco.', 1700); break;
      case 'mao': { const q = e.g < 0 ? '' : esc(nomes(e.g)); setTimeout(() => { if (!v || v.fase !== 'maoFim') return; Som.toca(e.g < 0 ? 'papo' : 'ganha'); faixa(e.g < 0 ? 'Ninguém leva' : q + (dois ? ' levaram!' : ' levou!'), e.g < 0 ? 'As três rodadas empataram.' : `${e.p === 1 ? '1 ponto' : e.p + ' pontos'}${e.como === 'correu' ? ', o outro lado correu' : ''}.`, 2200); }, e.como === 'correu' ? 900 : 60); break; }
      case 'fim': Som.toca('fim'); $('cartaz').hidden = true; break;
      case 'demorou': balao(e.s, 'Dormiu na mesa...'); break;
      case 'frase': balao(e.s, G.FRASES[e.i]); Som.toca('papo'); Som.fala(G.FRASES[e.i], tom); break;
      case 'item': voa(e); break;
    }
  }

  // ---------------------------------------------------------------- abre
  Som.ligado = true; Som.destrava(); ['keydown', 'pointerup'].forEach((t) => addEventListener(t, Som.destrava));
  T = G.RedeTV.TV({ msg, presenca, sala(c) {
    const u = new URL('celular.html?sala=' + c, location.href).href, q = qrcode(0, 'M'); q.addData(u); q.make(); $('qr').innerHTML = $('qr2').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('cod').textContent = $('cod2').textContent = Sessao.curto(c); T.cod = c; window.__joinURL = u;
    let x = null; try { x = JSON.parse(sessionStorage.getItem('truco_tv')); } catch { } if (!x || x.cod !== c || Date.now() - x.em > 3600e3 || !x.lug.some((l) => l && l.uid)) x = null;
    sala = new Mesa({ n: x ? x.n : 4, dono: x ? x.chefe : null, codigo: Sessao.curto(c), volta: x, out: (uid) => manda(uid), tempo: +new URLSearchParams(location.search).get('t') || 1 }); window.__tr = { sala, M: MUS }; sala.inicia();
    if (x) sala.gente().forEach((l) => presenca(l.uid, false));
  } });
  $('menu').onclick = menu; $('menu').focus();
  addEventListener('keydown', (e) => { if (e.key === 'm' || e.key === 'M') MUS.troca(!MUS.on); });
  T.abre().catch((e) => { $('txt').textContent = 'Não consegui abrir a mesa. Confira a internet e recarregue a página.'; console.warn(e); });
})(window);
