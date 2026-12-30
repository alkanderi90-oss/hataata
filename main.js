{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = 'strawberry-adventure';
const COUNT = LEVELS.length, SONG = [0, 1, 2, 5, 3, 6, 7, 8, 9, 10], BOSS_SONG = 4, KINDS = ['meadow', 'honey', 'sky', 'ice', 'night', 'factory', 'beach', 'fair', 'desert', 'space'], song = i => { const w = Math.floor(i / 5); return w < 10 ? [SONG[w]] : [SONG[KINDS.indexOf(EXTRA[w - 10][2])], w - 10]; };
const tint = w => w < 10 ? ['#ff9dbb', '#ffc03d', '#e3d2ff', '#b9f2e3', '#a99bf0', '#8fdde6', '#ffd86b', '#ff9aae', '#f5b877', '#cfa3ff'][w] : THEMES['x' + (w - 10)].top;
const TIPS = { 1: 'البسكوت يتكسّر، لا توقفون عليه', 2: 'نطّوا على الجيلي البرتقالي', 3: 'الدونات وراكم! اركضوا', 6: 'العسل يبطّئكم، اقفزوا فوقه', 8: 'سرعة الكيكة طول المرحلة', 9: 'اقفزوا فوقه، واضربوه إذا داخ', 11: 'الهوا يرفعكم لفوق', 14: 'اضربوه إذا نزل على الأرض', 15: 'انتبهوا، الأرض تزحلق', 16: 'لا توقفون تحت المصاصات', 19: 'كل ضربة تطلّع جيلي صغير', 20: 'القفزة هني أعلى وأبطأ', 21: 'الوردي والأزرق يشتغلون بالدور', 22: 'شوفوا الظل قبل ما تطيح النجمة',
  25: 'السير يسرّعكم', 26: 'السير يرجّعكم، اركضوا عكسه', 28: 'اركضوا مع السير!', 30: 'النافورة تشتغل وتوقف، انتظروها', 34: 'يرمي بطيخ، ارموا عليه فراولة', 35: 'اركبوا الدولاب وانزلوا يمين', 39: 'يرمي ثلاث، وقفوا بينهم', 40: 'الهوا يدفعكم وأنتوا تنطّون', 41: 'الهوا عكسكم، انتظروه يوقف', 44: 'يختفي تحت الأرض، ابتعدوا إذا اهتزّت', 45: 'ادخلوا البوّابة الوردية', 49: 'آخر زعيم، يسوي كل الحركات!' };
let save = { stars: Array(COUNT).fill(0), who: 0, mute: false, seen: false };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.stars)) { save = { ...save, ...s }; if (s.stars.length === 4) { save.stars = Array(COUNT).fill(0); [0, 5, 10, 24].forEach((to, k) => save.stars[to] = s.stars[k] | 0); } save.stars = Array.from({ length: COUNT }, (_, k) => Math.max(0, Math.min(3, save.stars[k] | 0))); } } catch {}
const lit = () => save.stars.filter(Boolean).length, open = i => i === 0 || save.stars[i - 1] > 0 || save.stars[i] > 0;
let world = Math.min(WORLDS.length - 1, Math.floor(Math.max(0, save.stars.findIndex((v, i) => !v && open(i))) / 5)), cake;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const STAR = y => `<svg viewBox="0 0 24 24" class="${y ? 'y' : ''}"><path d="M12 2l3 7 7.500.6-5.700 5 1.800 7.400L12 18l-6.600 4 1.800-7.400L1.500 9.600 9 9z"/></svg>`;
const stars = n => `<div class="stars" aria-label="${n} من 3 نجوم">${[0, 1, 2].map(i => STAR(i < n)).join('')}</div>`;
let R, scene, cam, sun, hemi, mode = 'menu', S = null, V = null, lvl = 0, heroes, ring_, touch = matchMedia('(pointer:coarse)').matches;
let acc = 0, last = 0, clock = 0, shake = 0, squash = 0, sayT = 0, freeze = 0, winT = 0, dpr = 1;
const keys = { l: 0, r: 0, j: 0 }, inp = { l: 0, r: 0, j: 0, jp: false, sw: false, f: false }, look = { x: 6, y: 4 };

function dialog(html, on = {}) { const d = $('dlg'); d.hidden = !html; d.firstElementChild.innerHTML = html || ''; for (const k in on) $(k).onclick = () => { Sound.unlock(); Sound.fx('ui'); on[k](); }; if (html) d.querySelector('button')?.focus({ preventScroll: true }); }
function fail(msg) { mode = 'error'; $('hud').hidden = $('pad').hidden = true; dialog(`<h2>صار خطأ بسيط</h2><p>${msg}</p><button class="go" id="re">جرّب مرة ثانية</button>`, { re: () => location.reload() }); }
addEventListener('error', e => { if (mode !== 'error' && e.message) fail('تقدّمك محفوظ. حدّث الصفحة وكمّل اللعب.'); });
function say(t, d = 1.8, tip = '') { $('say').textContent = t; if (tip) { const e = document.createElement('small'); e.textContent = tip; $('say').append(e); } $('say').classList.add('on'); sayT = d; }
const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };

// ---------- setup ----------
function init() {
  if (!self.THREE) return fail('ما قدرنا نحمّل ملفات اللعبة. تأكد من الإنترنت.');
  try { R = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); } catch { return fail('المتصفح هذا ما يدعم الرسم ثلاثي الأبعاد.'); }
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, 1, 90);
  hemi = new T.HemisphereLight('#ffffff', '#ffd9e4', 1.3); sun = new T.DirectionalLight('#fff', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 13, bottom: -11, near: 1, far: 45 }); scene.add(hemi, sun, sun.target);
  heroes = [0, 1].map(w => { const g = hero(w); g.userData.phase = 0; g.rotation.order = 'YXZ'; scene.add(g); return g; });
  cake = partyCake(); cake.position.set(6, 2, -1.15); scene.add(cake);
  ring_ = new T.Mesh(ring(.75, .05), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .8 })); scene.add(ring_);
  dpr = Math.min(devicePixelRatio || 1, touch ? 1.75 : 2); size(); initFx(); menu(); addEventListener('resize', size); requestAnimationFrame(frame);
}
let vw = innerWidth, vh = innerHeight;
function size() {
  const rot = touch && innerHeight > innerWidth, st = $('stage'); vw = rot ? innerHeight : innerWidth; vh = rot ? innerWidth : innerHeight;
  st.classList.toggle('rot', rot); st.classList.toggle('short', vh <= 520); st.style.width = vw + 'px'; st.style.height = vh + 'px'; const w = vw, h = vh; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
}
function clearView() { if (!V) return; scene.remove(V.g); V.g.traverse(o => { if (o.geometry && !o.geometry.keep) o.geometry.dispose(); if (o.material && o.material !== toon && o.material !== ink && o.material !== geoCache.starM) { o.material.map?.dispose(); o.material.dispose(); } }); scene.background?.dispose?.(); V = null; }
function load(i) {
  clearView(); lvl = i; S = newSim(i, save.who); const g = buildWorld(i), th = g.userData.th, L = LEVELS[i]; V = { g, th, bl: {}, en: [], hb: [], pl: [], jl: [], cp: [], sh: [] };
  scene.background = skyTex(th); scene.fog = new T.Fog(th.fog, 26, 62); hemi.color.set(th.sun); hemi.intensity = th.amb; sun.color.set(th.sun); sun.intensity = th.key; hemi.groundColor.set(th.fog);
  const put = (m, x, y, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
  for (const k in S.blocks) { const b = S.blocks[k]; V.bl[k] = put(b.c === 'k' ? mCookie() : mGift(0), b.x + .5, b.y + .5); V.bl[k].userData.b = 0; }
  V.hb = S.hearts.map(h => put(mHeart(), h.x, h.y)); V.pl = S.pl.map(q => put(platform(q, th), q.x + q.w / 2, q.y));
  V.jl = L.jl.map(([x, y]) => put(mJelly(), x + .5, y)); V.cp = S.cps.map(c => { const f = put(flag(), c.x, S.H[c.x], -.9); f.userData.f.rotation.y = 1.5; return f; });
  if (S.ch) { V.ch = put(mDonut(), -20, 4); V.ch.userData.y = 4; }
  V.goal = put(balloonBasket(), L.goal + .5, S.H[L.goal]); V.goal.visible = S.bossDead; scene.add(g); trail.length = 0; look.x = S.p.x + 4; look.y = S.p.y + 2;
  pops.length = 0; lead = save.who; for (const h of heroes) { h.visible = true; h.scale.setScalar(1); }
  R.compile(scene, cam);
}

// ---------- particles ----------
let fxm; const parts = [], pops = [], dummy = () => new T.Object3D(), D3 = self.THREE && dummy();
function initFx() { fxm = new T.InstancedMesh(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial(), 160); fxm.frustumCulled = false; fxm.count = 0; for (let i = 0; i < 160; i++) fxm.setColorAt(i, new T.Color('#fff')); scene.add(fxm); }
function burst(x, y, n, cols, sp = 4, up = 3, s = 1) { for (let i = 0; i < n; i++) { if (parts.length > 155) parts.shift(); const a = Math.random() * 6.28, v = sp * (.4 + Math.random() * .6); parts.push({ x, y, z: .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v + up, vz: Math.random() * 2, t: .5 + Math.random() * .4, m: .9, s: s * (.6 + Math.random() * .8), c: new T.Color(cols[i % cols.length]) }); } }
function drawFx(dt) {
  for (let i = parts.length; i--;) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; } p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
  fxm.count = parts.length; parts.forEach((p, i) => { D3.position.set(p.x, p.y, p.z); D3.scale.setScalar(p.s * Math.min(1, p.t * 3)); D3.updateMatrix(); fxm.setMatrixAt(i, D3.matrix); fxm.setColorAt(i, p.c); });
  fxm.instanceMatrix.needsUpdate = true; if (fxm.instanceColor) fxm.instanceColor.needsUpdate = true;
}

// ---------- events from the rules ----------
const PINK = ['#ff6f91', '#fff', '#ffd23f'];
function events() {
  for (const e of S.ev) {
    Sound.fx(e.k === 'bonk' && e.v === 'K' ? 'slam' : e.k, e.k === 'jump' ? S.p.who : e.v);
    const K = {
      jump: () => { squash = -.22; burst(e.x, e.y, 4, ['#fff'], 1.6, .5, .8); }, land: () => { squash = .28; burst(e.x, e.y, 6, ['#fff'], 2.2, .6, .9); },
      heart: () => { burst(e.x, e.y, 5, ['#ffc531', '#fff'], 2.4, 1.5, .7); bump($('n').parentNode); },
      stomp: () => { burst(e.x, e.y, 14, e.v === 'K' ? ['#5b4bc4', '#ffc531', '#fff'] : PINK, 4.5); shake = Math.max(shake, e.v === 'K' ? .7 : .3); freeze = calm ? 0 : .05; },
      bonk: () => { burst(e.x, e.y, 18, PINK, 6, 4, 1.2); shake = Math.max(shake, .45); },
      open: () => { V.bl[e.x + ',' + e.y].userData.b = 1; burst(e.x + .5, e.y + 1, 8, PINK, 3); const old = V.bl[e.x + ',' + e.y], m = mGift(1); m.position.copy(old.position); m.userData.b = 1; V.g.remove(old); V.g.add(m); V.bl[e.x + ',' + e.y] = m; },
      bump: () => { const b = V.bl[e.x + ',' + e.y]; if (b) b.userData.b = .6; }, break: () => { burst(e.x, e.y, 16, ['#d99a55', '#6b3a24', '#f3c98b'], 5, 4, 1.4); shake = Math.max(shake, .25); },
      grow: () => { Sound.berry(); say('كبرتوا!'); burst(e.x, e.y + .8, 22, ['#f2304f', '#ff9dbb', '#fff'], 5); }, shrink: () => { shake = .5; burst(e.x, e.y + .6, 12, ['#f2304f', '#fff'], 4); },
      cake: () => { say('سرعة الكيكة!'); Sound.fast(true); burst(e.x, e.y + .8, 30, PINK, 7, 3, 1.3); shake = .35; }, cakeEnd: () => Sound.fast(false),
      boing: () => { squash = -.4; const j = V.jl.find(j => Math.abs(j.position.x - e.x) < .1); if (j) j.userData.b = 1; burst(e.x, e.y + .5, 8, ['#ffb067', '#fff'], 3); },
      crumble: () => burst(e.x, e.y, 12, ['#f3c98b', '#fff'], 3, 1), slam: () => { shake = Math.max(shake, .55); burst(e.x, e.y, 12, ['#fff', '#7be0d0'], 5, 1); },
      warp: () => { burst(e.x, e.y, 22, ['#ff5ca8', '#3fd8f0', '#fff'], 4.5, 1, 1.1); trail.length = 0; }, dig: () => { burst(e.x, e.y + .2, 22, ['#f2b45a', '#c9722e', '#fff'], 5, 4, 1.4); shake = Math.max(shake, .4); },
      splat: () => burst(e.x, e.y, 9, ['#f2304f', '#ff8fa0', '#ffe08a'], 3.2, 1.5, .9),
      swap: () => burst(e.x, e.y + .6, 10, ['#ffd23f', '#fff'], 3), cp: () => { say('نقطة حفظ'); burst(e.x, e.y + 1.6, 16, PINK, 4); }, die: () => { shake = .6; Sound.fast(false); },
      reset: () => { for (const v of V.en) if (v) V.g.remove(v); V.en = []; trail.length = 0; for (const k in S.blocks) { const b = S.blocks[k]; if (!b.used && b.c !== 'k' && V.bl[k]) { const m = mGift(0); m.position.set(b.x + .5, b.y + .5, 0); m.userData.b = 0; V.g.remove(V.bl[k]); V.g.add(m); V.bl[k] = m; } } Sound.play(...song(lvl)); if (LEVELS[lvl].turbo) Sound.fast(true); },
      chase: () => { say('اهربوا!'); shake = .4; }, roll: () => { shake = Math.max(shake, .35); }, smash: () => burst(e.x, e.y + .2, 8, e.v === 'o' ? ['#3fa95a', '#ff5c6b', '#fff'] : e.v === 'i' ? ['#9fe6ff', '#fff', '#ff9dc4'] : ['#ffd23f', '#fff'], 3, 2),
      bossDead: () => { shake = 1; burst(e.x, e.y, 60, [...PINK, '#5b4bc4'], 9, 5, 1.8); V.goal.visible = true; say('فزتوا على الزعيم!', 2.5); Sound.play(...song(lvl)); },
      win: () => { winT = 0; mode = 'win'; Sound.play(null); Sound.fast(false); burst(e.x, e.y + 2, 50, PINK, 8, 5, 1.4); },
    }[e.k]; if (K) K();
  }
  S.ev.length = 0;
}

// ---------- follower: walks the leader's own path, one body behind ----------
const trail = [], F = { x: 0, y: 0, vx: 0, vy: 0, gr: true, face: 1 }; let lead = 0;
function follow() {
  const p = S.p; if (!trail.length) { F.x = Math.max(.5, p.x - 1.1); F.y = p.y; trail.push({ x: F.x, y: F.y, gr: true }, { x: p.x, y: p.y, gr: true }); }
  const l = trail[trail.length - 1]; if (Math.hypot(p.x - l.x, p.y - l.y) > .03 || (p.gr && !l.gr)) trail.push({ x: p.x, y: p.y, gr: p.gr, gl: p.glide });
  let len = 0; for (let i = 1; i < trail.length; i++) len += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
  const ox = F.x, oy = F.y, gap = p.big ? 1.45 : 1.05; let go = Math.max(0, len - gap); if (!trail[0].gr && go < .1) go = .1; go = Math.min(go, .42); 
  while (go > 0 && trail.length > 1) { const d = Math.hypot(trail[1].x - trail[0].x, trail[1].y - trail[0].y); go -= Math.max(d, .001); trail.shift(); }
  F.x = trail[0].x; F.y = trail[0].y; F.gr = trail[0].gr; F.vx = (F.x - ox) * 60; F.vy = (F.y - oy) * 60; F.gl = trail[0].gl; if (Math.abs(F.vx) > .3) F.face = Math.sign(F.vx);
  if (p.pl >= 0) for (const t of trail) if (t.gr) { t.y += S.pl[p.pl].dy; t.x += S.pl[p.pl].dx; }
}

// ---------- drawing ----------
const mix = (a, b, k) => a + (b - a) * k; let size_ = 1; const Fp = { x: 0, y: 0 };
function draw(k, dt) {
  clock += dt; const p = S.p, menuing = mode === 'menu', L = LEVELS[lvl], px = mix(p.px, p.x, k), py = mix(p.py, p.y, k), E = c => 1 - Math.exp(-c * dt);
  // heroes
  size_ += ((p.big ? 1.45 : 1) - size_) * E(12); squash += (0 - squash) * E(11);
  const who = p.who, A = heroes[who], B = heroes[1 - who], spin = E(14);
  const run = (g, s, x, y, z, turn) => { g.position.set(x, y, z); let d = turn - g.rotation.y; g.rotation.y += d * spin; g.userData.phase += Math.abs(s.vx) * dt * 2.5; poseHero(g, { ...s, t: clock + (g === B ? 1.3 : 0), phase: g.userData.phase }); };
  if (menuing) { run(heroes[0], { vx: 0, vy: 0, gr: true, wave: save.who === 0 }, 5.2, p.y, .75, .12); run(heroes[1], { vx: 0, vy: 0, gr: true, wave: save.who === 1 }, 6.8, p.y, .75, -.12); heroes.forEach((h, i) => { h.visible = true; const s = i === save.who ? .98 : .86; h.scale.setScalar(h.scale.x + (s - h.scale.x) * E(10)); }); ring_.visible = false; }
  else {
    const won = mode === 'win' || mode === 'done', up = won ? Math.max(0, winT - 1.1) ** 2 * 1.3 : 0, gx = L.goal + .5, gy = S.H[L.goal];
    if (won) { const j = Math.min(1, winT / .7); run(A, { vx: 0, vy: 0, gr: true, win: true }, mix(px, gx + .28, j), mix(py, gy + .25, j) + Math.sin(j * Math.PI) * 1.6 + up, .15, .2); run(B, { vx: 0, vy: 0, gr: true, win: true }, mix(F.x, gx - .3, j), mix(F.y, gy + .25, j) + Math.sin(j * Math.PI) * 1.3 + up, .1, -.2); size_ += (.8 - size_) * E(6); V.goal.position.y = gy + up; }
    else { run(A, { vx: p.vx, vy: p.vy, gr: p.gr, glide: p.glide, cake: p.cake > 0, dead: p.dead, thr: p.cd > .14 }, px, py, .1, p.dead ? 0 : p.face * .85);
      Fp.x = mix(Fp.x, F.x, E(30)); Fp.y = mix(Fp.y, F.y, E(30)); if (Math.abs(Fp.x - F.x) > 3) { Fp.x = F.x; Fp.y = F.y; } run(B, { vx: F.vx, vy: F.vy, gr: F.gr, glide: F.gl && who === 0, cake: p.cake > 0 }, Fp.x, Fp.y, -.35, F.face * .85); }
    A.scale.set(size_ * (1 + squash * .6), size_ * (1 - squash), size_ * (1 + squash * .6)); B.scale.setScalar(size_ * .96);
    A.visible = B.visible = !(p.inv > 0 && !p.dead && !won && clock * 14 % 2 < .8);
    ring_.visible = p.cake > 0 && !won; if (ring_.visible) { ring_.position.set(px, py + p.h * .55, .1); ring_.rotation.set(1.25 + Math.sin(clock * 6) * .2, Math.sin(clock * 4.3) * .3, 0); ring_.scale.setScalar(p.big ? 1.35 : 1); ring_.material.color.setHSL(clock * .8 % 1, .95, .62); if (Math.random() < .5) burst(px - p.face * .4, py + .4, 1, PINK, 1, .5); }
  }
  // world
  const cx = look.x; cake.visible = menuing; if (menuing) cake.userData.fl.forEach((f, i) => { f.visible = save.stars[Math.floor(world / 10) * 50 + i] > 0; f.scale.setScalar(1 + Math.sin(clock * 11 + i * 2) * .16); });
  for (const d of V.g.userData.decor) d.visible = !(menuing && Math.abs(d.position.x - 6) < 3.4);
  for (const a of V.g.userData.air) { const u = a.userData, t = (clock * .45 + u.k) % 1; a.position.y = u.y0 + (u.y1 - u.y0) * t; a.material.opacity = Math.sin(t * Math.PI) * .7; }
  const ud = V.g.userData, st = S.t + (mode === 'play' ? k * DT : 0);
  for (const m of ud.belt) { const u = m.userData; m.position.x = u.a + (((u.k * u.w + u.d * st * 2.4) % u.w) + u.w) % u.w; }
  for (const m of ud.fount) { const u = m.userData, on = fountainOn(st), soon = !on && st % 3.6 > 3; u.v = (u.v || .1) + ((on ? 1 : soon ? .3 : .16) - (u.v || .1)) * E(on ? 14 : 7); m.scale.y = u.h * u.v + 1.1; m.rotation.y = clock * 2; u.top.position.y = m.scale.y - 1.1 + Math.sin(clock * 12) * .08; if (on && Math.random() < .25 && Math.abs(m.position.x - cx) < 20) burst(m.position.x, u.top.position.y, 1, ['#fff', '#8fe6ff'], 3, 3); }
  for (const m of ud.portal) m.rotation.z = clock * 1.4; for (const m of ud.wheel) m.rotation.z = -st * SPIN;
  if (ud.wind.length) { const w = windAt(L, st), d = Math.sign(L.wind); for (const m of ud.wind) { const u = m.userData; m.material.opacity = Math.min(1, Math.abs(w)) * .7; m.visible = w !== 0; m.position.x = cx - 20 + (((u.x + d * clock * u.v) % 40) + 40) % 40; m.position.y = look.y - 4 + u.y; } }
  if (V.ch) { const c = S.ch, gy = S.H[Math.floor(c.x)]; V.ch.visible = c.on; if (gy) V.ch.userData.y += (gy + 1.68 - V.ch.userData.y) * E(8); V.ch.position.set(c.x, V.ch.userData.y, .1); V.ch.rotation.z = -c.x / 1.7; if (c.on && mode === 'play' && Math.random() < .3) burst(c.x - .8, V.ch.userData.y - 1.6, 1, ['#ff9dbb', '#fff'], 2, 2); }
  S.ents.forEach((e, i) => {
    let m = V.en[i]; if (!m) { if (e.dead) return; m = V.en[i] = monster(e.k, LEVELS[lvl].boss?.kind, lvl < 50 || e.k !== 'K' ? undefined : (lvl * 47) % 360); V.g.add(m);
      if ('ir'.includes(e.k) || (e.k === 'K' && LEVELS[lvl].boss.kind === 'slam') || e.k === 'o') { const sh = m.userData.sh = new T.Mesh(new T.CircleGeometry(e.k === 'K' ? 1.2 : .42, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#3a1c28', transparent: true, opacity: .35, depthWrite: false })); V.g.add(sh); } }
    const sh = m.userData.sh; if (sh) { const gy = S.H[Math.floor(e.x)] || 0; sh.visible = !e.dead && Math.abs(e.x - cx) < 24; sh.position.set(e.x, gy + .03, .1); sh.scale.setScalar(Math.max(.35, 1.15 - (e.y - gy) * .11)); sh.material.opacity = e.m === 1 ? .6 : .32; }
    if (e.dead) { if (e.k === 'S' || e.k === 'C') { m.visible = false; return; } m.userData.d = (m.userData.d || 0) + dt; const q = m.userData.d; m.scale.set(1.3, Math.max(.05, .3 - q * .5), 1.3); if (q > .45) m.visible = false; return; }
    m.visible = Math.abs(e.x - cx) < 24; if (!m.visible) return; const bob = Math.sin(clock * 9 + i), x = mix(e.px, e.x, k), y = mix(e.py, e.y, k); m.position.set(x, y, 0);
    if (e.k === 'S' || e.k === 'C') { const s = Math.min(1, e.t * 5 + .3); m.scale.setScalar(s); m.rotation.y = e.k === 'C' ? .5 + Math.sin(clock * 2) * .5 : clock * 2; m.position.y += Math.abs(Math.sin(clock * 4)) * .12; return; }
    if (e.k === 'o') { m.rotation.z = -clock * 7 * Math.sign(e.vx || 1); return; }
    if (e.k === 'K' && (e.m === 6 || e.m === 7)) { m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.position.set(x + (e.m === 7 ? Math.sin(clock * 60) * .1 : 0), y - 1.95, 0); if (mode === 'play' && Math.random() < .4) burst(x + (Math.random() - .5) * 1.6, y + .1, 1, ['#f2b45a', '#c9722e'], 1.5, 2.5, 1.1); return; }
    if (e.k === 'i' || e.k === 'r') { m.position.x += e.m === 1 ? Math.sin(clock * 55) * .07 : 0; m.position.y += e.m === 0 ? Math.sin(clock * 2 + i) * .06 : 0; m.rotation.y = e.k === 'r' ? Math.sin(clock * 2 + i) * .5 : clock; m.scale.setScalar(e.k === 'r' && e.m === 0 ? Math.min(1, .4 + e.t) : 1); return; }
    const st = e.gr ? 1 + bob * .06 : 1.12; m.scale.set(1 / Math.sqrt(st), st, 1 / Math.sqrt(st)); if (e.k === 'K') { if (e.hurt > 0) m.scale.y *= .75 + Math.sin(clock * 30) * .06; else if (e.gr && e.t > .5) m.scale.y *= .88; }
    m.rotation.y += ((e.k === 'f' ? (p.x > e.x ? .6 : -.6) : Math.sign(e.vx || p.x - e.x) * .7) - m.rotation.y) * E(9); m.rotation.z = e.k === 'w' ? bob * .08 : 0;
    if (e.k === 'K' && e.m === 4) { const a = -(x - LEVELS[lvl].arena[0]) / 1.05; m.scale.setScalar(1); m.rotation.set(0, 0, a); m.position.set(x + Math.sin(a), y + 1.02 - Math.cos(a), 0); }
    else if (e.k === 'K' && (e.m === 5 || (e.m === 3 && LEVELS[lvl].boss.kind === 'slam'))) { m.rotation.z = Math.sin(clock * 6) * .16; m.scale.y *= .86; if (Math.random() < .12) burst(x + Math.sin(clock * 5) * .8, y + 2.5, 1, ['#ffd23f'], .6, .6); }
    else if (e.k === 'K' && e.m === 1) m.position.x += Math.sin(clock * 60) * .08;
  });
  S.shots.forEach((b, i) => { const m = V.sh[i] ||= V.g.add(mStraw()) && V.g.children[V.g.children.length - 1]; m.visible = true; m.scale.setScalar(.62); m.position.set(mix(b.px, b.x, k), mix(b.py, b.y, k) - .22, .15); m.rotation.z = -b.t * 14 * Math.sign(b.vx); });
  for (let i = S.shots.length; i < V.sh.length; i++) V.sh[i].visible = false;
  S.hearts.forEach((h, i) => { const m = V.hb[i]; m.visible = !menuing && !h.got && Math.abs(h.x - cx) < 24; if (m.visible) { m.rotation.y = clock * 2.6 + h.x * .35; m.position.y = h.y + Math.sin(clock * 3 + h.x) * .06; } });
  for (const key in V.bl) { const m = V.bl[key], b = S.blocks[key]; m.userData.b *= 1 - E(9); m.position.y = b.y + .5 + Math.sin(m.userData.b * Math.PI) * .3; if (b.c === 'k') m.visible = !b.used; }
  S.pl.forEach((q, i) => { const m = V.pl[i]; if (q.tg !== undefined) { const off = q.off > 0, warn = !off && (S.t + q.tg * 1.5) % 3 > 1.5, z = off ? .25 : 1; m.scale.y += (z - m.scale.y) * E(18); m.scale.z += ((off ? .3 : 1) - m.scale.z) * E(18); m.position.set(q.x + q.w / 2 + (warn ? Math.sin(clock * 45) * .04 : 0), q.y, 0); return; }
    m.visible = q.off <= 0; m.position.set(mix(q.px, q.x, k) + q.w / 2 + (q.t > 0 ? Math.sin(clock * 50) * .04 : 0), mix(q.py, q.y, k), 0); });
  V.jl.forEach(j => { j.userData.b = (j.userData.b || 0) * (1 - E(6)); const w = Math.sin(j.userData.b * 14) * j.userData.b * .5 + Math.sin(clock * 3) * .03; j.scale.set(1 - w * .5, 1 + w, 1 - w * .5); });
  V.cp.forEach((f, i) => { const h = f.userData.f, on = S.cps[i].on; h.rotation.y += ((on ? Math.sin(clock * 3) * .25 : 1.5) - h.rotation.y) * E(6); h.scale.setScalar(h.scale.x + ((on ? 1 : .6) - h.scale.x) * E(8)); });
  if (mode === 'play') V.goal.position.y = S.H[L.goal] + Math.sin(clock * 1.6) * .08 + .05;
  for (const c of V.g.userData.clouds) c.position.x = c.userData.x + Math.sin(clock * .1 * c.userData.drift * 5) * 3; V.g.userData.sea.offset.x = clock * .05; V.g.userData.sea.offset.y = Math.sin(clock * .5) * .04;
  drawFx(dt);
  // camera
  const asp = cam.aspect, tall = asp < 1; let W = tall ? 9 : 10.6 * asp, dist, tx, ty;
  dist = (tall ? W / asp : 10.6) / (2 * Math.tan(Math.PI / 12)); if (tall) dist = Math.min(dist, 46);
  if (menuing) { dist = tall ? 14.5 : 16.5; tx = 6; ty = p.y + (tall ? .1 : -.75); } else { tx = px + p.face * (tall ? 1.4 : 2.4) + p.vx * .16; ty = Math.max(py, p.dead ? look.y - 2 : 1) + (tall ? .6 : 2); if (mode !== 'play') { tx = L.goal + .5; ty = S.H[L.goal] + (tall ? 2 : 3); } const half = tall ? 3.5 : W / 2 - 1; tx = Math.max(half, tx); }
  look.x += (tx - look.x) * E(menuing ? 8 : 5); look.y += (ty - look.y) * E(p.gr ? 4.5 : 2.2); look.d = look.d ? look.d + (dist - look.d) * E(4) : dist; shake *= 1 - E(7); const sh = calm ? 0 : shake * shake * .5;
  cam.position.set(look.x + Math.sin(clock * 71) * sh, look.y + look.d * .12 + Math.cos(clock * 83) * sh, look.d); cam.lookAt(look.x + Math.sin(clock * 71) * sh, look.y, 0); cam.far = look.d + 60; cam.updateProjectionMatrix(); scene.fog.near = look.d + 8; scene.fog.far = look.d + 44;
  V.g.userData.orb.position.set(look.x + (tall ? 5 : W * .38), look.y + (tall ? 15 : 7.5), -30);
  sun.target.position.set(look.x, look.y, 0); sun.position.set(look.x - 7, look.y + 15, 13); R.render(scene, cam); tags(A, B);
}
// Name labels follow the heroes; the follower's label steps up when the two would overlap.
const tagV = self.THREE && new T.Vector3();
function tags(A, B) {
  const box = $('tags'), show = mode === 'play' || mode === 'pause'; if (box.hidden === show) box.hidden = !show; if (!show) return;
  const at = g => { tagV.set(g.position.x, g.position.y + 1.38 * size_, g.position.z).project(cam); return [(tagV.x + 1) / 2 * vw, (1 - tagV.y) / 2 * vh]; };
  const a = at(A), b = at(B), ea = box.children[heroes.indexOf(A)], eb = box.children[heroes.indexOf(B)];
  if (Math.abs(a[0] - b[0]) < 68 && Math.abs(a[1] - b[1]) < 24) b[1] = a[1] - 24;
  for (const [e, p] of [[ea, a], [eb, b]]) e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`;
}
function hud() {
  if ($('n').textContent !== String(S.n)) $('n').textContent = S.n; const p = S.p; $('pow').hidden = p.cake <= 0; if (p.cake > 0) $('pow').firstElementChild.style.transform = `scaleX(${p.cake / 9})`;
  const K = S.ents.find(e => e.k === 'K'), sh = K && !K.dead && K.on; $('boss').hidden = !sh; if (sh) { if ($('boss').dataset.h !== String(K.hp)) { $('boss').dataset.h = K.hp; $('boss').innerHTML = Array.from({ length: LEVELS[lvl].boss.hp }, (_, k) => k + 1).map(i => `<svg viewBox="0 0 24 24" class="${i <= K.hp ? '' : 'off'}"><path d="M12 21C3 14 1 10 3 6c2-4 7-4 9 0 2-4 7-4 9 0 2 4 0 8-9 15z"/></svg>`).join(''); bump($('boss')); } Sound.play(BOSS_SONG); }
}
// Lower the resolution while frames run slow. If a step does not help (a phone capped at 30 fps), take it back and stop.
const Q = { t: 0, n: 0, was: 0, off: false };
function quality(raw) {
  if (Q.off) return; Q.t += raw; if (++Q.n < 90) return; const avg = Q.t / Q.n; Q.t = Q.n = 0;
  if (Q.was && avg > Q.was * .9) { dpr = Math.min(Q.max, dpr + .25); Q.off = true; size(); return; }
  Q.was = 0; if (avg < .022) return;
  if (dpr > 1.25) { Q.was = avg; Q.max = dpr; dpr = Math.max(1.25, dpr - .25); size(); } else { sun.castShadow = false; Q.off = true; }
}
// Full screen where the browser has it (iPhone apps do not): on the first tap into a level, and from the corner button.
const root = document.documentElement, canFull = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
async function full(on = true) {
  if (!canFull || on === isFull()) return;
  try { await (on ? (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }) : (document.exitFullscreen || document.webkitExitFullscreen).call(document)); if (on) await screen.orientation?.lock?.('landscape'); } catch { /* refused: the game simply stays in the page */ }
}
function frame(now) {
  requestAnimationFrame(frame); if (mode === 'error') return; const raw = (now - last) / 1000 || 0; last = now; const dt = Math.min(raw, .1);
  if (!document.hidden && raw > 0 && raw < .2) quality(raw);
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on');
  if (mode === 'play') {
    if (freeze > 0) freeze -= dt; else acc = Math.min(acc + dt, DT * 5);
    while (acc >= DT && mode === 'play') { acc -= DT; Object.assign(inp, keys); step(S, inp); inp.jp = inp.sw = inp.f = false; if (!S.p.dead) follow(); events(); }
    hud();
  } else acc = 0;
  if (mode === 'win') { winT += dt; if (winT > 3.2) results(); } else if (mode === 'done') winT += dt;
  draw(mode === 'play' ? acc / DT : 1, mode === 'pause' ? 0 : dt);
}

// ---------- screens ----------
function menu() {
  mode = 'menu'; dialog(''); if (!V || lvl !== 0 || S.t > 0) load(0); $('menu').hidden = false; $('hud').hidden = $('pad').hidden = true; look.x = 6; look.y = S.p.y; Sound.play(0); Sound.duck(false); $('say').classList.remove('on');
  document.querySelectorAll('[data-w]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.w === save.who); b.onclick = () => { save.who = +b.dataset.w; store(); Sound.unlock(); Sound.fx('swap'); S.p.who = save.who; menu(); }; });
  $('wn').textContent = `${world + 1}. ${WORLDS[world]}`; $('wc').textContent = lit() === COUNT ? 'ولّعتوا كل الشموع!' : `الشموع: ${lit()} من ${COUNT}`;
  $('wp').disabled = world === 0; $('wq').disabled = world === WORLDS.length - 1; $('wg').onclick = atlas; $('wp').onclick = () => page(-1); $('wq').onclick = () => page(1);
  $('lv').innerHTML = [0, 1, 2, 3, 4].map(k => { const i = world * 5 + k; return `<button data-i="${i}" aria-label="المرحلة ${i + 1}: ${LEVELS[i].name}" style="--c:${tint(world)}" ${open(i) ? '' : 'disabled'}><b>${i + 1}</b>${stars(save.stars[i])}</button>`; }).join('');
  $('lv').querySelectorAll('button').forEach(b => b.onclick = () => { Sound.unlock(); Sound.fx('ui'); if (touch) full(); save.seen ? start(+b.dataset.i) : help(() => start(+b.dataset.i)); });
}
// All worlds at a glance: tap one to jump to it
function atlas() {
  Sound.unlock(); Sound.fx('ui'); const got = w => save.stars.slice(w * 5, w * 5 + 5).filter(Boolean).length;
  dialog(`<h2>العوالم</h2><div id="at">${WORLDS.map((n, w) => `<button data-g="${w}" style="--c:${tint(w)}" ${open(w * 5) ? '' : 'disabled'} ${w === world ? 'aria-current="true"' : ''} aria-label="${w + 1}. ${n}"><b>${w + 1}</b><small>${got(w) === 5 ? '✓' : got(w) + '/5'}</small></button>`).join('')}</div><button class="alt" id="q">رجوع</button>`, { q: menu });
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => page(+b.dataset.g - world)); document.querySelector('#at [aria-current]').scrollIntoView({ block: 'center' });
}
function page(d) { world = Math.max(0, Math.min(WORLDS.length - 1, world + d)); Sound.unlock(); Sound.fx('ui'); menu(); }
function help(go) {
  save.seen = true; store();
  dialog(`<h2>كيف نلعب؟</h2><ul><li>${touch ? 'الأسهم للمشي، والزر الأحمر للقفز. كمّل الضغط عشان تقفز أعلى.' : 'الأسهم للمشي، والمسافة للقفز. كمّل الضغط عشان تقفز أعلى.'}</li><li>${touch ? 'زر الفراولة' : 'حرف F'} يرمي فراولة على الوحوش من بعيد. الزعيم يطيح من 5 فراولات، أو 3 نطّات على راسه.</li><li>${touch ? 'الزر الصغير يبدّل بين ماموودي وانووناا.' : 'حرف X يبدّل بين ماموودي وانووناا، وP يوقف اللعبة.'}</li><li>اقفز فوق الوحوش، إلا اللي عليه شوك.</li><li>الفراولة تكبّركم وتحميكم من ضربة وحدة.</li><li>كيكة الفراولة تسرّعكم وتدعمون أي وحش.</li><li>اضرب الهدايا براسك، واوصل للمنطاد.</li></ul><button class="go" id="ok">يلا نلعب</button>`, { ok: go });
}
function start(i) { dialog(''); $('menu').hidden = true; load(i); save.who = S.p.who; mode = 'play'; acc = 0; inp.jp = inp.f = false; $('hud').hidden = false; $('pad').hidden = !touch; $('boss').dataset.h = ''; Sound.play(null); Sound.play(...song(i)); Sound.fast(!!LEVELS[i].turbo); Sound.duck(false); world = Math.floor(i / 5); say(`${i + 1}. ${LEVELS[i].name}`, TIPS[i] || LEVELS[i].tip ? 3.4 : 1.8, TIPS[i] || LEVELS[i].tip); document.activeElement?.blur(); }
function pause() { if (mode !== 'play') return; mode = 'pause'; release(); Sound.duck(true); dialog(`<h2>استراحة</h2><button class="go" id="a">كمّل اللعب</button><button class="alt" id="b">أعد المرحلة</button><button class="alt" id="h">كيف نلعب؟</button><button class="alt" id="q">القائمة</button>`, { a: resume, b: () => start(lvl), h: () => help(resume), q: menu }); }
function resume() { dialog(''); mode = 'play'; Sound.duck(false); document.activeElement?.blur(); }
function results() {
  mode = 'done'; const tot = S.hearts.length, got = S.hearts.filter(h => h.got).length, a = got >= tot * .8, b = S.falls === 0, n = 1 + a + b, more = lvl < COUNT - 1; save.stars[lvl] = Math.max(save.stars[lvl], n); store();
  dialog(`<h2>${more ? 'وصلتوا!' : 'ختمتوا اللعبة!'}</h2>${stars(n)}<p>${lit() === COUNT ? `كل الـ${COUNT} شمعة مولّعة، والكيكة جاهزة!` : `الشموع المولّعة على الكيكة: ${lit()} من ${COUNT}`}</p><ul><li>قلوب الطريق: ${got} من ${tot}${a ? '' : ` (تحتاج ${Math.ceil(tot * .8)} للنجمة)`}</li><li>${b ? 'ولا خسارة وحدة!' : `الخسارات: ${S.falls} (نجمة إذا ما خسرت أبدًا)`}</li></ul>${more ? '<button class="go" id="a">المرحلة الجاية</button>' : ''}<button class="alt" id="b">أعد المرحلة</button><button class="alt" id="q">القائمة</button>`, { ...(more ? { a: () => start(lvl + 1) } : {}), b: () => start(lvl), q: menu });
  if (V) for (let i = 0; i < n; i++) setTimeout(() => Sound.fx('star', i), 150 + i * 300);
}

// ---------- input ----------
const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j', ArrowUp: 'j', KeyW: 'j', KeyZ: 'j' };
function release() { keys.l = keys.r = keys.j = 0; ptr.clear(); document.querySelectorAll('#pad .on').forEach(b => b.classList.remove('on')); }
addEventListener('keydown', e => { Sound.unlock(); if (e.code === 'KeyP' || e.code === 'Escape') { if (!e.repeat) mode === 'pause' ? resume() : pause(); return; } if (mode !== 'play') return; const k = MAP[e.code]; if (k) { e.preventDefault(); if (!e.repeat) { keys[k] = 1; if (k === 'j') inp.jp = true; } } else if (!e.repeat && (e.code === 'KeyX' || e.key === 'Shift')) inp.sw = true; else if (!e.repeat && (e.code === 'KeyF' || e.code === 'KeyC')) inp.f = true; else if (e.code === 'KeyM') mute(); });
addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = 0; });
const ptr = new Map(), PAD = { bL: 'l', bR: 'r', bJ: 'j', bS: 's', bF: 'f' };
function hit(x, y) { let best = null, bd = 1.35; for (const id in PAD) { const r = $(id).getBoundingClientRect(), d = Math.hypot(x - r.x - r.width / 2, y - r.y - r.height / 2) / (r.width / 2); if (d < bd) { bd = d; best = id; } } return best; }
function sync() { const on = new Set(ptr.values()); for (const id in PAD) { $(id).classList.toggle('on', on.has(id)); if (id !== 'bS' && id !== 'bF') keys[PAD[id]] = on.has(id) ? 1 : 0; } }
addEventListener('pointerdown', e => { Sound.unlock(); if (e.pointerType === 'touch' && !touch) { touch = true; size(); if (mode === 'play') $('pad').hidden = false; } if (mode !== 'play' || e.target.closest('#hud button')) return; const id = $('pad').hidden ? null : hit(e.clientX, e.clientY); if (id) { e.preventDefault(); ptr.set(e.pointerId, id); if (id === 'bJ') inp.jp = true; if (id === 'bS') inp.sw = true; if (id === 'bF') inp.f = true; sync(); } });
addEventListener('pointermove', e => { const was = ptr.get(e.pointerId); if (was !== 'bL' && was !== 'bR') return; const id = hit(e.clientX, e.clientY); if (id === 'bL' || id === 'bR') { ptr.set(e.pointerId, id); sync(); } });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (ptr.delete(e.pointerId)) sync(); });
addEventListener('contextmenu', e => e.preventDefault());
function mute(v = !save.mute) { save.mute = v; store(); Sound.mute(v); $('bM').innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z"/>${v ? '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.500"/>' : '<path d="M16 8c3 2 3 6 0 8M18.500 5c5 4 5 10 0 14" fill="none" stroke="currentColor" stroke-width="2.200"/>'}</svg>`; }
$('bZ').hidden = !canFull; $('bZ').onclick = () => full(!isFull()); $('bP').onclick = pause; $('bM').onclick = () => mute(); mute(save.mute);
addEventListener('blur', () => { release(); pause(); }); document.addEventListener('visibilitychange', () => { Sound.sleep(document.hidden); if (document.hidden) pause(); });
if (location.hostname === 'localhost') self.QA = { start: i => { save.stars = Array(COUNT).fill(1); start(i); }, get S() { return S; }, info: () => R.info.render, bench(n = 60) { const g = R.getContext(), b = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) { draw(1, .016); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); } return (performance.now() - t) / n; }, keys, at(x) { Object.assign(S.p, { x, px: x, y: S.H[x] + .01 }); trail.length = 0; look.x = x; }, cam: look, get mode() { return mode; } };
init();
}
