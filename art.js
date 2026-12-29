// All models are built here from smooth shapes. bake() joins the shapes of one part into one mesh plus an ink outline.
const T = THREE, geoCache = {};
const grad = (() => { const t = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 195, 195, 195, 255, 255, 255, 255, 255]), 3, 1); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const toon = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
const ink = new T.MeshBasicMaterial({ color: 0x4a2230, side: T.BackSide });
ink.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * .026;'); };

const grad2 = (() => { const t = new T.DataTexture(new Uint8Array([188, 188, 188, 255, 255, 255, 255, 255]), 2, 1); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const flat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad2 });
const inkBold = new T.MeshBasicMaterial({ color: 0x3a1c28, side: T.BackSide });
inkBold.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * .032;'); };

const ball = (r, x = 1, y = 1, z = 1) => new T.SphereGeometry(r, r < .09 ? 8 : r < .2 ? 14 : r > 3 ? 40 : 20, r < .09 ? 6 : r < .2 ? 10 : r > 3 ? 20 : 14).scale(x, y, z);
const cap = (r, l) => new T.CapsuleGeometry(r, l, r < .05 ? 2 : 4, r < .05 ? 6 : 12);
const cone = (r, h, n = 16) => new T.ConeGeometry(r, h, n);
const ring = (r, t, arc = Math.PI * 2) => new T.TorusGeometry(r, t, 8, 28, arc);
function rbox(w, h, d, r, seg = 3) {
  seg = seg * 2 + 1; r = Math.min(r, w / 2, h / 2, d / 2);
  const g = new T.BoxGeometry(1, 1, 1, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), hs = .5 / seg;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sx = Math.sign(x), sy = Math.sign(y), sz = Math.sign(z);
    v.set(x - sx * hs, y - sy * hs, z - sz * hs).normalize();
    p.setXYZ(i, sx * (w / 2 - r) + v.x * r, sy * (h / 2 - r) + v.y * r, sz * (d / 2 - r) + v.z * r); n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
function heartGeo(s, d) {
  const h = new T.Shape(); h.moveTo(0, -.5); h.bezierCurveTo(-.75, .05, -.55, .6, -.22, .55); h.bezierCurveTo(-.08, .53, 0, .42, 0, .33);
  h.bezierCurveTo(0, .42, .08, .53, .22, .55); h.bezierCurveTo(.55, .6, .75, .05, 0, -.5);
  return new T.ExtrudeGeometry(h, { depth: d, bevelEnabled: true, bevelSize: .09, bevelThickness: .09, bevelSegments: 4, curveSegments: 14 }).translate(0, 0, -d / 2).scale(s, s, s);
}
// part: [geometry, colour, x, y, z, {r:[x,y,z], o:0 for no outline}]
function bake(parts, shadow = true, mat = toon, line = ink) {
  const make = list => {
    const gs = list.map(([g, c, x = 0, y = 0, z = 0, o = {}]) => {
      g = g.index ? g.toNonIndexed() : g.clone(); const r = o.r || [0, 0, 0];
      g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(1, 1, 1))); g.col = new T.Color(c); return g;
    });
    const n = gs.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let i = 0;
    for (const g of gs) { P.set(g.attributes.position.array, i * 3); N.set(g.attributes.normal.array, i * 3);
      for (let k = 0; k < g.attributes.position.count; k++) g.col.toArray(C, (i + k) * 3); i += g.attributes.position.count; g.dispose(); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('color', new T.BufferAttribute(C, 3)); return G;
  };
  const m = new T.Mesh(make(parts), mat); m.castShadow = shadow; m.receiveShadow = true;
  const ol = parts.filter(p => !p[5] || p[5].o !== 0); if (ol.length) m.add(new T.Mesh(make(ol), line));
  return m;
}
function proto(name, fn) {
  if (!geoCache[name]) { geoCache[name] = fn(); geoCache[name].traverse(o => { if (o.geometry) o.geometry.keep = true; }); }
  return geoCache[name].clone();
}

// ---------- the two heroes ----------
function hero(who) {
  const bear = who === 0, fur = bear ? '#e39a4f' : '#fffdfb', dark = bear ? '#b96a2c' : '#fffdfb', inner = bear ? '#ffe2b8' : '#f6b7d2', g = new T.Group(), J = {};
  const add = (k, parts, x, y, z, to = g) => { const m = bake(parts, true, flat, inkBold); m.receiveShadow = false; m.position.set(x, y, z); to.add(m); return J[k] = m; };
  const O = { o: 0 };
  J.root = new T.Group(); g.add(J.root); J.hip = new T.Group(); J.root.add(J.hip);
  add('body', bear ? [ // teal overalls, yellow buttons and scarf
    [ball(.27, 1, 1.05, .9), fur, 0, .38, 0], [ball(.285, 1, .82, .94), '#1f9e94', 0, .31, 0], [rbox(.27, .2, .08, .035), '#1f9e94', 0, .42, .215, O],
    ...[-1, 1].map(s => [ball(.034), '#ffd23f', s * .09, .47, .262, O]), [rbox(.13, .09, .04, .02), '#17807a', 0, .35, .275, O],
    [ring(.19, .065).scale(1, 1, .9), '#ffc531', 0, .56, 0, { r: [Math.PI / 2, 0, 0] }], [ball(.07), dark, 0, .3, -.28],
  ] : [ // strawberry dress: red, with seeds, a leaf collar and a white hem
    [ball(.255, 1, 1.05, .9), '#f2405f', 0, .38, 0], [cone(.37, .36, 28), '#f2405f', 0, .38, 0], [ring(.345, .035), '#fff', 0, .22, 0, { r: [Math.PI / 2, 0, 0] }],
    ...[[-.13, .31, .285], [0, .29, .315], [.13, .31, .285], [-.07, .4, .235], [.07, .4, .235]].map(a => [ball(.02, 1, 1.5, .8), '#ffe08a', ...a, O]),
    ...[...Array(7)].map((_, i) => { const a = i * Math.PI * 2 / 7; return [ball(.1, .6, .3, 1), '#4caf50', Math.sin(a) * .17, .56, Math.cos(a) * .17, { o: 0, r: [.5 * Math.cos(a), a, 0] }]; }), [ball(.065), dark, 0, .32, -.33],
  ], 0, 0, 0, J.hip);
  const eye = s => [[new T.SphereGeometry(.056, 24, 16).scale(1, 1, .5), '#3a1c28', s * .165, 0, .358, { o: 0, r: [0, s * .42, 0] }], [ball(.02), '#fff', s * .165 + .014, .022, .383, O]];
  add('head', [
    [new T.SphereGeometry(.39, 40, 28).scale(1.07, 1, 1), fur, 0, .27, 0],
    ...(bear ? [-1, 1].flatMap(s => [[ball(.1, 1, 1.05, .6), fur, s * .27, .575, -.02], [ball(.06, 1, 1.05, .5), inner, s * .27, .575, .035, O]])
      : [-1, 1].flatMap(s => [[ball(.105, 1, 1.05, .6), '#2b2430', s * .27, .58, -.02]])),
    [ball(.12, 1.2, .75, .7), fur, 0, .2, .312, O],
    [ring(.046, .013, Math.PI), '#5a2a35', 0, .225, .397, { o: 0, r: [0, 0, Math.PI] }],
    ...[-1, 1].map(s => [new T.SphereGeometry(.062, 24, 14).scale(1, 1, .45), '#ff8fa0', s * .287, .165, .262, { o: 0, r: [.2, s * .8, 0] }]),
    ...(bear ? [[ball(.075, .7, 1.2, .7), fur, -.04, .665, .02, { r: [0, 0, .5] }], [ball(.07, .7, 1.2, .7), fur, .06, .665, .02, { r: [0, 0, -.4] }]]
      : [[ball(.09, 1, 1.1, .8), '#f2304f', .2, .6, .2], [cone(.07, .06, 6), '#4caf50', .22, .7, .2]]),
  ], 0, .575, 0, J.hip);
  add('eyes', [...eye(-1), ...eye(1)], 0, .27, 0, J.head);
  for (const s of [-1, 1]) {
    add(s < 0 ? 'aL' : 'aR', [[cap(.075, .13), bear ? fur : dark, 0, -.08, 0]], s * .25, .44, .02, J.hip);
    add(s < 0 ? 'lL' : 'lR', [[cap(.095, .06), bear ? fur : dark, 0, -.08, 0], [ball(.105, 1, .7, 1.25), bear ? dark : '#e8486f', 0, -.15, .04]], s * .13, .19, 0, J.root);
  }
  J.body.scale.set(1.04, .82, 1.04); J.head.scale.setScalar(1.45); for (const k of ['aL', 'aR', 'lL', 'lR']) J[k].scale.setScalar(.86); J.root.scale.setScalar(.82);
  g.userData = J; return g;
}
// Poses one hero. s: {vx, vy, gr, t, glide, win, dead, cake}
function poseHero(g, s) {
  const J = g.userData, sp = Math.min(Math.abs(s.vx) / 6.4, 1.5), c = s.phase, sw = Math.sin(c) * Math.min(sp, 1.1), b = Math.sin(s.t * 3.2);
  let aL = -sw * .9, aR = sw * .9, lL = sw * .95, lR = -sw * .95, az = .35 + b * .04, hip = Math.abs(Math.cos(c)) * .07 * Math.min(sp, 1), tilt = sp * .13, hx = 0, hz = 0;
  J.eyes.scale.y = s.t % 3.4 < .13 ? .12 : 1; // blink
  if (sp < .05) { hip = 0; J.hip.scale.set(1 - b * .012, 1 + b * .018, 1); hz = Math.sin(s.t * 1.1) * .05; } else J.hip.scale.set(1, 1, 1);
  if (s.cake) { aL = aR = .9; az = .5; tilt = .4; }
  if (!s.gr) { if (s.vy > 0) { aL = aR = -2.6; lL = .5; lR = -.35; az = .2; hx = -.15; } else { aL = aR = -1.4; az = 1; lL = -.35; lR = .3; hx = .12; } }
  if (s.thr) { aR = -1.75; az = .15; }
  if (s.glide) { az = 1.45 + Math.sin(s.t * 26) * .3; aL = aR = 0; lL = lR = .25; }
  if (s.win) { aL = aR = -2.8; az = .3 + Math.sin(s.t * 12) * .25; hip = Math.abs(Math.sin(s.t * 7)) * .18; hz = Math.sin(s.t * 7) * .12; }
  if (s.wave) { aR = -2.7; az = .35; J.aR.rotation.z = .3 + Math.sin(s.t * 8) * .35; }
  if (s.dead) { aL = aR = -2.9; az = .6; lL = .5; lR = -.5; }
  const e = s.snap ? 1 : .35, to = (o, k, v) => { o.rotation[k] += (v - o.rotation[k]) * e; };
  to(J.aL, 'x', aL); to(J.aR, 'x', aR); to(J.lL, 'x', lL); to(J.lR, 'x', lR); to(J.aL, 'z', -az); to(J.aR, 'z', s.wave ? .3 + Math.sin(s.t * 8) * .4 : az);
  J.hip.position.y += (hip - J.hip.position.y) * e; to(J.hip, 'x', tilt); to(J.head, 'x', hx - tilt * .6); to(J.head, 'z', hz);
}

// ---------- treats, monsters, props ----------
const mStraw = () => proto('straw', () => bake([
  [new T.LatheGeometry([[0,-.4],[.1,-.36],[.22,-.2],[.31,0],[.33,.14],[.26,.27],[.12,.32],[0,.32]].map(a => new T.Vector2(...a)), 24), '#f2304f', 0, .4, 0],
  ...[...Array(18)].map((_, i) => { const y = [.22, .02, -.16][i % 3], r = [.3, .3, .225][i % 3], a = i * 1.05; return [ball(.028, 1, 1.5, 1), '#ffe08a', Math.cos(a) * r, .4 + y, Math.sin(a) * r, { o: 0 }]; }),
  ...[...Array(6)].map((_, i) => [ball(.13, .5, .22, 1), '#4caf50', Math.sin(i * 1.047) * .14, .73, Math.cos(i * 1.047) * .14, { r: [.3 * Math.cos(i * 1.047), i * 1.047, 0] }]), [cap(.03, .1), '#3b8f40', 0, .8, 0]]));
const mCake = () => proto('cake', () => {
  const w = (r, h) => new T.CylinderGeometry(r, r, h, 20, 1, false, -.5, 1).translate(0, 0, -.42);
  return bake([[w(.85, .2), '#ffd98f', 0, .12, 0], [w(.87, .1), '#ff5c7f', 0, .27, 0, { o: 0 }], [w(.85, .2), '#ffd98f', 0, .4, 0], [w(.9, .13), '#fff4f6', 0, .55, 0],
    [ball(.13), '#fff', 0, .64, .12], [ball(.14, 1, 1.15, 1), '#f2304f', 0, .8, .12], [cone(.09, .07, 6), '#4caf50', 0, .95, .12]]);
});
const mHeart = () => proto('heart', () => bake([[heartGeo(.42, .16), '#ffc531', 0, 0, 0, { o: 0 }], [ball(.05, 1.4, 1, .5), '#fff6cf', -.11, .1, .16, { o: 0 }]], false));
const eyes = (y, z, d, r = .07, brow = '#3a1c28') => [-1, 1].flatMap(s => [[ball(r, 1, 1.2, .5), '#fff', s * d, y, z, { o: 0 }], [ball(r * .55, 1, 1.2, .5), '#3a1c28', s * d * .85, y - .01, z + r * .4, { o: 0 }],
  [cap(r * .24, r * 1.7), brow, s * d, y + r * 1.5, z + .02, { o: 0, r: [0, 0, Math.PI / 2 + s * .4] }]]);
function monster(k, boss, hue) {
  if (k === 'S') return mStraw(); if (k === 'C') return mCake();
  const [c1, c2, c3] = ({ hop: ['#5b4bc4', '#b9aef5', '#3d2f96'], roll: ['#b8622b', '#f3c07f', '#7d3d17'], slam: ['#6fb8ee', '#e4f5ff', '#3f7fb8'], split: ['#5cc96a', '#cff5c4', '#2f8a45'], king: ['#c23a6b', '#ffc1d6', '#7f1d44'],
    gum: ['#ff6fae', '#ffd0e4', '#c23a7d'], spit: ['#ff7a4d', '#ffe0b8', '#c9482a'], fan: ['#8b5cf0', '#ffe27a', '#e2467e'], dig: ['#d79a4a', '#fbe3b0', '#8f5a22'], final: ['#3d3a8c', '#9fe8ff', '#ff5ca8'] }[boss] || []).map((c, n) => hue === undefined ? c : `hsl(${hue}, ${[68, 88, 62][n]}%, ${[56, 86, 34][n]}%)`);
  return proto('m' + k + (k === 'K' ? boss + (hue ?? '') : ''), () => ({
    i: () => bake([[cone(.24, .85, 14), '#9fe6ff', 0, .42, 0, { r: [Math.PI, 0, 0] }], [ball(.26, 1, .55, 1), '#ff9dc4', 0, .85, 0], [cap(.05, .4), '#fff', 0, 1.2, 0]]),
    r: () => bake([[ball(.24), '#ffd23f', 0, .35, 0], ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.2566; return [cone(.17, .32, 10), '#ffd23f', Math.sin(a) * .28, .35 + Math.cos(a) * .28, 0, { r: [0, 0, -a] }]; }), [ball(.035), '#3a1c28', -.08, .38, .22, { o: 0 }], [ball(.035), '#3a1c28', .08, .38, .22, { o: 0 }]]),
    w: () => bake([[ball(.45, 1, .82, .9), '#9a6be0', 0, .42, 0], ...[-1, 1].map(s => [ball(.13, 1, .6, 1.4), '#6a3fb0', s * .2, .08, .08]), ...eyes(.5, .37, .15, .09), [ring(.07, .018, Math.PI), '#3a1c28', 0, .27, .4, { o: 0 }],
      [cap(.03, .13), '#6a3fb0', 0, .85, 0], [ball(.075), '#ffd23f', 0, .97, 0]]),
    j: () => bake([[ball(.44, 1, .9, .9), '#7ed957', 0, .42, 0], ...[-1, 1].flatMap(s => [[ball(.15), '#7ed957', s * .2, .78, .08], [ball(.1, 1, 1, .5), '#fff', s * .2, .8, .19, { o: 0 }], [ball(.05, 1, 1.2, .5), '#3a1c28', s * .18, .8, .24, { o: 0 }], [ball(.15, 1.2, .5, 1.5), '#4fa834', s * .28, .07, .1]]),
      [ball(.2, 1.1, .35, .4), '#b3303f', 0, .4, .34, { o: 0 }]]),
    b: () => bake([[ball(.36, 1, .95, .95), '#e2622f', 0, .42, 0], ...[...Array(26)].map((_, i) => { const y = 1 - (i + .5) / 13 * .82, a = i * 2.4, r = Math.sqrt(Math.max(0, 1 - y * y)), v = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v)); return [cone(.075, .24, 7), '#ffe1a8', v.x * .42, .42 + v.y * .4, v.z * .42, { r: [e.x, e.y, e.z] }]; }), ...eyes(.42, .42, .13, .085)]),
    f: () => bake([[ball(.32), '#8fd3ff', 0, .4, 0], [ball(.23), '#8fd3ff', -.3, .33, 0], [ball(.23), '#8fd3ff', .3, .33, 0], [ball(.2), '#8fd3ff', .12, .64, 0], ...eyes(.44, .3, .13, .08), [ball(.05, 1.3, 1, .5), '#3a1c28', 0, .25, .31, { o: 0 }]]),
    o: () => bake([[ball(.32), '#3fa95a', 0, .3, 0], ...[0, 1, 2, 3].map(i => [ring(.315, .03), '#1f6b38', 0, .3, 0, { o: 0, r: [0, i * .785, 0] }])]),
    K: () => bake([...({
      gum: [[ball(.42), '#ffb3d6', .55, .75, .8, { o: 0 }]],
      spit: [-1, 1].flatMap(s => [[ball(.36, 1, .8, .8), c1, s * 1.35, .95, .45], [cone(.2, .5), c3, s * 1.45, 1.35, .45, { r: [0, 0, s * .5] }], [cone(.16, .42), c3, s * 1.18, 1.3, .45, { r: [0, 0, -s * .3] }]]),
      fan: [-1, 1].flatMap(s => [[cone(.34, 1), s < 0 ? '#e2467e' : '#3fa9f5', s * .75, 2.05, 0, { r: [0, 0, -s * 1] }], [ball(.16), '#ffd23f', s * 1.2, 2.32, 0]]),
      dig: [-1, 1].flatMap(s => [[ball(.3, 1, .7, 1), c3, s * 1.05, .5, .6], ...[-1, 0, 1].map(k => [cone(.07, .3, 8), '#fff', s * 1.05 + k * .15, .42, .95, { r: [1.5, 0, 0] }])]),
      final: [[cone(1.05, 1.9, 24), '#ff5ca8', 0, .95, -.55, { r: [-.25, 0, 0] }], ...[0, 1, 2, 3, 4].map(i => [ball(.1), '#ffd23f', Math.sin(i * 1.257 + .6) * .95, .55 + i % 2 * .9, .42, { o: 0 }])],
    }[boss] || []), [ball(1.12, 1, .9, .85), c1, 0, 1, 0], [ball(.7, 1, .75, .5), c2, 0, .72, .62, { o: 0 }], ...[-1, 1].flatMap(s => [[ball(.32, 1, .55, 1.4), c3, s * .5, .15, .25], [cone(.2, .5), '#ffe1a8', s * .72, 1.85, 0, { r: [0, 0, -s * .5] }]]), ...eyes(1.28, .88, .36, .2),
      [ball(.25, 1.3, .5, .4), '#3a1c28', 0, .82, .93, { o: 0 }], ...[-1, 1].map(s => [cone(.06, .14), '#fff', s * .16, .83, 1.02, { o: 0, r: [Math.PI, 0, 0] }]),
      [ring(.42, .09), '#ffc531', 0, 2, 0, { r: [Math.PI / 2, 0, 0] }], ...[0, 1, 2, 3, 4].map(i => [cone(.11, .34, 8), '#ffc531', Math.sin(i * 1.257) * .42, 2.18, Math.cos(i * 1.257) * .42])]),
  })[k]());
}
const mGift = used => proto('gift' + used, () => bake(used ? [[rbox(.94, .94, .94, .16), '#c9a68d', 0, 0, 0]] :
  [[rbox(.94, .94, .94, .16), '#ff6f91', 0, 0, 0], [rbox(.24, .98, .98, .06), '#fff3c9', 0, 0, 0, { o: 0 }], [rbox(.98, .24, .98, .06), '#fff3c9', 0, 0, 0, { o: 0 }], [ball(.2, 1.2, .7, .6), '#fff3c9', -.2, .55, .1, { r: [0, 0, -.4] }], [ball(.2, 1.2, .7, .6), '#fff3c9', .2, .55, .1, { r: [0, 0, .4] }], [ball(.1), '#ffc531', 0, .53, .14]]));
const mCookie = () => proto('cookie', () => bake([[rbox(.96, .96, .9, .24), '#d99a55', 0, 0, 0], ...[[-.2, .22], [.22, .1], [-.05, -.2], [.26, -.27], [-.3, -.1]].map(a => [ball(.09, 1, 1, .6), '#6b3a24', a[0], a[1], .44, { o: 0 }])]));
const mBramble = () => proto('bramble', () => bake([...[-.32, 0, .32].map((x, i) => [ball(.24, 1, 1 + i % 2 * .3, 1), '#3f7d4e', x, .2, 0]), ...[...Array(13)].map((_, i) => { const a = -1.3 + i % 7 * .43; return [cone(.07, .3, 7), '#fff0d0', Math.sin(a) * .52, .2 + Math.cos(a) * .32, i > 6 ? .2 : -.05, { r: [i > 6 ? .5 : 0, 0, -a] }]; })]));
const mJelly = () => proto('jelly', () => bake([[new T.CylinderGeometry(.55, .75, .42, 28), '#ff8a3d', 0, .24, 0], [ball(.55, 1, .28, 1), '#ffb067', 0, .46, 0], [new T.CylinderGeometry(.85, .8, .08, 28), '#fff', 0, .04, 0]]));
function balloonBasket() {
  const seg = [...Array(8)].map((_, i) => [new T.SphereGeometry(1.7, 8, 20, i * Math.PI / 4, Math.PI / 4).scale(1, 1.12, 1), i % 2 ? '#fff4f6' : '#f2304f', 0, 4.6, 0]);
  const m = bake([...seg, [new T.CylinderGeometry(.62, .5, .7, 20), '#c98a4b', 0, .42, 0], [ring(.62, .08), '#8f5a2c', 0, .78, 0, { r: [Math.PI / 2, 0, 0] }], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [new T.CylinderGeometry(.025, .025, 2.3, 6), '#8f5a2c', a * .5, 1.85, b * .3, { r: [b * .1, 0, a * -.14] }]), [ball(.4, 1, .3, 1), '#4caf50', 0, 6.5, 0]]);
  return m;
}
function flag() { const g = new T.Group(); g.add(bake([[new T.CylinderGeometry(.05, .06, 2.1, 10), '#fff', 0, 1.05, 0], [ball(.12), '#ffc531', 0, 2.15, 0]])); const f = bake([[heartGeo(.75, .12), '#ff6f91', .5, 0, 0]]); f.position.y = 1.65; f.scale.setScalar(.6); g.add(f); g.userData.f = f; return g; }

// ---------- worlds ----------
const THEMES = {
  factory: { sky: ['#ffd05c', '#fff6d8'], fog: '#fff0c8', top: '#63cdda', drip: '#3fb4c6', cake: ['#ff8fa3', '#e8657f', '#fff4d6'], sea: '#ff9fc0', hills: ['#ff9f6b', '#ffc24d', '#f47f8f'], sun: '#fff6de', amb: 1.25, key: 2.2 },
  beach: { sky: ['#38b6f0', '#d5fbff'], fog: '#c9f4fa', top: '#ffe08f', drip: '#ffcf66', cake: ['#ff6b6b', '#e04f58', '#7ed67a'], sea: '#4fd0dd', hills: ['#5cc98a', '#3fb6a8', '#8adf9a'], sun: '#fffbe6', amb: 1.3, key: 2.3 },
  fair: { sky: ['#4a3fb8', '#ff9ec4'], fog: '#c98ad0', top: '#ff5f7e', drip: '#fff', cake: ['#fff0dc', '#ffd23f', '#3fa9f5'], sea: '#7a5ad0', hills: ['#8a5fd6', '#b06ad8', '#6b52c8'], sun: '#ffe9f4', amb: 1.3, key: 2.0 },
  desert: { sky: ['#ff9a5c', '#ffe9b8'], fog: '#ffdcaa', top: '#f2b45a', drip: '#c9722e', cake: ['#a8562c', '#8a4222', '#ffd48a'], sea: '#f7cf86', hills: ['#e8955a', '#f0b26a', '#d67f4c'], sun: '#fff0d0', amb: 1.25, key: 2.3 },
  space: { dark: 1, sky: ['#0b1038', '#3b2f8f'], fog: '#2a2a78', top: '#c58bff', drip: '#a566f0', cake: ['#3550b8', '#2a3f96', '#6ff0e0'], sea: '#1a1f5c', hills: ['#2f3a94', '#4a3aa8', '#24408a'], sun: '#dfe4ff', amb: 1.35, key: 1.8 },
  ice: { sky: ['#7fd8e8', '#fff0f6'], fog: '#e6f7fb', top: '#b9f2e3', drip: '#97e6d3', cake: ['#eab86f', '#cf9650', '#ff9dc4'], sea: '#cfeefa', hills: ['#ffc2dc', '#c9f0dc', '#fff0c9'], sun: '#fff8f0', amb: 1.25, key: 2.2 },
  meadow: { sky: ['#5cc3f2', '#d9f4ff'], fog: '#cdeeff', top: '#ff9dbb', drip: '#ff86aa', cake: ['#ffe0a3', '#f6c67a', '#ff5c7f'], sea: '#ffc2d4', hills: ['#8ed66b', '#6cc36f', '#a9e08a'], sun: '#fff3d6', amb: 1.25, key: 2.3 },
  honey: { sky: ['#ffb54d', '#fff0c2'], fog: '#ffe3a3', top: '#ffb31f', drip: '#f59a0c', cake: ['#c98548', '#a86634', '#ffe6a6'], sea: '#ffcf4a', hills: ['#d98a3a', '#b8b04a', '#e8b04f'], sun: '#ffe9bd', amb: 1.2, key: 2.2 },
  sky: { sky: ['#f58bb0', '#ffe3c4'], fog: '#ffd3cf', top: '#ffffff', drip: '#f3ecff', cake: ['#c9b6f5', '#ab93e6', '#ffffff'], sea: '#fff3f3', hills: ['#ffc4d6', '#ffd9c9', '#e7c3f2'], sun: '#ffe2d0', amb: 1.3, key: 2.1 },
  night: { sky: ['#1a1450', '#6b4aa8'], fog: '#4f3b91', top: '#7be0d0', drip: '#5cc9bc', cake: ['#7a58c2', '#61429f', '#ff86c0'], sea: '#372a7c', hills: ['#41318c', '#35277a', '#5540a3'], sun: '#cfd4ff', amb: 1.25, key: 1.7 },
};
// The worlds from 11 on borrow a scenery kind and get their own colours from four hues
const hsl = (h, s, l) => `hsl(${(h + 720) % 360}, ${s}%, ${l}%)`;
EXTRA.forEach(([, , kind, [sky, top, cake, hill], dark], w) => { THEMES['x' + w] = dark
  ? { kind, dark: 1, sky: [hsl(sky, 55, 15), hsl(sky + 15, 45, 42)], fog: hsl(sky + 8, 42, 34), top: hsl(top, 72, 72), drip: hsl(top, 64, 61), cake: [hsl(cake, 45, 48), hsl(cake, 46, 39), hsl(top + 140, 75, 72)], sea: hsl(sky, 48, 27), hills: [hsl(hill, 42, 38), hsl(hill + 14, 40, 32), hsl(hill - 14, 40, 44)], sun: '#e2e4ff', amb: 1.32, key: 1.8 }
  : { kind, sky: [hsl(sky, 82, 66), hsl(sky + 14, 90, 92)], fog: hsl(sky + 8, 80, 88), top: hsl(top, 84, 76), drip: hsl(top, 78, 66), cake: [hsl(cake, 74, 74), hsl(cake, 60, 60), hsl(top + 150, 80, 78)], sea: hsl(sky - 25, 72, 76), hills: [hsl(hill, 52, 63), hsl(hill + 12, 46, 56), hsl(hill - 12, 58, 71)], sun: '#fff6e6', amb: 1.26, key: 2.2 }; });
function rnd(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function skyTex(th) {
  const c = document.createElement('canvas'); c.width = 16; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, th.sky[0]); g.addColorStop(.75, th.sky[1]); x.fillStyle = g; x.fillRect(0, 0, 16, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function slab(th, a, b, h, R) {
  const w = b - a, m = (a + b) / 2, P = [], D = 3.4, z = -.3;
  P.push([rbox(w - .06, 7, D, .14), th.cake[0], m, h - 3.75, z], [rbox(w, .22, D + .06, .08), th.cake[2], m, h - 1.55, z, { o: 0 }], [rbox(w, .22, D + .06, .08), th.cake[2], m, h - 3.1, z, { o: 0 }], [rbox(w, .7, D + .03, .1), th.cake[1], m, h - 2.33, z, { o: 0 }]);
  P.push([rbox(w + .12, .5, D + .3, .22), th.top, m, h - .25, z]);
  for (let x = a + .35; x < b - .1; x += .55 + R() * .25) P.push([cap(.17, .12 + R() * .5), th.drip, x, h - .5, D / 2 - .3 + .06, { o: 0 }]);
  for (let i = 0; i < w * .9; i++) P.push([cap(.028, .09), ['#fff', '#ffd23f', '#8fd3ff', '#ff5c7f', '#a6e36e'][i % 5], a + .3 + R() * (w - .6), h - .16 + .0, D / 2 - .15, { o: 0, r: [0, 0, R() * 3] }]);
  const g = bake(P); return g;
}
function decor(th, kind, R) {
  const s = .8 + R() * .5;
  if (kind === 'meadow') return R() < .5
    ? [[ball(.5 * s, 1.2, .9, 1), '#54b85a', 0, .35, 0], [ball(.35 * s), '#66c96a', .45, .28, .1], ...[[-.25, .5], [.2, .62], [.5, .35], [-.05, .2]].map(a => [ball(.1, 1, 1.2, 1), '#f2304f', a[0] * s, a[1] * s, .5 * s, { o: 0 }])]
    : [[cap(.13, 1), '#a86634', 0, .6, 0], [ball(.75 * s), '#ff9dbb', 0, 1.8, 0], [ball(.5 * s), '#ffb3ca', .5, 1.45, .2], [ball(.45 * s), '#ffb3ca', -.5, 1.5, .1]];
  if (kind === 'honey') return R() < .5
    ? [[cap(.16, 1.6), '#8a4f28', 0, .9, 0], [cone(1 * s, 1.3), '#c9a227', 0, 2, 0], [cone(.75 * s, 1.1), '#e0bb3b', 0, 2.8, 0]]
    : [[ball(.5 * s, 1, .3, 1), '#f0a020', 0, .2, 0], [ball(.45 * s, 1, .3, 1), '#ffb93a', 0, .42, 0], [ball(.36 * s, 1, .35, 1), '#f0a020', 0, .63, 0], [ball(.24 * s, 1, .5, 1), '#ffb93a', 0, .83, 0], [ball(.09), '#5a2f14', 0, .4, .42 * s, { o: 0 }]];
  if (kind === 'ice') return R() < .5
    ? [[cone(.34 * s, .95 * s), '#e0a458', 0, .48 * s, 0, { r: [Math.PI, 0, 0] }], [ball(.4 * s), '#ff9dc4', 0, 1.05 * s, 0], [ball(.32 * s), '#fff4d6', 0, 1.5 * s, 0], [ball(.09), '#f2304f', 0, 1.85 * s, 0]]
    : [[cap(.05, 1.1), '#fff', 0, .6, 0], [new T.CylinderGeometry(.42 * s, .42 * s, .16, 28), '#ff7fb0', 0, 1.5, 0, { r: [Math.PI / 2, 0, 0] }], [ring(.24 * s, .045), '#fff', 0, 1.5, .08, { o: 0 }]];
  if (kind === 'sky') return [[ball(.45 * s), '#fff', 0, .3, 0], [ball(.35 * s), '#fff', .45, .22, 0], [ball(.32 * s), '#fff', -.42, .22, .05], ...(R() < .5 ? [[cap(.04, .8), '#ffc531', 0, 1.1, 0], [heartGeo(.5, .15), '#ff7fa6', 0, 1.75, 0]] : [])];
  if (kind === 'factory') return R() < .5
    ? [[new T.CylinderGeometry(.3 * s, .38 * s, 1.5, 20), '#e8657f', 0, .75, 0], [new T.CylinderGeometry(.42 * s, .42 * s, .2, 20), '#fff4d6', 0, 1.5, 0], [ball(.26), '#fff', .1, 1.95, 0], [ball(.2), '#fff', .38, 2.25, 0]]
    : [[new T.CylinderGeometry(.5 * s, .5 * s, .28, 10), '#ffc24d', 0, .55 * s, 0, { r: [Math.PI / 2, 0, 0] }], ...[...Array(8)].map((_, i) => [rbox(.2, .2, .26, .04), '#ffc24d', Math.cos(i * .785) * .56 * s, .55 * s + Math.sin(i * .785) * .56 * s, 0, { r: [0, 0, i * .785] }]), [new T.CylinderGeometry(.18, .18, .34, 14), '#e8657f', 0, .55 * s, 0, { o: 0, r: [Math.PI / 2, 0, 0] }]];
  if (kind === 'beach') return R() < .5
    ? [[cap(.1, 1.7), '#b9793f', 0, .95, 0, { r: [0, 0, -.12] }], ...[0, 1, 2, 3, 4].map(i => [ball(.62 * s, 1, .2, .45), i % 2 ? '#3fae5c' : '#54c46c', .12 + Math.cos(i * 1.257) * .5, 1.95 - i % 2 * .1, Math.sin(i * 1.257) * .3, { r: [0, -i * 1.257, -.3] }]), [ball(.13), '#8a4f28', .2, 1.75, .25]]
    : [[cap(.04, 1.5), '#fff', 0, .8, 0], ...[...Array(8)].map((_, i) => [new T.SphereGeometry(.95 * s, 5, 8, i * Math.PI / 4, Math.PI / 4, 0, 1.2).scale(1, .7, 1), i % 2 ? '#fff' : '#ff6b6b', 0, 1.05, 0]), [ball(.08), '#ffd23f', 0, 1.05 + .68 * s, 0]];
  if (kind === 'fair') return R() < .5
    ? [[new T.CylinderGeometry(.7 * s, .7 * s, .95, 16), '#fff0dc', 0, .5, 0], [cone(.95 * s, .8), '#ff5f7e', 0, 1.35, 0], [ball(.1), '#ffd23f', 0, 1.8, 0], ...[-.4, 0, .4].map(x => [rbox(.16, .9, .1, .03), '#3fa9f5', x * s, .5, .68 * s, { o: 0 }])]
    : [[-.35, 1.7, '#ff5f7e'], [.05, 2.15, '#ffd23f'], [.42, 1.75, '#3fa9f5']].flatMap(([x, y, c]) => [[cap(.015, y - .5), '#fff', x * .6, y / 2, 0, { o: 0 }], [ball(.3 * s, 1, 1.15, 1), c, x, y, 0]]);
  if (kind === 'desert') return R() < .5
    ? [[cap(.24 * s, 1.1), '#5fb26a', 0, .75, 0], [cap(.13, .35), '#5fb26a', .48, .95, 0], [cap(.11, .3), '#5fb26a', .3, .75, 0, { r: [0, 0, 1.57] }], [cap(.12, .3), '#5fb26a', -.45, 1.2, 0], [cap(.1, .25), '#5fb26a', -.3, 1.02, 0, { r: [0, 0, 1.57] }], [ball(.12), '#ff7fb0', 0, 1.55 + .1 * s, 0]]
    : [[ball(.6 * s, 1.2, .8, .9), '#c9722e', 0, .25, 0], [ball(.4 * s, 1.1, .8, 1), '#e0944a', .5, .2, .15], [ball(.3 * s, 1.2, .35, 1), '#ffd48a', -.05, .68 * s, 0, { o: 0 }]];
  if (kind === 'space') return R() < .5
    ? [[cap(.04, 1), '#8fa0ff', 0, .55, 0], [ball(.4 * s), ['#ff9d5c', '#6ff0e0', '#ff7fc0'][R() * 3 | 0], 0, 1.5, 0], [ring(.62 * s, .06), '#ffe27a', 0, 1.5, 0, { r: [1.25, .3, 0] }]]
    : [[0, .5], [.32, .32], [-.3, .28]].map(([x, h], i) => [cone(.18, h * 2.4 * s, 6), ['#6ff0e0', '#ff7fc0', '#8fa0ff'][i], x, h * 1.2 * s, 0, { r: [0, 0, -x * .6] }]);
  return R() < .5 ? [[cap(.06, 1.5), '#2b1f63', 0, .8, 0], [ball(.28, 1, 1.15, 1), '#ffe27a', 0, 1.8, 0], [new T.CylinderGeometry(.2, .24, .1, 14), '#2b1f63', 0, 2.12, 0]]
    : [[ball(.45 * s, 1.1, .8, 1), '#3aa89a', 0, .3, 0], ...[[-.2, .5], [.25, .55], [.05, .25]].map(a => [ball(.08), '#ff9be0', a[0], a[1], .42 * s, { o: 0 }])];
}
function buildWorld(i) {
  const L = LEVELS[i], th = THEMES[L.theme], kind = th.kind || L.theme, dark = kind === 'night' || th.dark, g = new T.Group(), R = rnd(77 + i), end = L.g[L.g.length - 1][1];
  L.g.forEach(([a, b, h], n) => { g.add(slab(th, a, b, h, R));
    for (let x = a + 1.2; x < b - 1; x += 3.2 + R() * 3) { const d = bake(decor(th, kind, R)); d.position.set(x, h, -1.35); d.scale.setScalar(.8); g.add(d); (g.userData.decor ||= []).push(d); } });
  for (const [x, y] of L.sp) { const m = mBramble(); m.position.set(x + .5, y, 0); g.add(m); }
  for (const [a, b, y] of L.st) g.add(bake([[ball(1, (b - a) / 2, .07, 1), kind === 'beach' ? '#e0a83c' : kind === 'desert' ? '#8f4a1c' : '#d67a00', (a + b) / 2, y, .15, { o: 0 }], ...[.2, .5, .78].map((k, i) => [ball(.13), '#ffcf5c', a + (b - a) * k, y + .03, .4 - i * .3, { o: 0 }])], false));
  const ud = g.userData, glow = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1 });
  ud.belt = L.bt.flatMap(([a, b, y, d]) => { const w = b - a; g.add(bake([[rbox(w, .14, 2.3, .06), '#4b4f73', a + w / 2, y + .02, .1], ...[a + .1, b - .1].map(x => [new T.CylinderGeometry(.16, .16, 2.4, 14), '#ffc531', x, y, .1, { r: [Math.PI / 2, 0, 0] }])]));
    return [...Array(Math.floor(w / 1.3))].map((_, k, l) => { const m = new T.Mesh(new T.CircleGeometry(.34, 3).rotateZ(d < 0 ? Math.PI : 0).rotateX(-Math.PI / 2), glow('#ffd23f')); m.userData = { a: a + .4, w: w - .8, k: k / l.length, d }; m.position.set(a, y + .11, .45); g.add(m); return m; }); });
  ud.fount = L.air.filter(a => a[3]).map(([x, w, y]) => { const m = new T.Mesh(new T.CylinderGeometry(w / 2 - .35, w / 2 - .7, 1, 24, 1, true).translate(0, .5, 0), glow('#8fe6ff', .5)); m.material.side = T.DoubleSide; m.position.set(x + w / 2, -1.1, -.25); m.userData.h = y - .4; g.add(m);
    const top = bake([-1, 0, 1].map(k => [ball(.55), '#f2fdff', k * (w / 2 - .7), 0, 0, { o: 0 }]), false); g.add(top); m.userData.top = top; top.position.set(x + w / 2, 0, -.2); return m; });
  ud.portal = L.pt.flatMap(([x, y, x2, y2]) => [[x, y, '#ff5ca8', '#ffd0ea'], [x2, y2, '#3fd8f0', '#d2fbff']].map(([X, Y, c, c2]) => { const m = bake([[ring(.95, .16), c, 0, 0, 0], ...[0, 1, 2, 3, 4, 5].map(i => [ball(.12), '#ffd23f', Math.cos(i * 1.047) * .95, Math.sin(i * 1.047) * .95, .14, { o: 0 }])]); m.add(new T.Mesh(new T.CircleGeometry(.86, 32), glow(c2, .75))); m.scale.y = 1.15; m.position.set(X, Y + 1.12, -.45); g.add(m); return m; }));
  ud.wheel = L.wh.map(([x, y, r]) => { const m = bake([[ring(r, .09), '#ffd23f', 0, 0, 0], [ball(.34), '#ff5f7e', 0, 0, .1], ...[0, 1, 2, 3].map(k => [cap(.05, r * 2 - .2), '#fff', 0, 0, 0, { r: [0, 0, k * Math.PI / 4] }])]); m.position.set(x, y, -1.15); g.add(m); return m; });
  ud.wind = L.wind ? [...Array(16)].map((_, k) => { const m = new T.Mesh(new T.PlaneGeometry(1.3 + R() * 1.6, .06), glow('#fff', .7)); m.userData = { x: R() * 40, y: R() * 9, v: 15 + R() * 8 }; m.position.z = 1.2 + R(); g.add(m); return m; }) : [];
  g.userData.air = L.air.flatMap(([x, w, y, gey]) => gey ? [] : [0, 1, 2, 3, 4].map(k => { const m = new T.Mesh(ring(w / 2 - .3, .07).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6 })); m.position.set(x + w / 2, 0, -.2); m.userData = { y0: -1, y1: y, k: k / 5 }; g.add(m); return m; }));
  const far = new T.Group(); g.add(far);
  for (let x = -20; x < end + 20; x += 7) for (let k = 0; k < 3; k++) {
    const r = 3.4 + R() * 3, m = bake([[ball(r, 1.3, 1, .8), th.hills[(k + (x / 7 | 0)) % 3 | 0] || th.hills[k]]], false); if (kind === 'sky') m.scale.y = .7; m.position.set(x + R() * 6, -1.6 - k * .2, -9 - k * 7); far.add(m);
  }
  for (let x = -20; x < end + 30; x += 6.5) { const c = dark ? (th.dark ? '#5a62c8' : '#8c79d6') : '#ffffff', s = .7 + R() * .8, m = bake([[ball(1.1), c, 0, 0, 0, { o: 0 }], [ball(.8), c, 1.1, -.2, 0, { o: 0 }], [ball(.75), c, -1.1, -.25, 0, { o: 0 }], [ball(.6), c, .5, .6, 0, { o: 0 }]], false); m.position.set(x, 9 + R() * 8, -16 - R() * 12); m.scale.set(s * 1.2, s, s * .6); m.userData.drift = .1 + R() * .25; m.userData.x = x; g.add(m); (g.userData.clouds ||= []).push(m); }
  if (dark) { const m = new T.InstancedMesh(new T.SphereGeometry(.09, 6, 5), geoCache.starM ||= new T.MeshBasicMaterial({ color: '#fff6c9', fog: false }), 90), M = new T.Matrix4(); m.frustumCulled = false; // one draw call for all the stars
    for (let k = 0; k < 90; k++) { const s = .6 + R() * 1.6; M.makeScale(s, s, s).setPosition(-15 + R() * (end + 40), 6 + R() * 22, -34); m.setMatrixAt(k, M); } g.add(m); }
  const orb = new T.Mesh(new T.SphereGeometry(2.6, 32, 20), new T.MeshBasicMaterial({ color: th.dark ? '#ffb38a' : dark ? '#fff3c4' : '#fffbe0', fog: false })); if (th.dark) orb.add(new T.Mesh(ring(3.9, .22).rotateX(1.2), new T.MeshBasicMaterial({ color: '#ffe27a', fog: false }))); g.add(orb); g.userData.orb = orb;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = th.sea; x.fillRect(0, 0, 128, 128); x.strokeStyle = dark ? 'rgba(150,130,230,.5)' : 'rgba(255,255,255,.75)'; x.lineWidth = 6; x.lineCap = 'round';
  for (const [a, b, w] of [[18, 26, 34], [78, 58, 30], [30, 96, 42]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + w / 2, b - 10, a + w, b); x.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set((end + 120) / 7, 14); t.colorSpace = T.SRGBColorSpace;
  const sea = new T.Mesh(new T.PlaneGeometry(end + 120, 90).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t })); sea.position.set(end / 2, -1.1, -22); g.add(sea); g.userData.sea = t;
  g.userData.th = th; return g;
}
function platform(q, th) {
  return bake([[rbox(q.w, .4, 1.9, .14), q.tg !== undefined ? ['#ff5c8a', '#3fa9f5'][q.tg] : q.cr ? '#f3c98b' : th.cake[0], 0, -.24, 0], [rbox(q.w + .08, .2, 2, .1), q.tg !== undefined ? ['#ffb3cb', '#a8dcff'][q.tg] : q.cr ? '#fff4f6' : th.top, 0, -.09, 0],
    ...(q.cr ? [[rbox(.06, .3, .05, .02), '#a86634', -.4, -.28, .95, { o: 0, r: [0, 0, .5] }], [rbox(.06, .3, .05, .02), '#a86634', .35, -.28, .95, { o: 0, r: [0, 0, -.6] }]] : []),
    ...(q.per ? [-1, 1].map(s => [ball(.2), '#ffc531', s * (q.w / 2 - .3), -.45, .5]) : [])]);
}

// A giant rolling doughnut for the chase levels
const mDonut = () => proto('donut', () => bake([[ring(1.12, .58), '#d99a55', 0, 0, 0], [ring(1.12, .54), '#ff7fa6', 0, 0, .14, { o: 0 }], ...[...Array(26)].map((_, i) => { const a = i * .73, r = .85 + i % 4 * .18; return [cap(.04, .14), ['#fff', '#ffd23f', '#8fd3ff', '#a6e36e'][i % 4], Math.cos(a) * r, Math.sin(a) * r, .62, { o: 0, r: [0, 0, i] }]; }), ...[-1, 1].flatMap(s => [[ball(.17, 1, 1.2, .5), '#fff', s * .3, 1.12, .66, { o: 0 }], [ball(.08), '#3a1c28', s * .27, 1.1, .75, { o: 0 }]])]));
// The party cake behind the title: five tiers, one candle per level (wider tiers hold more)
function partyCake() {
  const g = new T.Group(), P = [], col = ['#ff9dbb', '#ffc03d', '#d9c6ff', '#b9f2e3', '#8d7be0']; g.userData.fl = [];
  P.push([new T.CylinderGeometry(1.85, 1.7, .14, 40), '#fff', 0, .07, 0]);
  col.forEach((c, t) => { const r = 1.6 - t * .28, y = .14 + t * .5;
    P.push([new T.CylinderGeometry(r, r, .5, 40), '#ffe3b0', 0, y + .25, 0], [new T.CylinderGeometry(r + .05, r + .05, .17, 40), c, 0, y + .43, 0]);
    for (let k = 0; k < 14; k++) { const a = -1.6 + k * .246; P.push([cap(.055, .06 + k * 7 % 5 * .02), c, Math.sin(a) * (r + .02), y + .32, Math.cos(a) * (r + .02), { o: 0 }]); }
    const n = 14 - t * 2; for (let k = 0; k < n; k++) { const a = (k / (n - 1) - .5) * 2.5, q = r - .14 - (t === 4 ? .08 : 0), x = Math.sin(a) * q, z = Math.cos(a) * q; P.push([new T.CylinderGeometry(.036, .036, .26, 10), ['#f2304f', '#3fa9f5', '#fff', '#4caf50', '#ff8a3d'][(k + t) % 5], x, y + .64, z, { o: 0 }]);
      const f = new T.Mesh(new T.SphereGeometry(.062, 10, 8).scale(1, 1.6, 1), new T.MeshBasicMaterial({ color: '#ffb21f' })); f.position.set(x, y + .87, z); g.add(f); g.userData.fl.push(f); } });
  g.add(bake(P)); return g;
}
