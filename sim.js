// Game rules and levels. No drawing here: main.js draws the state and reacts to S.ev.
// Units are tiles; y is up; p.x is the centre of a body and p.y its feet.
const DT = 1 / 60;
// g: ground [from, to, height]; box: gift [x, y, content]; ck: cookie blocks; pl: thin platforms
// pl: {x,y,w} + ax/ay/per = moves, cr = crumbles. en: [kind, x, y]. h: hearts [x, y, count, arc?]
const EASY = { walk: .87, chase: .93 }; // speed of the monsters and of the giant doughnut
const BOSS_HP = 5; // five thrown strawberries, or three jumps on the head (a jump takes two)
const CLASSIC = [
  { name: 'حقل الفراولة', theme: 'meadow', goal: 128, cps: [60],
    g: [[0,26,2],[28,44,2],[44,50,3],[50,56,4],[58,80,2],[83,100,2],[100,104,3],[104,108,4],[108,140,2]],
    box: [[12,5,'S'],[20,5,'h'],[34,5,'h'],[65,5,'C'],[90,5,'S'],[112,5,'h']],
    ck: [[11,5],[13,5],[33,5],[35,5],[89,5],[91,5]],
    pl: [{x:37,y:5,w:4},{x:96,y:5,w:3}], sp: [[78,2]], jl: [],
    en: [['w',19,2],['w',33,2],['w',41,2],['w',71,2],['w',74,2],['j',76.5,2],['j',93,2],['w',98,2],['w',115,2],['w',119,2]],
    h: [[6,3,4],[25,4,4,1],[37.5,6,4],[45,4,4],[52,5,3],[67,3,7],[79.5,4,5,1],[96.5,6,3],[109,3,3],[121,3,4]] },
  { name: 'غابة العسل', theme: 'honey', goal: 145, cps: [44,102],
    g: [[0,18,2],[18,22,3],[22,34,2],[42,56,2],[56,70,6],[72,80,4],[80,92,2],[100,112,2],[114,120,3],[122,128,4],[130,156,2]],
    box: [[10,5,'S'],[28,5,'h'],[47,5,'S'],[62,9,'h'],[84,5,'C'],[107,5,'S'],[134,5,'h']],
    ck: [[27,5],[29,5],[46,5],[61,9],[63,9],[133,5],[135,5]],
    pl: [{x:34.5,y:2,w:3,ax:4,ay:0,per:5},{x:92.5,y:2,w:3,ax:4,ay:0,per:5},{x:74,y:7,w:4}],
    sp: [[24,2],[77,4],[118,3]], jl: [[14,2],[54,2]],
    en: [['w',12,2],['j',26,2],['w',31,2],['j',50,2],['w',60,6],['b',66,6],['w',75,4],['w',88,2],['j',90,2],['j',110,2],['b',125,4],['w',137,2],['w',140,2]],
    h: [[4,3,4],[13,7,4,1],[36,4,5],[53,5,1],[54,7,1],[55,8.5,1],[58,7,4],[74.5,8,4],[86,3,5],[94,4,5],[115,4,3],[123,5,4],[131,3,3]] },
  { name: 'فوق الغيوم', theme: 'sky', goal: 142, cps: [34,82],
    g: [[0,12,3],[14,20,3],[32,42,4],[48,58,7],[60,67,5],[80,94,3],[106,116,4],[118,124,6],[126,152,3]],
    box: [[8,6,'S'],[37,7,'h'],[52,10,'S'],[86,6,'C'],[110,7,'S'],[130,6,'h']],
    ck: [[36,7],[38,7],[51,10],[53,10],[129,6],[131,6]],
    pl: [{x:21.5,y:3,w:3,cr:1},{x:25.5,y:4,w:3,cr:1},{x:29,y:4,w:2.5,cr:1},{x:43.5,y:3.5,w:3,ax:0,ay:3.8,per:4.5},
      {x:68,y:5,w:3,cr:1},{x:72,y:4.5,w:3,cr:1},{x:76,y:4,w:3,cr:1},{x:95,y:3,w:3,ax:3.5,ay:0,per:4.5},{x:102,y:3.5,w:3,ax:0,ay:1.5,per:4}],
    sp: [[64,5],[121,6]], jl: [[10,3]],
    en: [['w',17,3],['f',27,7],['j',39,4],['w',55,7],['f',62,8],['f',73,8],['w',89,3],['w',91,3],['f',98,6.5],['j',113,4],['b',133,3],['f',136,6]],
    h: [[4,4,3],[22,4,2],[26,5,2],[30,5,1],[44.5,8.5,2],[49,8,3],[69,6,2],[73,5.5,2],[77,5,2],[87,4,5],[96,5,5],[107,5,3],[127,4,4]] },
  { name: 'ملك الليل', theme: 'night', goal: 146, cps: [56,110], arena: [117,139],
    g: [[0,16,2],[18,30,2],[30,34,4],[36,46,3],[54,68,2],[68,72,5],[74,82,3],[92,104,2],[106,160,2]],
    box: [[9,5,'S'],[23,5,'h'],[41,6,'S'],[59,5,'C'],[96,5,'h'],[113,5,'S'],[128,5,'S']],
    ck: [[22,5],[24,5],[40,6],[42,6],[95,5],[97,5]],
    pl: [{x:46.5,y:3,w:3,ax:4,ay:0,per:5},{x:82.5,y:3,w:3,cr:1},{x:86,y:3.5,w:2.5,cr:1},{x:89,y:3,w:2.5,cr:1}],
    sp: [[28,2],[77,3],[100,2]], jl: [[66,2]],
    en: [['w',13,2],['j',21,2],['w',26,2],['b',43,3],['f',50,6.5],['w',62,2],['w',64,2],['j',70,5],['w',80,3],['f',87,7],['b',98,2],['j',102,2],['K',131,2]],
    h: [[4,3,4],[17,4,3,1],[31,5,3],[37,4,3],[47,5,5],[60,3,5],[67,7.5,1],[75,4,2],[83,4,2],[89.5,4,2],[93,3,3],[107,3,3]] },
];

// Builder for the other levels: b.f(length, 'things') lays ground; each thing is a letter + offset (+ :count).
// w j b f monsters, i falling lolly, r falling star, s bramble, q jelly, S C H gifts, k cookie, * hearts, ^ arc, ! checkpoint, ~ sticky honey, > < moving belt
function mk(name, theme, o, fn) {
  const L = { name, theme, g: [], box: [], ck: [], pl: [], sp: [], jl: [], en: [], h: [], cps: [], st: [], air: [], bt: [], pt: [], wh: [], ...o }; let x = 0, h = o.h0 || 2;
  const b = {
    f(n, s = '') {
      const l = L.g[L.g.length - 1]; if (l && l[1] === x && l[2] === h) l[1] = x + n; else L.g.push([x, x + n, h]);
      for (const t of s.split(' ').filter(Boolean)) {
        const [, k, a, c] = /^(\D)(\d+)(?::(\d+))?$/.exec(t), X = x + +a, N = +(c || 3);
        if ('wjb'.includes(k)) L.en.push([k, X + .5, h]); else if (k === 'f') L.en.push([k, X, h + 3.6]); else if ('ir'.includes(k)) L.en.push([k, X + .5, h + 6]);
        else if (k === 's') L.sp.push([X, h]); else if (k === 'q') L.jl.push([X, h]); else if ('SCH'.includes(k)) L.box.push([X, h + 3, k === 'H' ? 'h' : k]);
        else if (k === 'k') L.ck.push([X, h + 3]); else if (k === '*') L.h.push([X, h + 1, N]); else if (k === '^') L.h.push([X, h + 2, N, 1]); else if (k === '!') L.cps.push(X); else if (k === '~') L.st.push([X, X + N, h]); else if (k === '>' || k === '<') L.bt.push([X, X + N, h, k === '>' ? 1 : -1]);
      }
      x += n; return b;
    },
    gap(n) { L.h.push([x, h + 2, n, 1]); x += n; return b; }, up(d) { h += d; return b; },
    mv(w = 8) { L.pl.push({ x: x + .5, y: h, w: 3, ax: w - 4, ay: 0, per: 3.6 + w / 6 }); L.h.push([x + 2, h + 1, w - 4]); x += w; return b; },
    lift(d) { L.pl.push({ x: x + .5, y: h - .4, w: 3, ax: 0, ay: d + .5, per: 4.4 }); L.h.push([x + 1, h + d + 1, 2]); x += 4; h += d; return b; },
    cr(n) { for (let k = 0; k < n; k++) { L.pl.push({ x: x + 1 + k * 4, y: h, w: 2.6, cr: 1 }); L.h.push([x + 1 + k * 4, h + 1, 2]); } x += n * 4 + 1; return b; },
    tg(n) { for (let k = 0; k < n; k++) { L.pl.push({ x: x + 1 + k * 4, y: h, w: 2.9, tg: k % 2 }); L.h.push([x + 1 + k * 4, h + 1, 2]); } x += n * 4 + 1; return b; },
    air(w, d) { L.air.push([x, w, h + d + 1.6]); for (let k = 1; k < 4; k++) L.h.push([x + (w >> 1), h + d * k / 3, 1]); x += w; h += d; return b; },
    gey(w, d) { b.air(w, d); L.air[L.air.length - 1].push(1); return b; }, // a fountain: an updraft that stops and starts
    wheel(r = 2.6) { const c = [x + r + 1.5, h + .8, r]; L.wh.push(c); for (let k = 0; k < 4; k++) L.pl.push({ x: c[0], y: c[1], w: 2.3, wh: c, ph: k * Math.PI / 2 }); L.h.push([x + r, h + r + 2, 3]); x += Math.round(r * 2 + 3); return b; },
    portal(n, d = 0) { L.pt.push([x - 1.5, h, x + n + 1.5, h + d]); x += n; h += d; return b; }, // carries the player over a gap nobody can jump
    jel(d) { L.jl.push([x - 3, h]); L.h.push([x - 3, h + 3.4, 1]); h += d; return b; },
    get h() { return h; },
    end() { L.goal = x + 6; return b.f(22); },
    boss(kind, belt) { const hp = BOSS_HP; b.f(7, '!1 S4'); L.arena = [x, x + 22]; L.boss = { kind, hp }; L.en.push(['K', x + 15, h]); L.box.push([x + 11, h + 3, 'S']); L.goal = x + 28; if (belt) L.bt.push([x + 2, x + 20, h, belt]); return b.f(44); },
  };
  fn(b); return L;
}
const WORLDS = ['حقل الفراولة', 'غابة العسل', 'فوق الغيوم', 'وادي الآيسكريم', 'ليلة القمر', 'مصنع الحلاوة', 'شاطئ البطيخ', 'مدينة الألعاب', 'صحراء الكراميل', 'كوكب الكيك'];
const LEVELS = [
  CLASSIC[0],
  mk('جسر البسكوت', 'meadow', {}, b => b.f(14, '*4:4 w11').cr(2).f(11, 'S3 k2 k4 w8').cr(3).f(13, '!2 H5 j8 w11').gap(3).f(8, 'w5 *2:3').up(2).f(8, 'b5').cr(4).up(-2).f(15, 'C4 w8 w10 w12').cr(3).f(8, '*2:4').end()),
  mk('نطّة الجيلي', 'meadow', {}, b => b.f(16, '*4:4 w9').jel(4).f(10, 'w6 S4').up(-4).f(12, 'j7 *2:4').jel(5).f(7, 'H3').gap(3).f(10, '!2 b6').up(-3).f(13, 'w6 s3').jel(5).f(8, '*2:4').gap(3).f(9, 'w6').up(-5).f(14, 'q4 ^3:3 w9 w11').end()),
  mk('هروب الدونات', 'meadow', { chase: 4.7 }, b => b.f(22, '*5:5 *14:5').gap(2).f(14, 'S4 w10 *6:3').up(2).f(8, '*2:4').gap(2).f(12, 's6 ^4:4').up(-2).f(16, '!3 w9 *10:5').gap(3).f(10, 'k4 H5 k6').up(1).f(6).up(1).f(6).up(1).f(8, '*2:4').up(-3).f(14, 'w8 s11').gap(3).f(12, '*2:6').end()),
  mk('الزعيم توتو', 'meadow', {}, b => b.f(16, 'w8 *3:4 w12').gap(3).f(12, 'H4 j8').up(2).f(8, 'b5').cr(2).up(-2).f(10, 'S3 w7 *4:4').boss('hop')),

  CLASSIC[1],
  mk('برك العسل', 'honey', {}, b => b.f(18, '*3:4 ~8:6 *9:4').f(10, 'S3 w7').gap(2).f(16, '~3:5 w10 ~11:4').up(1).f(8, 'b5').gap(3).f(14, '!2 ~5:6 *5:6 H12').f(8, 'j5').jel(4).f(8, 'w5').up(-4).f(16, 'C3 ~6:7 w8 w10 w13').gap(3).f(9, '*2:4').end()),
  mk('مراكب الشمع', 'honey', {}, b => b.f(12, '*4:4 w9').mv(8).f(8, 'S4').mv(9).f(9, 'w6 *2:3').lift(3).f(8, 'b5').mv(8).f(12, '!2 H6 j9').lift(4).f(7, 'w4').up(-4).f(6, '*1:4').mv(10).f(9, 'w5 w7').mv(8).f(6).end()),
  mk('سباق الكيكة', 'honey', { turbo: true }, b => b.f(26, '*6:6 w14 w17 w20 *18:5').gap(4).f(18, 'w6 j10 b13 *5:8').gap(5).f(16, 'w5 w8 s11 *4:6').up(2).f(12, 'w6 *2:6').gap(5).f(18, '!2 w9 w11 w13 *6:8').up(-2).f(16, 'j6 j10 *4:6').gap(5).f(20, 'b6 b9 b12 *5:9').gap(4).f(14, 'w6 w9').end()),
  mk('الزعيم كستنوه', 'honey', {}, b => b.f(16, 'b9 *3:4 S6').gap(2).f(14, '~4:5 b11 H7').mv(8).f(10, 'b6 *2:4').up(2).f(8, 'w5').up(-2).f(6, '*1:4').boss('roll')),

  CLASSIC[2],
  mk('نفخة الهوا', 'sky', { h0: 3 }, b => b.f(12, '*3:4 w9').air(4, 4).f(10, 'S3 w7').up(-3).f(9, '*2:4').air(6, 5).f(8, 'j5').gap(3).f(9, '!2 H5').up(-4).f(10, 'w5 s7').air(5, 4).f(6, '*1:3').air(5, 3).f(9, 'b6').up(-6).f(12, 'w5 w8').end()),
  mk('السلّم الطاير', 'sky', {}, b => b.f(12, '*3:4 w8').lift(4).f(8, 'S4').lift(4).f(8, 'w5').up(-3).f(6, '*1:4').cr(2).f(9, '!2 H5').lift(4).f(7, 'j4').mv(8).f(7, '*1:4').up(-5).f(10, 'f6').lift(5).f(8, 'b5').up(-4).f(8, 'w5').end()),
  mk('زحمة الغيوم', 'sky', { h0: 3 }, b => b.f(14, 'f11 *3:4').cr(3).f(10, 'S3 f7').gap(3).f(8, 'w5').cr(2).f(12, '!2 f8 H5').up(2).f(8, 'f5').cr(4).up(-2).f(16, 'C3 f8 w9 f12 w13').mv(8).f(10, 'f6 *2:4').end()),
  mk('الزعيم غيمان', 'sky', { h0: 3 }, b => b.f(14, 'f10 *3:4').air(4, 3).f(9, 'S3 w6').up(-3).f(8, '*2:4').cr(3).f(10, 'f6 H4').boss('slam')),

  mk('أول زحلقة', 'ice', { ice: true }, b => b.f(24, '*4:5 *13:5 w18').gap(2).f(16, 'S4 w11 *6:3').up(1).f(10, '*2:4').gap(3).f(16, '!2 j9 H5').up(2).f(9, 'w6').up(-2).f(14, 's8 ^6:4').gap(3).f(16, 'w6 w12 *2:4').end()),
  mk('المصاصات الطايحة', 'ice', { ice: true }, b => b.f(20, '*3:4 i11 i16').f(12, 'S3 i8').gap(2).f(16, 'i4 i7 i12 *3:8').up(2).f(10, 'w6 i4').gap(3).f(14, '!2 H5 i9 i12').up(-2).f(18, 'C3 i7 w9 i11 w13 i15 *6:8').gap(3).f(12, 'i5 i8').end()),
  mk('الهروب المزحلق', 'ice', { ice: true, chase: 4.4 }, b => b.f(26, '*5:6 *15:6').gap(2).f(18, 'S5 *8:6').up(2).f(12, '*2:5').up(-2).f(16, 's8 ^6:4').gap(3).f(18, '!3 *7:6 w13').up(1).f(8).up(1).f(10, '*2:5').gap(3).f(16, 'H5 s11').up(-2).f(16, '*3:8').gap(3).f(12, '*2:4').end()),
  mk('جزر الثلج', 'ice', { ice: true }, b => b.f(14, '*3:4 w10').mv(8).f(10, 'S4 i7').lift(3).f(9, 'w5').mv(9).f(12, '!2 H6 j9').cr(3).f(9, 'b6').up(-3).f(8, '*2:4').mv(9).f(12, 'i4 w8').gap(3).f(8).end()),
  mk('الزعيم جيلوه', 'ice', { ice: true }, b => b.f(18, 'j9 *3:4 S5').gap(3).f(14, 'j6 i9 H4').up(2).f(9, 'j5').up(-2).f(10, '*2:5').boss('split')),

  mk('جاذبية القمر', 'night', { grav: .5 }, b => b.f(14, '*4:4 w10').gap(6).f(9, 'S4').up(5).f(9, 'w6').gap(7).f(8, '*2:4').up(-4).f(10, 'f7').gap(7).f(12, '!2 H5 j9').up(5).f(8, 'b5').up(1).f(6).gap(8).up(-5).f(12, 'w5 w9').gap(6).f(9, '*2:4').end()),
  mk('أضواء العيد', 'night', {}, b => b.f(14, '*3:4 w10').tg(2).f(10, 'S3 w7').tg(3).f(12, '!2 H5 j9').up(2).f(7).tg(4).up(-2).f(12, 'w5 b9').tg(3).f(10, '*2:4').end()),
  mk('مطر النجوم', 'night', {}, b => b.f(20, '*3:4 r10 r15 *9:6').f(12, 'S2 r7').gap(3).f(16, 'r4 w8 r12 *4:8').up(2).f(10, 'r5').mv(8).f(14, '!2 H5 r9 r12').up(-2).f(18, 'C3 r6 w8 r10 w12 r14 *6:8').gap(3).f(14, 'r4 r8 r11').end()),
  mk('الهروب الكبير', 'night', { chase: 5 }, b => b.f(24, '*5:6 *14:6').gap(3).f(14, 'S5 w10').up(2).f(9, '*2:4').cr(2).f(12, 's6 ^4:4').up(-2).f(18, '!3 w9 *10:5').jel(4).f(9, '*2:4').up(-4).f(12, 'H4 r9').gap(3).f(12, 'w7 s9').up(2).f(8).cr(3).f(14, '*2:8').gap(3).f(12, '*2:5').end()),
  { ...CLASSIC[3], boss: { kind: 'king', hp: BOSS_HP } },

  mk('السير السريع', 'factory', {}, b => b.f(20, '*3:4 >8:9 *9:7').f(12, 'S4 w9').gap(3).f(18, '>2:12 *4:8 w16').up(2).f(9, 'H4 b7').up(-2).f(14, '!2 >4:8 *5:6').gap(3).f(12, 'w6 j9').f(16, '>2:11 s14 *4:6').f(8, '*2:4').end()),
  mk('عكس السير', 'factory', {}, b => b.f(18, '*3:4 <7:8 *8:6').f(10, 'S3 w7').gap(2).f(16, '<4:9 *5:7').up(1).f(9, 'j5').cr(2).f(13, '!2 H5 w10').f(14, '<2:10 s13 *3:8').gap(3).f(10, 'w6').f(14, '>2:9 *3:7').gap(2).f(8, '*2:4').end()),
  mk('مصاصات المصنع', 'factory', {}, b => b.f(18, '*3:4 i10 i15').f(14, 'S2 >5:7 i9 *5:7').gap(3).f(13, 'w5 i9').up(2).f(12, '<3:7 i6 *4:5').up(-2).f(12, '!2 H5 i9').mv(8).f(16, 'C3 >6:8 i8 w11 i13 *6:8').gap(3).f(10, 'i5 *2:4').end()),
  mk('هروب المصنع', 'factory', { chase: 4.8 }, b => b.f(24, '*5:6 >12:9 *13:7').gap(2).f(16, 'S5 w12 *7:4').f(14, '>2:10 *3:8').up(2).f(9, '*2:4').up(-2).f(16, '!3 s9 ^7:4').gap(3).f(18, '>4:11 *5:9').gap(2).f(10, 'H4').up(1).f(6).up(1).f(8, '*2:4').up(-2).f(14, '*3:8').end()),
  mk('الزعيم علكوه', 'factory', {}, b => b.f(16, 'w9 *3:4 S6').gap(3).f(16, '>3:9 *4:7 j14').up(2).f(8, 'b5').up(-2).f(12, '<3:6 H10 *3:5').cr(2).f(8, 'w5').boss('gum', -1)),

  mk('نوافير الشاطئ', 'beach', {}, b => b.f(14, '*3:4 w10').gey(4, 0).f(10, 'S3 w7').gey(4, 3).f(9, '*2:4').up(-3).f(10, 'j6').gey(5, 0).f(12, '!2 H5 w9').gey(4, 4).f(8, 'b5').up(-4).f(10, '*2:5').gey(5, 2).f(8, 'w5').up(-2).f(6).end()),
  mk('موج وجيلي', 'beach', {}, b => b.f(14, '*3:4 w10').mv(8).f(11, 'S3').jel(4).f(9, 'w5').up(-4).f(8, '*2:4').mv(9).f(12, '!2 H5 j9').gey(4, 3).f(8, 'w5').mv(8).f(10).jel(4).f(8, '*2:4').up(-7).f(10, 'w5').end()),
  mk('رمل وبطيخ', 'beach', {}, b => b.f(18, '*3:4 ~8:5 *8:5 w16').f(10, 'S3 j7').gey(4, 0).f(14, '~3:5 w10').up(1).f(8, 'b5').gap(3).f(14, '!2 ~5:5 H11').gey(5, 3).f(9, 'w5').up(-4).f(16, 'C3 w8 w10 w12 *6:8').gey(4, 0).f(8, '*2:4').end()),
  mk('سباق البطيخ', 'beach', { turbo: true }, b => b.f(26, '*6:6 w14 w17 w20 *18:5').gap(4).f(16, 'j6 b10 *5:7').up(2).f(12, 'w6 *2:6').gap(5).f(18, 's6 w10 w13 *5:8').up(-2).f(16, '!2 b7 j11 *4:7').gap(5).f(16, 'w5 w8 w11 *4:8').up(1).f(12, '*2:6').gap(4).f(18, 'b6 b9 w12 *5:8').end()),
  mk('الزعيم سلطوع', 'beach', {}, b => b.f(16, 'w9 *3:4 S6').gey(4, 0).f(12, 'H4 j8').gey(4, 3).f(8, 'w5').up(-3).f(10, '~3:4 *3:4').mv(8).f(8, 'w5').boss('spit')),

  mk('دولاب الهوا', 'fair', {}, b => b.f(14, '*3:4 w10').wheel().f(11, 'S3 w8').wheel().f(9, '*2:4').gap(3).f(12, '!2 H5 j9').wheel(3).f(9, 'b6').up(2).f(8, '*2:4').up(-2).f(8, 'w5').wheel().f(8).end()),
  mk('أنوار الملاهي', 'fair', {}, b => b.f(14, '*3:4 w10').tg(2).f(10, 'S3 j7').wheel().f(10, 'w6').tg(3).f(12, '!2 H5 w9').up(2).f(8, '*2:4').tg(3).up(-2).f(10, 'b6').wheel().f(8, '*2:4').end()),
  mk('قطار الملاهي', 'fair', {}, b => b.f(14, '*3:4 w10').mv(9).f(10, 'S3 w7').cr(3).f(9, '*2:4').lift(4).f(8, 'j5').wheel().f(12, '!2 H5 b9').up(-4).f(8, '*2:4').mv(9).f(9, 'w5').cr(2).f(12, 'w5 w8').wheel(3).f(8).end()),
  mk('هروب الملاهي', 'fair', { chase: 4.8 }, b => b.f(24, '*5:6 *14:6').gap(3).f(14, 'S5 w10').up(1).f(6).up(1).f(9, '*2:4').gap(2).f(14, 's7 ^5:4').up(-2).f(18, '!3 w10 *7:6').jel(4).f(10, '*2:5').up(-4).f(14, 'H4 *7:4').cr(2).f(12, '*2:5').gap(3).f(14, 's8 ^6:4').gap(2).f(10, '*2:4').end()),
  mk('الزعيم بهلوه', 'fair', {}, b => b.f(16, 'j9 *3:4 S6').wheel().f(12, 'H4 w8').tg(2).f(10, 'b6 *2:3').up(2).f(8, 'w5').up(-2).f(6, '*1:4').boss('fan')),

  mk('هبّة الهوا', 'desert', { wind: 2.6 }, b => b.f(20, '*4:5 *12:5 w17').gap(3).f(12, 'S4 w9').gap(4).f(12, '*3:5').up(2).f(9, 'b6').gap(4).f(13, '!2 H5 j10').up(-2).f(12, '*3:6').gap(5).f(12, 'w6 s9').gap(4).f(10, '*2:4').end()),
  mk('عاصفة الكراميل', 'desert', { wind: -2.2 }, b => b.f(18, '*3:4 ~8:5 *8:5').f(10, 'S3 w7').gap(3).f(15, '~4:5 w12').up(1).f(9, 'j5').gap(2).f(13, '!2 H5 w10').cr(2).f(10, '*2:5').up(-1).f(16, 'C3 ~6:6 w9 w12 *6:7').gap(3).f(10, 'b6').gap(2).f(8, '*2:4').end()),
  mk('واحة النوافير', 'desert', { wind: 1.8 }, b => b.f(14, '*3:4 w10').gey(4, 3).f(10, 'S3 j7').up(-3).f(10, '~3:4 *3:4').gey(5, 0).f(11, 'w6').mv(8).f(12, '!2 H5 b9').gey(4, 4).f(9, '*2:4').up(-4).f(12, 'w5 w8').gap(4).f(8, '*2:4').end()),
  mk('هروب العاصفة', 'desert', { chase: 4.9, wind: 2 }, b => b.f(24, '*5:6 *14:6').gap(4).f(14, 'S5 *7:5').up(2).f(10, '*2:5').up(-2).f(16, 's8 ^6:4').gap(4).f(18, '!3 w11 *6:4').up(1).f(7).up(1).f(10, '*2:5').gap(4).f(14, 'H5 *7:4').up(-2).f(14, 's8 ^6:4').gap(3).f(12, '*2:6').end()),
  mk('الزعيم رمّول', 'desert', {}, b => b.f(16, 'w9 *3:4 S6').gap(3).f(14, '~4:4 b10 H7').up(1).f(8, 'j5').cr(2).up(-1).f(10, 'w6 *2:4').gey(4, 0).f(8, '*2:4').boss('dig')),

  mk('أول بوّابة', 'space', { grav: .6 }, b => b.f(16, '*3:4 w10').portal(12).f(12, 'S5 w9').gap(5).f(10, '*2:5').portal(10, 5).f(10, 'j7').up(-3).f(9, '*2:4').up(-2).f(12, '!2 H5 w9').gap(6).f(10, 'b5').portal(14).f(12, '*4:5 w10').end()),
  mk('بوّابات القمر', 'space', { grav: .6 }, b => b.f(14, '*3:4 f10').gap(6).f(9, 'S4').portal(10, 4).f(10, 'w7').gap(6).f(9, '*2:4').up(-4).f(11, 'j6').wheel(3).f(12, '!2 H5 w9').portal(12, 3).f(11, 'f7 *4:4').up(-3).f(9, 'b5').tg(3).f(9).portal(10).f(10, '*4:4').end()),
  mk('مطر المذنّبات', 'space', { grav: .75 }, b => b.f(20, '*3:4 r11 r16 *9:6').f(11, 'S2 r7').portal(10).f(16, 'r7 w10 r13 *5:8').up(2).f(10, 'r5').gap(5).f(14, '!2 H5 r10').up(-2).f(16, 'C3 r7 w9 r12 *6:8').portal(12, 2).f(12, 'r7 *4:5').up(-2).f(8).end()),
  mk('الهروب الأخير', 'space', { chase: 5 }, b => b.f(24, '*5:6 *14:6').gap(3).f(14, 'S5 >7:5 *7:5').up(2).f(10, '*2:5').up(-2).f(14, 's7 ^5:4').gap(3).f(18, '!3 >6:9 *6:9').gap(3).f(12, 'H4 w9').up(1).f(6).up(1).f(9, '*2:5').cr(2).up(-2).f(14, 's7 ^5:4 *10:3').gap(3).f(16, '>3:9 *3:9').gap(2).f(10, '*2:5').end()),
  mk('الإمبراطور حلاوه', 'space', {}, b => b.f(16, 'w9 *3:4 S6').portal(10).f(13, 'H5 j9').gey(4, 3).f(8, 'w5').up(-3).f(9, '*2:4').wheel().f(12, '!3 S6 b9').tg(2).f(8, '*2:4').boss('final')),
];

// ---------- worlds 11 to 50 ----------
// Each row: world, boss, scenery, hues (sky, ground, cake, hills), dark?, the two things the world plays with, boss kind, rules.
// The levels are put together from the pieces below with a fixed seed, so they are the same on every phone. verify.js finishes all of them.
const EXTRA = [
  ['وادي التوت', 'توتان', 'meadow', [215, 285, 330, 130], 0, 'jelly', 'boats', 'hop'],
  ['بحيرة الحليب', 'حلّوب', 'beach', [200, 205, 45, 190], 0, 'fountain', 'boats', 'spit'],
  ['جبل الشوكولاته', 'شوكو', 'desert', [30, 22, 18, 25], 0, 'lift', 'crumble', 'roll'],
  ['غابة الفستق', 'فستوق', 'honey', [90, 95, 35, 110], 0, 'honey', 'jelly', 'split'],
  ['مدينة البسكوت', 'قرموش', 'factory', [40, 32, 28, 15], 0, 'crumble', 'belt', 'gum'],
  ['جزيرة المانجو', 'منجوه', 'beach', [185, 40, 12, 145], 0, 'fountain', 'crumble', 'fan'],
  ['قصر الكريمة', 'كريموه', 'fair', [320, 340, 45, 300], 0, 'wheel', 'lift', 'slam'],
  ['كهف الجيلي', 'رجراج', 'space', [270, 160, 285, 250], 1, 'jelly', 'portal', 'split'],
  ['سوق الحلويات', 'بقلاوه', 'fair', [25, 350, 40, 280], 0, 'toggle', 'belt', 'fan'],
  ['غزل البنات', 'غزّول', 'sky', [335, 320, 265, 330], 0, 'air', 'crumble', 'king'],
  ['نهر الكراميل', 'لزّوق', 'honey', [35, 28, 20, 45], 0, 'honey', 'boats', 'dig'],
  ['بستان الكرز', 'كرزون', 'meadow', [195, 350, 45, 110], 0, 'jelly', 'lift', 'hop'],
  ['قطار السكّر', 'سكّور', 'factory', [205, 330, 200, 260], 0, 'belt', 'boats', 'roll'],
  ['ميناء الموز', 'موزان', 'beach', [195, 50, 200, 170], 0, 'boats', 'honey', 'spit'],
  ['ليل الفوانيس', 'فانوس', 'night', [250, 35, 280, 260], 1, 'toggle', 'star', 'king'],
  ['قلعة الوافل', 'وفّول', 'desert', [45, 38, 25, 35], 0, 'lift', 'toggle', 'gum'],
  ['حديقة الليمون', 'ليمونوه', 'meadow', [175, 62, 50, 85], 0, 'air', 'jelly', 'fan', { wind: 1.7 }],
  ['بركان الشوكولاته', 'بركون', 'desert', [8, 12, 350, 5], 0, 'fountain', 'star', 'slam'],
  ['ثلج الفانيلا', 'فنيلوه', 'ice', [205, 48, 210, 200], 0, 'icicle', 'jelly', 'roll', { ice: true }],
  ['مجرّة الدونات', 'دوناتوه', 'space', [240, 330, 30, 280], 1, 'portal', 'wheel', 'final', { grav: .7 }],
  ['وادي الرمّان', 'رمّانوه', 'meadow', [350, 355, 25, 340], 0, 'crumble', 'jelly', 'split'],
  ['شلال العصير', 'عصّور', 'beach', [190, 28, 330, 130], 0, 'fountain', 'lift', 'spit'],
  ['مزرعة البطيخ', 'بطّوخ', 'meadow', [200, 125, 355, 105], 0, 'jelly', 'honey', 'spit'],
  ['برج الكب كيك', 'كبكوب', 'sky', [290, 335, 190, 310], 0, 'lift', 'air', 'slam'],
  ['واحة التمر', 'تمّور', 'desert', [185, 38, 22, 90], 0, 'fountain', 'honey', 'dig', { wind: 1.7 }],
  ['ورشة الألعاب', 'زنبرك', 'factory', [260, 205, 50, 230], 0, 'belt', 'toggle', 'fan'],
  ['بحر النعناع', 'نعنوع', 'ice', [170, 160, 190, 165], 0, 'boats', 'icicle', 'gum', { ice: true }],
  ['غابة القرفة', 'قرفوص', 'honey', [20, 18, 28, 32], 0, 'honey', 'crumble', 'roll'],
  ['كرنفال الألوان', 'ملوّن', 'fair', [190, 285, 55, 320], 0, 'wheel', 'jelly', 'king'],
  ['قمر الجبن', 'جبنون', 'space', [230, 48, 40, 245], 1, 'portal', 'jelly', 'final', { grav: .65 }],
  ['حقل الفشار', 'فرقوع', 'meadow', [30, 48, 5, 70], 0, 'jelly', 'fountain', 'hop'],
  ['وادي الخوخ', 'خوخان', 'sky', [15, 20, 345, 10], 0, 'boats', 'air', 'fan'],
  ['جسر السما', 'طيّار', 'sky', [210, 195, 215, 205], 0, 'crumble', 'boats', 'slam', { wind: 1.6 }],
  ['منجم الكريستال', 'لمّاع', 'space', [285, 180, 270, 200], 1, 'lift', 'icicle', 'dig'],
  ['شاطئ النارجيل', 'نرجول', 'beach', [205, 42, 25, 125], 0, 'boats', 'fountain', 'spit'],
  ['مصنع الآيسكريم', 'برّود', 'factory', [195, 325, 165, 210], 0, 'belt', 'icicle', 'gum'],
  ['صحراء الكاكاو', 'كاكاوه', 'desert', [30, 25, 12, 20], 0, 'honey', 'lift', 'dig', { wind: -1.6 }],
  ['حديقة النجوم', 'نجموه', 'night', [265, 145, 250, 285], 1, 'star', 'portal', 'king'],
  ['مدينة الأحلام', 'نعسان', 'fair', [255, 270, 320, 240], 1, 'wheel', 'air', 'split', { grav: .75 }],
  ['قصر الهتااتاا', 'السلطان سكّر', 'fair', [325, 350, 45, 275], 0, 'portal', 'fountain', 'final'],
];
const MECH = { // name of the level built on it, a hint, and the piece itself; every piece starts and ends on safe ground
  jelly: ['نطّات', 'نطّوا على الجيلي', (b, r, m) => b.f(10, `*1:3 ${m()}4`).jel(4 + r(2)).f(9, '*2:4')],
  boats: ['مراكب', 'اركبوا المركب وهو يمشي', (b, r, m) => b.mv(8 + r(2)).f(10, `*2:3 ${m()}7`)],
  fountain: ['نوافير', 'انتظروا النافورة تشتغل', (b, r, m) => b.gey(4, [0, 3, 4][r(3)]).f(10, `*3:4 ${m()}7`)],
  lift: ['مصاعد', 'اركبوا المصعد لفوق', (b, r, m) => b.lift(3 + r(2)).f(9, `*2:3 ${m()}6`)],
  crumble: ['جسور', 'لا توقفون على البسكوت', (b, r, m) => b.cr(2 + r(2)).f(10, `*2:3 ${m()}7`)],
  honey: ['برك', 'اقفزوا فوق البرك اللزجة', (b, r, m) => b.f(15, `~4:${4 + r(2)} *4:5 ${m()}12`)],
  belt: ['سيور', 'شوفوا اتجاه السير', (b, r, m) => b.f(16, `${r(2) ? '<' : '>'}3:8 *4:6 ${m()}13`)],
  toggle: ['أضواء', 'الوردي والأزرق بالدور', (b, r, m) => b.tg(2 + r(2)).f(10, `*2:3 ${m()}7`)],
  wheel: ['دواليب', 'اركبوا الدولاب وانزلوا يمين', (b, r, m) => b.wheel().f(11, `*2:4 ${m()}8`)],
  air: ['هبّات', 'الهوا يرفعكم لفوق', (b, r, m) => b.air(4 + r(2), 3 + r(2)).f(10, `*2:4 ${m()}7`)],
  portal: ['بوّابات', 'ادخلوا البوّابة الوردية', (b, r, m) => b.portal(10 + r(4), r(2) * 3).f(12, `*4:4 ${m()}9`)],
  icicle: ['مصاصات', 'لا توقفون تحت المصاصات', (b, r) => b.f(15, `*3:8 i6 i${10 + r(2)}`)],
  star: ['نجوم', 'شوفوا الظل قبل ما تطيح النجمة', (b, r, m) => b.f(15, `*3:8 r7 ${m()}12`)],
};
const CLIMBS = ['jelly', 'lift', 'air', 'fountain'];
function seeded(a) { return n => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; }; }
const RESEED = {}; // level index -> another seed, for a level that turned out too hard
function extraLevel(w, slot) {
  const [world, boss, , , , A, B, kind, rules = {}] = EXTRA[w], i = 50 + w * 5 + slot, r = seeded(9000 + i * 31 + (RESEED[i] || 0) * 7919), th = 'x' + w, foes = w < 6 ? 'wwj' : 'wwjb', m = () => foes[r(foes.length)];
  const low = b => { if (b.h > 4) b.up(2 - b.h); }, link = (b, k) => { // the plain stretches between the big pieces
    low(b); if (k === 0) b.gap(2 + r(2)).f(9, `*2:4 ${m()}6`); else if (k === 1) b.up(1 + r(2)).f(9, `*2:4 ${m()}6`); else if (k === 2) b.f(12, 's7 ^5:4'); else if (k === 3) b.f(11, `k3 H4 k5 ${m()}8`); else b.f(12, `*2:5 ${m()}7 ${m()}10`); };
  const big = (b, k) => { if (CLIMBS.includes(k)) low(b); MECH[k][2](b, r, m); };
  const tip = slot === 0 ? MECH[A][1] : slot === 1 ? MECH[B][1] : slot === 2 && rules.wind ? 'الهوا يدفعكم وأنتوا تنطّون' : '';
  if (slot === 4) return mk('الزعيم ' + boss, th, { ...rules, tip }, b => { b.f(16, `*3:4 ${m()}9 S6`); big(b, A); link(b, r(2)); big(b, B); low(b); b.f(8, '*2:4').boss(kind, w % 4 === 2 && !rules.ice ? (r(2) ? 1 : -1) : 0); });
  if (slot === 3 && w % 3 === 1) return mk('سباق ' + world, th, { turbo: true, tip: 'سرعة الكيكة طول المرحلة' }, b => {
    b.f(26, `*6:6 w14 ${m()}17 w20 *18:5`); for (let k = 0; k < 7; k++) { if (r(3) === 0) b.up(b.h > 3 ? -2 : 2); else b.gap(4 + r(2)); b.f(15 + r(4), `${k === 3 ? '!2 ' : ''}${m()}6 ${m()}9 ${r(2) ? 's12' : m() + '12'} *4:7`); } b.end(); });
  if (slot === 3) return mk('هروب ' + world, th, { chase: 4.6 + r(4) * .1, tip: 'اركضوا!' }, b => {
    b.f(24, '*5:6 *14:6'); for (let k = 0; k < 8; k++) { const c = r(5); low(b); if (c === 0) b.gap(2 + r(2)).f(12, '*2:5'); else if (c === 1) b.up(1).f(6).up(1).f(9, '*2:4'); else if (c === 2) b.f(15, 's8 ^6:4'); else if (c === 3) b.cr(2).f(11, '*2:4'); else b.f(17, `>4:9 *4:8`); if (k === 2 || k === 5) b.f(12, k === 2 ? '!2 S6' : '!2 *3:5'); } b.end(); });
  const plan = slot === 0 ? [A, 0, A, 1, A] : slot === 1 ? [B, 4, B, 0, B] : [A, 0, B, 2, A, B]; if (slot < 2) plan.push(2 + r(3));
  return mk(slot === 2 ? 'مغامرة ' + world : MECH[slot ? B : A][0] + ' ' + world, th, { ...rules, tip }, b => {
    b.f(15, `*3:4 ${m()}11`); plan.forEach((k, n) => { if (n === 1) b.f(8, 'S3'); if (n === 3) { low(b); b.f(9, '!2 H5'); } typeof k === 'string' ? big(b, k) : link(b, k); }); low(b); b.f(8, '*2:4').end(); });
}
EXTRA.forEach((e, w) => { WORLDS.push(e[0]); for (let k = 0; k < 5; k++) LEVELS.push(extraLevel(w, k)); });
for (const L of LEVELS) { for (const k of ['st', 'air', 'bt', 'pt', 'wh']) L[k] ||= []; if (L.arena && !L.boss) L.boss = { kind: 'hop', hp: BOSS_HP }; }
const tgOn = (q, t) => (t + q.tg * 1.5) % 3 < 1.9;

const SPIN = 2 * Math.PI / 8; // the big wheels turn once in 8 s
const fountainOn = t => t % 3.6 < 2.3;
// Wind blows for 2.4 s out of every 5, fading in and out; a negative L.wind blows against the player.
const windAt = (L, t) => { const k = t % 5 - 2; return L.wind && k > 0 && k < 2.4 ? L.wind * Math.min(1, k * 3, (2.4 - k) * 3) : 0; };

const SIZE = { o: [.6,.6], i: [.5,.95], r: [.7,.7],  w: [.9,.75], j: [.9,.85], b: [.9,.8], f: [.95,.8], K: [2.3,2.1], S: [.8,.8], C: [.9,.8] };

function newEnts(L) {
  return L.en.map(([k, x, y]) => ({ k, x, y, x0: x, y0: y, px: x, py: y, vx: (k === 'b' ? -1.1 : -1.5) * EASY.walk, vy: 0, w: SIZE[k][0], h: SIZE[k][1],
    on: false, gr: true, t: x % 1, hp: k === 'K' ? L.boss.hp : 1, hurt: 0, dead: false, m: 0, c: 0 }));
}

function newSim(i, who = 0) {
  const L = LEVELS[i], H = {}, blocks = {}, hearts = [];
  for (const [a, b, h] of L.g) for (let x = a; x < b; x++) H[x] = h;
  for (const [x, y, c] of L.box) blocks[x + ',' + y] = { x, y, c, used: false };
  for (const [x, y] of L.ck) blocks[x + ',' + y] = { x, y, c: 'k', used: false };
  for (const [x, y, n, arc] of L.h) for (let k = 0; k < n; k++)
    hearts.push({ x: x + k + .5, y: y + .3 + (arc ? Math.sin((k + .5) / n * Math.PI) * 1.2 : 0), got: false });
  const y = H[3];
  return { i, H, blocks, hearts, ents: newEnts(L), cp: 3, cps: L.cps.map(x => ({ x, on: false })),
    pl: L.pl.map(q => ({ ...q, x0: q.x, y0: q.y, px: q.x, py: q.y, t: 0, off: 0, dx: 0, dy: 0 })),
    t: 0, n: 0, falls: 0, won: false, bossDead: !L.arena, ev: [], shots: [], ch: L.chase ? { x: -12, on: false } : null,
    p: { x: 3, y, px: 3, py: y, vx: 0, vy: 0, w: .66, h: 1.4, big: true, // every level starts big, so the first hit only shrinks
       cake: 0, inv: 0, gr: true, coy: 0, buf: 0, face: 1, who, glide: false, dead: 0, pl: -1, jumping: false, cd: 0 } };
}

const groundAt = (S, x) => S.H[Math.floor(x)] || 0;
function solid(S, x, y, noBoxes) { // bosses pass through gift boxes
  if (x < 0) return true;
  if (y < (S.H[x] ?? -99)) return true; // no entry = a gap
  if (noBoxes) return false;
  const b = S.blocks[x + ',' + y];
  return !!b && !(b.c === 'k' && b.used);
}
// Moves a body one step against tiles and platforms. Returns the wall and head contacts.
function moveBody(S, b, isP) {
  const nb = b.k === 'K', hw = b.w / 2, out = { wall: 0, head: null };
  b.x += b.vx * DT;
  let y0 = Math.floor(b.y + .06), y1 = Math.floor(b.y + b.h - .06);
  for (let y = y0; y <= y1; y++) {
    if (b.vx > 0 && solid(S, Math.floor(b.x + hw), y, nb)) { b.x = Math.floor(b.x + hw) - hw - .001; out.wall = 1; }
    else if (b.vx < 0 && solid(S, Math.floor(b.x - hw), y, nb)) { b.x = Math.floor(b.x - hw) + 1 + hw + .001; out.wall = -1; }
  }
  const oy = b.y; b.y += b.vy * DT; b.gr = false; if (isP) b.pl = -1;
  const xa = Math.floor(b.x - hw + .04), xb = Math.floor(b.x + hw - .04);
  if (b.vy <= 0) {
    const ty = Math.floor(b.y);
    for (let x = xa; x <= xb; x++) if (solid(S, x, ty, nb) && oy >= ty + 1 - .35) { b.y = ty + 1; b.vy = 0; b.gr = true; }
    if (!b.gr) S.pl.forEach((q, i) => {
      if (q.off <= 0 && b.x + hw > q.x && b.x - hw < q.x + q.w && oy >= q.y - Math.max(0, q.dy) - .12 && b.y <= q.y + .02) {
        b.y = q.y; b.vy = 0; b.gr = true; if (isP) b.pl = i;
      }
    });
  } else {
    const ty = Math.floor(b.y + b.h); let best = null, bd = 9;
    for (let x = xa; x <= xb; x++) if (solid(S, x, ty, nb)) { const d = Math.abs(x + .5 - b.x); if (d < bd) { bd = d; best = [x, ty]; } }
    if (best) { b.y = ty - b.h - .001; b.vy = -1; out.head = best; }
  }
  return out;
}

const buried = e => e.k === 'K' && (e.m === 6 || e.m === 7);
function lob(S, e, x) { // lands on x after about a second
  const T = 1.1, y = e.y + 1.5; S.ents.push({ k: 'o', x: e.x, y, px: e.x, py: y, vx: Math.max(-9, Math.min(9, (x - e.x) / T)), vy: 11 * T - 1.5 / T, w: .6, h: .6, on: true, gr: false, t: 0, hp: 1, hurt: 0, dead: false, m: 0, c: 0 }); emit(S, 'spit', e.x, y);
}
const emit = (S, k, x, y, v) => S.ev.push({ k, x, y, v });
function die(S) { const p = S.p; if (p.dead) return; p.dead = 1.1; p.vy = 13; p.vx = 0; S.falls++; emit(S, 'die', p.x, p.y); }
function hurt(S) {
  const p = S.p; if (p.inv > 0 || p.cake > 0 || p.dead) return;
  if (p.big) { p.big = false; p.h = .95; p.inv = 2.6; p.vy = 9; emit(S, 'shrink', p.x, p.y); } else die(S);
}
function respawn(S) {
  const p = S.p; S.ents = newEnts(LEVELS[S.i]); if (S.bossDead) S.ents = S.ents.filter(e => e.k !== 'K');
  Object.assign(p, { x: S.cp, y: groundAt(S, S.cp), vx: 0, vy: 0, h: 1.4, big: true, cake: 0, inv: 1.5, dead: 0, face: 1, pl: -1, gr: true });
  S.shots = []; if (S.ch) { S.ch.x = S.cp - 12; S.ch.on = false; }
  p.px = p.x; p.py = p.y;
  for (const b of Object.values(S.blocks)) if (b.c === 'S' || b.c === 'C') b.used = false;
  emit(S, 'reset', p.x, p.y);
}

function step(S, inp) {
  const p = S.p, L = LEVELS[S.i]; p.px = p.x; p.py = p.y;
  for (const e of S.ents) { e.px = e.x; e.py = e.y; }
  S.t += DT;
  S.pl.forEach((q, i) => {
    q.px = q.x; q.py = q.y;
    if (q.per) { const k = .5 - .5 * Math.cos(S.t * 2 * Math.PI / q.per); q.x = q.x0 + q.ax * k; q.y = q.y0 + q.ay * k; }
    if (q.wh) { const a = q.ph - S.t * SPIN; q.x = q.wh[0] + Math.cos(a) * q.wh[2] - q.w / 2; q.y = q.wh[1] + Math.sin(a) * q.wh[2]; if (S.t < DT * 1.5) { q.px = q.x; q.py = q.y; } }
    if (q.tg !== undefined) q.off = tgOn(q, S.t) ? 0 : 1;
    if (q.cr) {
      if (q.off > 0) { q.off -= DT; if (q.off <= 0) q.t = 0; }
      else if (q.t > 0 || p.pl === i) { if (!q.t) emit(S, 'crack', q.x + q.w / 2, q.y); q.t += DT; if (q.t > .9) { q.off = 2.5; emit(S, 'crumble', q.x + q.w / 2, q.y); } }
    }
    q.dx = q.x - q.px; q.dy = q.y - q.py;
  });
  if (p.dead) { p.dead -= DT; p.vy -= 40 * DT; p.y += p.vy * DT; if (p.dead <= 0) respawn(S); return; }
  if (S.won) { p.vx = 0; p.vy = 0; return; }
  if (p.pl >= 0 && S.pl[p.pl].off <= 0) { p.x += S.pl[p.pl].dx; p.y = S.pl[p.pl].y; }

  // --- player ---
  if (inp.sw) { p.who = 1 - p.who; emit(S, 'swap', p.x, p.y); }
  p.inv = Math.max(0, p.inv - DT);
  if (p.cake > 0) { p.cake -= DT; if (p.cake <= 0) { p.cake = 0; p.inv = 1; emit(S, 'cakeEnd', p.x, p.y); } }
  const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), stuck = p.gr && !p.cake && L.st.some(([a, b, y]) => p.x > a && p.x < b && Math.abs(p.y - y) < .1), slip = L.ice && p.gr && !p.cake,
    top = p.cake > 0 ? 9.6 : stuck ? 3 : 6.4, acc = slip ? (dir ? 15 : 5) : dir ? (p.gr ? 42 : 30) : (p.gr ? 38 : 12), G = L.grav || 1; if (L.turbo) p.cake = 9;
  const want = dir * top; p.vx += Math.max(-acc * DT, Math.min(acc * DT, want - p.vx)); if (dir) p.face = dir;
  p.coy = p.gr ? .1 : p.coy - DT; p.buf = inp.jp ? .14 : p.buf - DT;
  if (p.buf > 0 && p.coy > 0) { p.vy = (p.who === 0 ? 18 : 16.8) * (stuck ? .87 : 1); p.buf = p.coy = 0; p.jumping = true; p.gr = false; emit(S, 'jump', p.x, p.y); }
  if (p.jumping && !inp.j && p.vy > 7) p.vy = 7;
  if (p.vy <= 0) p.jumping = false;
  p.vy -= (p.vy > 0 ? 45 : 56) * G * DT;
  for (const [x, w, y, gey] of L.air) if ((!gey || fountainOn(S.t)) && p.x > x - .2 && p.x < x + w + .2 && p.y < y) { p.vy = Math.min(p.vy + 125 * DT, 8.5); p.gr = false; }
  p.glide = p.who === 1 && inp.j && p.vy < 0 && !p.gr;
  p.vy = Math.max(p.vy, p.glide ? -4.2 : -19);
  const belt = p.gr && L.bt.find(([a, b, y]) => p.x > a && p.x < b && Math.abs(p.y - y) < .1), push = (belt ? belt[3] * 2.4 : 0) + windAt(L, S.t) * (p.gr ? (dir ? .35 : 0) : 1);
  p.vx += push; const was = p.gr, fall = p.vy, m = moveBody(S, p, true); p.vx -= push;
  for (const [x, y, x2, y2] of L.pt) if (Math.abs(p.x - x) < .55 && p.y < y + 2 && p.y > y - .2) { emit(S, 'warp', x, y + 1); p.x = p.px = x2 + .8; p.y = p.py = y2 + .4; p.vy = 0; emit(S, 'warp', x2, y2 + 1); }
  if (m.wall) p.vx = 0;
  if (p.gr && !was && fall < -6) emit(S, 'land', p.x, p.y, fall);
  if (m.head) hitBlock(S, m.head);
  if (L.arena && !S.bossDead && p.x > L.arena[1] - .5) { p.x = L.arena[1] - .5; p.vx = 0; }
  if (p.y < -1.6) { p.big = false; die(S); return; }
  for (const [x, y] of L.jl) if (Math.abs(p.x - x - .5) < .85 && p.y < y + .55 && p.y >= y - .1 && p.vy <= 0) { p.vy = 24.5; p.y = y + .56; p.gr = false; p.jumping = false; emit(S, 'boing', x + .5, y); }
  for (const [x, y] of L.sp) if (Math.abs(p.x - x - .5) < .6 && p.y < y + .55 && p.y > y - .5) hurt(S);
  if (p.dead) return;
  if (S.ch) {
    const c = S.ch; if (!c.on && p.x > S.cp + 4) { c.on = true; emit(S, 'chase', p.x, p.y); }
    if (c.on && c.x < L.goal - 9) { c.x = Math.max(c.x + L.chase * EASY.chase * DT, p.x - 13); if (p.x - c.x < 1.7 && p.y < groundAt(S, c.x) + 4) { if (p.cake > 0) c.x -= 4; else { p.big = false; die(S); return; } } }
  }
  for (const h of S.hearts) if (!h.got && Math.abs(h.x - p.x) < .75 && h.y > p.y - .5 && h.y < p.y + p.h + .5) { h.got = true; S.n++; emit(S, 'heart', h.x, h.y); }
  for (const c of S.cps) if (!c.on && p.x > c.x) { c.on = true; S.cp = c.x; emit(S, 'cp', c.x, groundAt(S, c.x)); }

  shots(S, L, inp);
  // --- monsters and treats ---
  for (const e of S.ents) {
    if (e.dead) continue;
    if (!e.on) { if (Math.abs(e.x - p.x) < 15) e.on = true; else continue; }
    e.t += DT; if (e.hurt > 0) e.hurt -= DT;
    if (e.k === 'f') { e.x = e.x0 + Math.sin(e.t * 1.1) * 2.2; e.y = e.y0 + Math.sin(e.t * 2.3) * .8; }
    else if (e.k === 'i' || e.k === 'r') { // hangs, trembles, drops; stars come back
      const gy = groundAt(S, e.x);
      if (e.m === 0) { if (e.k === 'r' ? e.t > 1.5 : Math.abs(p.x + p.vx * .3 - e.x) < 1.9 && p.y < e.y) { e.m = 1; e.t = 0; } }
      else if (e.m === 1) { if (e.t > .45) { e.m = 2; e.vy = 0; } }
      else if (e.m === 2) { e.vy -= 34 * DT; e.y += e.vy * DT; if (e.y <= gy) { emit(S, 'smash', e.x, gy, e.k); if (e.k === 'i') { e.dead = true; continue; } e.y = e.py = e.y0; e.m = 0; e.t = 0; } }
    }
    else if (e.k === 'o') { e.vy -= 22 * DT; e.x += e.vx * DT; e.y += e.vy * DT; if (e.y <= groundAt(S, e.x)) { e.dead = true; emit(S, 'smash', e.x, groundAt(S, e.x), 'o'); continue; } }
    else {
      if (e.k === 'j') { if (e.gr) { e.vx = 0; if (e.t > 1.2) { e.t = 0; e.vy = 12; e.vx = (e.dir = e.dir || -1) * 2.4 * EASY.walk; } } }
      if (e.k === 'K') {
const kd = L.boss.kind, sp = Math.ceil(Math.min(e.hp, 5) / 2), side = Math.sign(p.x - e.x || 1);
        if (kd === 'slam') { // m: 0 hover, 1 aim, 2 drop, 3 rest
          const gy = groundAt(S, e.x);
          if (e.m === 0) { e.vy = 40 * DT + (gy + 5 - e.y) * 3; e.vx = Math.max(-1, Math.min(1, p.x - e.x)) * (5.6 - sp * .5); if (e.t > 2) { e.m = 1; e.t = 0; } }
          else if (e.m === 1) { e.vx = 0; e.vy = 40 * DT; if (e.t > .5) { e.m = 2; e.vy = -9; } }
          else if (e.m === 2) { e.vx = 0; if (e.gr && e.t > .55) { e.m = 3; e.t = 0; } }
          else { e.vx = 0; if (e.t > 1.7) { e.m = 0; e.t = 0; } }
        } else if ((kd === 'spit' || kd === 'fan' || (kd === 'final' && e.c >= 2 && e.c < 5)) && e.gr && e.m < 4) { // lobs fruit, with a hop now and then
          e.vx = 0; if (e.t > 1.25 + sp * .2) { e.t = 0; e.c++; if (kd !== 'final' && e.c % 4 === 0) { e.vy = 15; e.vx = side * 3; } else for (const d of kd === 'fan' ? [-3.2, 0, 3.2] : [0]) lob(S, e, p.x + d); }
        } else if (kd === 'dig') { // m: 0 rest, 6 under the ground, 7 about to come up, 8 in the air
          if (e.m === 0) { e.vx = 0; if (e.t > 1.7) { e.m = 6; e.t = 0; emit(S, 'dig', e.x, e.y); } }
          else if (e.m === 6) { e.vx = Math.max(-4.6, Math.min(4.6, (p.x - e.x) * 6)); if (e.t > 1.6) { e.m = 7; e.t = 0; } }
          else if (e.m === 7) { e.vx = 0; if (e.t > .6) { e.m = 8; e.t = 0; e.vy = 15; emit(S, 'dig', e.x, e.y); } }
          else if (e.gr && e.t > .2) { e.vx = 0; e.m = 0; e.t = 0; }
        } else if ((kd === 'roll' || (kd === 'final' && e.c >= 5) || (kd === 'king' && e.c >= 2)) && e.gr && e.m < 4) { // m: 0 aim, 4 roll, 5 dizzy
          e.vx = 0; if (e.t > 1) { e.m = 4; e.t = 0; e.vx = side * (8.6 - sp * .6); emit(S, 'roll', e.x, e.y); }
        } else if (e.m === 4) { if (e.x < L.arena[0] + 1.3 || e.x > L.arena[1] - 1.3) { if (e.t > .3) { e.m = 5; e.t = 0; e.vx = 0; emit(S, 'slam', e.x, e.y); } } }
        else if (e.m === 5) { e.vx = 0; if (e.t > 2.1) { e.m = 0; e.t = 0; e.c = 0; } }
        else if (e.gr && e.vy <= 0) { e.vx = 0; if (e.t > .65 + sp * .25) { e.t = 0; e.c++; e.vy = e.hp === 1 ? 19 : 15; e.vx = side * (5.4 - sp * .9); } }
      }
      if (e.k === 'S' || e.k === 'C') { if (e.gr) e.vx = 0; }
      const ov = e.vx, air = !e.gr; e.vy = Math.max(-18, e.vy - 40 * DT);
      const r = moveBody(S, e, false);
      if (e.k === 'K') { if (e.m === 4 && !r.wall) e.vx = ov; e.x = Math.max(L.arena[0] + 1.2, Math.min(L.arena[1] - 1.2, e.x)); if (e.gr && air) emit(S, 'slam', e.x, e.y); }
      else if (r.wall) { e.vx = -ov; e.dir = -Math.sign(ov); }
      if ((e.k === 'w' || e.k === 'b') && e.gr && groundAt(S, e.x + Math.sign(e.vx) * .5) !== Math.round(e.y)) e.vx = -e.vx;
      if (e.k === 'j' && e.gr && e.t < .02) e.dir = Math.sign(p.x - e.x) || 1;
      if (e.k === 'j' && !e.gr && groundAt(S, e.x + Math.sign(e.vx) * .6) < e.y0) e.vx = 0;
      if (e.y < -3) { e.dead = true; continue; }
    }
    if (buried(e)) continue;
    if (Math.abs(e.x - p.x) > (e.w + p.w) / 2 || p.y > e.y + e.h || p.y + p.h < e.y) continue;
    if (e.k === 'S' || e.k === 'C') {
      if (e.t < .25) continue;
      e.dead = true;
      if (e.k === 'S') { if (p.big) S.n += 5; p.big = true; p.h = 1.4; emit(S, 'grow', p.x, p.y); }
      else { p.cake = 9; emit(S, 'cake', p.x, p.y); }
      continue;
    }
    if (e.hurt > 0) continue;
    const stomp = p.vy < 0 && p.py > e.py + e.h * .4 && !'biro'.includes(e.k) && !(e.k === 'K' && (e.m === 4 || (e.m === 2 && !e.gr)));
    if (p.cake > 0 || stomp) {
      if (stomp) { p.vy = inp.j ? 16 : 11; p.jumping = false; }
      else if (e.k === 'K') { p.vx = -p.face * 9; p.vy = 9; }
      damage(S, L, e);
      emit(S, stomp ? 'stomp' : 'bonk', e.x, e.y + e.h / 2, e.k);
    } else hurt(S);
    if (p.dead) return;
  }
  if (S.bossDead && p.x > L.goal - .4) { S.won = true; emit(S, 'win', p.x, p.y); }
}

// One hit on a monster. On a boss a strawberry takes one heart and only staggers it, so five quick throws are enough.
// A jump or a cake ram takes two and sends it back to its first move. The jelly boss splits after a jump, or once at half health.
function damage(S, L, e, berry = false) {
  const K = e.k === 'K'; e.hp = Math.max(0, e.hp - (K && !berry ? 2 : 1)); e.hurt = Math.max(e.hurt, K && berry ? .25 : 1.3);
  if (e.hp <= 0) { e.dead = true; if (K) { S.bossDead = true; emit(S, 'bossDead', e.x, e.y + 1); } return; }
  if (e.k !== 'K') return;
  if (e.m && !berry) { e.m = L.boss.kind === 'slam' ? 3 : 0; e.t = 0; e.c = 0; }
  if (L.boss.kind === 'split' && (!berry || e.hp === 3)) for (const d of [-1, 1]) S.ents.push({ k: 'j', x: Math.max(L.arena[0] + 1, Math.min(L.arena[1] - 1, e.x + d * 2)), y: e.y + 1, px: e.x, py: e.y, y0: groundAt(S, e.x), vx: 0, vy: 6, w: .9, h: .85, on: true, gr: false, t: 0, hp: 1, hurt: .8, dead: false, dir: d, m: 0, c: 0 });
}
// Thrown strawberries: a flat arc that splats on the first thing it meets.
function shots(S, L, inp) {
  const p = S.p; p.cd = Math.max(0, p.cd - DT);
  if (inp.f && p.cd <= 0) { p.cd = .32; S.shots.push({ x: p.x + p.face * .45, y: p.y + p.h * .55, px: p.x, py: p.y + p.h * .55, vx: p.face * 13 + p.vx * .4, vy: 3, t: 0 }); emit(S, 'throw', p.x, p.y); }
  for (const b of S.shots) {
    b.px = b.x; b.py = b.y; b.t += DT; b.vy -= 13 * DT; b.x += b.vx * DT; b.y += b.vy * DT;
    if (b.t > 2 || b.y < -2) { b.gone = true; continue; }
    if (solid(S, Math.floor(b.x), Math.floor(b.y))) { b.gone = true; emit(S, 'splat', b.x, b.y); continue; }
    for (const e of S.ents) {
      if (e.dead || !e.on || 'irSC'.includes(e.k) || buried(e) || Math.abs(e.x - b.x) > e.w / 2 + .22 || b.y > e.y + e.h + .2 || b.y < e.y - .2) continue;
      b.gone = true; emit(S, 'splat', b.x, b.y);
      damage(S, L, e, true); emit(S, 'bonk', e.x, e.y + (e.k === 'K' ? 1 : e.h / 2), e.k);
      break;
    }
  }
  S.shots = S.shots.filter(b => !b.gone);
}

function hitBlock(S, [x, y]) {
  const b = S.blocks[x + ',' + y], p = S.p; if (!b) return;
  if (b.c === 'k') { if (p.big) { b.used = true; emit(S, 'break', x + .5, y + .5); } else emit(S, 'bump', x, y); }
  else if (!b.used) {
    b.used = true; emit(S, 'open', x, y);
    if (b.c === 'h') { S.n += 5; for (let k = 0; k < 5; k++) emit(S, 'heart', x + .5, y + 1.4 + k * .1, k); }
    else S.ents.push({ k: b.c, x: x + .5, y: y + 1.02, px: x + .5, py: y + 1.02, vx: 3, vy: 8, w: SIZE[b.c][0], h: SIZE[b.c][1], on: true, gr: false, t: 0, hp: 1, hurt: 0, dead: false });
  } else emit(S, 'bump', x, y);
  for (const e of S.ents) if (!e.dead && 'wjb'.includes(e.k) && Math.abs(e.x - x - .5) < .9 && Math.abs(e.y - y - 1) < .2) { e.dead = true; emit(S, 'bonk', e.x, e.y + .4, e.k); }
}
if (typeof module !== 'undefined') module.exports = { EXTRA, WORLDS, LEVELS, newSim, step };
