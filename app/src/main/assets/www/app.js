(function () {
"use strict";
var C = self.Core;
var DY = self.Daily;
var NATIVE = self.StreakNative || null; // present only inside the Android app
var NATIVE_DUO = !!(NATIVE && typeof NATIVE.duoRefresh === "function"); // the phone itself reads Duolingo, no checker needed
if (NATIVE) { try { document.documentElement.setAttribute("data-theme", NATIVE.isDark() ? "dark" : "light"); } catch (e) {} }
var REMINDER_DEFAULTS = {
  "play-on-lichess": ["07:30", "09:30", "11:30"], "research": ["10:30"], "rubik-s-cube-practice": ["12:30"],
  "gate-cs-preparation": ["14:00", "16:30"], "gate-ec-preparation": ["14:00", "16:30"], "solve-gate-pyqs": ["15:30"],
  "create-youtube-content": ["16:00"], "archery": ["16:45"], "flute-practice": ["17:00"], "juggling": ["17:30"],
  "read-a-book": ["18:00"], "cooking": ["19:00"], "gym": ["19:30"]
};

/* ================= constants ================= */
var DEFAULTS = [
  { name: "GATE CS preparation", kind: "timer", goal: 90 },
  { name: "GATE EC preparation", kind: "timer", goal: 90 },
  { name: "Solve GATE PYQs", kind: "pyq", goal: 20, unit: "questions" },
  { name: "Research", kind: "timer", goal: 60 },
  { name: "Play on Lichess", kind: "lichess", goal: 0 },
  { name: "Flute practice", kind: "timer", goal: 20 },
  { name: "Rubik's cube practice", kind: "cube", goal: 10, unit: "solves" },
  { name: "Juggling", kind: "timer", goal: 15 },
  { name: "Read a book", kind: "timer", goal: 30 },
  { name: "Create YouTube content", kind: "timer", goal: 60 },
  { name: "Archery", kind: "timer", goal: 45 },
  { name: "Cooking", kind: "timer", goal: 30 },
  { name: "Gym", kind: "timer", goal: 45 }
];
var DUO_PRACTICES = [
  { name: "Korean on Duolingo", kind: "duolingo", goal: 0, lang: "ko" },
  { name: "Spanish on Duolingo", kind: "duolingo", goal: 0, lang: "es" },
  { name: "Chinese on Duolingo", kind: "duolingo", goal: 0, lang: "zh" }
];
var LANG_NAME = { ko: "Korean", es: "Spanish", zh: "Chinese" };
var LANG_CATALOG = { fr: "French", de: "German", it: "Italian", pt: "Portuguese", ja: "Japanese", hi: "Hindi", ar: "Arabic", ru: "Russian", tr: "Turkish", nl: "Dutch", sv: "Swedish", pl: "Polish", el: "Greek", he: "Hebrew", vi: "Vietnamese", id: "Indonesian", uk: "Ukrainian", cs: "Czech", ro: "Romanian", hu: "Hungarian", da: "Danish", nb: "Norwegian", fi: "Finnish", th: "Thai", ga: "Irish", cy: "Welsh", la: "Latin", sw: "Swahili", en: "English", eo: "Esperanto", gd: "Scottish Gaelic", ca: "Catalan", bn: "Bengali", ta: "Tamil", te: "Telugu" };
function langName(h) { return LANG_NAME[h.lang] || LANG_CATALOG[h.lang] || String(h.name || h.lang).replace(/ on Duolingo$/, ""); }
function duoLangs() { var seen = {}, out = []; state.habits.forEach(function (h) { if (h.kind === "duolingo" && h.lang && !(h.archivedFrom && h.archivedFrom <= state.today) && !seen[h.lang]) { seen[h.lang] = 1; out.push(h.lang); } }); return out; }
var FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.600 1.800c.5 3.400-1.300 5-2.900 6.900-1.600 1.900-3.300 3.700-3.300 6.500 0 3.600 2.700 6.300 5.600 6.300s5.600-2.700 5.600-6.300c0-2.400-1.100-4-2.200-5.300-.3 1.500-1.100 2.400-2 2.700.7-4 .1-8-.8-10.800z"/></svg>';
var INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z"/></svg>';
var LI_LABEL = { bullet: "Bullet", blitz: "Blitz", rapid: "Rapid", classical: "Classical" };
var TAB_TITLES = { today: "Today", gate: "GATE", progress: "Progress", settings: "Settings" };

/* ================= state ================= */
var state = {
  habits: [], days: {}, settings: { lichess: "", timer: null, welcomed: false },
  ready: false, mode: "loading", tab: "today", gateTab: "cs", openSub: {}, pqOpenAt: {}, pyqDraft: {}, cal: {}, exam: null, pyqSub: { cs: "", ec: "" }, today: C.dayKey(new Date()),
  sheet: null, lich: { busy: false, msg: "", err: "", at: 0 }, duo: { busy: false, msg: "", err: "", at: 0, since: "" }
};
var cube = { running: false, armed: false, start: 0, raf: 0 };
var wake = null, installEvt = null;

/* ================= helpers ================= */
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function clean(o) { return JSON.parse(JSON.stringify(o)); }
function noop() {}
function find(id) { return state.habits.filter(function (h) { return h.id === id; })[0]; }
function activeHabits() { return state.habits.filter(function (h) { return C.activeOn(h, state.today); }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); }
function hue(name) { var n = 0; for (var i = 0; i < name.length; i++) n = (n * 31 + name.charCodeAt(i)) % 360; return n; }
function mono(name) { var w = name.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).filter(Boolean); return ((w[0] || "?")[0] + (w[1] ? w[1][0] : "")).toUpperCase(); }
function vibe(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
function fmtClock(sec) { sec = Math.max(0, Math.floor(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ":" + C.pad(m) : m) + ":" + C.pad(s); }
function fmtMs(ms) { var s = ms / 1000; return s >= 60 ? Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60).toFixed(2) : s.toFixed(2); }
function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
function dayOf(k) { return state.days[k] || null; }
function today() { return dayOf(state.today); }
function toast(msg) {
  var t = $("toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("on"); }, 2600);
}
function burst() {
  var fx = $("fx"), cols = ["#ff5a1f", "#2563d9", "#14b89f", "#f2bf3b", "#a98bff"], h = "";
  for (var i = 0; i < 30; i++) {
    var a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 190;
    h += '<i style="--c:' + cols[i % 5] + ";--x:" + Math.round(Math.cos(a) * d) + "px;--y:" + Math.round(Math.sin(a) * d + 120) + "px;--r:" + Math.round(Math.random() * 720) + 'deg"></i>';
  }
  fx.innerHTML = h; setTimeout(function () { fx.innerHTML = ""; }, 1500);
}

/* ================= storage ================= */
var Store = { mode: "local", habitsCol: null, daysCol: null, metaCol: null };
var LS = "streakboard.v2";
function saveLocal() { try { localStorage.setItem(LS, JSON.stringify({ habits: state.habits, days: state.days, settings: state.settings })); } catch (e) {} }
function loadLocal() {
  try {
    var r = JSON.parse(localStorage.getItem(LS) || "null");
    if (r && r.habits) { state.habits = r.habits; state.days = r.days || {}; state.settings = Object.assign(state.settings, r.settings || {}); return true; }
  } catch (e) {}
  return false;
}
function dbSet(ref, obj) { try { var p = ref.set(clean(obj)); if (p && p.catch) p.catch(noop); } catch (e) {} }
function persistHabit(h) { if (Store.mode === "db") { var o = clean(h); delete o.id; dbSet(Store.habitsCol.doc(h.id), o); } else saveLocal(); }
function persistDay(k) { if (Store.mode === "db") dbSet(Store.daysCol.doc(k), state.days[k]); else saveLocal(); }
function persistSettings() { if (Store.mode === "db") dbSet(Store.metaCol.doc("settings"), state.settings); else saveLocal(); }
function seedHabits() {
  state.habits = DEFAULTS.concat(DUO_PRACTICES).map(function (d, i) { return { id: C.slug(d.name), name: d.name, kind: d.kind, goal: d.goal, unit: d.unit || "", lang: d.lang || "", active: true, order: i }; });
  state.settings.duoAdded = true;
}
function startLocal() {
  Store.mode = "local"; state.mode = "local";
  if (!loadLocal()) { seedHabits(); saveLocal(); }
  ready();
}
function startDb() {
  var done = false, timer = setTimeout(fallback, 10000);
  function fallback() { if (!done) { done = true; clearTimeout(timer); startLocal(); } }
  if (!self.claude || !self.claude.use) { fallback(); return; }
  Promise.all([self.claude.use("db"), self.claude.use("user")]).then(function (r) {
    var db = r[0], user = r[1];
    if (!db || !user) { fallback(); return; }
    return user.id().then(function (uid) {
      if (done) return;
      var base = "data/users/" + uid, gotH = false, gotD = false, gotM = false, seeded = false;
      Store.habitsCol = db.collection(base); Store.daysCol = db.collection(base + "/lists/days"); Store.metaCol = db.collection(base + "/lists/meta");
      function check() {
        if (gotH && gotD && gotM && !done) { done = true; clearTimeout(timer); Store.mode = "db"; state.mode = "db"; ready(); }
        else if (done && state.ready) renderAll(true);
      }
      Store.habitsCol.onSnapshot(function (snap) {
        if (done && Store.mode !== "db") return;
        state.habits = snap.docs.map(function (d) { var v = d.data(); v.id = d.id; return v; });
        if (!snap.metadata.fromCache && !snap.docs.length && !seeded) {
          seeded = true; seedHabits(); state.habits.forEach(persistHabitDb);
        }
        gotH = true; check();
      }, fallback);
      Store.daysCol.onSnapshot(function (snap) {
        if (done && Store.mode !== "db") return;
        var m = {}; snap.docs.forEach(function (d) { m[d.id] = d.data(); }); state.days = m; gotD = true; check();
      }, fallback);
      Store.metaCol.onSnapshot(function (snap) {
        if (done && Store.mode !== "db") return;
        snap.docs.forEach(function (d) { if (d.id === "settings") state.settings = Object.assign({ lichess: "", timer: null, welcomed: false }, d.data()); });
        gotM = true; check();
      }, fallback);
    });
  }).catch(fallback);
}
function persistHabitDb(h) { var o = clean(h); delete o.id; dbSet(Store.habitsCol.doc(h.id), o); }

/* ================= day writes ================= */
function getDay(k) {
  var d = state.days[k] || (state.days[k] = { progress: {}, goals: {}, logs: {}, total: 0 });
  d.progress = d.progress || {}; d.goals = d.goals || {}; d.logs = d.logs || {};
  return d;
}
function commitDay(k) {
  var d = getDay(k);
  d.total = state.habits.filter(function (h) { return C.activeOn(h, k); }).length;
  d.updated = Date.now();
  persistDay(k);
}
function lockGoal(h, d, k) { if (d.goals[h.id] == null) d.goals[h.id] = C.effectiveGoal(h, k); }
function snap() {
  var s = C.dayStats(state, state.today), d = today();
  return { tier: C.tierIndex(s.total ? s.done / s.total : 0), done: activeHabits().filter(function (h) { return C.isDone(h, d, state.today); }).map(function (h) { return h.id; }) };
}
function celebrate(before) {
  var a = snap(), fresh = a.done.filter(function (id) { return before.done.indexOf(id) < 0; });
  if (fresh.length) {
    var h = find(fresh[0]); vibe([25, 40, 25]);
    toast(h.name + " done · " + C.habitStreak(state, h).n + "-day streak");
  }
  if (a.tier > before.tier) { burst(); vibe([40, 60, 40, 60, 90]); toast("Today is rated " + C.TIERS[a.tier].name); }
}

/* ---- timers ---- */
var MAX_SESSIONS = 2; // at most two timers may run at the same time
function runTimers() {
  var a = state.settings.timers;
  if (!Array.isArray(a)) { var o = state.settings.timer; a = state.settings.timers = (o && o.startedAt) ? [o] : []; delete state.settings.timer; }
  return a;
}
function runTimer(id) { return runTimers().filter(function (t) { return t.id === id; })[0] || null; }
function liveSecs(h) {
  var t = runTimer(h.id), k = t ? t.key : state.today, base = C.progressOf(h, dayOf(k));
  return base + (t ? Math.floor((Date.now() - t.startedAt) / 1000) : 0);
}
function startTimer(h) {
  if (runTimer(h.id)) return;
  if (autoOn(h) && autoRange(h, state.today)) { toast(h.name + " is counted automatically from the clock (" + autoText(h) + "). Turn it off in Settings to use the timer."); return; }
  if (runTimers().length >= MAX_SESSIONS) { toast("Two sessions are already running. Pause one first."); return; }
  var d = getDay(state.today); lockGoal(h, d, state.today); commitDay(state.today);
  wallFlush(); runTimers().push({ id: h.id, key: state.today, startedAt: Date.now() }); if (!state.settings.wallAt) state.settings.wallAt = Date.now();
  persistSettings(); keepAwake(true); vibe(15); renderAll();
}
function pauseTimer(id, silent) {
  var t = runTimer(id); if (!t) return;
  wallFlush();
  var before = snap(), d = getDay(t.key);
  d.progress[t.id] = (d.progress[t.id] || 0) + Math.floor((Date.now() - t.startedAt) / 1000);
  state.settings.timers = runTimers().filter(function (x) { return x !== t; }); if (!state.settings.timers.length) state.settings.wallAt = 0;
  commitDay(t.key); persistSettings(); if (!state.settings.timers.length) keepAwake(false);
  if (!silent) { celebrate(before); renderAll(); }
}

/* ---- automatic time: fixed routines (work, sleep) are credited from the clock, no start/stop needed ---- */
var AUTO_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], lastAuto = 0;
function autoOn(h) { return !!(h && h.kind === "timer" && h.auto && h.auto.days && h.auto.days.length && /^\d\d:\d\d$/.test(h.auto.from || "") && /^\d\d:\d\d$/.test(h.auto.to || "")); }
function atKey(k, hhmm, addDays) { var p = k.split("-"), t = hhmm.split(":"); return new Date(+p[0], +p[1] - 1, +p[2] + (addDays || 0), +t[0], +t[1], 0, 0).getTime(); }
function autoRange(h, k) { // window that belongs to day k: overnight windows (sleep) belong to the day you wake up
  var a = h.auto, p = k.split("-"), dow = new Date(+p[0], +p[1] - 1, +p[2]).getDay();
  if (a.days.indexOf(dow) < 0) return null;
  var over = a.to <= a.from;
  return { start: atKey(k, a.from, over ? -1 : 0), end: atKey(k, a.to, 0) };
}
function applyAuto(force) {
  if (!force && Date.now() - lastAuto < 30000) return; lastAuto = Date.now();
  var changed = false;
  state.habits.forEach(function (h) {
    if (!autoOn(h) || !C.activeOn(h, state.today)) return;
    for (var i = 0; i <= 3; i++) {
      var k = C.shift(state.today, -i); if (h.auto.since && k < h.auto.since) continue;
      var r = autoRange(h, k); if (!r) continue;
      var secs = Math.max(0, Math.floor((Math.min(Date.now(), r.end) - r.start) / 1000)); if (!secs) continue;
      var d = getDay(k); d.auto = d.auto || {}; var done = d.auto[h.id] || 0, diff = secs - done;
      if (diff < 1) continue;
      lockGoal(h, d, k); d.progress[h.id] = (d.progress[h.id] || 0) + diff; d.auto[h.id] = secs; commitDay(k); changed = true;
    }
  });
  if (changed) renderAll();
}
function autoText(h) { if (!autoOn(h)) return "Off"; var a = h.auto; return a.days.slice().sort().map(function (x) { return AUTO_DAYS[x]; }).join(" ") + " · " + a.from + " to " + a.to + (a.to <= a.from ? " (overnight)" : ""); }
function autoFormHTML(h) {
  var a = h.auto || { days: [1, 2, 3, 4, 5], from: "09:00", to: "17:00" };
  return '<div class="field"><label>Days</label><div class="btnrow" style="flex-wrap:wrap;gap:6px">' + AUTO_DAYS.map(function (n, i) { return '<label style="display:inline-flex;gap:4px;align-items:center"><input type="checkbox" class="auto-day" value="' + i + '"' + (a.days.indexOf(i) >= 0 ? " checked" : "") + "> " + n + "</label>"; }).join("") + '</div></div>' +
    '<div class="field"><label>From</label><input id="auto-from" type="time" value="' + esc(a.from) + '"></div><div class="field"><label>To (earlier than From means overnight)</label><input id="auto-to" type="time" value="' + esc(a.to) + '"></div>' +
    '<div class="btnrow"><button type="button" class="btn small" data-act="auto-save" data-id="' + esc(h.id) + '">Save</button><button type="button" class="btn sec2 small" data-act="auto-off" data-id="' + esc(h.id) + '">Turn off</button></div>';
}
function autoSettingsHTML() {
  var list = timerHabits().filter(function (h) { return !(h.archivedFrom && h.archivedFrom <= state.today); });
  if (!list.length) return "";
  return '<div class="sec"><h2>Automatic time</h2><p>No start or stop</p></div><div class="group"><p class="help" style="padding-top:14px">For routines you cannot forget about, like work or sleep, set the hours here. The time is added from the clock on its own, even if the app is closed, and the practice counts when the target is reached. Use it only for fixed routines.</p>' +
    list.map(function (h) { return '<div class="row"><div class="l"><b>' + esc(h.name) + "</b><small>" + esc(autoText(h)) + '</small></div><button class="btn sec2 small" type="button" data-act="auto-edit" data-id="' + esc(h.id) + '">' + (state.autoEdit === h.id ? "Close" : "Set") + "</button></div>" + (state.autoEdit === h.id ? autoFormHTML(h) : ""); }).join("") + "</div>";
}
function pauseAll(silent) { runTimers().slice().forEach(function (t) { pauseTimer(t.id, silent); }); }
function keepAwake(on) {
  try {
    if (on && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { wake = l; }).catch(noop);
    else if (!on && wake) { wake.release(); wake = null; }
  } catch (e) {}
}

/* ---- counters and cube ---- */
function bump(h, delta) {
  var before = snap(), d = getDay(state.today); lockGoal(h, d, state.today);
  d.progress[h.id] = Math.max(0, (d.progress[h.id] || 0) + delta);
  commitDay(state.today); vibe(10); celebrate(before); renderAll();
}
function recordSolve(h, ms) {
  var before = snap(), d = getDay(state.today); lockGoal(h, d, state.today);
  var arr = d.logs[h.id] = d.logs[h.id] || []; arr.push(Math.round(ms));
  d.progress[h.id] = arr.length; commitDay(state.today); celebrate(before);
}
/* Speed ladder: a solve faster than the current floor is not accepted. Each step unlocks after 20 solves under a time. */
var CUBE_FLOORS = [45, 40, 35, 30, 25, 20, 15], CUBE_STEPS = [60, 45, 40, 35, 30, 25], CUBE_NEED = 20;
function cubeLadder(h) {
  var ms = cubeAll(h).map(function (x) { return x.ms; }), s = 0;
  while (s < CUBE_STEPS.length && ms.filter(function (v) { return v < CUBE_STEPS[s] * 1000; }).length >= CUBE_NEED) s++;
  var have = s < CUBE_STEPS.length ? ms.filter(function (v) { return v < CUBE_STEPS[s] * 1000; }).length : CUBE_NEED;
  return { floor: CUBE_FLOORS[s], step: s < CUBE_STEPS.length ? CUBE_STEPS[s] : null, have: have, next: CUBE_FLOORS[s + 1] };
}
var CUBE_MAX_MS = 20 * 60 * 1000, undoArmAt = 0;
function undoSolve(h) {
  var d = getDay(state.today), arr = d.logs[h.id] || [];
  if (!arr.length) return;
  if (Date.now() - undoArmAt > 4000) { undoArmAt = Date.now(); toast("Tap Remove again to delete " + fmtMs(arr[arr.length - 1])); return; } // a second tap is needed
  undoArmAt = 0; arr.pop(); d.progress[h.id] = arr.length; commitDay(state.today); renderAll();
}
function ideas() { return state.settings.ideas || (state.settings.ideas = []); }
function innovationHTML(h) {
  if (h.id !== "research") return "";
  var SC = (self.Tips && self.Tips.SCIENCE) || [], dd = Math.floor(Date.parse(state.today + "T00:00:00Z") / 864e5), sci = SC.length ? '<div class="panel" style="margin-top:16px"><div class="eyebrow">Science today</div><p style="margin:6px 0 4px">' + esc(SC[dd % SC.length]) + '</p><p class="note" style="margin:0">' + esc(SC[(dd + 1) % SC.length]) + "</p></div>" : "";
  var list = ideas().slice().reverse().slice(0, 10);
  return sci + '<div class="sec" style="margin:20px 0 8px"><h2 style="font-size:18px">Innovation log</h2><p>' + ideas().length + ' ideas</p></div><div class="panel">' +
    '<p class="note" style="margin:0 0 8px">Research here means building something new. After each session write one idea, problem or experiment.</p>' +
    '<textarea id="idea-text" rows="3" maxlength="500" placeholder="An idea, an open problem, or a test to run" style="width:100%;border:1.5px solid var(--line);background:var(--raised);color:var(--ink);border-radius:12px;padding:10px;font-size:15px"></textarea>' +
    '<div class="btnrow"><button type="button" class="btn" data-act="idea-save">Save idea</button></div>' +
    list.map(function (x, i) { return '<div class="idea"><small>' + dayLabel(x.k) + '</small><p>' + esc(x.t) + '</p><button type="button" class="mk" data-act="idea-del" data-i="' + (ideas().length - 1 - i) + '" aria-label="Delete idea">Delete</button></div>'; }).join("") + "</div>";
}
function cubeAll(h) {
  var out = [];
  Object.keys(state.days).sort().forEach(function (k) { var a = state.days[k] && state.days[k].logs && state.days[k].logs[h.id]; if (a) a.forEach(function (ms) { out.push({ k: k, ms: ms }); }); });
  return out;
}
function bestAo(times, n) { var best = null; for (var i = n; i <= times.length; i++) { var v = C.aoN(times.slice(0, i), n); if (v != null && (best == null || v < best)) best = v; } return best; }
function cubePB() { var v = state.settings.cubePB; return v === undefined ? 59540 : (+v || 0); } // best time from before the reinstall, kept as a starting point
function cubeLadderHTML(h) {
  var lad = cubeLadder(h);
  return '<div class="panel" style="margin-top:10px"><div class="eyebrow">Speed ladder</div><p style="margin:6px 0 4px">Solves under ' + lad.floor + ' seconds are locked.' + (lad.step ? " Unlock " + lad.next + " s with 20 solves under " + lad.step + " s: <b>" + lad.have + " of 20</b>." : " You are at the final step: 15 seconds.") + '</p><div class="meter"><i style="width:' + Math.round(lad.have / CUBE_NEED * 100) + '%"></i></div></div>';
}

/* ---- daily cube insight: understand one algorithm at a time ---- */
var insOff = 0, insSim = null;
function insMap() { return (state.settings.cubeIns = state.settings.cubeIns || {}); }
function curIns() { return DY.pick(state.today, insOff); }
function insightHTML() {
  var ins = curIns(), m = insMap(), got = Object.keys(m).length, done = !!m[state.today];
  return '<div class="sec" style="margin:4px 0 8px"><h2 style="font-size:18px">Understand one algorithm</h2><p>' + got + ' understood so far</p></div><div class="panel ins">' +
    '<div class="eyebrow">' + (done ? "Done today" : "Today\'s task") + ' · not about speed</div><p style="margin:6px 0 4px"><b>' + esc(ins.name) + '</b></p>' +
    '<div class="cs-net" id="cube-sim" aria-label="Animated cube net"></div><div class="cs-st" id="sim-st" aria-live="polite">Press Play and watch the counter</div>' +
    '<div class="btnrow"><button type="button" class="btn small" id="sim-play" data-act="sim-play">Play</button><button type="button" class="btn sec2 small" data-act="sim-step">Step</button><button type="button" class="btn sec2 small" data-act="sim-reset">Reset</button></div>' +
    '<p style="margin:12px 0 4px"><b>Why it works</b></p><p class="note" style="margin:0 0 8px">' + esc(ins.why) + '</p>' +
    '<p class="note" style="margin:0 0 8px"><b>Watch for:</b> ' + esc(ins.watch) + '</p>' +
    '<p style="margin:8px 0 4px"><b>Think first:</b> ' + esc(ins.ask) + '</p><div class="btnrow"><button type="button" class="btn sec2 small" data-act="ins-reveal">Show answer</button></div><p class="note" id="ins-ans" hidden style="margin:6px 0 0">' + esc(ins.ans) + '</p>' +
    '<div class="btnrow" style="margin-top:12px"><button type="button" class="btn small" data-act="ins-done"' + (done ? " disabled" : "") + '>' + (done ? "Understood today ✓" : "I understood it") + '</button><button type="button" class="btn sec2 small" data-act="ins-next">Another one</button></div>' +
    '<p class="note" style="margin:8px 0 0">Then try one slow turn by hand on your own cube and compare. Invent a variation, such as a different second turn, and predict the result before you test it.</p></div>';
}
function initInsight() {
  var el = $("cube-sim"); if (!el) { insSim = null; return; }
  insSim = DY.Sim(el, function (i, stopped) {
    var st = $("sim-st"), pb = $("sim-play");
    if (stopped && pb) pb.textContent = "Play";
    if (!i) return;
    if (pb) pb.textContent = insSim && insSim.running() ? "Pause" : "Play";
    if (st) st.textContent = (i.move ? "Move " + i.move + " · " : "") + "repeat " + i.rep + " of " + i.reps + " · step " + i.pos + "/" + i.total + " · " + i.bad + " stickers out of place" + (i.bad === 0 && i.pos > 0 ? " · back home!" : "");
  });
  insSim.load(curIns());
}
function dayPlanHTML() {
  var now = Date.now(), d = today(), tom = C.shift(state.today, 1), busy = [], end = atKey(state.today, "23:00", 0), sleepSet = false;
  state.habits.forEach(function (x) {
    if (!autoOn(x) || !C.activeOn(x, state.today)) return;
    var r = autoRange(x, state.today); if (r) busy.push([r.start, r.end]);
    if (/sleep/i.test(x.name)) { var nx = autoRange(x, tom); if (nx) { end = nx.start; sleepSet = true; } }
  });
  if (now >= end - 15 * 60000) return "";
  var tasks = [];
  activeHabits().forEach(function (x) {
    if (autoOn(x) || C.isDone(x, d, state.today)) return;
    var remain = 0;
    if (x.kind === "timer") remain = Math.max(0, Math.ceil(C.goalOf(x, d, state.today) - liveSecs(x) / 60));
    else if (x.kind === "cube") remain = 15; else if (x.kind === "pyq") remain = 45; else if (x.kind === "lichess") remain = 30; else if (x.kind === "duolingo") remain = 8; else remain = 15;
    if (remain <= 0) return;
    var sl = DY.slug(x.name); tasks.push({ id: x.id, name: x.name, slug: sl, remain: remain, floor: DY.FLOOR[sl] || Math.min(remain, 15) });
  });
  if (!tasks.length) return "";
  var P = DY.plan(tasks, DY.freeSlots(now, end, busy)), dow = new Date().getDay(), t2 = function (ms) { var q = new Date(ms); return C.pad(q.getHours()) + ":" + C.pad(q.getMinutes()); };
  var hm2 = function (min) { return Math.floor(min / 60) + " h " + C.pad(min % 60) + " m"; };
  var verdict = P.mode === "full" ? "Everything fits today. Here is a calm order." : (P.needMin <= P.free ? "Not everything fits, so this is your <b>minimum day</b>: a smaller version of each goal. Do the minimums and the day still counts." : "Even the minimums do not fit by " + hm2(P.needMin - P.free) + ". Do the first ones and skip the last, rather than rushing them all.");
  return '<details class="panel plan" style="margin-top:12px"' + (state.openSub.plan ? " open" : "") + ' data-sub="plan"><summary><b>Your day plan</b> · free ' + hm2(P.free) + " · goals " + hm2(P.need) + '</summary><p class="note" style="margin:8px 0">' + verdict + (sleepSet ? "" : " Set your sleep time in Settings for an exact plan.") + "</p>" +
    P.blocks.map(function (b) {
      var st = DY.STEPS[b.t.slug]; return '<button type="button" class="pb" data-open="' + esc(b.t.id) + '"><span class="pt num">' + t2(b.start) + "–" + t2(b.end) + '</span><span class="pn"><b>' + esc(b.t.name) + '</b> · ' + b.min + " min" + (b.min < b.t.remain ? " (minimum)" : "") + (st ? "<small>" + esc(st(dow)) + "</small>" : "") + "</span></button>";
    }).join("") +
    (P.skipped.length ? '<p class="note" style="margin:8px 0 0"><b>Not today:</b> ' + P.skipped.map(function (t) { return esc(t.name); }).join(", ") + ". Start them first tomorrow.</p>" : "") +
    '<p class="note" style="margin:10px 0 0"><b>How to use it:</b> do the first block now. If you are tempted to skip, only promise 2 minutes; starting is the hard part. Blocks run one after another with 5 minute gaps, so a late start moves everything later, nothing is lost.</p></details>';
}
function cubeExtraHTML(h) {
  var all = cubeAll(h), ms = all.map(function (x) { return x.ms; });
  var pb = cubePB(), best = ms.length ? Math.min.apply(null, ms) : null; if (pb && (best == null || pb < best)) best = pb;
  var plan = LN.CUBE_PLAN.filter(function (p) { return best == null || best >= p.under * 1000; })[0] || LN.CUBE_PLAN[LN.CUBE_PLAN.length - 1]; // next time barrier still ahead of you
  var planHtml = insightHTML() + '<div class="sec" style="margin:20px 0 8px"><h2 style="font-size:18px">Your plan</h2><p>' + (best ? "Best " + fmtMs(best) : "") + '</p></div><div class="panel"><div class="eyebrow">' + esc(plan.name) + '</div><ul class="bigq" style="margin-top:6px">' + plan.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
  var days = {}; all.forEach(function (x) { days[x.k] = 1; });
  var cur12 = C.aoN(ms, 12), top = all.slice().sort(function (a, b) { return a.ms - b.ms; }).slice(0, 5);
  var t = function (v, l) { return '<div class="tile"><b class="num">' + (v == null ? "–" : v) + "</b><small>" + l + "</small></div>"; };
  var x = planHtml + '<div class="sec" style="margin:20px 0 8px"><h2 style="font-size:18px">Your best</h2><p>All days</p></div><div class="tiles">' +
    t(best ? fmtMs(best) : null, "Best single" + (pb && best === pb ? " (before reinstall)" : "")) + t(bestAo(ms, 5) ? fmtMs(bestAo(ms, 5)) : null, "Best ao5") + t(bestAo(ms, 12) ? fmtMs(bestAo(ms, 12)) : null, "Best ao12") +
    t(cur12 ? fmtMs(cur12) : null, "Latest ao12") + t(ms.length, "Total solves") + t(Object.keys(days).length, "Days practised") + "</div>";
  if (top.length) x += '<div class="panel" style="margin-top:10px"><div class="eyebrow">Fastest solves</div>' + top.map(function (s, i) { return '<div class="row2"><span>' + (i + 1) + ". " + dayLabel(s.k) + '</span><b class="num">' + fmtMs(s.ms) + "</b></div>"; }).join("") + "</div>";
  x += '<div class="sec" style="margin:20px 0 8px"><h2 style="font-size:18px">Learn to solve faster</h2><p>Layer by layer, then CFOP</p></div>' + LN.CUBE.map(function (st) {
    return '<details class="topic" data-sub="cube-' + esc(st.name) + '"' + (state.openSub["cube-" + st.name] ? " open" : "") + '><summary><b>' + esc(st.name) + '</b></summary><p class="note" style="margin:0 0 8px">' + esc(st.note) + "</p>" +
      st.algs.map(function (a) { return '<div class="alg"><small>' + esc(a[0]) + "</small><code>" + esc(a[1]) + "</code></div>"; }).join("") + "</details>";
  }).join("") + '<div class="panel" style="margin-top:8px"><div class="eyebrow">Drills</div><ul class="bigq" style="margin-top:6px">' + LN.CUBE_DRILLS.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul></div>" +
    '<p class="note">Letters follow standard cube notation: R, U, F, D, M turn a face clockwise, a prime means counter-clockwise, 2 means a half turn, x turns the whole cube.</p>';
  return x;
}
function jugHTML(h) {
  if (h.id !== "juggling") return "";
  var n = C.habitTotal(state, h), st = 0, acc = 0; LN.JUGGLE.forEach(function (s, i) { if (n >= acc) st = i; acc += s.days; });
  var cur = LN.JUGGLE[st], day = Math.floor(Date.parse(state.today + "T00:00:00Z") / 864e5);
  return '<div class="sec" style="margin:20px 0 8px"><h2 style="font-size:18px">Beginner plan</h2><p>' + n + " days practised</p></div><div class=\"panel\"><div class=\"eyebrow\">You are on " + esc(cur.name) + "</div><p style=\"margin:6px 0 0\"><b>Today's drill:</b> " + esc(cur.drills[day % cur.drills.length]) + '</p></div><div class="panel" style="margin-top:8px"><ol class="routine">' + LN.JUGGLE.map(function (s, i) { return "<li" + (i === st ? ' style="font-weight:600"' : "") + ">" + esc(s.name) + (i < st ? " ✓" : "") + "</li>"; }).join("") + '</ol><p class="note" style="margin:8px 0 0">Move on when the current step feels calm. Short daily practice beats one long session; drop the ball without fuss and pick it up.</p></div>';
}
function cubeTimes(h) { var d = today(); return (d && d.logs && d.logs[h.id]) || []; }

/* ================= Lichess verification ================= */
function LiErr(code, msg) { var e = new Error(msg || code); e.code = code; return e; }
function fetchGames(user, sinceMs, untilMs) {
  var url = "https://lichess.org/api/games/user/" + encodeURIComponent(user) + "?since=" + sinceMs + "&until=" + untilMs +
    "&rated=true&perfType=bullet,blitz,rapid,classical&moves=false&tags=false&clocks=false&evals=false&opening=false&max=5000&sort=dateAsc";
  return fetch(url, { headers: { Accept: "application/x-ndjson" } }).then(function (r) {
    if (r.status === 404) throw LiErr("notfound");
    if (r.status === 429) throw LiErr("ratelimit");
    if (!r.ok) throw LiErr("http", "Lichess answered " + r.status);
    return r.text();
  }).then(function (txt) {
    return txt.split("\n").filter(Boolean).map(function (l) { return JSON.parse(l); });
  });
}
function liMessage(e) {
  if (e && e.code === "notfound") return "No Lichess account found with that name.";
  if (e && e.code === "ratelimit") return "Lichess asked for a short break. Try again in a minute.";
  if (e && e.code === "http") return e.message + ". Try again shortly.";
  if (state.mode === "db") return "This preview page is not allowed to contact Lichess, so nothing can be verified here. Open the installed app to verify.";
  return "Could not reach Lichess. Check your connection and try again.";
}
function verifyLichess(backfill) {
  var u = state.settings.lichess;
  if (!u || state.lich.busy) return Promise.resolve();
  var before = snap(), span = backfill ? 90 : 7, from = C.shift(state.today, -(span - 1));
  state.lich.busy = true; state.lich.err = ""; state.lich.msg = ""; renderAll();
  return fetchGames(u, C.dayBounds(from).since, Date.now() + 60000).then(function (games) {
    for (var i = 0; i < span; i++) {
      var k = C.shift(state.today, -i), t = C.tallyLichess(games, u, k), old = state.days[k] && state.days[k].lichess;
      t.checkedAt = Date.now();
      if (t.ids.length || old) {
        var same = old && ["bullet", "blitz", "rapid", "classical"].every(function (s) { return old[s] === t[s]; }) && (old.ids || []).join() === t.ids.join();
        getDay(k).lichess = t;
        if (!same) commitDay(k);
      }
    }
    state.lich.at = Date.now(); state.lich.msg = "Checked with Lichess just now.";
    celebrate(before);
  }).catch(function (e) { state.lich.err = liMessage(e); if (e && e.code === "notfound" && backfill) { state.settings.lichess = ""; persistSettings(); } })
    .then(function () { state.lich.busy = false; renderAll(); });
}

/* ================= rendering ================= */
function chainHTML() {
  var o = C.overallStreak(state), cls = o.doneToday ? "lit" : (o.n > 0 ? "risk" : "");
  var c = $("chain"); c.className = "chain " + cls;
  c.innerHTML = FLAME + '<div><b class="num">' + o.n + "</b><small>day chain</small></div>";
}
function heroHTML() {
  var s = C.dayStats(state, state.today), r = s.total ? s.done / s.total : 0, ti = C.tierIndex(r), t = C.TIERS[ti];
  var R = 52, CIRC = 2 * Math.PI * R, ticks = "";
  [0.4, 0.7, 0.9].forEach(function (m) {
    var a = m * 2 * Math.PI; // the whole svg is rotated -90deg, so 0 rad is already the top
    ticks += '<line class="tick" x1="' + (64 + 45 * Math.cos(a)).toFixed(1) + '" y1="' + (64 + 45 * Math.sin(a)).toFixed(1) + '" x2="' + (64 + 59 * Math.cos(a)).toFixed(1) + '" y2="' + (64 + 59 * Math.sin(a)).toFixed(1) + '"/>';
  });
  var steps = "";
  for (var i = 1; i < C.TIERS.length; i++) steps += '<i class="' + (ti >= i ? "on " + C.TIERS[i].k : "") + '"></i>';
  var hint = "";
  if (!s.total) hint = "Add a practice in Settings to start.";
  else if (ti < C.TIERS.length - 1) {
    var nx = C.TIERS[ti + 1], need = Math.ceil(s.total * nx.min - 1e-9) - s.done;
    hint = "<b>" + plural(need, "more practice", "more practices") + "</b> for " + nx.name + ".";
  } else hint = "<b>Every practice done.</b> The chain is safe for today.";
  return '<section class="hero" aria-label="Today\'s rating">' +
    '<div class="ring"><svg viewBox="0 0 128 128" aria-hidden="true"><circle class="track" cx="64" cy="64" r="' + R + '"/>' +
    '<circle class="fill ' + t.k + '" cx="64" cy="64" r="' + R + '" stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + (CIRC * (1 - r)).toFixed(1) + '"/>' + ticks + "</svg>" +
    '<div class="pct num">' + Math.round(r * 100) + "<small>PERCENT</small></div></div>" +
    '<div><p class="eyebrow">Today\'s rating</p><p class="word t-' + t.k + '">' + t.name + "</p>" +
    '<p class="meta num"><b>' + s.done + "</b> of <b>" + s.total + "</b> practices done</p>" +
    '<div class="steps" aria-hidden="true">' + steps + '</div><p class="meta" style="margin-top:8px">' + hint + "</p></div></section>";
}
function riskHTML() {
  var d = today(), n = 0;
  activeHabits().forEach(function (h) { if (!C.isDone(h, d, state.today)) { var st = C.habitStreak(state, h); if (st.n > 0 && !st.doneToday) n++; } });
  if (!n) return "";
  var m = Math.max(0, Math.floor((new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 1) - new Date()) / 60000));
  return '<div class="callout" role="status">' + FLAME + "<div>" + plural(n, "streak is", "streaks are") + " at risk. <b>" + Math.floor(m / 60) + "h " + C.pad(m % 60) + "m</b> left today.</div></div>";
}
function welcomeHTML() {
  if (state.settings.welcomed) return "";
  return '<div class="callout info">' + INFO + "<div><b>Streaks here are earned, not ticked.</b><ul><li>Timed practices count only when the timer reaches its target.</li><li>Lichess counts only after the Lichess servers confirm your wins.</li><li>Goal and archive changes start tomorrow.</li></ul></div><button type=\"button\" data-act=\"welcomed\">Got it</button></div>";
}
function reqText(h, d) {
  var k = state.today;
  if (h.kind === "duolingo") return (state.settings.duo && state.settings.duo.url) ? "Earn XP in " + langName(h) + " today" : "Connect Duolingo in Settings to start";
  if (h.kind === "lichess") return state.settings.lichess ? "Win 2 bullet · 1 blitz · 1 rapid · 1 classical" : "Connect your Lichess account to start";
  var g = C.goalOf(h, d, k);
  if (h.kind === "timer") return fmtClock(Math.min(liveSecs(h), g * 60)) + " of " + g + " min";
  return C.progressOf(h, d) + " of " + g + " " + (h.unit || "done");
}
function cardHTML(h) {
  var d = today(), k = state.today, done = C.isDone(h, d, k), st = C.habitStreak(state, h);
  var running = !!runTimer(h.id);
  var cls = done ? "lit" : (st.n > 0 && !st.doneToday ? "risk" : "");
  var frac = h.kind === "timer" ? Math.min(1, liveSecs(h) / (C.goalOf(h, d, k) * 60 || 1)) : C.fractionOf(h, d, k);
  var chips = "";
  if (h.kind === "lichess" && state.settings.lichess) {
    var l = d && d.lichess || C.emptyLichess();
    chips = '<span class="chips">' + ["bullet", "blitz", "rapid", "classical"].map(function (s) {
      var need = C.LICHESS_RULE[s], got = l[s] || 0;
      return '<b class="chip' + (got >= need ? " ok" : "") + '">' + LI_LABEL[s] + " " + Math.min(got, need) + "/" + need + "</b>";
    }).join("") + "</span>";
  }
  return '<button type="button" class="card' + (done ? " done" : "") + (running ? " running" : "") + '" data-open="' + esc(h.id) + '">' +
    '<span class="mono" style="--h:' + hue(h.name) + '" aria-hidden="true">' + esc(mono(h.name)) + "</span>" +
    '<span><span class="name">' + esc(h.name) + '</span><span class="req num" data-req="' + esc(h.id) + '" style="display:block">' + esc(running ? "Running · " + reqText(h, d) : reqText(h, d)) + "</span>" +
    (chips || '<span class="meter"><i data-meter="' + esc(h.id) + '" style="width:' + Math.round(frac * 100) + '%"></i></span>') + "</span>" +
    '<span class="flame ' + cls + '">' + FLAME + '<b class="num">' + st.n + "</b><small>" + (cls === "risk" ? "at risk" : (st.n === 1 ? "day" : "days")) + "</small></span></button>";
}
var DAY_CAP = 24 * 3600; // a day has 24 hours; sleep is a timed goal too
function plannedMin(except, extra) { return timerHabits().reduce(function (s, x) { return x === except ? s : s + C.effectiveGoal(x, state.today); }, 0) + (extra || 0); }
function overPlan(except, mins) { var t = plannedMin(except, mins); if (t > 24 * 60) { toast("Timed goals would add up to " + Math.floor(t / 60) + " h " + (t % 60) + " m. A day has only 24 h."); return true; } return false; }
function timerHabits() { return activeHabits().filter(function (h) { return h.kind === "timer"; }); }
function wallPend() { var s = state.settings; return runTimers().length && s.wallAt ? Math.max(0, Math.floor((Date.now() - s.wallAt) / 1000)) : 0; }
function wallFlush() { // real elapsed time counts once, even when two sessions overlap
  var s = state.settings, ts = runTimers();
  if (!ts.length) { s.wallAt = 0; return; }
  if (!s.wallAt) { s.wallAt = Date.now(); return; }
  var sec = Math.floor((Date.now() - s.wallAt) / 1000);
  if (sec > 0) { var d = getDay(ts[0].key); d.wall = (d.wall || 0) + sec; s.wallAt += sec * 1000; }
}
function secsOn(k) {
  var d = dayOf(k); if (!d) return 0;
  var per = timerHabits().map(function (h) { return k === state.today ? liveSecs(h) : C.progressOf(h, d); }), sum = per.reduce(function (s, x) { return s + x; }, 0), big = Math.max.apply(null, per.concat([0]));
  if (d.wall == null && !(k === state.today && runTimers().length)) return sum;
  return Math.min(sum, Math.max(big, (d.wall || 0) + (k === state.today ? wallPend() : 0)));
}
function hm(sec) { var m = Math.round(sec / 60); return Math.floor(m / 60) + " h " + C.pad(m % 60) + " m"; }
function timeHTML(compact) {
  var tot = secsOn(state.today), pct = Math.min(100, Math.round(tot / DAY_CAP * 100)), planned = timerHabits().reduce(function (s, h) { return s + h.goal * 60; }, 0);
  var h = '<div class="sec"><h2>Time today</h2><p class="num">' + hm(tot) + " of 24 h</p></div><div class=\"panel\"><div style=\"height:10px;border-radius:6px;background:var(--line);overflow:hidden\"><div style=\"height:100%;width:" + pct + '%;background:' + (tot >= DAY_CAP ? "var(--warn,#e0584a)" : "var(--accent,#ff5a1f)") + '"></div></div>';
  h += '<p class="note" style="margin:8px 0 0">' + hm(Math.max(0, DAY_CAP - tot)) + " left in the 24 hour day." + "</p>";
  if (compact) return h + "</div>";
  var rows = timerHabits().map(function (x) { return [x, secsOn_(x)]; }).filter(function (r) { return r[1] > 0; }).sort(function (p, q) { return q[1] - p[1]; });
  h += rows.length ? rows.map(function (r) { return '<div class="row2"><span>' + esc(r[0].name) + '</span><b class="num">' + hm(r[1]) + "</b></div>"; }).join("") : '<p class="note" style="margin:8px 0 0">No time logged yet today. Start a timer on a goal.</p>';
  h += '<div class="row2"><span>All your timed goals add up to</span><b class="num">' + hm(planned) + "</b></div>";
  var wk = "", i; for (i = 6; i >= 0; i--) { var k = C.shift(state.today, -i), s = secsOn(k), w = Math.min(100, Math.round(s / DAY_CAP * 100)); wk += '<div class="row2"><span>' + dayLabel(k) + '</span><span style="flex:1;margin:0 10px;height:8px;border-radius:4px;background:var(--line);overflow:hidden;align-self:center"><span style="display:block;height:100%;width:' + w + '%;background:var(--accent,#ff5a1f)"></span></span><b class="num">' + hm(s) + "</b></div>"; }
  return h + '<p class="note" style="margin:12px 0 4px"><b>Last 7 days</b></p>' + wk + "</div>";
}
function secsOn_(h) { return h && C.progressOf(h, today()) + (runTimer(h.id) ? Math.floor((Date.now() - runTimer(h.id).startedAt) / 1000) : 0); }
function todayHTML() {
  var d = today(), act = activeHabits();
  var todo = act.filter(function (h) { return !C.isDone(h, d, state.today); }), dn = act.filter(function (h) { return C.isDone(h, d, state.today); });
  var h = welcomeHTML() + heroHTML() + riskHTML() + dayPlanHTML() + (timerHabits().length ? timeHTML(true) : "");
  if (!act.length) return h + '<div class="empty" style="margin-top:20px">No practices yet. Add one in Settings.</div>';
  if (todo.length) h += '<div class="sec"><h2>To do</h2><p>' + todo.length + ' left</p></div><div class="cards">' + todo.map(cardHTML).join("") + "</div>";
  if (dn.length) h += '<div class="sec"><h2>Completed</h2><p>' + dn.length + ' done</p></div><div class="cards">' + dn.map(cardHTML).join("") + "</div>";
  return h;
}
function progressHTML() {
  var o = C.overallStreak(state), h = "";
  h += '<div class="tiles"><div class="tile"><b class="num">' + o.n + "</b><small>Current chain</small></div><div class=\"tile\"><b class=\"num\">" + C.overallBest(state) + "</b><small>Longest chain</small></div><div class=\"tile\"><b class=\"num\">" + C.goodDays(state) + "</b><small>Good+ days</small></div></div>";
  h += timeHTML(false);
  var best = Math.max(C.overallBest(state), o.n);
  h += '<div class="sec"><h2>Chain badges</h2><p>Days rated Good or better in a row</p></div><div class="badges">' +
    C.MILESTONES.slice(0, 7).map(function (m) { return '<div class="badge' + (best >= m ? " got" : "") + '"><b>' + m + "</b><small>days</small></div>"; }).join("") + "</div>";
  h += '<div class="sec"><h2>Calendar</h2><p>Colour is the day\'s rating</p></div>' + calendarHTML("all").replace(/<\/div>$/, "") +
    '<div class="legend"><span><i style="background:var(--warm);opacity:.55"></i>Warming up</span><span><i style="background:var(--good)"></i>Good</span><span><i style="background:var(--great)"></i>Great</span><span><i style="background:var(--best)"></i>Best</span><span><i style="background:var(--outstanding)"></i>Outstanding</span></div></div>';
  var rows = activeHabits().map(function (p) { return { h: p, st: C.habitStreak(state, p) }; }).sort(function (a, b) { return b.st.n - a.st.n; });
  h += languagesHTML();
  h += '<div class="sec"><h2>By practice</h2><p>Longest streaks first</p></div><div class="panel"><div class="lb">' + rows.map(function (r) {
    var bars = ""; for (var i = 13; i >= 0; i--) { var k = C.shift(state.today, -i); bars += '<i class="' + (C.isDone(r.h, dayOf(k), k) ? "on" : "") + '"></i>'; }
    return '<div class="lb-row"><span class="n">' + esc(r.h.name) + '</span><span class="f num">' + FLAME + r.st.n + '</span><span class="s num">Best ' + C.habitBest(state, r.h) + " · " + C.habitTotal(state, r.h) + ' days total</span></div><div class="bars" style="margin:-4px 0 6px" aria-hidden="true">' + bars + "</div>";
  }).join("") + "</div></div>";
  return h;
}
function settingsHTML() {
  var u = state.settings.lichess, hasLi = state.habits.some(function (h) { return h.kind === "lichess"; });
  var h = '<div class="sec" style="margin-top:6px"><h2>Lichess</h2><p>' + (u ? "Connected" : "Not connected") + "</p></div><div class=\"group\"><div class=\"field\"><label for=\"set-user\">Lichess username</label><div class=\"inline\"><input id=\"set-user\" type=\"text\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" maxlength=\"30\" placeholder=\"your Lichess name\" value=\"" + esc(u) + "\"><button class=\"btn small\" type=\"button\" data-act=\"save-user\">Save and verify</button></div></div>" +
    '<p class="help">Only <b>rated</b> standard-chess <b>wins</b> count. Your last 90 days are read from Lichess when you connect, and re-checked every time you open the app.</p></div>';
  h += '<div class="sec"><h2>Practices</h2><p>Changes start tomorrow</p></div><div class="group">' + state.habits.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }).map(function (p) {
    var arch = p.archivedFrom && p.archivedFrom <= state.today, goalNow = C.effectiveGoal(p, state.today);
    var pending = p.pending && p.pending.from > state.today ? " · changes to " + p.pending.goal + (p.kind === "timer" ? " min" : "") + " tomorrow" : "";
    var sub = p.kind === "lichess" ? "Verified by Lichess" : p.kind === "duolingo" ? "Verified by Duolingo XP" : p.kind === "pyq" ? "Counts questions answered and graded on the GATE tab, " + goalNow + " a day" : (p.kind === "timer" ? "Timer, " + goalNow + " min" : (p.kind === "cube" ? "Cube timer, " + goalNow + " solves" : "Counter, " + goalNow + " " + (p.unit || "items"))) + pending;
    if (p.archivedFrom && p.archivedFrom > state.today) sub += " · archives tomorrow";
    return '<div class="row' + (arch ? " dim" : "") + '"><div class="l"><b>' + esc(p.name) + "</b><small>" + esc(sub) + '</small></div><div class="inline" style="width:auto;align-items:center">' +
      (p.kind !== "lichess" && p.kind !== "duolingo" && !arch ? '<input class="goal num" id="goal-' + esc(p.id) + '" type="number" inputmode="numeric" min="1" max="999" value="' + goalNow + '" aria-label="Target for ' + esc(p.name) + '" data-goal="' + esc(p.id) + '">' : "") +
      '<button class="btn sec2 small" type="button" data-act="' + (p.archivedFrom ? "restore" : "archive") + '" data-id="' + esc(p.id) + '">' + (p.archivedFrom ? "Restore" : "Archive") + "</button></div></div>";
  }).join("") + "</div>";
  h += autoSettingsHTML();
  h += '<div class="sec"><h2>Add a practice</h2></div><div class="group"><div class="field"><label for="new-name">Name</label><input id="new-name" type="text" maxlength="40" autocomplete="off" placeholder="e.g. Calligraphy"></div>' +
    '<div class="field" style="padding-top:0"><label for="new-kind">How it is completed</label><select id="new-kind"><option value="timer">Timer (minutes)</option><option value="count">Counter (items)</option><option value="cube">Cube timer (solves)</option>' + (hasLi ? "" : '<option value="lichess">Lichess wins (verified)</option>') + '</select></div>' +
    '<div class="field" style="padding-top:0"><label for="new-goal">Target (minutes or items)</label><input id="new-goal" type="number" inputmode="numeric" min="1" max="999" value="30"></div>' +
    '<div class="field" style="padding-top:0"><button class="btn" type="button" data-act="add">Add practice</button></div></div>';
  h += duoSettingsHTML() + addLanguageHTML();
  h += remindersHTML();
  h += shortsHTML();
  h += backupHTML();
  h += '<div class="sec"><h2>Rules</h2></div><div class="group"><p class="help" style="padding-top:14px">A streak is a run of consecutive days a practice was completed. Streaks are calculated from completed timers, counters and Lichess results, and there is no button that sets one. Miss a day and that practice restarts at zero. The day\'s rating is the share of practices completed: <b>Good</b> from 40%, <b>Great</b> from 70%, <b>Best</b> from 90%, <b>Outstanding</b> at 100%. The flame at the top counts days rated Good or better.</p></div>';
  h += '<div class="sec"><h2>This device</h2></div><div class="group"><p class="help" style="padding-top:14px">' + (state.mode === "db" ? "Preview mode: progress is saved privately to your Claude account. Lichess checks are unavailable in this mode." : "Progress is saved on this device. Add the app to your home screen from the browser menu so it opens like any other app.") + "</p>" +
    (installEvt ? '<div class="field" style="padding-top:0"><button class="btn" type="button" data-act="install">Install app</button></div>' : "") + "</div>";
  return h;
}

function habitCal(h, weeks) {
  var td = C.keyToDate(state.today), dow = (td.getDay() + 6) % 7, start = C.shift(state.today, -(dow + 7 * (weeks - 1))), cells = "";
  for (var i = 0; i < weeks * 7; i++) {
    var k = C.shift(start, i);
    if (C.keyNum(k) > C.keyNum(state.today)) { cells += '<i class="fut"></i>'; continue; }
    cells += '<i class="' + (C.isDone(h, dayOf(k), k) ? "g-on" : "") + (k === state.today ? " now" : "") + '" title="' + k + '"></i>';
  }
  return '<div class="heat" role="img" aria-label="Days practised, last ' + weeks + ' weeks">' + cells + "</div>";
}
/* ---- calendars: month and year views for every practice and for the overall rating ---- */
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function calState(scope) { return state.cal[scope] || (state.cal[scope] = { mode: "month", y: +state.today.slice(0, 4), m: +state.today.slice(5, 7) }); }
function calCell(scope, k) {
  if (scope === "all") { var s = C.dayStats(state, k), t = s.done > 0 ? C.tierOf(s.done / s.total) : null; return { cls: t ? "g-" + t.k : "", tip: t ? t.name : "" }; }
  var h = find(scope); return { cls: h && C.isDone(h, dayOf(k), k) ? "g-on" : "", tip: "" };
}
function monthGrid(scope, y, m, small) {
  var first = new Date(y, m - 1, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m, 0).getDate(), cells = "", i;
  for (i = 0; i < lead; i++) cells += "<i></i>";
  for (i = 1; i <= days; i++) {
    var k = y + "-" + (m < 10 ? "0" : "") + m + "-" + (i < 10 ? "0" : "") + i;
    if (C.keyNum(k) > C.keyNum(state.today)) { cells += '<i class="fut">' + (small ? "" : "<b>" + i + "</b>") + "</i>"; continue; }
    var c = calCell(scope, k);
    cells += '<i class="' + c.cls + (k === state.today ? " now" : "") + '" title="' + k + (c.tip ? " · " + c.tip : "") + '">' + (small ? "" : "<b>" + i + "</b>") + "</i>";
  }
  return '<div class="mg' + (small ? " sm" : "") + '">' + cells + "</div>";
}
function calendarHTML(scope) {
  var cs = calState(scope), ty = +state.today.slice(0, 4), tm = +state.today.slice(5, 7), h = "";
  var atEnd = cs.mode === "month" ? (cs.y > ty || (cs.y === ty && cs.m >= tm)) : cs.y >= ty;
  h += '<div class="calbar"><button type="button" class="calnav" data-act="cal-nav" data-scope="' + scope + '" data-d="-1" aria-label="Earlier">‹</button><b>' + (cs.mode === "month" ? MONTHS[cs.m - 1] + " " + cs.y : cs.y) + '</b><button type="button" class="calnav" data-act="cal-nav" data-scope="' + scope + '" data-d="1"' + (atEnd ? " disabled" : "") + ' aria-label="Later">›</button>' +
    '<span class="seg mini"><button type="button" class="' + (cs.mode === "month" ? "on" : "") + '" data-act="cal-mode" data-scope="' + scope + '" data-m="month">Month</button><button type="button" class="' + (cs.mode === "year" ? "on" : "") + '" data-act="cal-mode" data-scope="' + scope + '" data-m="year">Year</button></span></div>';
  if (cs.mode === "month") {
    h += '<div class="wk"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>' + monthGrid(scope, cs.y, cs.m, false);
  } else {
    h += '<div class="yr">';
    for (var m = 1; m <= 12; m++) h += '<div class="ym"><small>' + MONTHS[m - 1].slice(0, 3) + "</small>" + monthGrid(scope, cs.y, m, true) + "</div>";
    h += "</div>";
  }
  var n = 0, d0 = cs.mode === "month" ? new Date(cs.y, cs.m, 0).getDate() : 0;
  if (cs.mode === "month") { for (var i = 1; i <= d0; i++) { var k = cs.y + "-" + (cs.m < 10 ? "0" : "") + cs.m + "-" + (i < 10 ? "0" : "") + i; if (C.keyNum(k) <= C.keyNum(state.today) && calCell(scope, k).cls) n++; } }
  else { for (var kk = C.keyNum(cs.y + "-01-01"); kk <= Math.min(C.keyNum(cs.y + "-12-31"), C.keyNum(state.today)); kk++) { var dt = new Date(kk * 864e5), key = C.dayKey(new Date(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate())); if (calCell(scope, key).cls) n++; } }
  return '<div class="panel">' + h + '<p class="note" style="margin:10px 0 0">' + n + (n === 1 ? " day" : " days") + (scope === "all" ? " with progress" : " practised") + " this " + cs.mode + ".</p></div>";
}
function languagesHTML() {
  var langs = activeHabits().filter(function (h) { return h.kind === "duolingo"; });
  if (!langs.length) return "";
  return '<div class="sec"><h2>Languages</h2><p>One calendar each, verified by Duolingo</p></div>' + langs.map(function (h) {
    var st = C.habitStreak(state, h);
    return '<div class="panel" style="margin-bottom:8px"><div class="lb-row" style="border:0;padding:0 0 10px"><span class="n">' + esc(langName(h)) + '</span><span class="f num">' + FLAME + st.n + '</span><span class="s num">Best ' + C.habitBest(state, h) + " · " + C.habitTotal(state, h) + " days total</span></div>" + habitCal(h, 12) + "</div>";
  }).join("");
}
function shortsHTML() {
  if (!(NATIVE && typeof NATIVE.shortsSetup === "function")) return "";
  var on = false; try { on = NATIVE.shortsOn(); } catch (e) {}
  return '<div class="sec"><h2>YouTube Shorts blocker</h2><p>' + (on ? "On" : "Off") + '</p></div><div class="group"><div class="field"><p class="note" style="margin:0 0 10px">When Shorts opens in the YouTube app, it is closed and your goals for today are shown instead. ' + (on ? "The blocker is on." : "Turn on Skill Reminder under Accessibility, then Installed apps. Android asks you to confirm.") + '</p><button class="btn sec2" type="button" data-act="shorts-setup">' + (on ? "Open accessibility settings" : "Turn on the blocker") + "</button>" + (on ? '<p class="help" style="margin-top:10px">If Shorts still opens, open YouTube, scroll a Short for a few seconds, then come back and check the list below. Send it to me and I will match it.</p><p class="help num" style="white-space:pre-wrap;word-break:break-all">' + esc((function () { try { return NATIVE.shortsIds() || "Nothing seen yet from YouTube."; } catch (e) { return ""; } })()) + "</p>" : "") + "</div></div>";
}
function backupHTML() {
  if (state.mode === "db") return "";
  return '<div class="sec"><h2>Backup</h2><p>Keep your streaks safe</p></div><div class="group"><div class="field"><button class="btn sec2" type="button" data-act="backup-copy">Copy backup</button></div>' +
    '<div class="field" style="padding-top:0"><label for="restore-text">Paste a backup here to restore it</label><textarea id="restore-text" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:100%;border:1.5px solid var(--line);background:var(--raised);color:var(--ink);border-radius:12px;padding:10px;font-size:14px"></textarea></div>' +
    '<div class="field" style="padding-top:0"><button class="btn' + (state.restoreArm ? "" : " sec2") + '" type="button" data-act="backup-restore">' + (state.restoreArm ? "Tap again to replace everything" : "Restore from backup") + '</button></div>' +
    '<p class="help">Copy the backup and keep it in a note or message to yourself. Reinstalling the app, or installing an update built with a different signing key, erases the data on the phone, so copy a backup first.</p></div>';
}
function backupText() { return JSON.stringify({ app: "streakboard", v: 1, habits: state.habits, days: state.days, settings: state.settings }); }
function restoreBackup(text) {
  var o; try { o = JSON.parse(text); } catch (e) { return "That text is not a backup."; }
  if (!o || o.app !== "streakboard" || !Array.isArray(o.habits) || !o.days || typeof o.days !== "object") return "That text is not a Streak board backup.";
  state.habits = o.habits; state.days = o.days; state.settings = Object.assign(state.settings, o.settings || {});
  saveLocal(); state.pyqDraft = {}; pushNative(true);
  return "";
}
function duoSettingsHTML() {
  var c = state.settings.duo || {};
  var userField = '<div class="field"><label for="duo-user">Duolingo username</label><input id="duo-user" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="your Duolingo username" value="' + esc(c.user || "") + '"></div>';
  if (NATIVE_DUO) {
    return '<div class="sec"><h2>Duolingo</h2><p>' + (duoReady() ? "Connected" : "Not connected") + '</p></div><div class="group">' + userField +
      '<div class="field" style="padding-top:0"><button class="btn" type="button" data-act="save-duo">Save and verify</button></div>' +
      '<p class="help">This phone reads your public Duolingo profile itself, about every 15 minutes and whenever you open the app or a reminder fires. A day counts for a language when its XP goes up. Chess, Math and Music never count. Tracking starts the day you save your username, so XP earned before that is not known. If the phone is off or offline for a whole day, that day can be missed.</p></div>';
  }
  return '<div class="sec"><h2>Duolingo</h2><p>' + (c.url ? "Connected" : "Not connected") + '</p></div><div class="group"><div class="field"><label for="duo-user">Duolingo username</label><input id="duo-user" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="your Duolingo username" value="' + esc(c.user || "") + '"></div>' +
    '<div class="field" style="padding-top:0"><label for="duo-url">Your Duolingo checker address</label><input id="duo-url" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://streak-duolingo.yourname.workers.dev" value="' + esc(c.url || "") + '"></div>' +
    '<div class="field" style="padding-top:0"><button class="btn" type="button" data-act="save-duo">Save and verify</button></div>' +
    '<p class="help">Duolingo has no official API. A small free checker (the Cloudflare Worker in the package) reads your public profile and notices which language gained XP each day. Chess and other courses are ignored. History starts the day you set it up.</p></div>';
}
var CORE_LANGS = { zh: 1, ko: 1, es: 1 };
function addLanguageHTML() {
  var have = {}; duoLangs().forEach(function (l) { have[l] = 1; });
  var opts = Object.keys(LANG_CATALOG).filter(function (c) { return !have[c]; }).sort(function (a, b) { return LANG_CATALOG[a].localeCompare(LANG_CATALOG[b]); }).map(function (c) { return '<option value="' + c + '">' + esc(LANG_CATALOG[c]) + "</option>"; }).join("");
  var mine = state.habits.filter(function (h) { return h.kind === "duolingo" && !CORE_LANGS[h.lang] && !(h.archivedFrom && h.archivedFrom <= state.today); });
  var rm = mine.length ? '<div class="sec"><h2>Your languages</h2><p>Remove an extra language you added (Chinese, Korean and Spanish stay)</p></div><div class="group">' + mine.map(function (h) {
    var armed = state.rmLang === h.id;
    return '<div class="field" style="display:flex;align-items:center;gap:10px"><span style="flex:1">' + esc(langName(h)) + '</span><button type="button" class="btn small' + (armed ? "" : " sec2") + '" data-act="rm-lang" data-id="' + esc(h.id) + '">' + (armed ? "Tap again to remove" : "Remove") + "</button></div>";
  }).join("") + '<p class="help">Removing stops its card, reminders and streak from today. Days you already completed stay in your history, and you can add the language again later.</p></div>' : "";
  return rm + '<div class="sec"><h2>Add a language</h2><p>Each gets its own streak and calendar</p></div><div class="group"><div class="field"><label for="new-lang">Language</label><select id="new-lang">' + opts + '<option value="_other">Another language…</option></select></div>' +
    '<div class="field" style="padding-top:0"><label for="new-lang-code">Only for another language: its Duolingo code and name</label><div class="inline"><input id="new-lang-code" type="text" maxlength="3" autocapitalize="off" autocomplete="off" placeholder="code, e.g. no"><input id="new-lang-name" type="text" maxlength="24" autocomplete="off" placeholder="name"></div></div>' +
    '<div class="field" style="padding-top:0"><button class="btn" type="button" data-act="add-lang">Add language</button></div><p class="help">XP is counted from the moment you saved your Duolingo username, for every language you study, so a language you add now already shows the days since then.</p></div>';
}
function duoMessage(e) {
  if (e && e.duo) return e.message;
  if (state.mode === "db") return "This preview page is not allowed to contact your checker, so nothing can be verified here. Open the installed app.";
  return "Could not reach your Duolingo checker. Check the address and your connection.";
}
function duoReady() { var c = state.settings.duo; return !!(c && c.user && (NATIVE_DUO || c.url)); }
function applyDuoData(data) {
  var before = snap();
  duoLangs().forEach(function (lang) {
    var dates = (data.days && data.days[lang]) || [], set = {};
    dates.forEach(function (k) { set[k] = 1; });
    for (var i = 0; i < 14; i++) { // the last two weeks are rewritten from the checker every time
      var k = C.shift(state.today, -i), d0 = state.days[k], had = !!(d0 && d0.duo && d0.duo[lang]);
      if (set[k] && !had) { var d1 = getDay(k); d1.duo = d1.duo || {}; d1.duo[lang] = true; commitDay(k); }
      else if (!set[k] && had && !NATIVE_DUO) { delete d0.duo[lang]; commitDay(k); } // the phone only adds days; only the web checker corrects them
    }
    dates.forEach(function (k) {
      if (C.keyNum(k) < C.keyNum(state.today) - 13 && !(state.days[k] && state.days[k].duo && state.days[k].duo[lang])) { var d2 = getDay(k); d2.duo = d2.duo || {}; d2.duo[lang] = true; commitDay(k); }
    });
  });
  state.duo.at = Date.now(); state.duo.since = data.since || ""; state.duo.xp = data.xp || {}; state.duo.msg = "Checked with Duolingo just now.";
  celebrate(before);
}
self.onDuoNative = function () { // called by the Android app when its own Duolingo check finishes
  try {
    var data = JSON.parse(NATIVE.duoData() || "{}");
    if (data.err) state.duo.err = data.err; else applyDuoData(data);
  } catch (e) { state.duo.err = "Could not read the Duolingo result."; }
  state.duo.busy = false; renderAll();
};
function verifyDuolingo() {
  var cfg = state.settings.duo;
  if (NATIVE_DUO) {
    if (!cfg || !cfg.user || state.duo.busy) return Promise.resolve();
    state.duo.busy = true; state.duo.err = ""; state.duo.msg = ""; renderAll();
    try { NATIVE.duoSetUser(cfg.user); NATIVE.duoRefresh(); } catch (e) { state.duo.busy = false; state.duo.err = "The app could not start the Duolingo check."; renderAll(); }
    setTimeout(function () { if (state.duo.busy) { state.duo.busy = false; state.duo.err = "Duolingo did not answer. Check your connection."; renderAll(); } }, 30000);
    return Promise.resolve();
  }
  if (!cfg || !cfg.url || !cfg.user || state.duo.busy) return Promise.resolve();
  state.duo.busy = true; state.duo.err = ""; state.duo.msg = ""; renderAll();
  var url = cfg.url.replace(/\/+$/, "") + "/api/days?user=" + encodeURIComponent(cfg.user);
  return fetch(url).then(function (r) {
    if (r.ok) return r.json();
    return r.json().catch(function () { return {}; }).then(function (j) { var e = new Error(j.error || ("Your checker answered " + r.status)); e.duo = true; throw e; });
  }).then(function (data) { applyDuoData(data);
  }).catch(function (e) { state.duo.err = duoMessage(e); }).then(function () { state.duo.busy = false; renderAll(); });
}

/* ---- GATE tab ---- */
var PAPER_NAME = { cs: "Computer Science (CS)", ec: "Electronics and Communication (EC)" };
var PQ = self.Pyq;
var SUBJ_NAME = { ga: "General Aptitude" };
function subjName(track, id) {
  if (SUBJ_NAME[id]) return SUBJ_NAME[id];
  var list = self.GateData.SYLLABUS_DATA[track] || [];
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
  return id;
}
function pyqEntry(d, track, id) { var e = d && d.pyq && d.pyq[track] && d.pyq[track][id]; return e && typeof e === "object" ? e : null; }
function pyqCount(d) {
  var n = 0; ["cs", "ec"].forEach(function (t) { var m = d && d.pyq && d.pyq[t]; if (m) Object.keys(m).forEach(function (id) { if (m[id] && typeof m[id] === "object") n++; }); });
  return n;
}
function pyqSeen(track) { // questions already answered on an earlier day
  var seen = {};
  Object.keys(state.days).forEach(function (k) {
    if (k >= state.today) return;
    var m = state.days[k] && state.days[k].pyq && state.days[k].pyq[track];
    if (m) Object.keys(m).forEach(function (id) { if (m[id] && typeof m[id] === "object") seen[id] = 1; });
  });
  return seen;
}
function pyqPick(id, v) {
  var q = PQ.byId(id); if (!q || pyqEntry(today(), q.t, id)) return;
  if (q.k === "MSQ") {
    var cur = (state.pyqDraft[id] || []).slice(), i = cur.indexOf(v);
    if (i >= 0) cur.splice(i, 1); else cur.push(v);
    state.pyqDraft[id] = cur.sort();
  } else state.pyqDraft[id] = v;
  renderAll();
}
/* A question counts only after you answer it here and it is graded against the official key. Answers cannot be changed afterwards. */
var PQ_MIN = 30, PQ_MAX = 600;
function pqWait(id) { var t = state.pqOpenAt[id]; if (!t) return { st: "none" }; var s = Math.floor((Date.now() - t) / 1000); return s < PQ_MIN ? { st: "wait", left: PQ_MIN - s } : (s > PQ_MAX ? { st: "late" } : { st: "ok", left: PQ_MAX - s }); }
function pqExpire(id) { delete state.pqOpenAt[id]; delete state.pyqDraft[id]; state.openSub["pq-" + id] = false; toast("Ten minutes are over for this question. Open it again to start a new attempt."); renderAll(); }
function pyqSubmit(id) {
  var q = PQ.byId(id); if (!q) return;
  var d0 = today(); if (pyqEntry(d0, q.t, id)) return;
  var w = pqWait(id);
  if (w.st === "none") { toast("Open the question and read it first"); return; }
  if (w.st === "wait") { toast("Take your time: " + w.left + " more seconds before you can check"); return; }
  if (w.st === "late") { pqExpire(id); return; }
  var ans = state.pyqDraft[id];
  if (q.k === "NAT") { var inp = $("pq-n-" + id); if (inp) ans = inp.value; }
  if (!PQ.hasAnswer(q, ans)) { toast(q.k === "NAT" ? "Type your answer first" : "Choose your answer first"); return; }
  var before = snap(), d = getDay(state.today), pyq = d.pyq = d.pyq || {}, m = pyq[q.t] = pyq[q.t] || {};
  m[id] = { a: Array.isArray(ans) ? ans.slice() : String(ans), ok: PQ.grade(q, ans) };
  delete state.pyqDraft[id];
  var pyqHabit = state.habits.filter(function (h) { return h.kind === "pyq"; })[0];
  if (pyqHabit) { lockGoal(pyqHabit, d, state.today); d.progress[pyqHabit.id] = pyqCount(d); }
  commitDay(state.today); vibe(m[id].ok ? 15 : [10, 40, 10]); celebrate(before); renderAll();
}
function pqExplain(q) {
  var t = self.PyqExpl && self.PyqExpl[q.id];
  return t ? '<div class="pqx"><b>Explanation</b><p>' + esc(t) + "</p></div>" : "";
}
function pqCard(q) {
  var e = pyqEntry(today(), q.t, q.id), draft = state.pyqDraft[q.id];
  if (state.openSub["pq-" + q.id] && !state.pqOpenAt[q.id] && !e) state.pqOpenAt[q.id] = Date.now();
  var label = "GATE " + q.y + " " + q.s + " · Q" + q.q, key = "pq-" + q.id;
  var badge = q.k === "MSQ" ? "Select all that apply" : (q.k === "NAT" ? "Numerical answer" : "Single answer");
  var st = e ? (e.ok ? '<span class="pqs ok">Correct</span>' : '<span class="pqs bad">Not correct</span>') : '<span class="pqs">Open</span>';
  var h = '<details class="pq" data-sub="' + key + '"' + (state.openSub[key] ? " open" : "") + '><summary><span class="pqt"><b>' + esc(label) + '</b><small>' + esc(subjName(q.t, q.u)) + '</small><span class="pills"><i class="pill ' + q.k.toLowerCase() + '">' + (q.k === "MSQ" ? "Select all" : (q.k === "NAT" ? "Number" : "One answer")) + '</i><i class="pill">' + q.m + (q.m > 1 ? " marks" : " mark") + "</i></span></span>" + st + "</summary>";
  if (state.openSub[key]) h += '<div class="pqwrap"><img class="pqimg" src="pyq/' + q.id + '.png" alt="' + esc(label) + '"></div><p class="note" style="margin:0 0 8px">Swipe sideways if the question is wider than the screen.</p>' + (e ? "" : '<div class="think"><i data-pqbar="' + q.id + '"></i></div>');
  if (e) {
    h += '<div class="pqr ' + (e.ok ? "ok" : "bad") + '"><b>' + (e.ok ? "Correct" : "Not correct") + "</b> · You answered " + esc(Array.isArray(e.a) ? e.a.join(", ") : e.a) + (e.ok ? "" : ". Official key: " + esc(PQ.keyText(q))) + "</div>" + pqExplain(q);
  } else if (state.openSub[key]) {
    if (q.k === "NAT") h += '<div class="pqa"><input id="pq-n-' + q.id + '" class="pqn" type="text" inputmode="decimal" autocomplete="off" placeholder="Your answer" value="' + esc(draft || "") + '" data-pq-n="' + q.id + '"></div>';
    else h += '<div class="pqa">' + ["A", "B", "C", "D"].map(function (o) {
      var on = q.k === "MSQ" ? (draft || []).indexOf(o) >= 0 : draft === o;
      return '<button type="button" class="pqo' + (on ? " on" : "") + '" data-act="pq-pick" data-id="' + q.id + '" data-v="' + o + '" aria-pressed="' + on + '">' + o + "</button>";
    }).join("") + "</div>";
    h += '<div class="btnrow" style="margin-top:10px"><button type="button" class="btn" data-act="pq-submit" data-id="' + q.id + '" data-pqb="' + q.id + '">Check my answer</button></div><p class="note" style="margin:8px 0 0">Read and think first: you can check after 30 seconds, and within 10 minutes. Once checked, the answer is locked and the question counts.</p>';
  }
  return h + "</details>";
}
var LN = self.Learn;
function gateSet() {
  var g = state.settings.gate = state.settings.gate || {};
  g.exams = g.exams || {}; g.exams.cs = g.exams.cs || {}; g.exams.ec = g.exams.ec || {};
  g.mocks = g.mocks || {}; g.mocks.cs = g.mocks.cs || []; g.mocks.ec = g.mocks.ec || [];
  if (!g.start) { g.start = state.today; persistSettings(); }
  return g;
}
function topicCounts(track) { var c = {}; (self.GateData.SYLLABUS_DATA[track] || []).forEach(function (s) { c[s.id] = s.topics.length; }); return c; }
function topicsOf(track, sub) { var l = self.GateData.SYLLABUS_DATA[track] || []; for (var i = 0; i < l.length; i++) if (l[i].id === sub) return l[i].topics; return []; }
function gatePlan(track, onKey) { return LN.plan(track, gateSet().start, onKey || state.today, topicCounts(track)); }
function dayLabel(k) { var p = k.split("-"); return MONTHS[+p[1] - 1].slice(0, 3) + " " + (+p[2]); }
function examRec(track, sub) { return gateSet().exams[track][sub] || null; }
function subjStatus(track, sub) {
  var r = examRec(track, sub);
  if (!r || !r.hist || !r.hist.length) return { cls: "", text: "Not tested yet" };
  var last = r.hist[r.hist.length - 1], pct = Math.round(last.s / last.n * 100);
  if (!r.passedAt) return { cls: "bad", text: "Last exam " + pct + "%. Study, then retake." };
  var due = r.due && r.due <= state.today;
  return { cls: due ? "warn" : "ok", text: "Covered · best " + Math.round((r.best || 0) * 100) + "%" + (due ? " · revision due" : " · next revision " + dayLabel(r.due)) };
}
function startExam(track, kind, sub) {
  var g = gateSet(), seed = state.today + "|" + (g.mocks[track].length + Object.keys(g.exams[track]).length) + "|" + Date.now() % 100000;
  var n = kind === "mock" ? 20 : (kind === "revision" ? 5 : 10);
  var qs = PQ.examSet(track, kind === "mock" ? "" : sub, n, seed);
  if (!qs.length) { toast("No questions for this yet"); return; }
  state.exam = { startedAt: Date.now(), track: track, kind: kind, sub: sub || "", ids: qs.map(function (q) { return q.id; }), ans: {}, result: null, leave: false };
  renderAll(); window.scrollTo(0, 0);
}
function examPick(id, v) {
  var ex = state.exam, q = PQ.byId(id); if (!ex || ex.result || !q) return;
  if (q.k === "MSQ") { var cur = (ex.ans[id] || []).slice(), i = cur.indexOf(v); if (i >= 0) cur.splice(i, 1); else cur.push(v); ex.ans[id] = cur.sort(); }
  else ex.ans[id] = v;
  renderAll(true);
}
function examSubmit() {
  var ex = state.exam; if (!ex || ex.result) return;
  var el = Math.floor((Date.now() - ex.startedAt) / 1000), need = ex.ids.length * PQ_MIN, cap = ex.ids.length * PQ_MAX;
  if (el < need) { toast("Take your time: you can submit in " + Math.ceil((need - el) / 60) + " min (" + PQ_MIN + " seconds a question at least)"); return; }
  if (el > cap) { state.exam = null; toast("The time limit passed (10 minutes a question). Start a new test."); renderAll(); return; }
  var ok = 0;
  ex.ids.forEach(function (id) { var q = PQ.byId(id), a = ex.ans[id]; if (q.k === "NAT") { var inp = $("ex-n-" + id); if (inp) a = ex.ans[id] = inp.value; } if (PQ.hasAnswer(q, a) && PQ.grade(q, a)) ok++; });
  var n = ex.ids.length, pass = ok / n >= LN.PASS, g = gateSet(), entry = { d: state.today, s: ok, n: n };
  if (ex.kind === "mock") g.mocks[ex.track].push(entry);
  else {
    var rec = g.exams[ex.track][ex.sub] || { hist: [], stage: 0 };
    rec.hist = (rec.hist || []).concat([entry]).slice(-20);
    rec.best = Math.max(rec.best || 0, ok / n);
    g.exams[ex.track][ex.sub] = LN.afterExam(rec, state.today, pass);
  }
  ex.result = { ok: ok, n: n, pass: pass };
  persistSettings(); pushNative(false); vibe(pass ? [15, 40, 15] : 25); renderAll(); window.scrollTo(0, 0);
}
function examCard(q, ex, review) {
  var a = ex.ans[q.id], label = "GATE " + q.y + " " + q.s + " · Q" + q.q, h = '<div class="pq open"><div class="pqt" style="padding:10px 0 6px"><b>' + esc(label) + "</b><small>" + esc(subjName(q.t, q.u)) + " · " + (q.k === "MSQ" ? "Select all that apply" : (q.k === "NAT" ? "Numerical answer" : "Single answer")) + " · " + q.m + (q.m > 1 ? " marks" : " mark") + "</small></div>";
  h += '<div class="pqwrap"><img class="pqimg" loading="lazy" src="pyq/' + q.id + '.png" alt="' + esc(label) + '"></div>';
  if (review) {
    var ok = PQ.hasAnswer(q, a) && PQ.grade(q, a);
    h += '<div class="pqr ' + (ok ? "ok" : "bad") + '"><b>' + (ok ? "Correct" : (PQ.hasAnswer(q, a) ? "Not correct" : "Not answered")) + "</b>" + (PQ.hasAnswer(q, a) ? " · You answered " + esc(Array.isArray(a) ? a.join(", ") : a) : "") + (ok ? "" : ". Official key: " + esc(PQ.keyText(q))) + "</div>" + pqExplain(q);
  } else if (q.k === "NAT") h += '<div class="pqa"><input id="ex-n-' + q.id + '" class="pqn" type="text" inputmode="decimal" autocomplete="off" placeholder="Your answer" value="' + esc(a || "") + '" data-ex-n="' + q.id + '"></div>';
  else h += '<div class="pqa">' + ["A", "B", "C", "D"].map(function (o) { var on = q.k === "MSQ" ? (a || []).indexOf(o) >= 0 : a === o; return '<button type="button" class="pqo' + (on ? " on" : "") + '" data-act="ex-pick" data-id="' + q.id + '" data-v="' + o + '" aria-pressed="' + on + '">' + o + "</button>"; }).join("") + "</div>";
  return h + "</div>";
}
function examHTML() {
  var ex = state.exam, qs = ex.ids.map(PQ.byId), name = ex.kind === "mock" ? "Mock test" : (ex.kind === "revision" ? "Revision test" : "Subject exam") + " · " + subjName(ex.track, ex.sub);
  var h = '<div class="sec" style="margin-top:6px"><h2>' + esc(name) + '</h2><p>' + ex.track.toUpperCase() + "</p></div>";
  if (ex.result) {
    var r = ex.result, pct = Math.round(r.ok / r.n * 100), rec = ex.kind === "mock" ? null : examRec(ex.track, ex.sub);
    h += '<div class="panel exres ' + (ex.kind === "mock" ? "" : (r.pass ? "ok" : "bad")) + '"><div class="big num">' + r.ok + " / " + r.n + "</div><p>" + pct + "% " + (ex.kind === "mock" ? "" : (r.pass ? "· passed. This subject is covered." : "· below the " + Math.round(LN.PASS * 100) + "% pass mark. Study it again and retake.")) + "</p>" +
      (rec && rec.due && r.pass ? '<p class="note" style="margin:6px 0 0">Next revision test: ' + dayLabel(rec.due) + ".</p>" : "") +
      '<div class="btnrow"><button type="button" class="btn" data-act="ex-close">Back to the plan</button></div></div>';
    h += '<div class="sec"><h2>Review</h2><p>Official keys</p></div><div class="panel">' + qs.map(function (q) { return examCard(q, ex, true); }).join("") + "</div>";
    return h;
  }
  var answered = qs.filter(function (q) { return PQ.hasAnswer(q, ex.ans[q.id]); }).length;
  h += '<div class="panel">' + qs.map(function (q) { return examCard(q, ex, false); }).join("") + "</div>";
  h += '<div class="btnrow" style="margin-top:14px"><button type="button" class="btn" data-act="ex-submit">Submit (' + answered + " of " + qs.length + ' answered)</button></div>' +
    '<div class="btnrow"><button type="button" class="btn sec2" data-act="ex-leave">' + (ex.leave ? "Tap again to leave. Answers are lost." : "Leave this test") + "</button></div>" +
    '<p class="note">Unanswered questions count as wrong. Questions are shown with the official key only after you submit.</p>';
  return h;
}
function planHTML(track) {
  var p = gatePlan(track), G = self.GateData, h = "", inf = LN.INFO[track], g = gateSet();
  var passed = LN.ORDER[track].filter(function (s) { var r = g.exams[track][s]; return r && r.passedAt; }).length;
  h += '<div class="panel cdown"><div><b class="num">' + Math.max(0, p.daysLeft) + '</b><small>days to GATE ' + track.toUpperCase() + "</small></div><div><b>" + dayLabel(LN.EXAM[track]) + ' 2027</b><small>' + passed + " of " + LN.ORDER[track].length + ' subjects covered</small></div></div>';
  var items = "";
  LN.ORDER[track].forEach(function (s) { var r = g.exams[track][s]; if (r && r.passedAt && r.due && r.due <= state.today) items += '<div class="pyq"><div class="l"><b>Revision test · ' + esc(subjName(track, s)) + '</b><span class="s">Spaced revision is due. 5 questions.</span></div><button type="button" class="mk" data-act="ex-start" data-p="' + track + '" data-kind="revision" data-sub="' + s + '">Start</button></div>'; });
  if (p.phase === "done") items += '<p class="note" style="margin:0">The exam date has passed.</p>';
  else if (p.phase === "learn" && p.today) {
    var t = p.today, tl = topicsOf(track, t.sub), r0 = g.exams[track][t.sub];
    items += '<div class="phead"><b>' + esc(subjName(track, t.sub)) + '</b><span>Day ' + (t.idx + 1) + " of this subject · until " + dayLabel(t.to) + "</span></div>";
    if (inf[t.sub].needs && t.idx === 0) items += '<p class="note" style="margin:0 0 8px">' + esc(inf[t.sub].needs) + "</p>";
    items += '<div class="btnrow" style="margin:6px 0 10px"><button type="button" class="btn" data-act="timer-toggle" data-id="gate-' + track + '-preparation">' + (runTimer("gate-" + track + "-preparation") ? "Pause the 90 minute session" : "Start the 90 minute session") + '</button></div><p class="note" style="margin:0 0 8px">One session is 90 minutes: 10 recall, 35 learn, 15 derive, 20 questions, 10 notes. Do two a day if you can.</p>';
    items += '<details class="topic" data-sub="sn-' + track + t.sub + '"' + (state.openSub["sn-" + track + t.sub] ? " open" : "") + '><summary><b>Notes for this session</b><small>' + esc(subjName(track, t.sub)) + ' · all topics</small></summary>' + tl.map(function (x, j) { return '<h4 class="sn-t">' + esc(x) + "</h4>" + topicNoteHTML(track, t.sub, j); }).join("") + "</details>";
    if (t.study.length) t.study.forEach(function (j) {
      items += '<details class="topic" data-sub="tp-' + track + t.sub + j + '"' + (state.openSub["tp-" + track + t.sub + j] ? " open" : "") + '><summary><b>' + esc(tl[j]) + '</b><small>Learn today</small></summary>' + topicNoteHTML(track, t.sub, j) + '<ol class="routine">' + LN.SESSION.map(function (x) { return "<li><b>" + x[1] + " min · " + esc(x[0]) + ".</b> " + esc(x[2]) + "</li>"; }).join("") + "</ol></details>";
    });
    if (t.examDay) items += '<p class="note" style="margin:8px 0">Exam day for this subject. Take the exam when you can explain every topic aloud.</p>';
    items += '<div class="btnrow"><button type="button" class="btn' + (t.examDay ? "" : " sec2") + '" data-act="ex-start" data-p="' + track + '" data-kind="subject" data-sub="' + t.sub + '">' + (r0 && r0.passedAt ? "Retake the exam" : (track === "cs" ? "Check yourself: take the exam" : "Take the subject exam")) + '</button><button type="button" class="btn sec2" data-act="pq-sub" data-p="' + track + '" data-u="' + t.sub + '">Practice 5 questions</button></div>';
    var late = LN.ORDER[track].filter(function (s) { var b = p.blocks.filter(function (x) { return x.sub === s; })[0]; return b && b.to < LN.dn(state.today) && !(g.exams[track][s] && g.exams[track][s].passedAt); });
    if (late.length) items += '<p class="note" style="margin:10px 0 0">Behind on: ' + late.map(function (s) { return esc(subjName(track, s)); }).join(", ") + ". Pass their exams to catch up.</p>";
  } else if (p.phase === "final" && p.final) {
    items += '<div class="phead"><b>Final fortnight · day ' + p.final.day + '</b><span>Revise, test, repeat</span></div><p class="note" style="margin:0 0 8px">Today revise <b>' + esc(subjName(track, p.final.sub)) + '</b>: re-read your own notes, redo its hardest official questions, then test yourself.</p>' +
      '<div class="btnrow"><button type="button" class="btn" data-act="ex-start" data-p="' + track + '" data-kind="revision" data-sub="' + p.final.sub + '">Revision test</button><button type="button" class="btn sec2" data-act="ex-start" data-p="' + track + '" data-kind="mock" data-sub="">Mock test (20)</button></div>';
  }
  return h + '<div class="sec"><h2>Today\'s plan</h2><p>' + (p.phase === "learn" ? "Learning phase" : (p.phase === "final" ? "Final phase" : "")) + '</p></div><div class="panel">' + items + "</div>";
}
function topicNoteHTML(track, sub, j) {
  var r = self.TopicRich && self.TopicRich[track] && self.TopicRich[track][sub] && self.TopicRich[track][sub][j];
  if (!r) { var n = topicNote(track, sub, j); return n ? '<p class="tnote">' + esc(n) + "</p>" : ""; }
  function sec(title, arr, cls) { return arr && arr.length ? '<h5 class="tn-h">' + title + '</h5><ul class="tn-l ' + cls + '">' + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : ""; }
  return '<div class="tnote rich">' + sec("Definitions", r.d, "tn-d") + sec("Formulae", r.f, "tn-f") + sec("Derivations", r.x, "tn-x") + "</div>";
}
function topicNote(track, sub, j) { var t = self.TopicNotes && self.TopicNotes[track] && self.TopicNotes[track][sub]; return (t && t[j]) || ""; }
function notesHTML(track, sub) {
  var n = self.Notes && self.Notes[track] && self.Notes[track][sub]; if (!n) return "";
  var key = "nt-" + track + sub;
  return '<details class="topic" data-sub="' + key + '"' + (state.openSub[key] ? " open" : "") + '><summary><b>Short notes and formulae</b><small>Revise</small></summary><p class="note" style="margin:0 0 4px"><b>Notes</b></p><ul class="bigq">' + n.n.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><p class="note" style="margin:10px 0 4px"><b>Formulae</b></p><ul class="bigq formulae">' + n.f.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></details>";
}
function subjectsHTML(track) {
  var inf = LN.INFO[track];
  return '<div class="sec"><h2>Subjects</h2><p>Covered only by passing the exam</p></div><div class="panel" style="padding:6px 14px">' + LN.ORDER[track].map(function (s) {
    var st = subjStatus(track, s), tl = topicsOf(track, s), key = "sj-" + track + s;
    return '<details class="subj" data-sub="' + key + '"' + (state.openSub[key] ? " open" : "") + '><summary><span>' + esc(subjName(track, s)) + '<small class="st ' + st.cls + '">' + esc(st.text) + '</small></span></summary><div class="topics">' +
      '<p class="note" style="width:100%;margin:0 0 6px"><b>Questions to answer in your own words</b></p><ul class="bigq">' + inf[s].big.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      '<p class="note" style="width:100%;margin:8px 0 4px"><b>Syllabus topics</b> · tap one for its short note</p>' + tl.map(function (t, i) { var tk = "tn-" + track + s + i; return '<details class="topic" data-sub="' + tk + '"' + (state.openSub[tk] ? " open" : "") + "><summary><b>" + esc(t) + '</b></summary>' + topicNoteHTML(track, s, i) + "</details>"; }).join("") +
      '<div class="btnrow" style="width:100%"><button type="button" class="btn small" data-act="ex-start" data-p="' + track + '" data-kind="subject" data-sub="' + s + '">Take the exam</button></div></div></details>';
  }).join("") + "</div>";
}
function mocksHTML(track) {
  var m = gateSet().mocks[track].slice(-5).reverse();
  return '<div class="sec"><h2>Mock tests</h2><p>20 mixed questions</p></div><div class="panel">' + (m.length ? m.map(function (x) { return '<div class="row2"><span>' + dayLabel(x.d) + '</span><b class="num">' + x.s + " / " + x.n + "</b></div>"; }).join("") : '<p class="note" style="margin:0">No mock test taken yet.</p>') +
    '<div class="btnrow"><button type="button" class="btn sec2" data-act="ex-start" data-p="' + track + '" data-kind="mock" data-sub="">Take a mock test</button></div></div>';
}
function solvedHTML(track) {
  var rows = [];
  Object.keys(state.days).forEach(function (k) { var m = state.days[k] && state.days[k].pyq && state.days[k].pyq[track]; if (m) Object.keys(m).forEach(function (id) { var e = m[id]; if (e && typeof e === "object") { var q = PQ.byId(id); if (q) rows.push({ k: k, q: q, e: e }); } }); });
  if (!rows.length) return '<div class="sec"><h2>Solved questions</h2><p>None yet</p></div><div class="panel"><p class="note" style="margin:0">Every question you answer stays here, with your answer and the official key.</p></div>';
  var ok = rows.filter(function (r) { return r.e.ok; }).length, by = {};
  rows.sort(function (x, y) { return x.k < y.k ? 1 : (x.k > y.k ? -1 : 0); });
  rows.forEach(function (r) { (by[r.q.u] = by[r.q.u] || []).push(r); });
  var f = state.solvedFilter || "all";
  var h = '<div class="sec"><h2>Solved questions</h2><p class="num">' + rows.length + " answered · " + ok + " correct · " + Math.round(ok / rows.length * 100) + '%</p></div><div class="seg" role="group" aria-label="Filter">' + [["all", "All"], ["wrong", "Not correct"]].map(function (x) { return '<button type="button" class="' + (f === x[0] ? "on" : "") + '" data-act="solved-filter" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + '</div><div class="panel" style="padding:6px 14px">';
  Object.keys(by).sort(function (x, y) { return by[y].length - by[x].length; }).forEach(function (u) {
    var list = by[u].filter(function (r) { return f === "all" || !r.e.ok; }); if (!list.length) return;
    var c = by[u].filter(function (r) { return r.e.ok; }).length, key = "sv-" + track + u;
    h += '<details class="subj" data-sub="' + key + '"' + (state.openSub[key] ? " open" : "") + "><summary><span>" + esc(subjName(track, u)) + '<small class="st">' + c + " of " + by[u].length + " correct</small></span></summary><div>" + list.map(function (r) {
      var q = r.q, qk = "svq-" + q.id, open = state.openSub[qk];
      return '<details class="pq" data-sub="' + qk + '"' + (open ? " open" : "") + '><summary><span class="pqt"><b>GATE ' + q.y + " " + esc(q.s) + " · Q" + q.q + "</b><small>" + dayLabel(r.k) + " · " + q.k + '</small></span><span class="pqs ' + (r.e.ok ? "ok" : "bad") + '">' + (r.e.ok ? "Correct" : "Not correct") + "</span></summary>" +
        '<div class="pqwrap"><img class="pqimg" loading="lazy" src="pyq/' + q.id + '.png" alt="Question"></div>' +
        '<div class="pqr ' + (r.e.ok ? "ok" : "bad") + '"><b>Your answer</b> ' + esc(Array.isArray(r.e.a) ? r.e.a.join(", ") : r.e.a) + (r.e.ok ? "" : ". Official key: " + esc(PQ.keyText(q))) + "</div>" + pqExplain(q) + "</details>";
    }).join("") + "</div></details>";
  });
  return h + "</div>";
}
function gateHTML() {
  if (state.exam) return examHTML();
  var G = self.GateData, paper = state.gateTab, d = today();
  var h = '<div class="seg" role="group" aria-label="Paper">' + ["cs", "ec"].map(function (p) {
    return '<button type="button" class="' + (p === paper ? "on" : "") + '" data-act="gate-paper" data-p="' + p + '" aria-pressed="' + (p === paper) + '">' + p.toUpperCase() + "</button>";
  }).join("") + "</div>";
  h += planHTML(paper);

  var pl = gatePlan(paper), fs = null, rv = [];
  if (pl.phase === "learn" && pl.today) { fs = pl.today.sub; rv = LN.ORDER[paper].slice(0, LN.ORDER[paper].indexOf(fs)); }
  else if (pl.phase === "final" && pl.final) { fs = pl.final.sub; rv = LN.ORDER[paper].filter(function (s) { return s !== fs; }); }
  var picks, groups;
  if (fs) { var ps = PQ.planSet(paper, state.today, pyqSeen(paper), fs, rv); picks = ps.focus.concat(ps.rev); groups = [["Today: " + subjName(paper, fs), ps.focus], ["Revision of earlier subjects", ps.rev]]; }
  else { picks = PQ.dailySet(paper, state.today, pyqSeen(paper)); groups = [["", picks]]; }
  var done = picks.filter(function (x) { return pyqEntry(d, paper, x.id); }), right = done.filter(function (x) { return pyqEntry(d, paper, x.id).ok; }).length;
  h += '<div class="sec"><h2>Daily ' + paper.toUpperCase() + ' questions</h2><p class="num">' + done.length + " of " + picks.length + " answered" + (done.length ? " · " + right + " correct" : "") + "</p></div><div class=\"panel\">";
  groups.forEach(function (g) { if (g[1].length) h += (g[0] ? '<div class="phead"><b>' + esc(g[0]) + "</b><span>" + g[1].length + " questions</span></div>" : "") + g[1].map(pqCard).join(""); });
  h += '<p class="note" style="margin-top:12px">' + (fs ? "Each day follows your plan: 7 official questions from the subject you are studying, then 3 from earlier subjects so nothing fades. " : "") + 'Real questions from the official GATE papers, checked against the official answer keys, new ones first. Years in the app so far: ' + PQ.years(paper) + ".</p></div>";

  var sc = PQ.subjects(paper), sel = state.pyqSub[paper];
  h += '<div class="sec"><h2>Practice by subject</h2><p>5 questions, graded, they count too</p></div><div class="panel"><div class="chips">' + Object.keys(sc).sort().map(function (u) {
    return '<button type="button" class="chip' + (sel === u ? " ok" : "") + '" data-act="pq-sub" data-p="' + paper + '" data-u="' + u + '" aria-pressed="' + (sel === u) + '">' + esc(subjName(paper, u)) + " (" + sc[u] + ")</button>";
  }).join("") + "</div>";
  if (sel && sc[sel]) h += '<div style="margin-top:10px">' + PQ.subjectSet(paper, sel, state.today, pyqSeen(paper)).map(pqCard).join("") + "</div>";
  h += "</div>";

  h += subjectsHTML(paper) + mocksHTML(paper) + solvedHTML(paper);
  h += '<p class="note" style="text-align:center;margin-top:16px">Subjects and topics follow the official GATE 2027 ' + paper.toUpperCase() + ' syllabus. <a class="lnk" href="' + G.SYLLABUS[paper] + '" target="_blank" rel="noopener">Syllabus PDF</a> · <a class="lnk" href="' + G.DOWNLOADS + '" target="_blank" rel="noopener">All papers and keys</a></p>';
  return h;
}

/* ---- sheets ---- */
function dialHTML(frac, big, sm, done) {
  var R = 54, CIRC = 2 * Math.PI * R;
  return '<div class="dial' + (done ? " done" : "") + '"><svg viewBox="0 0 128 128" aria-hidden="true"><circle class="track" cx="64" cy="64" r="' + R + '"/><circle class="fill" id="dial-arc" cx="64" cy="64" r="' + R + '" stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + (CIRC * (1 - frac)).toFixed(1) + '"/></svg><div class="mid"><div class="big num" id="dial-big">' + big + '</div><div class="sm" id="dial-sm">' + sm + "</div></div></div>";
}
function factsHTML(h) {
  var st = C.habitStreak(state, h);
  return '<div class="facts"><div class="fact"><b class="num">' + st.n + "</b><small>Streak</small></div><div class=\"fact\"><b class=\"num\">" + C.habitBest(state, h) + "</b><small>Best</small></div><div class=\"fact\"><b class=\"num\">" + C.habitTotal(state, h) + "</b><small>Days total</small></div></div>";
}
function sheetBody(h) { return sheetBody0(h) + learnHTML(h) + jugHTML(h) + innovationHTML(h) + '<div class="sec" style="margin:20px 0 8px"><h2 style="font-size:18px">History</h2><p>Month and year</p></div>' + calendarHTML(h.id); }
function sheetBody0(h) {
  var d = today(), k = state.today, done = C.isDone(h, d, k), g = C.goalOf(h, d, k);
  if (h.kind === "duolingo") {
    var du = state.duo, cfgd = state.settings.duo || {}, ln = langName(h);
    var dmsg = du.busy ? "Checking with Duolingo…" : (du.err || du.msg || (done ? "Verified: you earned XP in " + ln + " today" + (((du.xp || {})[h.lang] || {})[k] ? " (+" + du.xp[h.lang][k] + " XP)" : "") + "." : "No XP in " + ln + " yet today."));
    return '<div class="status ' + (du.err ? "err" : (done ? "ok" : "")) + '" style="margin-top:16px">' + esc(dmsg) + "</div>" +
      (duoReady() ? '<div class="btnrow"><button type="button" class="btn" data-act="verify-duo"' + (du.busy ? " disabled" : "") + ">" + (du.busy ? "Checking…" : "Verify now") + "</button></div>"
        : '<p class="note">Connect Duolingo in Settings first.</p>') +
      '<div class="sec" style="margin:18px 0 8px"><h2 style="font-size:18px">Last 12 weeks</h2><p>' + (du.since ? "Tracking since " + esc(du.since) : "") + "</p></div><div class=\"panel\">" + habitCal(h, 12) + "</div>" +
      '<p class="note">Counts only XP earned in the ' + ln + " course. Chess, Math, Music and your other languages never count." + "</p>" + factsHTML(h);
  }
  if (h.kind === "timer" && autoOn(h) && autoRange(h, state.today)) {
    var asecs = liveSecs(h), atgt = g * 60;
    return dialHTML(Math.min(1, asecs / atgt), fmtClock(asecs), "of " + g + " min", done) + '<p class="note">Counted automatically from the clock: ' + esc(autoText(h)) + ". Nothing to start or stop. Change it in Settings.</p>" + factsHTML(h);
  }
  if (h.kind === "timer") {
    var running = !!runTimer(h.id), secs = liveSecs(h), target = g * 60;
    return dialHTML(Math.min(1, secs / target), fmtClock(secs), "of " + g + " min", done) +
      '<div class="btnrow"><button type="button" class="btn" data-act="timer-toggle" data-id="' + esc(h.id) + '">' + (running ? "Pause" : (secs > 0 ? "Resume" : "Start session")) + "</button></div>" +
      '<p class="note">' + (done ? "Done for today. You can keep going, extra time is kept." : "The practice counts the moment the timer reaches " + g + " min. Pausing saves the time so far. Up to two sessions can run at once.") + "</p>" + factsHTML(h);
  }
  if (h.kind === "pyq") {
    var pn = C.progressOf(h, d);
    return dialHTML(Math.min(1, pn / g), pn, "of " + g + " questions", done) +
      '<div class="btnrow"><button type="button" class="btn" data-act="goto-gate">Open today\'s questions</button></div>' +
      '<p class="note">Answer 10 CS and 10 EC official questions on the GATE tab. A question counts only after you answer it and it is checked against the official key.</p>' + factsHTML(h);
  }
  if (h.kind === "count") {
    var n = C.progressOf(h, d);
    return dialHTML(Math.min(1, n / g), n, "of " + g + " " + (h.unit || "done"), done) +
      '<div class="counter"><button type="button" class="btn sec2" data-act="bump" data-id="' + esc(h.id) + '" data-n="-1" aria-label="Remove one">−1</button><button type="button" class="btn" data-act="bump" data-id="' + esc(h.id) + '" data-n="1">+1</button><button type="button" class="btn sec2" data-act="bump" data-id="' + esc(h.id) + '" data-n="5">+5</button></div>' +
      '<p class="note">Log each ' + esc((h.unit || "item").replace(/s$/, "")) + " as you finish it. The practice counts at " + g + ".</p>" + factsHTML(h);
  }
  if (h.kind === "cube") {
    var tm = cubeTimes(h), best = tm.length ? Math.min.apply(null, tm) : null, ao5 = C.aoN(tm, 5);
    return '<div class="pad' + (cube.running ? " run" : "") + '" id="cube-pad" role="button" tabindex="0" aria-label="Cube timer. Press to start, press again to stop."><div><div class="big num" id="cube-time">' + (cube.running ? "0.00" : (tm.length ? fmtMs(tm[tm.length - 1]) : "0.00")) + '</div><div class="sm">' + (cube.running ? "Tap anywhere on this pad to stop" : "Tap to start, tap again to stop") + "</div></div></div>" +
      '<div class="chips" style="margin-top:12px"><b class="chip">Solves ' + tm.length + "/" + g + '</b><b class="chip">Best ' + (best ? fmtMs(best) : "–") + '</b><b class="chip">ao5 ' + (ao5 ? fmtMs(ao5) : "–") + "</b></div>" +
      cubeLadderHTML(h) + '<div class="solves">' + tm.slice(-12).map(function (x) { return '<b class="chip">' + fmtMs(x) + "</b>"; }).join("") + "</div>" +
      '<div class="btnrow"><button type="button" class="btn sec2" data-act="undo-solve" data-id="' + esc(h.id) + '"' + (tm.length ? "" : " disabled") + ">Remove last solve</button></div>" +
      '<p class="note">Each timed solve is logged. The practice counts at ' + g + " solves." + "</p>" + factsHTML(h) + cubeExtraHTML(h);
  }
  /* lichess */
  var l = d && d.lichess || C.emptyLichess(), li = state.lich, u = state.settings.lichess;
  var rows = ["bullet", "blitz", "rapid", "classical"].map(function (s) {
    var need = C.LICHESS_RULE[s], got = l[s] || 0;
    return '<div class="rule"><span>' + LI_LABEL[s] + '</span><span class="meter"><i style="width:' + Math.min(100, got / need * 100) + '%;background:' + (got >= need ? "var(--ok)" : "var(--great)") + '"></i></span><b>' + Math.min(got, need) + "/" + need + "</b></div>";
  }).join("");
  var h2 = "";
  if (!u) h2 += '<div class="field"><label for="li-user">Your Lichess username</label><div class="inline"><input id="li-user" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30" placeholder="your Lichess name"><button class="btn small" type="button" data-act="save-user-sheet">Connect</button></div></div>';
  else h2 += rows + '<div class="status ' + (li.err ? "err" : (done ? "ok" : "")) + '" id="li-status">' + esc(li.busy ? "Checking with Lichess…" : (li.err || li.msg || (done ? "Verified by Lichess." : "Waiting for wins on Lichess for " + u + "."))) + "</div>" +
    '<div class="btnrow"><button type="button" class="btn" data-act="verify"' + (li.busy ? " disabled" : "") + ">" + (li.busy ? "Checking…" : "Verify now") + "</button></div>";
  return h2 + '<p class="note">Counts only after Lichess confirms: ' + "2 bullet, 1 blitz, 1 rapid and 1 classical <b>rated</b> win today. Losses, casual games and variants do not count. The app also re-checks automatically." + "</p>" + factsHTML(h);
}
function sheetHTML() {
  var h = find(state.sheet); if (!h) return "";
  var st = C.habitStreak(state, h), done = C.isDone(h, today(), state.today);
  return '<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(h.name) + '"><div class="grab"></div>' +
    '<div class="sh-head"><span class="mono" style="--h:' + hue(h.name) + '" aria-hidden="true">' + esc(mono(h.name)) + "</span><h2>" + esc(h.name) + '</h2><button type="button" class="x" data-act="close" aria-label="Close">×</button></div>' +
    '<p class="sh-sub">' + (done ? "Completed today · " : "") + st.n + "-day streak</p>" + sheetBody(h) + "</div>";
}
function renderSheet() { $("sheet-root").innerHTML = state.sheet ? sheetHTML() : ""; bindCube(); }

function renderAll(keepFocus) {
  if (!state.ready) return;
  chainHTML();
  $("bar-date").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  $("bar-title").textContent = TAB_TITLES[state.tab];
  var typing = document.activeElement && /^(INPUT|SELECT)$/.test(document.activeElement.tagName);
  if (!(typing && keepFocus && state.tab === "settings")) {
    $("screen").innerHTML = state.tab === "today" ? todayHTML() : (state.tab === "gate" ? gateHTML() : (state.tab === "progress" ? progressHTML() : settingsHTML()));
  }
  if (state.sheet && !(cube.running)) renderSheet();
  Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) { var on = b.getAttribute("data-tab") === state.tab; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  pushNative();
}
function ready() {
  if (!state.settings.duoAdded && !state.habits.some(function (h) { return h.kind === "duolingo"; })) {
    DUO_PRACTICES.forEach(function (d) {
      var h = { id: C.slug(d.name), name: d.name, kind: d.kind, goal: 0, unit: "", lang: d.lang, active: true, order: state.habits.length };
      state.habits.push(h); persistHabit(h);
    });
    state.settings.duoAdded = true; persistSettings();
  }
  state.habits.forEach(function (h) { // earlier versions tracked PYQs with a plain counter
    if (h.id === "solve-gate-pyqs" && h.kind === "count") { h.kind = "pyq"; h.unit = "questions"; persistHabit(h); }
  });
  state.ready = true; renderAll(); resumeThings();
}

/* ---- live updates without rebuilding the DOM ---- */
function pqTick() {
  document.querySelectorAll("[data-pqb]").forEach(function (b) {
    var id = b.getAttribute("data-pqb"), w = pqWait(id), bar = document.querySelector('[data-pqbar="' + id + '"]');
    if (bar) bar.style.width = (w.st === "wait" ? Math.round((PQ_MIN - w.left) / PQ_MIN * 100) : 100) + "%";
    if (w.st === "late") { pqExpire(id); return; }
    b.textContent = w.st === "wait" ? "Check in " + w.left + " s" : "Check my answer"; b.classList.toggle("sec2", w.st !== "ok");
  });
  var eb = document.querySelector('[data-act="ex-submit"]');
  if (eb && state.exam && !state.exam.result) { var ex = state.exam, el = Math.floor((Date.now() - ex.startedAt) / 1000), need = ex.ids.length * PQ_MIN; eb.classList.toggle("sec2", el < need); eb.setAttribute("data-wait", el < need ? need - el : ""); }
}
function tick() {
  pqTick(); applyAuto();
  var k = dayKeyNow();
  if (k !== state.today) { pauseAll(true); state.today = k; renderAll(); return; }
  runTimers().slice().forEach(function (t) {
    var h = find(t.id); if (!h) return;
    var secs = liveSecs(h), g = C.goalOf(h, dayOf(t.key), t.key), target = g * 60;
    if (secs >= target) { pauseTimer(t.id); toast(h.name + " target reached"); return; }
    var req = document.querySelector('[data-req="' + t.id + '"]'); if (req) req.textContent = "Running · " + fmtClock(secs) + " of " + g + " min";
    var m = document.querySelector('[data-meter="' + t.id + '"]'); if (m) m.style.width = Math.round(secs / target * 100) + "%";
    if (state.sheet === t.id) {
      var big = $("dial-big"), arc = $("dial-arc");
      if (big) big.textContent = fmtClock(secs);
      if (arc) arc.setAttribute("stroke-dashoffset", (2 * Math.PI * 54 * (1 - secs / target)).toFixed(1));
    }
  });
}
function dayKeyNow() { return C.dayKey(new Date()); }

/* ---- cube pad ---- */
function bindCube() {
  initInsight();
  var pad = $("cube-pad"); if (!pad) return;
  var h = find(state.sheet);
  function loop() { var el = $("cube-time"); if (el && cube.running) { el.textContent = fmtMs(performance.now() - cube.start); cube.raf = requestAnimationFrame(loop); } }
  function stop() {
    var ms = performance.now() - cube.start;
    cube.running = false; cancelAnimationFrame(cube.raf);
    var lad = cubeLadder(h);
    if (ms < lad.floor * 1000) { toast("Under " + lad.floor + " seconds is locked for now. " + (lad.step ? "Do " + (CUBE_NEED - lad.have) + " more solves under " + lad.step + " seconds to unlock " + lad.next + "." : "") + " Not counted."); renderAll(); return; }
    if (ms > CUBE_MAX_MS) { toast("Over 20 minutes. The timer was left running, so this was not counted."); renderAll(); return; }
    recordSolve(h, ms); vibe(30); renderAll();
  }
  pad.addEventListener("pointerdown", function (e) { e.preventDefault(); if (cube.running) stop(); else { cube.armed = true; pad.classList.add("run"); } });
  pad.addEventListener("pointerup", function () {
    if (cube.armed && !cube.running) { cube.armed = false; cube.running = true; cube.start = performance.now(); vibe(10); var sm = pad.querySelector(".sm"); if (sm) sm.textContent = "Tap anywhere on this pad to stop"; loop(); }
  });
  pad.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (cube.running) stop(); else { cube.running = true; cube.start = performance.now(); pad.classList.add("run"); loop(); } } });
}

/* ================= events ================= */
function openSheet(id) { state.sheet = id; renderSheet(); var x = document.querySelector(".sheet .x"); if (x) x.focus(); }
function closeSheet() {
  if (cube.running) { cube.running = false; cancelAnimationFrame(cube.raf); toast("Solve discarded"); }
  cube.armed = false; state.sheet = null; renderSheet(); renderAll();
}
document.addEventListener("click", function (e) {
  var tab = e.target.closest("[data-tab]");
  if (tab) { state.tab = tab.getAttribute("data-tab"); renderAll(); window.scrollTo(0, 0); return; }
  var open = e.target.closest("[data-open]");
  if (open) { openSheet(open.getAttribute("data-open")); return; }
  var b = e.target.closest("[data-act]"); if (!b) return;
  var act = b.getAttribute("data-act"), id = b.getAttribute("data-id"), h = id ? find(id) : null;
  if (act === "close") closeSheet();
  else if (act === "timer-toggle" && h) { if (runTimer(id)) pauseTimer(id); else startTimer(h); }
  else if (act === "bump" && h) bump(h, +b.getAttribute("data-n"));
  else if (act === "undo-solve" && h) undoSolve(h);
  else if (act === "verify") verifyLichess(false);
  else if (act === "verify-duo") verifyDuolingo();
  else if (act === "save-duo") {
    var du = ($("duo-user").value || "").trim(), ur = ($("duo-url") ? $("duo-url").value : "").trim();
    if (!du) { toast("Enter your Duolingo username"); return; }
    if (NATIVE_DUO) { state.settings.duo = { user: du, url: "" }; persistSettings(); verifyDuolingo(); return; }
    if (!/^https:\/\/[^\s]+$/.test(ur)) { toast("The checker address must start with https://"); return; }
    state.settings.duo = { user: du, url: ur }; persistSettings(); verifyDuolingo();
  }
  else if (act === "welcomed") { state.settings.welcomed = true; persistSettings(); renderAll(); }
  else if (act === "save-user" || act === "save-user-sheet") {
    var v = ($(act === "save-user" ? "set-user" : "li-user").value || "").trim();
    if (!/^[A-Za-z0-9_-]{2,30}$/.test(v)) { toast("Enter your Lichess username"); return; }
    state.settings.lichess = v; persistSettings(); state.lich.err = ""; verifyLichess(true);
  }
  else if (act === "archive" && h) { h.archivedFrom = C.shift(state.today, 1); persistHabit(h); toast(h.name + " archives tomorrow"); renderAll(); }
  else if (act === "restore" && h) { delete h.archivedFrom; persistHabit(h); renderAll(); }
  else if (act === "add") addPractice();
  else if (act === "gate-paper") { state.gateTab = b.getAttribute("data-p"); renderAll(); }
  else if (act === "goto-gate") { closeSheet(); state.tab = "gate"; renderAll(); window.scrollTo(0, 0); }
  else if (act === "topic") {
    var gp = b.getAttribute("data-p"), gk = b.getAttribute("data-k"), gs = state.settings.gate || (state.settings.gate = { cs: {}, ec: {} });
    gs[gp] = gs[gp] || {}; if (gs[gp][gk]) delete gs[gp][gk]; else gs[gp][gk] = true;
    persistSettings(); pushNative(false); renderAll();
  }
  else if (act === "backup-copy") {
    var bt = backupText();
    try { navigator.clipboard.writeText(bt).then(function () { toast("Backup copied. Paste it somewhere safe."); }, function () { $("restore-text").value = bt; toast("Select the text and copy it"); }); }
    catch (e2) { $("restore-text").value = bt; toast("Select the text and copy it"); }
  }
  else if (act === "backup-restore") {
    var rt = ($("restore-text").value || "").trim();
    if (!rt) { toast("Paste your backup first"); return; }
    if (!state.restoreArm) { state.restoreArm = true; renderAll(); $("restore-text").value = rt; return; }
    var msg = restoreBackup(rt); state.restoreArm = false;
    if (msg) toast(msg); else toast("Backup restored");
    renderAll();
  }
  else if (act === "auto-edit" && h) { state.autoEdit = state.autoEdit === h.id ? null : h.id; renderAll(); }
  else if (act === "auto-off" && h) { delete h.auto; state.autoEdit = null; persistHabit(h); toast("Automatic time turned off for " + h.name); renderAll(); }
  else if (act === "auto-save" && h) {
    var dd = [].slice.call(document.querySelectorAll(".auto-day:checked")).map(function (x) { return +x.value; }), fr = $("auto-from").value, to = $("auto-to").value;
    if (!dd.length || !fr || !to || fr === to) { toast("Pick at least one day and two different times"); return; }
    h.auto = { days: dd, from: fr, to: to, since: state.today }; state.autoEdit = null; persistHabit(h); lastAuto = 0; applyAuto(true); toast(h.name + " is now counted automatically"); renderAll();
  }
  else if (act === "sim-play") { if (insSim) { if (insSim.running()) insSim.stop(); else insSim.play(); var pb = $("sim-play"); if (pb) pb.textContent = insSim.running() ? "Pause" : "Play"; } }
  else if (act === "sim-step") { if (insSim) { insSim.stop(); insSim.step(); } }
  else if (act === "sim-reset") { if (insSim) insSim.reset(); }
  else if (act === "ins-reveal") { var an = $("ins-ans"); if (an) an.hidden = !an.hidden; b.textContent = an && !an.hidden ? "Hide answer" : "Show answer"; }
  else if (act === "ins-next") { insOff++; renderSheet(); }
  else if (act === "ins-done") { insMap()[state.today] = curIns().id; persistSettings(); toast("Nice. One more algorithm understood"); renderSheet(); }
  else if (act === "idea-save") {
    var it = ($("idea-text").value || "").trim(); if (!it) { toast("Write the idea first"); return; }
    ideas().push({ k: state.today, t: it }); if (ideas().length > 300) ideas().shift(); persistSettings(); toast("Idea saved"); renderSheet();
  }
  else if (act === "idea-del") { ideas().splice(+b.getAttribute("data-i"), 1); persistSettings(); renderSheet(); }
  else if (act === "solved-filter") { state.solvedFilter = b.getAttribute("data-v"); renderAll(); }
  else if (act === "shorts-setup") { try { NATIVE.shortsSetup(); } catch (e) {} }
  else if (act === "rm-lang" && h) {
    if (CORE_LANGS[h.lang]) { toast("Chinese, Korean and Spanish can't be removed"); return; }
    if (state.rmLang !== id) { state.rmLang = id; setTimeout(function () { if (state.rmLang === id) { state.rmLang = ""; renderAll(); } }, 4000); renderAll(); return; }
    state.rmLang = ""; h.archivedFrom = state.today; persistHabit(h); toast(langName(h) + " removed"); pushNative(true); renderAll();
  }
  else if (act === "add-lang") {
    var sel = $("new-lang").value, code = sel, nm = LANG_CATALOG[sel];
    if (sel === "_other") { code = ($("new-lang-code").value || "").trim().toLowerCase(); nm = ($("new-lang-name").value || "").trim(); if (!/^[a-z]{2,3}$/.test(code) || !nm) { toast("Enter a 2 or 3 letter code and a name"); return; } }
    if (!code) return;
    var old = state.habits.filter(function (x) { return x.kind === "duolingo" && x.lang === code; })[0];
    if (old && old.archivedFrom && old.archivedFrom <= state.today) { delete old.archivedFrom; persistHabit(old); toast(nm + " added back"); pushNative(true); renderAll(); verifyDuolingo(); return; }
    if (duoLangs().indexOf(code) >= 0) { toast(nm + " is already added"); return; }
    var pname = nm + " on Duolingo", lid = C.slug(pname), hh = { id: lid, name: pname, kind: "duolingo", goal: 0, unit: "", lang: code, active: true, order: state.habits.length };
    if (find(lid)) { toast(nm + " is already added"); return; }
    LANG_CATALOG[code] = LANG_CATALOG[code] || nm; state.habits.push(hh); persistHabit(hh); toast(nm + " added"); pushNative(true); renderAll(); verifyDuolingo();
  }
  else if (act === "ex-start") startExam(b.getAttribute("data-p"), b.getAttribute("data-kind"), b.getAttribute("data-sub"));
  else if (act === "ex-pick") examPick(id, b.getAttribute("data-v"));
  else if (act === "ex-submit") examSubmit();
  else if (act === "ex-leave") { if (state.exam.leave) { state.exam = null; } else state.exam.leave = true; renderAll(); window.scrollTo(0, 0); }
  else if (act === "ex-close") { state.exam = null; renderAll(); window.scrollTo(0, 0); }
  else if (act === "cal-nav") {
    var sc = b.getAttribute("data-scope"), cs = calState(sc), dd = +b.getAttribute("data-d");
    if (cs.mode === "month") { cs.m += dd; if (cs.m < 1) { cs.m = 12; cs.y--; } if (cs.m > 12) { cs.m = 1; cs.y++; } } else cs.y += dd;
    renderAll(); renderSheet();
  }
  else if (act === "cal-mode") { calState(b.getAttribute("data-scope")).mode = b.getAttribute("data-m"); renderAll(); renderSheet(); }
  else if (act === "pq-pick") pyqPick(id, b.getAttribute("data-v"));
  else if (act === "pq-submit") pyqSubmit(id);
  else if (act === "pq-sub") { var pp = b.getAttribute("data-p"), uu = b.getAttribute("data-u"); state.pyqSub[pp] = state.pyqSub[pp] === uu ? "" : uu; renderAll(); }
  else if (act === "install" && installEvt) { installEvt.prompt(); installEvt = null; }
  else if (act === "add-time" && h) {
    var tv = ($("rt-" + id) || {}).value || "";
    if (!/^\d\d:\d\d$/.test(tv)) { toast("Pick a time first"); return; }
    var list = timesFor(h).slice(); if (list.indexOf(tv) < 0) list.push(tv);
    setTimes(h, list.sort()); renderAll();
  }
  else if (act === "rm-time" && h) { setTimes(h, timesFor(h).filter(function (x) { return x !== b.getAttribute("data-t"); })); renderAll(); }
  else if (act === "allow-notify" && NATIVE) { NATIVE.requestPermission(); setTimeout(function () { renderAll(); }, 1500); }
  else if (act === "test-notify" && NATIVE) { NATIVE.test(); toast("Test notification sent"); }
});
document.addEventListener("input", function (e) { var n = e.target.getAttribute && e.target.getAttribute("data-pq-n"); if (n) state.pyqDraft[n] = e.target.value; var x = e.target.getAttribute && e.target.getAttribute("data-ex-n"); if (x && state.exam) state.exam.ans[x] = e.target.value; });
document.addEventListener("change", function (e) {
  if (e.target.id === "summary-time") { state.settings.summaryAt = /^\d\d:\d\d$/.test(e.target.value) ? e.target.value : ""; persistSettings(); pushNative(true); toast(state.settings.summaryAt ? "Daily check set for " + state.settings.summaryAt : "Daily check turned off"); return; }
  var g = e.target.getAttribute && e.target.getAttribute("data-goal"); if (!g) return;
  var h = find(g), v = Math.max(1, Math.min(999, Math.round(+e.target.value || 0)));
  if (!h || !v) return;
  if (h.kind === "timer" && overPlan(h, v)) { renderAll(); return; }
  h.pending = { goal: v, from: C.shift(state.today, 1) }; persistHabit(h); toast("New target starts tomorrow"); renderAll();
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state.sheet) closeSheet(); });
document.addEventListener("toggle", function (e) { var k = e.target && e.target.getAttribute && e.target.getAttribute("data-sub"); if (k) { var was = !!state.openSub[k]; state.openSub[k] = e.target.open; if (/^pq-/.test(k) && was !== e.target.open) { var qid = k.slice(3); if (e.target.open) { Object.keys(state.pqOpenAt).forEach(function (o) { if (o !== qid) { delete state.pqOpenAt[o]; delete state.pyqDraft[o]; state.openSub["pq-" + o] = false; toast("Only one question at a time. The other was closed."); } }); state.pqOpenAt[qid] = Date.now(); } else { delete state.pqOpenAt[qid]; delete state.pyqDraft[qid]; } renderAll(); } } }, true);
function addPractice() {
  var name = ($("new-name").value || "").trim(), kind = $("new-kind").value, goal = Math.max(1, Math.min(999, Math.round(+$("new-goal").value || 30)));
  if (!name) { toast("Give the practice a name"); return; }
  if (kind === "timer" && overPlan(null, goal)) return;
  var id = C.slug(name), n = 2; while (find(id)) id = C.slug(name) + "-" + (n++);
  var h = { id: id, name: name, kind: kind, goal: kind === "lichess" ? 0 : goal, unit: kind === "cube" ? "solves" : (kind === "count" ? "items" : ""), active: true, order: state.habits.length };
  state.habits.push(h); persistHabit(h); toast(name + " added"); renderAll();
}
window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; if (state.tab === "settings") renderAll(); });
document.addEventListener("visibilitychange", function () { if (!document.hidden) { tick(); autoVerify(); } });

/* ================= reminders (delivered by the Android app) ================= */
function remMap() { return state.settings.reminders || (state.settings.reminders = {}); }
function timesFor(h) { var m = state.settings.reminders; return (m && m[h.id] !== undefined) ? m[h.id] : (REMINDER_DEFAULTS[h.id] || []); }
function setTimes(h, list) { remMap()[h.id] = list; persistSettings(); pushNative(true); }
function summaryAt() { return state.settings.summaryAt === undefined ? "22:00" : state.settings.summaryAt; }
function noteLine(h) {
  var g = C.effectiveGoal(h, state.today);
  if (h.kind === "lichess") return "Win 2 bullet, 1 blitz, 1 rapid and 1 classical (rated)";
  if (h.kind === "duolingo") return "Earn XP in " + langName(h) + " on Duolingo";
  if (h.kind === "pyq") return "Solve today's GATE PYQs";
  if (h.id === "read-a-book") return "Read " + g + " min: Atomic Habits or Zero to One";
  if (h.id === "research") return "Innovation time: start your " + g + " min timer";
  if (h.kind === "timer") return "Start your " + g + " min timer";
  if (h.kind === "cube") return "Time " + g + " solves";
  return "Log " + g + " " + (h.unit || "items");
}
/* one new thing to learn per practice, a different one each day */
function gateTips(track) { // what the plan holds on each of the next 30 days
  var out = [];
  for (var i = 0; i < 30; i++) {
    var p = gatePlan(track, C.shift(state.today, i)), txt = "Revise your weakest subject and test yourself";
    if (p.phase === "learn" && p.today) {
      var t = p.today, tl = topicsOf(track, t.sub), names = t.study.map(function (j) { return tl[j]; });
      txt = subjName(track, t.sub) + ": " + (names.length ? names.join("; ") : "test yourself with the subject exam");
    } else if (p.phase === "final" && p.final) txt = "Final fortnight: revise " + subjName(track, p.final.sub) + " and take a test";
    else if (p.phase === "done") txt = "";
    out.push(txt);
  }
  return out;
}
function learnTips(h) {
  var GD = self.GateData, out = [];
  if (h.id === "gate-cs-preparation" || h.id === "gate-ec-preparation") return gateTips(h.id === "gate-cs-preparation" ? "cs" : "ec");
  if (h.kind === "pyq") {
    var seen = {}, list = [];
    ["cs", "ec"].forEach(function (t) { Object.keys(PQ.subjects(t)).forEach(function (u) { var n = subjName(t, u) + " (" + t.toUpperCase() + ")"; if (!seen[n]) { seen[n] = 1; list.push("Revise " + n + ", then do its 5 practice questions"); } }); });
    return list;
  }
  if (h.id === "juggling") { var jd = []; LN.JUGGLE.forEach(function (s) { s.drills.forEach(function (x) { jd.push(s.name + ": " + x); }); }); return jd.concat(self.Tips ? self.Tips.forHabit(h) : []); }
  return self.Tips ? self.Tips.forHabit(h) : [];
}
function learnToday(h) {
  var list = learnTips(h); if (!list.length) return "";
  if (h.id === "gate-cs-preparation" || h.id === "gate-ec-preparation") return list[0];
  return list[C.keyNum(state.today) % list.length];
}
function learnHTML(h) {
  var t = learnToday(h);
  return t ? '<div class="panel" style="margin-top:16px"><div class="eyebrow">Learn today</div><p style="margin:6px 0 0">' + esc(t) + "</p></div>" : "";
}
var pushT = 0;
function pushNative(now) {
  if (!NATIVE || !state.ready) return;
  clearTimeout(pushT);
  pushT = setTimeout(function () {
    try {
      var d = today(), act = activeHabits();
      NATIVE.setSchedule(JSON.stringify({
        summary: summaryAt(),
        all: act.map(function (h) { return { id: h.id, name: h.name, kind: h.kind, lang: h.lang || "" }; }),
        items: act.map(function (h) { return { id: h.id, name: h.name, kind: h.kind, lang: h.lang || "", line: noteLine(h), tips: learnTips(h).map(function (x) { return x ? "Learn today: " + x : ""; }), aligned: /^gate-(cs|ec)-preparation$/.test(h.id) ? LN.dn(state.today) : 0, times: timesFor(h) }; }).filter(function (i) { return i.times.length; })
      }));
      NATIVE.sync(JSON.stringify({
        today: state.today, lichess: state.settings.lichess || "",
        goals: act.map(function (h) { return { n: h.name, d: C.isDone(h, d, state.today) }; }),
        lines: ["cs", "ec"].map(function (t) { var p = gatePlan(t), s = p.phase === "learn" && p.today ? p.today.sub : (p.phase === "final" && p.final ? p.final.sub : ""); return "GATE " + t.toUpperCase() + ": " + Math.max(0, p.daysLeft) + " days left" + (s ? " · today " + subjName(t, s) : ""); }),
        done: act.filter(function (h) { return C.isDone(h, d, state.today); }).map(function (h) { return h.id; })
      }));
    } catch (e) {}
  }, now ? 0 : 300);
}
function remindersHTML() {
  if (!NATIVE) return ""; // the web version has no notifications
  var on = NATIVE ? NATIVE.canNotify() : false;
  var h = '<div class="sec"><h2>Reminders</h2><p>' + (NATIVE ? (on ? "Notifications on" : "Notifications off") : "Android app only") + "</p></div>";
  if (!NATIVE) return h + '<div class="group"><p class="help" style="padding-top:14px">Reminder notifications are sent by the Android app. A reminder is skipped when that practice is already done, and Lichess is checked in the background first.</p></div>';
  h += '<div class="group">';
  if (!on) h += '<div class="field"><button class="btn" type="button" data-act="allow-notify">Allow notifications</button></div>';
  h += '<p class="help" style="padding-top:12px">Each time below sends a reminder <b>only if that practice is not done yet</b>. Chess reminders stop by themselves once Lichess confirms your wins.</p>';
  activeHabits().forEach(function (p) {
    var chips = timesFor(p).map(function (t) { return '<button type="button" class="chip" data-act="rm-time" data-id="' + esc(p.id) + '" data-t="' + t + '" aria-label="Remove ' + t + '">' + t + " ×</button>"; }).join("") || '<b class="chip">No reminders</b>';
    h += '<div class="row" style="align-items:flex-start"><div class="l"><b>' + esc(p.name) + '</b><div class="chips">' + chips + '</div></div><div class="inline" style="width:auto"><input type="time" id="rt-' + esc(p.id) + '" aria-label="New reminder time for ' + esc(p.name) + '"><button class="btn sec2 small" type="button" data-act="add-time" data-id="' + esc(p.id) + '">Add</button></div></div>';
  });
  h += '<div class="row"><div class="l"><b>Daily streak check</b><small>Lists what is still unfinished. Clear the time to turn it off.</small></div><input type="time" id="summary-time" value="' + esc(summaryAt()) + '" aria-label="Daily streak check time"></div>';
  h += '<div class="field"><button class="btn sec2" type="button" data-act="test-notify">Send a test notification</button></div></div>';
  return h;
}

// Android back button: close the sheet, then go back to Today, then let the app exit.
self.onNativeBack = function () {
  if (state.sheet) { closeSheet(); return true; }
  if (state.tab !== "today") { state.tab = "today"; renderAll(); return true; }
  return false;
};

/* ================= boot ================= */
function autoVerify() {
  if (state.ready && duoReady() && (NATIVE_DUO || state.mode !== "db") && !state.duo.busy && Date.now() - state.duo.at > 300000) verifyDuolingo();
  if (state.ready && state.settings.lichess && state.mode !== "db" && !state.lich.busy && Date.now() - state.lich.at > 120000) verifyLichess(false);
}
/* one-time: solves under 45 s were logged before the speed ladder locked them; they must not count as top solves */
function cleanCube() {
  if (state.settings.cubeClean45) return;
  state.settings.cubeClean45 = 1; persistSettings();
  state.habits.filter(function (h) { return h.kind === "cube"; }).forEach(function (h) {
    var all = cubeAll(h), ok = all.filter(function (x) { return x.ms >= 45000 && x.ms < 60000; }).length;
    if (ok >= CUBE_NEED) return; // the ladder was legitimately unlocked
    Object.keys(state.days).forEach(function (k) {
      var d = state.days[k], a = d && d.logs && d.logs[h.id]; if (!a) return;
      var keep = a.filter(function (ms) { return ms >= 45000; });
      if (keep.length !== a.length) { d.logs[h.id] = keep; d.progress[h.id] = keep.length; commitDay(k); }
    });
  });
}
function resumeThings() {
  cleanCube(); applyAuto(true);
  if (runTimers().length) keepAwake(true);
  if (state.settings.lichess && state.mode !== "db") verifyLichess(false);
  if (duoReady() && (NATIVE_DUO || state.mode !== "db")) verifyDuolingo();
}
setInterval(tick, 1000);
setInterval(autoVerify, 60000);
if (!NATIVE && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) { try { navigator.serviceWorker.register("sw.js").catch(noop); } catch (e) {} }
startDb();
})();
