// Sons feitos na hora (sem arquivos) e o grito, com a voz em português do próprio celular.
(function (G) {
  'use strict';
  let ac = null, ligado = true, voz = null;
  const ss = G.speechSynthesis;
  function acha() { if (!ss) return; const v = ss.getVoices().filter((x) => /^pt/i.test(x.lang)); voz = v.find((x) => /BR/i.test(x.lang)) || v[0] || null; }
  if (ss) { acha(); try { ss.addEventListener('voiceschanged', acha); } catch { ss.onvoiceschanged = acha; } }
  function destrava() {
    try { ac = ac || new (G.AudioContext || G.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { }
    if (ss && !destrava.f) { destrava.f = 1; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; ss.speak(u); } catch { } }
  }
  function nota(f, t, d, tipo, v, f2) {
    const o = ac.createOscillator(), g = ac.createGain(), i = ac.currentTime + t;
    o.type = tipo || 'triangle'; o.frequency.setValueAtTime(f, i); if (f2) o.frequency.exponentialRampToValueAtTime(f2, i + d);
    g.gain.setValueAtTime(0.0001, i); g.gain.exponentialRampToValueAtTime(v || .2, i + .012); g.gain.exponentialRampToValueAtTime(.0001, i + d);
    o.connect(g).connect(ac.destination); o.start(i); o.stop(i + d + .02);
  }
  function ruido(t, d, freq, v, q) {
    const n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || .8; g.gain.value = v; s.connect(f).connect(g).connect(ac.destination); s.start(ac.currentTime + t);
  }
  const S = {
    carta() { ruido(0, .09, 1800, .9); nota(150, 0, .12, 'sine', .35, 70); },
    zap() { ruido(0, .2, 900, 1.2); nota(110, 0, .4, 'sine', .6, 45); [523, 659, 784, 1047].forEach((f, i) => nota(f, .05 + i * .06, .25, 'square', .06)); },
    dar() { for (let i = 0; i < 6; i++) ruido(i * .07, .05, 2600, .4); },
    vez() { nota(660, 0, .12, 'triangle', .2); nota(880, .11, .18, 'triangle', .2); },
    truco() { ruido(0, .25, 300, 1.6); nota(90, 0, .5, 'sine', .7, 40); [196, 247, 294].forEach((f) => { nota(f, 0, .16, 'sawtooth', .08); nota(f * 1.335, .18, .5, 'sawtooth', .09); }); },
    aceita() { nota(392, 0, .12, 'square', .07); nota(587, .12, .25, 'square', .07); },
    corre() { [520, 430, 350, 260].forEach((f, i) => nota(f, i * .09, .12, 'triangle', .18)); },
    ganha() { [523, 659, 784].forEach((f, i) => nota(f, i * .1, .22, 'triangle', .2)); },
    perde() { nota(330, 0, .22, 'triangle', .18); nota(247, .2, .4, 'triangle', .18); },
    fim() { [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => nota(f, [0, .12, .24, .36, .6, .84, .96, 1.08, 1.32][i], i === 8 ? .8 : .22, 'square', .07)); },
    tomate() { ruido(0, .22, 500, 1.6, .5); nota(240, 0, .2, 'sine', .4, 60); },
    cerveja() { [2093, 2794, 3520].forEach((f, i) => nota(f, i * .015, .6, 'sine', .12)); },
    coxinha() { [300, 420, 560].forEach((f, i) => nota(f, i * .08, .1, 'square', .07)); },
    lenco() { nota(420, 0, .5, 'sawtooth', .05, 260); nota(380, .5, .6, 'sawtooth', .05, 210); },
    papo() { nota(900, 0, .06, 'sine', .12, 1300); },
  };
  function toca(n) { if (!ligado || !ac || ac.state !== 'running' || !S[n]) return; try { S[n](); } catch { } }
  function fala(txt, tom, grito) {
    if (!ligado || !ss) return;
    try { ss.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'pt-BR'; if (voz) u.voice = voz; u.pitch = Math.min(2, tom || 1); u.rate = grito ? .95 : 1.1; u.volume = 1; ss.speak(u); } catch { }
  }
  G.Som = { destrava, toca, fala, get ligado() { return ligado; }, set ligado(v) { ligado = v; if (!v && ss) ss.cancel(); }, vibra(p) { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch { } } };
})(window);
