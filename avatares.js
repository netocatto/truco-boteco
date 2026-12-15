// Os figuras do boteco. Cada um é um busto em SVG (100x100), com cara normal e cara de grito.
(function (G) {
  'use strict';
  const K = '#24150f';
  const olho = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 3.4}" fill="${K}"/><circle cx="${x + 1.2}" cy="${y - 1.2}" r="1.1" fill="#fff"/>`;
  const olhos = (y) => olho(40, y || 50) + olho(60, y || 50);
  const sob = (c, y, t) => `<path d="M33 ${y + (t || 0)}Q40 ${y - 4} 46 ${y}M54 ${y}Q60 ${y - 4} 67 ${y + (t || 0)}" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  const boca = (g, y) => g ? `<ellipse cx="50" cy="${y + 3}" rx="10" ry="9" fill="#5a1414"/><path d="M42 ${y - 1}Q50 ${y - 4} 58 ${y - 1}L57 ${y + 2}H43z" fill="#fff"/><path d="M43 ${y + 8}Q50 ${y + 3} 57 ${y + 8}Q50 ${y + 14} 43 ${y + 8}z" fill="#e2605a"/>`
    : `<path d="M41 ${y}Q50 ${y + 9} 59 ${y}" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const sorriso = (g, y) => g ? boca(1, y) : `<path d="M39 ${y - 1}H61Q59 ${y + 10} 50 ${y + 10}T39 ${y - 1}z" fill="#fff" stroke="${K}" stroke-width="2"/>`;
  const cabeca = (p, e) => `<path d="M43 68h14v14H43z" fill="${e}"/><circle cx="26.500" cy="53" r="5.500" fill="${e}"/><circle cx="73.500" cy="53" r="5.500" fill="${e}"/><path d="M27 46Q27 24 50 24T73 46V54Q73 76 50 76T27 54z" fill="${p}"/><path d="M62 26Q73 32 73 46V54Q73 76 50 76Q66 68 66 50Q67 36 62 26z" fill="${e}" opacity=".45"/>`;
  const corpo = (c, e) => `<path d="M8 104Q8 80 36 77L50 84 64 77Q92 80 92 104z" fill="${c}"/><path d="M70 78Q92 82 92 104H78Q80 88 70 78z" fill="${e}"/>`;
  const nariz = (c, r) => `<ellipse cx="50" cy="57" rx="${r || 4.5}" ry="${(r || 4.5) * .85}" fill="${c}"/>`;
  const bigode = (c, y) => `<path d="M50 ${y}Q43 ${y - 4} 37 ${y}Q33 ${y + 3} 29 ${y - 1}Q32 ${y + 9} 41 ${y + 7}Q47 ${y + 6} 50 ${y + 3}Q53 ${y + 6} 59 ${y + 7}Q68 ${y + 9} 71 ${y - 1}Q67 ${y + 3} 63 ${y}Q57 ${y - 4} 50 ${y}z" fill="${c}"/>`;

  const A = {
    ze: { nome: 'Seu Zé', papel: 'dono do boteco', tom: .75, bg: '#2f7d5b', d: (g) =>
      corpo('#f3efe2', '#d8d0ba') + '<path d="M30 84V104H70V84Q60 90 50 90T30 84z" fill="#1f4fa0"/><path d="M30 78L34 104M70 78L66 104" stroke="#1f4fa0" stroke-width="4"/><path d="M74 78Q86 82 90 92L84 104H74z" fill="#fff"/><path d="M76 84l10 6M74 92l12 5" stroke="#d2322d" stroke-width="2"/>' +
      cabeca('#e9a877', '#c98254') + '<path d="M27 50Q22 38 30 33Q28 42 31 50zM73 50Q78 38 70 33Q72 42 69 50z" fill="#4a4340"/><ellipse cx="43" cy="31" rx="8" ry="4" fill="#fff" opacity=".4" transform="rotate(-18 43 31)"/>' + sob('#4a4340', 43) + olhos(49) + (g ? boca(1, 69) : '') + nariz('#d98a5c', 5) + bigode('#4a4340', 61) },
    cida: { nome: 'Dona Cida', papel: 'rainha da coxinha', tom: 1.35, bg: '#c8577a', d: (g) =>
      corpo('#f6c21c', '#d79f0c') + '<path d="M34 79Q50 96 66 79V104H34z" fill="#fff"/><path d="M42 90q8 6 16 0" stroke="#d2322d" stroke-width="2" fill="none"/>' +
      '<path d="M24 50Q18 66 28 72L34 60zM76 50Q82 66 72 72L66 60z" fill="#2a1512"/>' + cabeca('#8d5535', '#6f3f25') + '<path d="M24 45Q24 17 50 17T76 45Q62 32 50 32T24 45z" fill="#d2322d"/><g fill="#fff"><circle cx="36" cy="30" r="2.400"/><circle cx="48" cy="24" r="2.400"/><circle cx="61" cy="28" r="2.400"/><circle cx="70" cy="37" r="2.200"/></g><path d="M72 22q10-9 14 0q-2 8-12 6zM74 26q8 4 5 13q-8-2-9-11z" fill="#b3241f"/>' +
      sob('#2a1512', 43) + olhos(50) + '<path d="M34 47l-4-2M66 47l4-2" stroke="#24150f" stroke-width="2"/>' + nariz('#6f3f25', 4) + (g ? boca(1, 66) : '<path d="M41 65Q50 62 59 65Q50 74 41 65z" fill="#c21f3a"/>') + '<circle cx="26" cy="64" r="5" fill="none" stroke="#ffd23c" stroke-width="2.500"/><circle cx="74" cy="64" r="5" fill="none" stroke="#ffd23c" stroke-width="2.500"/>' },
    malandro: { nome: 'Malandro', papel: 'mestre do blefe', tom: .95, bg: '#e08a1e', d: (g) =>
      corpo('#fbf8ee', '#ddd6c2') + '<path d="M36 77L50 100 64 77 50 84z" fill="#16110f"/><path d="M39 79l11 18 11-18-11 6z" fill="#d2322d"/><path d="M41 82l18 0M44 88h12M47 94h6" stroke="#fff" stroke-width="2"/><path d="M34 77L46 104H40L28 79zM66 77L54 104H60L72 79z" fill="#e9e2cf"/>' +
      cabeca('#a66a42', '#82502f') + '<path d="M27 46Q30 36 50 36T73 46V36H27z" fill="#1b1210"/>' + '<ellipse cx="50" cy="35" rx="39" ry="7.500" fill="#e9dfc4"/><path d="M28 34Q27 12 41 13Q50 17 59 13Q73 12 72 34Q50 41 28 34z" fill="#fbf4dd"/><path d="M28 28Q50 35 72 28V34Q50 41 28 34z" fill="#d2322d"/>' +
      sob('#1b1210', 45, -2) + olho(40, 51) + (g ? olho(60, 51) : '<path d="M55 51Q60 55 66 51" stroke="#24150f" stroke-width="3" fill="none" stroke-linecap="round"/>') + nariz('#82502f', 4) + '<path d="M40 63Q50 59 60 63" stroke="#1b1210" stroke-width="2.400" fill="none"/>' + (g ? boca(1, 67) : '<path d="M42 67Q54 73 62 65" stroke="#24150f" stroke-width="3" fill="none" stroke-linecap="round"/>') },
    garcom: { nome: 'Garçom', papel: 'desce mais uma', tom: 1.1, bg: '#356fb3', d: (g) =>
      corpo('#1b1513', '#0d0a09') + '<path d="M36 77L50 106 64 77 50 84z" fill="#fff"/><path d="M50 85L39 79V92zM50 85L61 79V92z" fill="#c4161c"/><circle cx="50" cy="85.500" r="3" fill="#8d0f12"/>' +
      cabeca('#f0bd93', '#d3976a') + '<path d="M27 48Q24 22 48 21Q74 19 73 48Q69 38 64 34Q48 38 34 32Q29 38 27 48z" fill="#1c1411"/><path d="M36 27Q50 22 64 28" stroke="#5a4a42" stroke-width="2" fill="none"/>' + sob('#1c1411', 43) + olhos(50) + nariz('#d3976a', 4) + '<path d="M42 62.500Q50 59 58 62.500" stroke="#1c1411" stroke-width="3" fill="none" stroke-linecap="round"/>' + (g ? boca(1, 67) : '<path d="M42 67Q50 73 58 67" stroke="#24150f" stroke-width="2.600" fill="none" stroke-linecap="round"/>') },
    cana: { nome: 'Pé de Cana', papel: 'só mais uma', tom: .65, bg: '#7a5aa6', d: (g) =>
      corpo('#6f8f4a', '#55713a') + '<path d="M38 78L50 94 62 78 50 84z" fill="#e6a37c"/>' +
      cabeca('#eeb08a', '#cf8861') + '<path d="M27 56Q27 78 50 79T73 56Q70 70 50 70T27 56z" fill="#8c7466" opacity=".55"/>' + '<path d="M27 46Q24 36 30 30L34 40zM73 46Q76 36 70 30L66 40z" fill="#5c4335"/><g transform="rotate(-10 50 30)"><path d="M25 35Q25 15 50 15T75 35Q50 28 25 35z" fill="#b5482d"/><path d="M22 36Q50 25 78 36Q80 41 76 41Q50 32 24 41Q20 41 22 36z" fill="#8f351f"/><circle cx="50" cy="14" r="4" fill="#f6c21c"/></g>' +
      '<circle cx="36" cy="60" r="6" fill="#e2483d" opacity=".5"/><circle cx="64" cy="60" r="6" fill="#e2483d" opacity=".5"/>' + (g ? olhos(50) : olhos(51) + '<path d="M34 46H46V50.500H34zM54 46H66V50.500H54z" fill="#e09c74"/><path d="M34 50.500H46M54 50.500H66" stroke="#24150f" stroke-width="2"/>') + nariz('#d8342c', 7) + (g ? boca(1, 69) : '<path d="M40 68Q46 74 50 69T61 67" stroke="#24150f" stroke-width="3" fill="none" stroke-linecap="round"/>') },
    estrada: { nome: 'Rei da Estrada', curto: 'Carreta', papel: 'caminhoneiro', tom: .6, bg: '#b8502a', d: (g) =>
      corpo('#b3241f', '#8a1714') + '<g stroke="#24150f" stroke-width="4" opacity=".55"><path d="M22 80V104M38 79V104M62 79V104M78 80V104M10 94H90"/></g><path d="M40 79L50 92 60 79 50 84z" fill="#fff"/>' +
      cabeca('#e3a070', '#bf7a4d') + '<path d="M26 50Q26 84 50 84T74 50Q72 60 64 60Q50 55 36 60Q28 60 26 50z" fill="#5b3720"/>' + (g ? boca(1, 67) : '<path d="M42 67Q50 72 58 67" stroke="#f3d6bd" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M57 68L70 64" stroke="#f3d79b" stroke-width="2.400" stroke-linecap="round"/>') +
      '<path d="M26 40Q24 14 50 14T74 40Q50 33 26 40z" fill="#1f4fa0"/><path d="M34 36Q33 17 50 17T66 36Q50 32 34 36z" fill="#fff"/><path d="M24 41Q50 31 76 41Q86 45 82 48Q50 37 18 48Q14 45 24 41z" fill="#173c7c"/><path d="M50 20l2.600 5.200 5.800.8-4.200 4 1 5.700-5.200-2.700-5.200 2.700 1-5.700-4.200-4 5.800-.8z" fill="#d2322d"/>' + olhos(52) + nariz('#cf8a5c', 5) },
    vovo: { nome: 'Vô Dito', papel: 'joga desde 1958', tom: .8, bg: '#5c7a86', d: (g) =>
      corpo('#8a6b45', '#6c5233') + '<path d="M38 78L50 100 62 78 50 84z" fill="#fff"/><path d="M47 85h6l2 14-5 6-5-6z" fill="#1f6b46"/>' +
      cabeca('#f2c8a6', '#d8a27b') + '<path d="M28 50Q22 44 27 36L33 42zM72 50Q78 44 73 36L67 42z" fill="#fff"/><path d="M22 36Q24 15 52 15T79 33Q78 40 70 39Q50 31 30 41Q20 42 22 36z" fill="#59626b"/><path d="M22 36Q36 28 50 29Q40 34 30 41Q20 42 22 36z" fill="#444c54"/><circle cx="52" cy="15.500" r="2.500" fill="#444c54"/>' +
      olhos(51) + '<g fill="#ffffff44" stroke="#24150f" stroke-width="2.400"><circle cx="39" cy="51" r="8.500"/><circle cx="61" cy="51" r="8.500"/><path d="M47.500 50Q50 48 52.500 50" fill="none"/></g>' + nariz('#dfa37c', 5) + (g ? boca(1, 69) : '') + bigode('#ffffff', 62) },
    pescador: { nome: 'Pescador', papel: 'conta cada uma', tom: 1, bg: '#2e8c93', d: (g) =>
      corpo('#7d8a52', '#626d3e') + '<path d="M36 77L50 92 64 77 50 84z" fill="#f3efe2"/><path d="M20 90h14v12H20zM66 90h14v12H66z" fill="#565f36"/>' +
      cabeca('#c98255', '#a3633c') + '<path d="M27 56Q27 77 50 77T73 56Q68 68 50 67T27 56z" fill="#3a241a" opacity=".45"/>' + '<path d="M29 36Q30 14 50 14T71 36z" fill="#c9b27a"/><path d="M14 43Q22 31 50 31T86 43Q84 48 76 44Q50 34 24 44Q16 48 14 43z" fill="#a8915a"/><path d="M30 31Q50 25 70 31V35Q50 29 30 35z" fill="#5d4a26"/><path d="M62 28q9-8 13 0q-4 8-13 0zM73 28l6-5v10z" fill="#e2483d"/><circle cx="66.500" cy="26.500" r="1.200" fill="#fff"/>' +
      sob('#3a241a', 46, 1) + olhos(52) + nariz('#a3633c', 4.500) + sorriso(g, 65) },
    karaoke: { nome: 'Diva do Karaokê', curto: 'Diva', papel: 'dona do microfone', tom: 1.5, bg: '#b0307a', d: (g) =>
      '<path d="M14 62Q8 14 50 12T86 62Q92 84 78 88H22Q8 84 14 62z" fill="#c43a17"/><path d="M20 58Q16 80 26 88M80 58Q84 80 74 88" stroke="#e2672f" stroke-width="4" fill="none"/>' + corpo('#1f9b8e', '#14766c') + '<path d="M34 78Q50 98 66 78L50 84z" fill="#f0bd93"/><g fill="#ffe27a"><circle cx="20" cy="94" r="2"/><circle cx="30" cy="88" r="2"/><circle cx="74" cy="90" r="2"/><circle cx="84" cy="97" r="2"/></g>' +
      cabeca('#f0bd93', '#d3976a') + '<path d="M26 50Q22 22 52 20Q78 20 75 50Q70 34 58 31Q42 44 26 50z" fill="#d9481c"/>' + '<path d="M33 46Q40 40 47 46L46 48H34zM53 46Q60 40 67 46L66 48H54z" fill="#2a8fd0"/>' + olhos(51) + sob('#7a230c', 41) + nariz('#d3976a', 3.600) + (g ? boca(1, 66) : '<path d="M40 65Q50 61 60 65Q50 76 40 65z" fill="#d81f4a"/><path d="M43 65.500H57" stroke="#fff" stroke-width="2"/>') + '<circle cx="25" cy="66" r="6" fill="none" stroke="#ffd23c" stroke-width="3"/><circle cx="75" cy="66" r="6" fill="none" stroke="#ffd23c" stroke-width="3"/><path d="M70 100L64 82" stroke="#222" stroke-width="6" stroke-linecap="round"/><circle cx="62.500" cy="78" r="6.500" fill="#9aa3a8"/><path d="M57 77h11M59 81h8" stroke="#5e676c" stroke-width="1.500"/>' },
    caramelo: { nome: 'Caramelo', papel: 'mascote da casa', tom: 1.7, bg: '#4f8f3a', d: (g) =>
      '<path d="M16 104Q18 78 50 76T84 104z" fill="#cf8a3a"/><path d="M36 80Q50 96 64 80V104H36z" fill="#f2d3a0"/><path d="M28 80Q50 92 72 80L73 86Q50 98 27 86z" fill="#c4161c"/><circle cx="50" cy="94" r="4.500" fill="#ffd23c"/>' +
      '<path d="M28 34Q10 28 12 52Q14 66 24 62Q32 52 34 40zM72 34Q90 28 88 52Q86 66 76 62Q68 52 66 40z" fill="#9c5f20"/>' + '<path d="M26 46Q27 20 50 20T74 46Q76 60 66 68Q60 78 50 78T34 68Q24 60 26 46z" fill="#dc9a48"/><path d="M50 20Q56 34 53 50H47Q44 34 50 20z" fill="#f2d3a0"/><path d="M50 50Q66 50 64 64Q62 76 50 76T36 64Q34 50 50 50z" fill="#f8e3bd"/>' +
      olhos(44) + '<path d="M34 37Q39 34 44 37M56 37Q61 34 66 37" stroke="#9c5f20" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M43 53Q50 49 57 53Q56 60 50 61Q44 60 43 53z" fill="#24150f"/><ellipse cx="47.500" cy="53.500" rx="2" ry="1.200" fill="#fff" opacity=".7"/>' +
      (g ? '<path d="M40 64Q50 60 60 64Q60 78 50 79T40 64z" fill="#5a1414"/><path d="M44 72Q50 67 56 72Q55 86 50 86T44 72z" fill="#ec7a80"/>' : '<path d="M50 61V66M41 65Q46 71 50 66Q54 71 59 65" stroke="#24150f" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M52 68.500Q58 68 58 69Q60 80 55.500 80T52 68.500z" fill="#ec7a80"/>') },
  };
  const LISTA = Object.keys(A);
  function svg(id, grito) { const a = A[id] || A.ze; return `<svg viewBox="0 0 100 100" aria-hidden="true">${a.d(!!grito)}</svg>`; }
  // Avatar dentro de uma tampinha de garrafa
  const dentes = (() => { let p = ''; for (let k = 0; k < 42; k++) { const r = k % 2 ? 44.500 : 49.500, a = k * Math.PI / 21; p += (k ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1); } return p + 'z'; })();
  let seq = 0;
  function tampa(id, cor, grito) {
    const a = A[id] || A.ze, c = 'tp' + (++seq);
    return `<svg class="tampa" viewBox="0 0 100 100" aria-hidden="true"><path d="${dentes}" fill="${cor || '#c4161c'}"/><circle cx="50" cy="50" r="41" fill="#00000033"/><clipPath id="${c}"><circle cx="50" cy="50" r="39"/></clipPath><circle cx="50" cy="50" r="39" fill="${a.bg}"/><g clip-path="url(#${c})"><g transform="translate(-2 3) scale(1.04)">${a.d(!!grito)}</g></g><circle cx="50" cy="50" r="40" fill="none" stroke="#ffffffb0" stroke-width="2"/></svg>`;
  }
  G.AV = { A, LISTA, svg, tampa };
})(typeof window !== 'undefined' ? window : globalThis);
