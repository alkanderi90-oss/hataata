// Original tunes and effects, synthesised in the browser. Each bar is 8 half-beats; '.' holds or rests.
const Sound = (() => {
  let ac, mus, sfx, mute = false, song = null, songId = null, timer, pos = 0, next = 0, fast = false;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => N[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s.slice(-1) + 1), hz = m => 440 * 2 ** ((m - 69) / 12);
  const A = 'G4 . C5 D5 E5 . G5 . | F5 . D5 . B4 . G4 . | A4 . C5 E5 A5 . G5 . | F5 E5 F5 . A4 . . . | G4 . C5 D5 E5 . C5 . | A5 . F5 . D5 . F5 . | G5 F5 D5 . B4 . D5 . | C5 . E5 . C5 . . .';
  const B = 'E5 . E5 . C5 . A4 . | B4 . G4 . E4 . G4 B4 | C5 . A4 . F4 . A4 C5 | E5 . . D5 C5 . . . | D5 . F5 . A5 . F5 . | G5 . D5 . B4 . D5 . | A5 G5 F5 . C5 . F5 . | G5 . A5 . B5 . . .';
  const NI = 'A4 . E5 . D5 C5 B4 . | C5 . A4 . . . E4 A4 | F4 . C5 . B4 A4 G4 . | E4 . G4 . B4 . . . | A4 . E5 . F5 E5 D5 . | C5 . E5 . A5 . . . | G5 F5 D5 . B4 . D5 . | A4 . C5 . A4 . . .';
  const SK = 'E5 . . G5 . . C5 . | D5 . . F5 . . A4 . | B4 . . D5 . . G5 . | E5 . D5 . C5 . . . | A5 . . G5 . . E5 . | F5 . . E5 . . D5 . | G4 . B4 . D5 . F5 . | E5 . . . C5 . . .';
  const IC = 'C5 . E5 G5 . E5 D5 . | E5 . C5 . A4 . . . | F5 . A5 . G5 E5 . . | D5 . E5 D5 B4 . . . | C5 E5 G5 . B5 . A5 . | G5 . E5 . F5 . D5 . | A4 . D5 . F5 E5 D5 . | C5 . G4 . C5 . . .', cI = 'C Am F G C C Dm C';
  const FA = 'C5 C5 . G4 C5 . E5 . | D5 D5 . A4 D5 . F5 . | E5 . G5 E5 C5 . G4 . | A4 B4 C5 D5 E5 . . . | F5 F5 . C5 F5 . A5 . | E5 E5 . C5 E5 . G5 . | D5 . F5 D5 B4 . G4 . | C5 . G4 . C5 . . .', cF = 'C Dm C Am F C G C';
  const BE = 'G5 . . E5 . . C5 . | A5 . . F5 . . D5 . | G5 . E5 . D5 . C5 . | D5 . . E5 . . G4 . | C5 . . E5 . . A5 . | G5 . . F5 . . D5 . | E5 . D5 . B4 . D5 . | C5 . . G4 C5 . . .', cH = 'C Dm C G Am Dm G C';
  const FR = 'E5 . C5 E5 . C5 G5 . | F5 . D5 F5 . D5 A5 . | G5 F5 E5 . D5 C5 B4 . | C5 . E5 . G5 . . . | A5 . F5 A5 . F5 C5 . | G5 . E5 G5 . E5 C5 . | F5 E5 D5 . G5 F5 D5 . | C5 . E5 G5 C5 . . .', cR = 'C Dm G C F C G C';
  const DE = 'A4 . B4 C5 . B4 A4 . | E5 . F5 E5 . D5 C5 . | D5 . E5 F5 . E5 D5 . | E5 . . . B4 . . . | C5 . D5 E5 . D5 C5 . | A5 . G5 F5 . E5 D5 . | C5 B4 A4 . B4 . E4 . | A4 . . E4 A4 . . .', cD = 'Am Am Dm Em Am Dm Em Am';
  const SP = 'C5 . . . G5 . . E5 | D5 . . . A5 . . F5 | B4 . . . G5 . F5 D5 | E5 . . C5 . . . . | A4 . . . E5 . . C5 | F5 . . . A5 . G5 F5 | D5 . G5 . B5 . A5 . | G5 . E5 . C5 . . .', cP = 'C Dm G C Am F G C';
  const cA = 'C G Am F C F G C', cB = 'Am Em F C Dm G F G', cN = 'Am Am F Em Am Am G Am', cS = 'C Dm G C Am F G C';
  const SONGS = [
    { m: [A, A, B, A], c: [cA, cA, cB, cA], bpm: 152, tr: 0, w: 'square' }, { m: [B, A, B, B], c: [cB, cA, cB, cB], bpm: 138, tr: -3, w: 'triangle' },
    { m: [SK, SK, A, SK], c: [cS, cS, cA, cS], bpm: 128, tr: 5, w: 'triangle' }, { m: [NI, NI, B, NI], c: [cN, cN, cB, cN], bpm: 146, tr: 0, w: 'square' },
    { m: [NI, NI], c: [cN, cN], bpm: 184, tr: -2, w: 'sawtooth' }, { m: [IC, IC, B, IC], c: [cI, cI, cB, cI], bpm: 142, tr: 7, w: 'triangle' },
    { m: [FA, FA, A, FA], c: [cF, cF, cA, cF], bpm: 158, tr: 2, w: 'square' }, { m: [BE, BE, SK, BE], c: [cH, cH, cS, cH], bpm: 134, tr: 5, w: 'triangle' }, { m: [FR, FR, A, FR], c: [cR, cR, cA, cR], bpm: 164, tr: 3, w: 'square' },
    { m: [DE, DE, NI, DE], c: [cD, cD, cN, cD], bpm: 140, tr: 2, w: 'square' }, { m: [SP, SP, SK, SP], c: [cP, cP, cS, cP], bpm: 124, tr: 3, w: 'triangle' }].map(s => ({ ...s, m: s.m.join('|').split('|').flatMap(b => b.trim().split(/\s+/)), c: s.c.join(' ').split(' ') }));
  // Worlds from 11 on play the tune of their scenery in another key, speed and voice
  const vary = (i, n) => { const s = SONGS[i]; return { ...s, tr: s.tr + [-3, 2, 4, -5, -1][n % 5], bpm: s.bpm * [.95, 1.05, 1, 1.08][n % 4], w: ['triangle', 'square'][(n >> 1) % 2] }; };
  function tone(f, t, d, type, v, out, f2) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02);
  }
  let nb; function noise(t, d, v, out, hp, type = 'highpass') { const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = nb; f.type = type; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .4, d + .02); }
  function tick() {
    if (!song || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .04;
    while (next < ac.currentTime + .18) {
      const st = 60 / (song.bpm * (fast ? 1.28 : 1)) / 2, i = pos % song.m.length, t = next + (i % 2 ? st * .16 : 0), n = song.m[i], tr = song.tr + (fast ? 2 : 0);
      if (n !== '.') { let l = 1; while (song.m[(i + l) % song.m.length] === '.' && l < 3) l++; const f = hz(midi(n) + tr); tone(f, t, st * l * .95, song.w, song.w === 'triangle' ? .2 : .075, mus); tone(f * 2, t, st * .5, 'sine', .035, mus); }
      const c = song.c[(i >> 3) % song.c.length], root = 36 + N[c[0]] + tr, min = c.endsWith('m'), k = i % 8;
      if (k % 2 === 0) tone(hz(root + [0, 7, 12, 7][k / 2]), t, st * 1.3, 'triangle', .24, mus);
      if (k % 4 === 2) for (const a of [0, min ? 3 : 4, 7]) tone(hz(root + 24 + a), t, st * .7, 'triangle', .06, mus);
      if (k % 4 === 0) tone(130, t, .1, 'sine', .26, mus, 45); if (k % 4 === 2) noise(t, .09, .09, mus, 1500); noise(t, .03, k % 2 ? .02 : .035, mus, 7000);
      next += st; pos++;
    }
  }
  const seq = (a, d, type, v) => a.forEach((n, i) => tone(hz(midi(n)), ac.currentTime + i * d, d * 1.6, type, v, sfx));
  const voices = []; let talk = 0, under; // under: turns the music down while they talk, apart from mute and pause
  function loadVoices() { VOICES.forEach((v, i) => ac.decodeAudioData(Uint8Array.from(atob(v), c => c.charCodeAt(0)).buffer, b => { voices[i] = b; }, () => {})); }
  let last = {}, chain = 0;
  const FX = {
    jump: v => { const p = v ? 420 : 310; tone(p, ac.currentTime, .17, 'square', .07, sfx, p * 2); }, land: () => noise(ac.currentTime, .07, .1, sfx, 500, 'lowpass'),
    heart: () => { chain = ac.currentTime - (last.h || 0) < .5 ? Math.min(chain + 1, 7) : 0; last.h = ac.currentTime; const f = hz(84 + [0, 2, 4, 5, 7, 9, 11, 12][chain]); tone(f, ac.currentTime, .09, 'triangle', .16, sfx); tone(f * 1.5, ac.currentTime + .06, .16, 'triangle', .14, sfx); },
    stomp: () => { tone(300, ac.currentTime, .16, 'triangle', .3, sfx, 70); noise(ac.currentTime, .08, .14, sfx, 900); }, bonk: () => { tone(520, ac.currentTime, .22, 'square', .1, sfx, 90); noise(ac.currentTime, .14, .2, sfx, 600); },
    open: () => seq(['C5', 'G5', 'C6'], .06, 'triangle', .16), bump: () => tone(150, ac.currentTime, .1, 'triangle', .28, sfx, 90), break: () => { noise(ac.currentTime, .22, .26, sfx, 700); tone(180, ac.currentTime, .14, 'square', .07, sfx, 60); },
    grow: () => seq(['E4', 'A4', 'C#5', 'E5', 'A5'], .065, 'square', .07), shrink: () => seq(['A5', 'E5', 'C5', 'A4'], .07, 'square', .06), cake: () => seq(['C5', 'E5', 'G5', 'B5', 'C6', 'E6'], .06, 'sawtooth', .06), cakeEnd: () => seq(['E5', 'B4'], .1, 'triangle', .14),
    boing: () => { tone(170, ac.currentTime, .3, 'sine', .32, sfx, 680); }, crack: () => noise(ac.currentTime, .12, .16, sfx, 1800), crumble: () => noise(ac.currentTime, .35, .22, sfx, 500, 'lowpass'), slam: () => { tone(95, ac.currentTime, .3, 'sine', .5, sfx, 35); noise(ac.currentTime, .2, .2, sfx, 300, 'lowpass'); },
    chase: () => seq(['A4', 'A4', 'E5'], .11, 'sawtooth', .08), roll: () => tone(70, ac.currentTime, .5, 'sawtooth', .12, sfx, 160), smash: () => { noise(ac.currentTime, .16, .16, sfx, 2500); tone(1300, ac.currentTime, .1, 'triangle', .08, sfx, 500); },
    throw: () => { tone(520, ac.currentTime, .12, 'triangle', .16, sfx, 1100); noise(ac.currentTime, .06, .06, sfx, 2500); }, splat: () => { tone(420, ac.currentTime, .1, 'sine', .2, sfx, 130); noise(ac.currentTime, .09, .13, sfx, 900, 'lowpass'); },
    warp: () => { tone(300, ac.currentTime, .35, 'sine', .2, sfx, 1500); tone(450, ac.currentTime + .05, .3, 'triangle', .1, sfx, 1900); }, spit: () => tone(240, ac.currentTime, .18, 'triangle', .22, sfx, 620), dig: () => { noise(ac.currentTime, .3, .26, sfx, 420, 'lowpass'); tone(110, ac.currentTime, .25, 'sine', .25, sfx, 55); },
    swap: () => seq(['G5', 'D6'], .06, 'triangle', .15), cp: () => seq(['G4', 'C5', 'E5', 'G5'], .09, 'triangle', .18), die: () => seq(['B4', 'Bb4', 'A4', 'E4', 'C4'], .13, 'square', .07), ui: () => tone(660, ac.currentTime, .08, 'triangle', .16, sfx, 900),
    win: () => { seq(['C5', 'E5', 'G5', 'E5', 'A5', 'G5', 'B5', 'C6'], .13, 'square', .08); seq(['C3', 'C3', 'E3', 'E3', 'F3', 'G3', 'G3', 'C4'], .13, 'triangle', .22); }, bossDead: () => { seq(['C6', 'G5', 'E5', 'C5', 'E5', 'G5', 'C6'], .09, 'square', .08); noise(ac.currentTime, .6, .3, sfx, 400, 'lowpass'); }, star: v => seq([['E5', 'G5', 'C6'][v || 0], ['G5', 'C6', 'E6'][v || 0]], .08, 'triangle', .2),
  };
  return {
    unlock() { if (!ac) { ac = new (self.AudioContext || self.webkitAudioContext)(); const m = ac.createGain(), c = ac.createDynamicsCompressor(); m.gain.value = .85; mus = ac.createGain(); sfx = ac.createGain(); mus.gain.value = mute ? 0 : .5; sfx.gain.value = mute ? 0 : .8; under = ac.createGain(); mus.connect(under).connect(c); sfx.connect(c); c.connect(m).connect(ac.destination);
      nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; timer = setInterval(tick, 40); loadVoices(); } if (ac.state !== 'running' && !document.hidden) ac.resume(); },
    play(i, n) { const id = i === null ? null : i + '/' + (n ?? ''); if (id === songId) return; songId = id; song = i === null ? null : n === undefined ? SONGS[i] : vary(i, n); pos = 0; fast = false; }, fast(v) { fast = v; },
    fx(k, v) { if (!ac || mute || !FX[k]) return; const t = ac.currentTime; if (t - (last[k] ?? -1) < .04) return; last[k] = t; FX[k](v); },
    // The panda says her line and the bear answers; a berry eaten while they are still talking does not start it again
    berry() {
      if (!ac || mute || !voices[0] || !voices[1] || ac.currentTime < talk) return; let t = ac.currentTime + .18;
      for (const b of voices) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = 1; s.connect(g).connect(sfx); s.start(t); t += b.duration + .05; }
      talk = t; under.gain.setTargetAtTime(.45, ac.currentTime + .13, .05); under.gain.setTargetAtTime(1, t, .15);
    },
    duck(v) { if (ac && !mute) mus.gain.setTargetAtTime(v ? .16 : .5, ac.currentTime, .08); }, mute(v) { mute = v; if (ac) { mus.gain.value = v ? 0 : .5; sfx.gain.value = v ? 0 : .8; } },
    sleep(v) { if (ac) v ? ac.suspend() : ac.resume(); }, songs: SONGS };
})();
