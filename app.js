(function (G) {
  'use strict';
  const $ = (id) => document.getElementById(id), par = new URLSearchParams(location.search);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  G.lembra = (k, v) => { try { const K = 'truco_' + k, S = par.has('aba') ? sessionStorage : localStorage; if (v === undefined) return S.getItem(K); if (v === null) S.removeItem(K); else S.setItem(K, v); } catch { } return null; };
  const hist = (f, u) => { try { history[f]({ m: 1 }, '', u); } catch { } };
  const { AV, Som, Rede, TRUCO } = G;
  const cache = {}; const poe = (id, h) => { if (cache[id] !== h) { cache[id] = h; $(id).innerHTML = h; return true; } return false; };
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

  let con = null, v = null, cobrir = false, W = 390, H = 844, escala = 1, av = G.lembra('av') || AV.LISTA[Math.floor(Math.random() * 10)], fimEm = 0, abrindo = false, cancelou = false, alvo = -1, sentadosAntes = null;

  // ---------------------------------------------------------------- entrada
  $('leque').innerHTML = ['7d', 'As', '7h', '4c'].map((c, i) => carta(c, 70, `left:${[22, 68, 118, 166][i]}px;top:${[16, 4, 4, 16][i]}px;transform:rotate(${[-20, -7, 7, 20][i]}deg)`)).join('');
  $('avs').innerHTML = AV.LISTA.map((k) => `<button type="button" role="radio" data-av="${k}" aria-checked="${k === av}">${AV.tampa(k)}${AV.A[k].nome}</button>`).join('');
  $('nome').value = G.MESA_TV && G.Sessao.nome() || G.lembra('nome') || '';
  const codURL = Rede.limpa(par.get('sala')); if (codURL) { $('cod').value = codURL; $('criar').hidden = true; }
  const rolaAv = () => { const b = $('avs').querySelector('[aria-checked=true]'); if (b) $('avs').scrollLeft = b.offsetLeft - $('avs').clientWidth / 2 + b.offsetWidth / 2; };
  rolaAv(); addEventListener('load', rolaAv);
  $('avs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; av = b.dataset.av; G.lembra('av', av); for (const x of $('avs').children) x.setAttribute('aria-checked', x === b); Som.destrava(); });
  $('cod').addEventListener('input', () => { $('cod').value = Rede.limpa($('cod').value); });
  $('fEntrar').addEventListener('submit', (e) => { e.preventDefault(); const c = Rede.limpa($('cod').value); if (c.length < 4) { $('erro').textContent = 'O código tem 4 caracteres, como ABC7.'; return; } abre({ codigo: c }); });
  $('criar').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.criar) abre({ n: +b.dataset.criar }); else if (b.dataset.treino) abre({ n: +b.dataset.treino, treino: true }); });
  const kSom = G.MESA_TV ? 'somtv' : 'som'; Som.ligado = G.MESA_TV ? G.lembra(kSom) === '1' : G.lembra(kSom) !== '0';      // com a TV, o som sai dela

  async function abre(q) {
    if (abrindo || con) return;
    Som.destrava(); $('erro').textContent = '';
    const nome = $('nome').value.trim();
    if (!nome) { $('erro').textContent = 'Escreva seu nome primeiro.'; $('nome').focus(); return; }
    G.lembra('nome', nome); abrindo = true; cancelou = false; $('btEntrar').disabled = true; status(q.treino ? '' : 'Puxando a cadeira...');
    if (document.activeElement) document.activeElement.blur();
    const o = Object.assign({ nome, av, visao, aviso, status, cancelado: () => cancelou }, q);
    v = null; sentadosAntes = null;
    try {
      con = await (q.treino ? Rede.treino(o) : Rede.online(o)); G.__con = con;
      if (!q.treino) { const u = new URL(location.href); u.searchParams.set('sala', con.codigo); hist('replaceState', u.href); }
      hist('pushState'); status(''); acorda(); if (v) pinta();
    } catch (e) { con = null; status(''); $('erro').textContent = e.message; mostra('entrada'); }
    abrindo = false; $('btEntrar').disabled = false;
  }
  function status(t) { $('status').textContent = t || ''; }
  function mostra(t) { ['entrada', 'lobby', 'jogo'].forEach((x) => { $(x).hidden = x !== t; }); }
  let trava = null; async function acorda() { try { if (con && document.visibilityState === 'visible') trava = await navigator.wakeLock.request('screen'); } catch { } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { acorda(); if (con && v && v.lug[v.eu] && (v.lug[v.eu].off || v.lug[v.eu].aus)) con.acao({ a: 'oi' }); } });
  addEventListener('pointerdown', () => { Som.destrava(); if (con && v && v.eu >= 0 && v.lug[v.eu] && v.lug[v.eu].aus) con.acao({ a: 'oi' }); }, true);

  function sair() {
    const x = con; con = null; v = null; if (x) x.sair(); G.lembra('volta', null); if (trava) { trava.release().catch(() => { }); trava = null; }
    const u = new URL(location.href); u.searchParams.delete('sala'); hist('replaceState', u.href); $('criar').hidden = false; $('cod').value = '';
    $('zoeira').hidden = $('cartaz').hidden = $('pergunta').hidden = true; $('baloes').innerHTML = ''; status(''); mostra('entrada'); rolaAv();
  }
  function confirma() {
    const t = v && v.fase === 'lobby' ? 'Sair desta sala?' : con && con.treino ? 'Parar o treino?' : 'Levantar da mesa? Um robô fica no seu lugar.';
    $('caixa').innerHTML = `<div role="dialog" aria-modal="true"><p>${t}</p><button class="bt papel" data-r="0">Ficar</button><button class="bt ouro" data-r="1">Sair</button>${v && v.tv && v.eu === v.chefe && v.fase !== 'lobby' ? '<button class="bt papel" style="grid-column:1/-1" data-r="2">Encerrar a partida para todos</button>' : ''}</div>`; $('caixa').hidden = false;
  }
  $('caixa').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('caixa').hidden = true; if (b.dataset.r === '1') sair(); if (b.dataset.r === '2') con.acao({ a: 'lobby' }); });
  if ($('tvAdm')) $('tvAdm').addEventListener('click', (e) => { const b = e.target.closest('[data-tv]'); if (b && !b.disabled) con.acao(b.dataset.tv === 'menu' ? { a: 'menu' } : { a: 'modo', q: b.dataset.tv }); });
  addEventListener('popstate', () => { if (!con) return; hist('pushState'); if (!$('zoeira').hidden) { $('zoeira').hidden = true; return; } confirma(); });
  $('btSair').onclick = $('btSairLb').onclick = confirma;

  // ---------------------------------------------------------------- sala de espera
  const link = () => { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('sala', con.codigo); return u.href; };
  $('btConvite').onclick = async () => {
    const t = `Puxa uma cadeira! Truco no boteco, sala ${con.codigo}`;
    if (navigator.share) { try { await navigator.share({ title: 'Truco do Boteco', text: t, url: link() }); } catch { } return; }
    try { await navigator.clipboard.writeText(t + ': ' + link()); status('Convite copiado. É só colar na conversa.'); setTimeout(() => status(''), 2500); } catch { open('https://wa.me/?text=' + encodeURIComponent(t + ': ' + link()), '_blank'); }
  };
  $('btComecar').onclick = () => con && con.acao({ a: 'comeca' });
  $('lbMesa').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) con.acao({ a: 'senta', s: +b.dataset.s }); });
  function pintaLobby() {
    mostra('lobby'); poe('lbCod', esc(v.cod));
    const cad = (s) => { const l = v.lug[s]; return l ? `<div class="cad">${AV.tampa(l.av, s % 2 === v.eu % 2 ? '#1f6b46' : '#1d4f9c')}<span>${esc(l.nome)}<small>${s === v.eu ? 'você' : s === v.chefe ? 'criou a sala' : ''}${l.off ? ' fora do ar' : ''}</small></span></div>` : `<button class="cad vaga" data-s="${s}">Sentar aqui</button>`; };
    poe('lbMesa', v.n === 2 ? `<div class="dupla"><h2>Mano a mano</h2>${cad(0)}${cad(1)}</div>` : `<div class="dupla"><h2>Dupla 1</h2>${cad(0)}${cad(2)}</div><div class="dupla"><h2>Dupla 2</h2>${cad(1)}${cad(3)}</div>`);
    const tem = v.lug.filter(Boolean).length, falta = v.n - tem, chefe = v.eu === v.chefe;
    $('lbAviso').textContent = falta ? (falta === 1 ? 'Falta 1 pessoa.' : `Faltam ${falta} pessoas.`) + (chefe ? ' Se começar agora, robôs completam a mesa.' : '') : 'Mesa completa!';
    $('btComecar').disabled = !chefe; $('btComecar').textContent = !chefe ? `Esperando ${v.lug[v.chefe] ? v.lug[v.chefe].nome : ''}` : falta ? 'Começar com robôs' : 'Começar';
    if (v.tv) poe('tvAdm', !chefe ? '' : `<p class="ou">Como vai ser?</p><div class="dois"><button class="bt ${v.modo === 'ind' ? 'ouro' : 'papel'}" data-tv="ind" ${v.gente > 2 ? 'disabled' : ''}>1 contra 1<small>${v.gente > 2 ? 'só com 2 pessoas' : 'cada um por si'}</small></button><button class="bt ${v.modo === 'dup' ? 'ouro' : 'papel'}" data-tv="dup">Duplas<small>${v.gente < 4 ? 'robôs completam' : '2 contra 2'}</small></button></div><button class="bt linha" data-tv="menu">Voltar ao menu na TV</button>`);
    if (sentadosAntes !== null && tem > sentadosAntes) Som.toca('vez'); sentadosAntes = tem;
  }

  // ---------------------------------------------------------------- mesa
  const geo = {};
  function mede() {
    const w = innerWidth, h = innerHeight; escala = Math.min(w / 390, h / 680, 1.7);
    W = Math.min(w / escala, 470); H = Math.min(h / escala, 900);
    const p = $('palco').style; p.width = W + 'px'; p.height = H + 'px'; p.transform = `translate(${(w - W * escala) / 2}px,${(h - H * escala) / 2}px) scale(${escala})`;
    geo.tT = 112; geo.tB = H - 262; const a = geo.tT + 62, b = geo.tB - 22, ch = 84;
    geo.cy = (a + b) / 2; geo.dy = Math.min(112, Math.max(76, (b - a - ch) / 2)); geo.cx = W / 2; geo.dx = Math.min(92, W / 2 - 80 - 32);
    $('tampo').style.cssText = `top:${geo.tT}px;height:${geo.tB - geo.tT}px`;
    $('pilula').style.top = (geo.tB - 12) + 'px'; $('mao').style.cssText = `top:${H - 244}px;height:160px`;
    $('tampo').innerHTML = `<svg viewBox="0 0 346 400" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#ffffff80" stroke-width="3"><circle cx="286" cy="88" r="22"/><circle cx="60" cy="338" r="20"/></g><circle cx="291" cy="334" r="21" fill="#7a4a12" opacity=".3"/><circle cx="288" cy="328" r="21" fill="#e9f1ee"/><circle cx="288" cy="328" r="17" fill="#e79a12"/><circle cx="288" cy="328" r="14" fill="#fff8e4"/></svg>`;
  }
  const rel = (s) => v.n === 2 ? (s === v.eu ? 0 : 2) : (s - v.eu + 4) % 4;        // 0 eu, 1 direita, 2 frente, 3 esquerda
  const lugPos = (r) => r === 2 ? [geo.cx - 36, geo.tT - 22] : r === 1 ? [W - 78, geo.cy - 62] : r === 3 ? [6, geo.cy - 62] : [geo.cx - 36, H - 230];
  const meio = (s) => { const r = rel(s); const [x, y] = lugPos(r); return r === 0 ? [geo.cx, geo.tB + 10] : [x + 36, y + 36]; };
  const ctPos = (r) => [[0, geo.dy], [geo.dx, 8], [0, -geo.dy], [-geo.dx, 8]][r];
  const palitos = (n) => { let s = '', x = 0; for (let k = 0; k < n; k++) { if (k % 5 < 4) { s += `<path d="M${x} 2v20" stroke="#f3d79b" stroke-width="3"/><circle cx="${x}" cy="3" r="2.600" fill="#e2483d"/>`; x += 7; } else { s += `<path d="M${x - 32} 18L${x - 3} 6" stroke="#f3d79b" stroke-width="3"/>`; x += 5; } } return `<svg width="84" height="24" viewBox="-4 0 84 24" aria-hidden="true">${s}</svg>`; };
  const meuT = () => v.eu % 2, dupla = () => v.n === 4;
  const nos = () => dupla() ? 'Nós' : 'Você', eles = () => dupla() ? 'Eles' : v.lug[1 - v.eu].nome;
  const corT = (s) => s % 2 === meuT() ? '#1f6b46' : '#1d4f9c';

  function pinta() {
    if (!v) return;
    if (v.fase === 'lobby') return pintaLobby();
    if ($('jogo').hidden) { mostra('jogo'); mede(); }
    if (v.fase === 'pronto') return;
    const t = meuT(), minha = v.fase === 'joga' && v.vez === v.eu;
    const col = (n, p, d) => `<div class="${d}"><div class="r">${esc(n)}</div><div class="p"><b>${p}</b>${palitos(p)}</div></div>`;
    const bol = [0, 1, 2].map((i) => `<i class="${v.vazas[i] === undefined ? '' : v.vazas[i] < 0 ? 'e' : v.vazas[i] === t ? 'a' : 'b'}"></i>`).join('');
    poe('placar', col(nos(), v.pts[t], '') + `<div class="v">vale<b>${v.valor}</b><div class="vz">${bol}</div></div>` + col(eles(), v.pts[1 - t], 'dir'));
    // cadeiras
    const ativos = v.fase === 'joga' ? [v.vez] : v.fase === 'pedido' ? v.lug.map((_, i) => i).filter((i) => i % 2 !== v.pedido.s % 2) : v.fase === 'onze' ? v.lug.map((_, i) => i).filter((i) => i % 2 === v.onze) : [];
    poe('lugares', v.lug.map((l, s) => { const r = rel(s); if (!r) return ''; const [x, y] = lugPos(r); const mini = '<i></i>'.repeat(v.qtd[s]);
      return `<div class="lug ${ativos.includes(s) ? 'vez' : ''} ${l.off || l.aus ? 'off' : ''}" style="left:${x}px;top:${y}px">${AV.tampa(l.av, corT(s))}<b>${esc(l.nome)}</b>${l.auto ? '<span class="sel">robô</span>' : ''}<div class="mini" ${r === 2 ? 'style="position:absolute;left:84px;top:22px"' : ''}>${mini}</div></div>`; }).join(''));
    // cartas na mesa
    const w = 60, antes = cache.naMesa || '', ids = [];
    let h = carta('?', 54, `left:${geo.cx - 37}px;top:${geo.cy - 38}px`) + carta(v.vira, 54, `left:${geo.cx - 19}px;top:${geo.cy - 32}px;--r:8deg`);
    if (v.fase === 'joga' && minha) { const [x, y] = ctPos(0); h += `<div class="slot" style="width:${w}px;height:${w * 1.4}px;left:${geo.cx + x - w / 2}px;top:${geo.cy + y - w * .7}px"></div>`; }
    for (const m of v.mesa) {
      const r = rel(m.s), [x, y] = ctPos(r), id = v.dono + '.' + v.vazas.length + '.' + m.s, mx = meio(m.s); ids.push(id);
      const fimV = v.mesa.length === v.n, g = fimV ? (m.s === v.ganhou ? 'ganhou' + (m.s % 2 === t ? '' : ' ele') : v.ganhou == null ? '' : 'perdeu') : '';
      h += carta(m.c, w, `left:${geo.cx + x - w / 2}px;top:${geo.cy + y - w * .7}px;--r:${[-3, 8, 4, -9][r]}deg;--dx:${mx[0] - geo.cx - x}px;--dy:${mx[1] - geo.cy - y}px`, { cl: (antes.includes('|' + id + '|') ? '' : 'nova ') + g });
    }
    const mx = TRUCO.manilha(v.vira);
    h += `<div class="rot" style="left:${dupla() ? 34 : 46}px;top:${geo.tB - 48}px;text-align:left">Manilha: ${mx}<br>${v.ferro ? 'Mão de ferro' : v.valor === 3 && v.onze != null ? 'Mão de onze' : ''}</div>`;
    poe('cartas', h); cache.naMesa = '|' + ids.join('|') + '|';
    // minha mão
    if (!v.cobre) cobrir = false;
    const n = v.mao.length, cw = 114, gap = Math.min(104, (W - 24 - cw) / 2);
    const mao = v.mao.map((c, i) => { const k = i - (n - 1) / 2; return carta(cobrir ? '?' : c, cw, `left:${geo.cx + k * gap - cw / 2}px;top:${8 + Math.abs(k) * 7}px;--r:${k * 7}deg;z-index:${i}`, { bt: i, dis: !minha, ex: c !== '?' && c[0] === mx ? `<em class="mnl">${{ c: 'zap', h: 'copas', s: 'espadilha', d: 'pica-fumo' }[c[1]]}</em>` : '' }); }).join('');
    poe('mao', mao); $('mao').classList.toggle('vez', minha);
    $('btTruco').disabled = !v.pode; $('btTruco').textContent = v.valor === 1 ? 'Truco!' : (TRUCO.NOME[TRUCO.PROX[v.valor]] || 'Doze') + '!';
    $('btCobre').hidden = !v.cobre; $('btCobre').setAttribute('aria-pressed', cobrir);
    pilula(); pergunta();
  }
  function pilula() {
    if (!v || $('jogo').hidden) return; let t = '', eu = false; const q = Math.ceil((fimEm - Date.now()) / 1000), cd = fimEm && q <= 12 && q >= 0 ? ` ${q}` : '';
    if (v.fase === 'joga') { eu = v.vez === v.eu; t = eu ? (cobrir ? 'Escolha a carta que vai virada' : v.ferro ? 'Sua vez, no escuro!' : 'Sua vez') + cd : 'Vez de ' + v.lug[v.vez].nome + cd; }
    else if (v.fase === 'pedido') t = v.pedido.s % 2 === meuT() ? 'Será que eles vêm?' + cd : '';
    else if (v.fase === 'onze') t = v.onze === meuT() ? '' : 'Eles estão na mão de onze' + cd;
    if ($('pilula').textContent !== t) $('pilula').textContent = t; $('pilula').className = eu ? 'eu' : '';
    const c = $('pergunta').querySelector('[data-cd]'); if (c) c.textContent = cd ? 'Responda em' + cd + ' s' : '';
  }
  setInterval(pilula, 500);

  function pergunta() {
    const t = meuT(); let h = '';
    const mao = (cs, r) => `<div><div>${r}</div>${cs.map((c) => carta(c, 46)).join('')}</div>`;
    if (v.fase === 'pedido' && v.pedido.s % 2 !== t) {
      const q = v.pedido, l = v.lug[q.s], cor = { 3: 1, 6: 3, 9: 6, 12: 9 }[q.v], prox = TRUCO.PROX[q.v];
      h = grito(TRUCO.NOME[q.v] + '!') + `<div class="qd"><div class="qm">${AV.tampa(l.av, '#1d4f9c', true)}<span>${esc(l.nome)} pediu ${q.v === 3 ? 'truco' : TRUCO.NOME[q.v].toLowerCase()}. A mão passa a valer ${q.v}. Se correr, ${dupla() ? 'eles levam' : 'ele leva'} ${cor}.<br><small data-cd></small></span></div>
        <div class="grp">${mao(v.mao, 'Sua mão')}${mao([v.vira], 'Vira')}</div>
        <button class="bt verde alfa cheio" data-r="aceita">Aceito</button><button class="bt papel alfa" data-r="corre" ${prox ? '' : 'style="grid-column:1/-1"'}>Corro</button>${prox ? `<button class="bt ouro alfa" data-r="aumenta">${TRUCO.NOME[prox]}!</button>` : ''}</div>`;
    } else if (v.fase === 'onze' && v.onze === t) {
      h = `<div class="qd"><div class="qm"><span>Mão de onze! ${v.maoPar ? 'Olhe as suas cartas e as da sua dupla.' : 'Olhe as suas cartas.'} Se jogar, vale 3. Se correr, ${dupla() ? 'eles levam' : 'o outro leva'} 1.<br><small data-cd></small></span></div>
        <div class="grp">${mao(v.mao, 'Sua mão')}${v.maoPar ? mao(v.maoPar, esc(v.lug[(v.eu + 2) % 4].nome)) : ''}</div><div class="grp">${mao([v.vira], 'Vira')}</div>
        <button class="bt verde alfa cheio" data-onze="1">Vamos jogar</button><button class="bt papel alfa cheio" data-onze="0">Corro</button></div>`;
    } else if (v.fase === 'fim') {
      const g = v.res.t, ganhei = g === t, cs = v.lug.map((l, i) => [l, i]).filter((x) => x[1] % 2 === g);
      h = `<div class="fim"><h2>${ganhei ? (dupla() ? 'Ganhamos!' : 'Você ganhou!') : 'Perdemos...'.replace('Perdemos', dupla() ? 'Perdemos' : 'Você perdeu')}</h2><p>${v.pts[g]} a ${v.pts[1 - g]}. ${ganhei ? 'A conta é deles.' : 'A conta é ' + (dupla() ? 'nossa.' : 'sua.')}</p><div class="tc">${cs.map(([l, i]) => `<div>${AV.tampa(l.av, corT(i), true)}${esc(l.nome)}</div>`).join('')}</div><p>Partidas: ${esc(nos())} ${v.partidas[t]} x ${v.partidas[1 - t]} ${esc(eles())}</p></div>
        ${v.tv ? (v.eu === v.chefe ? '<div class="qd"><button class="bt ouro alfa cheio" data-x="denovo">Jogar de novo</button><button class="bt papel cheio" data-x="lobby">Mudar os times</button></div>' : '<div class="qd"><div class="qm"><span>' + esc((v.lug[v.chefe] || {}).nome || "O administrador") + ' escolhe se tem outra.</span></div></div>') : `<div class="qd"><button class="bt ouro alfa cheio" data-x="denovo">Jogar de novo</button><button class="bt papel cheio" data-x="sair">Sair</button></div>`}`;
    }
    if (poe('pergunta', h)) $('zoeira').hidden = true;
    $('pergunta').hidden = !h;
  }
  const manda = (b) => { if (!con || !v) return; b.m = v.m; con.acao(b); };
  let tocou = '';
  $('mao').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled || tocou === v.m) return; tocou = v.m; const m = v.m; setTimeout(() => { if (tocou === m) tocou = ''; }, 2500); manda({ a: 'joga', i: +b.dataset.i, cob: cobrir }); cobrir = false; });
  $('btTruco').onclick = () => manda({ a: 'truco' });
  $('btCobre').onclick = () => { cobrir = !cobrir; pinta(); };
  $('pergunta').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.r) manda({ a: 'resp', r: d.r }); else if (d.onze) manda({ a: 'onze', joga: d.onze === '1' }); else if (d.x === 'denovo') manda({ a: 'denovo' }); else if (d.x === 'lobby') manda({ a: 'lobby' }); else if (d.x === 'sair') sair(); });

  // ---------------------------------------------------------------- zoeira
  function abreZoeira() {
    if (!v || !v.lug[alvo] || alvo === v.eu) alvo = (v.eu + 1) % v.n;
    const al = v.lug.map((l, s) => s === v.eu ? '' : `<button data-p="${s}" aria-pressed="${s === alvo}">${AV.tampa(l.av, corT(s))}${esc(l.nome)}</button>`).join('');
    $('zoeira').innerHTML = `<button class="fecha" aria-label="Fechar">×</button><h3>Mandar a letra</h3><div class="fr">${G.FRASES.map((f, i) => `<button data-f="${i}">${esc(f)}</button>`).join('')}</div><h3>Jogar em quem?</h3><div class="alvo">${al}</div><div class="it">${G.ITENS.map((q) => `<button data-q="${q}">${item(q)}${ITEM[q][0]}</button>`).join('')}</div>`;
    $('zoeira').hidden = false;
  }
  $('btZoar').onclick = () => { if ($('zoeira').hidden) abreZoeira(); else $('zoeira').hidden = true; };
  $('zoeira').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.p) { alvo = +d.p; abreZoeira(); return; } if (d.f) con.acao({ a: 'frase', i: +d.f }); if (d.q) con.acao({ a: 'item', q: d.q, p: alvo }); $('zoeira').hidden = true; });
  $('tampo').parentNode.addEventListener('pointerdown', (e) => { if (!$('zoeira').hidden && !e.target.closest('#zoeira,#btZoar')) $('zoeira').hidden = true; });
  const alto = () => { $('btSom').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${Som.ligado ? '<path d="M17 9q2 3 0 6M20 6q4 6 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`; $('btSom').setAttribute('aria-pressed', Som.ligado); };
  alto(); $('btSom').onclick = () => { Som.ligado = !Som.ligado; G.lembra(kSom, Som.ligado ? '1' : '0'); alto(); Som.toca('vez'); };

  function balao(s, txt) {
    const r = rel(s), [x, y] = meio(s), d = document.createElement('div'); d.className = 'balao' + (r === 0 ? ' cima' : ''); d.textContent = txt; $('baloes').querySelectorAll(`[data-s="${s}"]`).forEach((b) => b.remove()); d.dataset.s = s; $('baloes').append(d);
    const w = d.offsetWidth, lx = Math.max(8, Math.min(W - w - 8, x - w / 2)); d.style.left = lx + 'px'; d.style.setProperty('--px', Math.max(12, Math.min(w - 26, x - lx - 7)) + 'px');
    d.style.top = (r === 0 ? y - 30 - d.offsetHeight : y + 64) + 'px'; setTimeout(() => d.remove(), 2800);
  }
  function voa(e) {
    const a = meio(e.s), b = meio(e.p), d = document.createElement('div'); d.className = 'voa'; d.innerHTML = item(e.q); d.style.left = b[0] + 'px'; d.style.top = b[1] + 'px'; $('baloes').append(d);
    const fim = () => { Som.toca(e.q); if (e.p === v.eu) Som.vibra(120); d.classList.add('bateu'); setTimeout(() => d.remove(), 1300); };
    const dx = a[0] - b[0], dy = a[1] - b[1];
    if (d.animate) d.animate([{ transform: `translate(${dx}px,${dy}px) scale(.6)` }, { transform: `translate(${dx / 2}px,${dy / 2 - 70}px) rotate(200deg) scale(1.3)`, offset: .5 }, { transform: 'translate(0,0) rotate(360deg) scale(1.2)' }], { duration: 560, easing: 'ease-in' }).onfinish = fim; else fim();
  }
  let cT = 0;
  function cartaz(h, ms) { clearTimeout(cT); $('cartaz').innerHTML = h; $('cartaz').hidden = false; cT = setTimeout(() => { $('cartaz').hidden = true; }, ms); }
  const faixa = (a, b, ms) => cartaz(`<div class="faixa"><h2>${a}</h2>${b ? `<p>${b}</p>` : ''}</div>`, ms || 2300);

  // ---------------------------------------------------------------- o que chega da sala
  let fila = [], ultOi = 0;
  function visao(x) {
    if (x.jogo !== 'truco') return;
    const a = v; v = x; fimEm = x.falta ? Date.now() + x.falta : 0;
    if (x.cod) G.lembra('volta', JSON.stringify({ cod: x.cod, n: x.n, lug: x.lug, fase: x.fase, pts: x.pts, partidas: x.partidas, dono: x.dono, chefe: x.chefe }));
    if (x.fase !== 'lobby' && (!a || a.fase === 'lobby')) { mostra('jogo'); mede(); $('cartaz').hidden = true; }
    const vezAntes = a && a.fase === 'joga' && a.vez === a.eu, vezAgora = x.fase === 'joga' && x.vez === x.eu;
    pinta();
    if (vezAgora && !vezAntes) { Som.toca('vez'); Som.vibra(40); }
    // a queda antiga chegou depois da volta: avisa que continua aqui
    const l = x.lug[x.eu]; if (l && l.off && document.visibilityState === 'visible' && Date.now() - ultOi > 3000) { ultOi = Date.now(); con && con.acao({ a: 'oi' }); }
    const f = fila; fila = []; f.forEach(aviso);
  }
  function aviso(e) {
    if (!v || (v.fase !== 'lobby' && !v.pts)) { fila.push(e); return; }
    if (e.t === 'entrou') { if (v.fase !== 'lobby') faixa(esc(e.nome) + ' chegou', 'Puxou a cadeira do robô.', 1600); return; }
    if (e.t === 'saiu') { if (v.fase !== 'lobby') faixa(esc(e.nome) + ' saiu', 'Um robô sentou no lugar.', 1800); return; }
    if (v.fase === 'lobby') return;
    const l = e.s != null ? v.lug[e.s] : null, tom = l ? AV.A[l.av].tom : 1, meu = (t) => t === meuT(), nome = l ? esc(l.nome) : '';
    switch (e.t) {
      case 'dar': tocou = ''; Som.toca('dar'); $('mao').classList.remove('dando'); void $('mao').offsetWidth; $('mao').classList.add('dando'); setTimeout(() => $('mao').classList.remove('dando'), 700);
        if (e.ferro) faixa('Mão de ferro', '11 a 11. Ninguém vê as próprias cartas. Quem levar, ganha.', 2800); break;
      case 'carta': Som.toca(e.zap ? 'zap' : 'carta'); if (e.zap) { Som.vibra([60, 40, 120]); balao(e.s, 'Zap!'); Som.fala('Zap!', tom, true); } break;
      case 'vaza': setTimeout(() => Som.toca(e.g < 0 ? 'papo' : meu(e.g) ? 'ganha' : 'perde'), 350); if (e.g < 0) faixa('Cangou!', 'Empatou a rodada.', 1500); break;
      case 'truco': { Som.toca('truco'); Som.vibra([80, 40, 80, 40, 160]); const N = TRUCO.NOME[e.v]; setTimeout(() => Som.fala(e.v === 3 ? 'Trucooo, ladrão!' : N + ', ladrão!', tom, true), 260); if (meu(e.s % 2)) cartaz(grito(N + '!'), 1500); break; }
      case 'aceita': Som.toca('aceita'); faixa('Aceitou!', `${e.s === v.eu ? 'Você' : nome} topou. A mão vale ${e.v}.`, 1500); Som.fala('Desce!', tom, true); break;
      case 'corre': Som.toca('corre'); balao(e.s, 'Corro!'); break;
      case 'onzeJoga': faixa('Mão de onze', 'Vão jogar. Vale 3, sem truco.', 1700); break;
      case 'mao': setTimeout(() => { if (!v || v.fase !== 'maoFim') return; Som.toca(e.g < 0 ? 'papo' : meu(e.g) ? 'ganha' : 'perde');
        faixa(e.g < 0 ? 'Ninguém leva' : meu(e.g) ? (dupla() ? 'Nós levamos!' : 'Você levou!') : (dupla() ? 'Eles levaram' : esc(eles()) + ' levou'), e.g < 0 ? 'As três rodadas empataram.' : `${e.p === 1 ? '1 ponto' : e.p + ' pontos'}${e.como === 'correu' ? ', o outro lado correu' : ''}.`, 2200); }, e.como === 'correu' ? 900 : 60); break;
      case 'fim': Som.toca(meu(e.g) ? 'fim' : 'perde'); $('cartaz').hidden = true; break;
      case 'demorou': balao(e.s, 'Dormiu na mesa...'); break;
      case 'frase': balao(e.s, G.FRASES[e.i]); Som.toca('papo'); Som.fala(G.FRASES[e.i], tom); break;
      case 'item': voa(e); break;
    }
  }
  addEventListener('resize', () => { if (!$('jogo').hidden) { mede(); for (const k in cache) if (k !== 'naMesa') delete cache[k]; pinta(); } });
  mede(); if (G.MESA_TV && G.Sessao.conhece(G.MESA_TV) && $('nome').value) $('fEntrar').requestSubmit();
  if (!par.has('mock')) setTimeout(Rede.aquece, 600); else if (par.get('mock')) Rede.aquece();
})(window);
