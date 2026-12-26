/* Daily insight (cube simulator) and day-planner helpers. Pure functions, no DOM access except the animation helper. */
(function () {
"use strict";

/* ---------- cube model: 54 stickers, each has a position and a face normal ---------- */
var COLORS = { U: "#f4f4f4", D: "#f2d230", F: "#2fae5b", B: "#2f6fd6", R: "#d6402f", L: "#f08a24" };
function normName(n) { return n[1] === 1 ? "U" : n[1] === -1 ? "D" : n[2] === 1 ? "F" : n[2] === -1 ? "B" : n[0] === 1 ? "R" : "L"; }
function solved() {
  var s = [], x, y, z;
  for (x = -1; x <= 1; x++) for (y = -1; y <= 1; y++) for (z = -1; z <= 1; z++) {
    if (!x && !y && !z) continue;
    [[x, 0, 0], [0, y, 0], [0, 0, z]].forEach(function (n) { if (n[0] || n[1] || n[2]) s.push({ p: [x, y, z], n: n, c: normName(n), home: [x, y, z], hn: n }); });
  }
  return s;
}
// clockwise quarter turn of each face, seen from that face
var TURN = {
  R: { ax: 0, v: 1, f: function (v) { return [v[0], v[2], -v[1]]; } },
  L: { ax: 0, v: -1, f: function (v) { return [v[0], -v[2], v[1]]; } },
  U: { ax: 1, v: 1, f: function (v) { return [-v[2], v[1], v[0]]; } },
  D: { ax: 1, v: -1, f: function (v) { return [v[2], v[1], -v[0]]; } },
  F: { ax: 2, v: 1, f: function (v) { return [v[1], -v[0], v[2]]; } },
  B: { ax: 2, v: -1, f: function (v) { return [-v[1], v[0], v[2]]; } }
};
function parse(str) {
  return str.trim().split(/\s+/).filter(Boolean).map(function (m) { var t = TURN[m[0]]; return { face: m[0], n: m[1] === "2" ? 2 : (m[1] === "'" ? 3 : 1), name: m }; });
}
function layerOf(move) { var t = TURN[move.face]; return function (s) { return s.p[t.ax] === t.v; }; }
function apply(state, move) {
  var t = TURN[move.face], inL = layerOf(move);
  state.forEach(function (s) { if (inL(s)) for (var i = 0; i < move.n; i++) { s.p = t.f(s.p); s.n = t.f(s.n); } });
}
function misplaced(state) { return state.filter(function (s) { return normName(s.n) !== s.c; }).length; }
// where to draw a sticker on the unfolded net (12 columns by 9 rows of cells)
function cell(s) {
  var f = normName(s.n), x = s.p[0], y = s.p[1], z = s.p[2], r, c, ox, oy;
  if (f === "U") { r = z + 1; c = x + 1; ox = 3; oy = 0; }
  else if (f === "F") { r = 1 - y; c = x + 1; ox = 3; oy = 3; }
  else if (f === "R") { r = 1 - y; c = 1 - z; ox = 6; oy = 3; }
  else if (f === "L") { r = 1 - y; c = z + 1; ox = 0; oy = 3; }
  else if (f === "B") { r = 1 - y; c = 1 - x; ox = 9; oy = 3; }
  else { r = 1 - z; c = x + 1; ox = 3; oy = 6; }
  return { r: oy + r, c: ox + c };
}

/* ---------- one insight per day ---------- */
// rep: how many times the sequence must be repeated to bring the cube home
var INSIGHTS = [
  { id: "sexy", name: "The sexy move  R U R' U'", moves: "R U R' U'", rep: 6,
    why: "R and U both turn the corner at the top front right, so undoing them in the wrong order does not cancel: a few pieces around that corner get displaced while the left side and the back never move. Every algorithm is a loop. Repeat it enough times and the cube comes home, and this one needs exactly 6 repeats.",
    watch: "Watch the counter of out-of-place stickers. It rises, falls, rises again, and reaches 0 only at repeat 6.",
    ask: "How many times in a row must you do R U R' U' to be back where you started?", ans: "6 times. The counter reaches 0 only at repeat 6." },
  { id: "sledge", name: "Sledgehammer  R' F R F'", moves: "R' F R F'", rep: 6,
    why: "Same shape as the sexy move with F in place of U: turn A, turn B, undo A, undo B. The left half and the back of the cube never move, because neither R nor F touches them. It also has exactly 6 repeats. Spotting the shape A B A' B' is the key to inventing your own algorithms.",
    watch: "Which side of the cube stays untouched the whole time? Look at the left and back faces.",
    ask: "Why does R' F R F' never disturb the left and back faces?", ans: "Neither R nor F turns a piece that lives on the left or back, so those stickers cannot move." },
  { id: "undo", name: "Undo any algorithm", moves: "R U R' U' U R U' R'", rep: 1,
    why: "To undo any sequence, reverse the order and flip each turn. R U R' U' undone is U R U' R'. Run both back to back and the cube is solved again. Knowing this lets you explore without fear: any experiment can be taken back, and you can also read an algorithm backwards to see what it was building.",
    watch: "The counter peaks halfway and reaches 0 at the very last move.",
    ask: "What is the undo of R U2 R' U' ?", ans: "Reverse the order and flip each turn: U R U2 R'. A half turn stays a half turn." },
  { id: "sune", name: "Sune  R U R' U R U2 R'", moves: "R U R' U R U2 R'", rep: 6,
    why: "Sune is the sexy move R U R', then U, then R U2 R'. Everything it changes is in the top layer; the bottom two layers return home, because every R turn that lifts a piece out of the right column is undone later in the sequence. That is why it is useful on the last layer: it rearranges the top without breaking what you already solved.",
    watch: "Look at the bottom two layers of the net. They are always back home after the full sequence.",
    ask: "Why can you use Sune without breaking the first two layers?", ans: "Each R turn is cancelled later by R', so the pieces lifted out of the right column are put back; the other turns only move the top layer." },
  { id: "anti", name: "Anti-Sune  R U2 R' U' R U' R'", moves: "R U2 R' U' R U' R'", rep: 6,
    why: "Anti-Sune is exactly Sune undone: reverse Sune's moves and flip each one and you get this sequence. So Sune followed by Anti-Sune returns the cube. Learn them as a pair: they change the top layer in opposite directions and both leave the bottom two layers alone.",
    watch: "Compare with Sune. Anti-Sune moves the same top pieces, but in the opposite direction.",
    ask: "What happens if you do Sune, then Anti-Sune?", ans: "The cube is back where it started, because Anti-Sune is the exact undo of Sune." },
  { id: "fmove", name: "F2L insert  R U R'", moves: "R U R'", rep: 4,
    why: "R U R' is the simplest idea in solving: lift a piece out of the way (R), turn the top (U), put the right column back (R'). The pieces that the U turn carried away stay in their new spots, everything else in the right column is restored. Most F2L cases are this trick with a different top turn in the middle.",
    watch: "After one run, which stickers are new? Only the ones in the top layer and the right column.",
    ask: "What does the last move R' do to the first two layers?", ans: "It puts the right column back, so everything R lifted is restored, except pieces the U turn carried away." },
  { id: "tperm", name: "T-perm  R U R' U' R' F R2 U' R' U' R U R' F'", moves: "R U R' U' R' F R2 U' R' U' R U R' F'", rep: 2,
    why: "T-perm swaps two corners and two edges on the top layer and nothing else. It is built from the same sexy-move idea plus cleanup moves. Because it is a swap, doing it twice restores the cube.",
    watch: "After one run only top pieces are mixed up. After the second run, everything is solved.",
    ask: "Why does the T-perm need exactly two repeats?", ans: "Because it swaps pieces in pairs. Swapping twice puts every piece back." },
  { id: "uperm", name: "U-perm  R U' R U R U R U' R' U' R2", moves: "R U' R U R U R U' R' U' R2", rep: 3,
    why: "The U-perm cycles three edges and leaves all others. A 3-cycle needs three repeats to come home. Compare with T-perm: a swap takes 2, a 3-cycle takes 3. The number of repeats tells you the shape of what the algorithm does.",
    watch: "The count is 0 only after the third repeat, not the second.",
    ask: "How many repeats bring a 3-cycle home?", ans: "Three, because each repeat moves every piece one step round the cycle." },
  { id: "comm", name: "Make your own  [R U R', D]", moves: "R U R' D R U' R' D'", rep: 3,
    why: "This is a commutator: A B A' B' with A = R U R' and B = D. When A and B barely touch, nearly everything cancels and only a few pieces cycle. That is how to invent algorithms: pick a setup A that moves one piece into a layer, a turn B that cycles it, then undo both. It makes a 3-cycle of corners, and 3-cycles need 3 repeats.",
    watch: "Three corners swap places in a ring. Nothing else changes.",
    ask: "Which two things did you choose, A and B, to build this?", ans: "A = R U R' (moves a piece into the D layer's reach) and B = D (the turn that cycles it). Try changing B to D2 or the setup to R' D R and watch what changes." },
  { id: "niklas", name: "Niklas  R U' L' U R' U' L U", moves: "R U' L' U R' U' L U", rep: 3,
    why: "Niklas uses both R and L. Opposite layers share no pieces, so the R part and the L part act on different pieces and nothing gets tangled. The result is a clean 3-cycle in the top layer.",
    watch: "Opposite faces never touch the same pieces, so the sequence stays tidy.",
    ask: "Why can R and L be mixed so freely?", ans: "They are opposite layers with no pieces in common, so the order of their turns never matters." },
  { id: "jperm", name: "J-perm  R U R' F' R U R' U' R' F R2 U' R' U'", moves: "R U R' F' R U R' U' R' F R2 U' R' U'", rep: 2,
    why: "J-perm swaps two corners and two edges in the top layer, like T-perm but arranged differently. Both are built from R U R' (insert), a quick F or F' (carry), and the undo. Finding those three parts in each algorithm turns memorising into understanding.",
    watch: "Find the three parts: insert, carry, undo.",
    ask: "How many repeats does a double swap need?", ans: "Two. A swap undoes itself when repeated." }
];

function pick(dayKey, offset) {
  var p = dayKey.split("-"), n = Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5);
  return INSIGHTS[(((n + (offset || 0)) % INSIGHTS.length) + INSIGHTS.length) % INSIGHTS.length];
}

/* ---------- day planner ---------- */
var STAGES = ["Rest and reflect: look at what worked, jot 3 new ideas", "Choose the best idea, write the hook and a 5 point outline", "Write the script and collect clips or props", "Record it. A rough take is fine", "Edit the rough cut", "Thumbnail, title, upload or schedule", "Reply to comments and note what to try next"];
var RESEARCH = ["Read one abstract and the conclusion of one paper", "Write the question you are attacking in one sentence", "Do one small experiment or derivation", "Write one paragraph of the draft", "Read one paper closely, note 3 ideas", "Fix one thing that did not work last time", "Write a 5 line summary of the week"];
var STEPS = {
  "create-youtube-content": function (dow) { return "Today: " + STAGES[dow]; },
  "research": function (dow) { return "Today: " + RESEARCH[dow]; },
  "read-a-book": function () { return "Read 10 pages, then write one line you want to remember"; },
  "juggling": function () { return "5 minutes on one new pattern, then 5 minutes free play"; },
  "flute-practice": function () { return "Long notes first, then one passage slowly"; },
  "archery": function () { return "Warm up, then 3 focused ends"; }
};
var PRIORITY = [/gate cs|gate ec/i, /pyq/i, /research/i, /youtube/i, /read/i, /flute/i, /juggl/i, /archery/i, /cook/i, /gym/i];
var FLOOR = { "juggling": 10, "read-a-book": 15, "research": 30, "create-youtube-content": 30, "flute-practice": 15, "archery": 30, "cooking": 25, "gym": 30, "gate-cs-preparation": 60, "gate-ec-preparation": 60 };
function rank(name) { for (var i = 0; i < PRIORITY.length; i++) if (PRIORITY[i].test(name)) return i; return 50; }
function slug(name) { return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function mergeBusy(list) { // list of [start,end] in ms
  var s = list.slice().sort(function (a, b) { return a[0] - b[0]; }), out = [];
  s.forEach(function (x) { var l = out[out.length - 1]; if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]); else out.push([x[0], x[1]]); });
  return out;
}
function freeSlots(from, to, busy) {
  var slots = [], cur = from;
  mergeBusy(busy).forEach(function (b) { if (b[1] <= cur || b[0] >= to) return; if (b[0] > cur) slots.push([cur, b[0]]); cur = Math.max(cur, b[1]); });
  if (cur < to) slots.push([cur, to]);
  return slots;
}
/* tasks: [{id,name,slug,remain,floor}] ; returns {mode,blocks,free,need,needMin,skipped} */
function plan(tasks, slots) {
  var free = slots.reduce(function (s, x) { return s + (x[1] - x[0]) / 60000; }, 0);
  var list = tasks.slice().sort(function (a, b) { return rank(a.name) - rank(b.name); });
  var full = list.reduce(function (s, t) { return s + t.remain; }, 0), floors = list.reduce(function (s, t) { return s + Math.min(t.remain, t.floor); }, 0);
  var mode = full + list.length * 5 <= free ? "full" : "minimum";
  var queue = list.map(function (t) { return { t: t, min: mode === "full" ? t.remain : Math.min(t.remain, t.floor) }; });
  var blocks = [], skipped = [], i = 0, si = 0, cur = slots.length ? Math.ceil(slots[0][0] / 300000) * 300000 : 0;
  while (i < queue.length) {
    while (si < slots.length && cur + queue[i].min * 60000 > slots[si][1]) { si++; if (si < slots.length) cur = Math.max(cur, Math.ceil(slots[si][0] / 300000) * 300000); }
    if (si >= slots.length) { skipped = queue.slice(i).map(function (q) { return q.t; }); break; }
    blocks.push({ t: queue[i].t, start: cur, end: cur + queue[i].min * 60000, min: queue[i].min });
    cur += (queue[i].min + 5) * 60000; i++;
  }
  return { mode: mode, blocks: blocks, free: Math.round(free), need: Math.round(full), needMin: Math.round(floors), skipped: skipped };
}

/* ---------- animated net (touches the DOM) ---------- */
function Sim(root, onChange) {
  var st = solved(), moves = [], seq = [], pos = 0, timer = null, reps = 1, rep = 1, self = {};
  function build() {
    root.innerHTML = ""; root.style.gridTemplateColumns = "repeat(12,var(--cs,17px))";
    for (var r = 0; r < 9; r++) for (var c = 0; c < 12; c++) { var d = document.createElement("i"); d.className = "cs-e"; d.setAttribute("data-rc", r + "," + c); root.appendChild(d); }
  }
  function draw(layer) {
    var cells = root.children, i;
    for (i = 0; i < cells.length; i++) { cells[i].style.background = ""; cells[i].className = "cs-e"; }
    st.forEach(function (s) {
      var p = cell(s), el = root.children[p.r * 12 + p.c];
      el.style.background = COLORS[s.c]; el.className = "cs-s" + (layer && layer(s) ? " cs-mv" : "");
    });
  }
  self.load = function (insight) {
    self.stop(); st = solved(); seq = parse(insight.moves); rep = insight.rep; reps = 1; pos = 0; build(); draw(); self.emit();
  };
  self.emit = function () { onChange && onChange({ pos: pos, total: seq.length, rep: reps, reps: rep, bad: misplaced(st), move: pos > 0 ? seq[pos - 1].name : "", next: pos < seq.length ? seq[pos].name : "" }); };
  self.step = function () {
    if (pos >= seq.length) { if (reps >= rep) return false; reps++; pos = 0; }
    var m = seq[pos]; draw(layerOf(m)); apply(st, m); pos++;
    setTimeout(function () { draw(); }, 340); self.emit(); return true;
  };
  self.play = function () { if (timer) return; timer = setInterval(function () { if (!self.step()) self.stop(); }, 700); self.emit(); };
  self.stop = function () { if (timer) { clearInterval(timer); timer = null; } onChange && onChange(null, true); };
  self.running = function () { return !!timer; };
  self.reset = function () { self.stop(); st = solved(); pos = 0; reps = 1; draw(); self.emit(); };
  return self;
}

self.Daily = { INSIGHTS: INSIGHTS, pick: pick, plan: plan, freeSlots: freeSlots, STEPS: STEPS, FLOOR: FLOOR, slug: slug, Sim: Sim,
  _t: { solved: solved, parse: parse, apply: apply, misplaced: misplaced } };
})();
