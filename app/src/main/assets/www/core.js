/* Pure logic: dates, ratings, Lichess verification, streaks. No DOM, no network. */
(function (root) {
  "use strict";

  var TIERS = [
    { k: "warm", name: "Warming up", min: 0 },
    { k: "good", name: "Good", min: 0.4 },
    { k: "great", name: "Great", min: 0.7 },
    { k: "best", name: "Best", min: 0.9 },
    { k: "outstanding", name: "Outstanding", min: 1 }
  ];
  var GOOD = 0.4;
  var LICHESS_RULE = { bullet: 2, blitz: 1, rapid: 1, classical: 1 };
  var MILESTONES = [3, 7, 14, 30, 60, 100, 200, 365, 500, 1000];

  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function dayKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function keyToDate(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function keyNum(k) { var p = k.split("-"); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function shift(k, n) { var d = keyToDate(k); d.setDate(d.getDate() + n); return dayKey(d); }
  function dayBounds(k) {
    var d = keyToDate(k);
    return { since: d.getTime(), until: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() };
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "practice"; }

  /* ---------- Lichess ---------- */
  function emptyLichess() { return { bullet: 0, blitz: 0, rapid: 0, classical: 0, ids: [], checkedAt: 0 }; }

  // Count rated, standard-variant wins by this user, per speed, for one local calendar day.
  function tallyLichess(games, username, key) {
    var b = dayBounds(key), u = String(username || "").toLowerCase(), t = emptyLichess();
    (games || []).forEach(function (g) {
      if (!g || g.rated !== true || g.variant !== "standard") return;
      var at = g.lastMoveAt || g.createdAt;
      if (!(at >= b.since && at < b.until)) return;
      var w = g.winner;
      if (w !== "white" && w !== "black") return;
      var p = g.players && g.players[w], user = p && p.user;
      if (!user) return;
      var id = String(user.id || "").toLowerCase(), nm = String(user.name || "").toLowerCase();
      if (id !== u && nm !== u) return;
      if (!Object.prototype.hasOwnProperty.call(LICHESS_RULE, g.speed)) return;
      t[g.speed]++;
      t.ids.push(g.id);
    });
    return t;
  }
  function lichessDone(l) {
    if (!l) return false;
    for (var s in LICHESS_RULE) { if ((l[s] || 0) < LICHESS_RULE[s]) return false; }
    return true;
  }
  function lichessFraction(l) {
    var got = 0, need = 0;
    for (var s in LICHESS_RULE) { need += LICHESS_RULE[s]; got += Math.min(l ? (l[s] || 0) : 0, LICHESS_RULE[s]); }
    return got / need;
  }

  /* ---------- practices and days ---------- */
  function effectiveGoal(h, key) { return (h.pending && key >= h.pending.from) ? h.pending.goal : h.goal; }
  function goalOf(h, day, key) { return (day && day.goals && day.goals[h.id] != null) ? day.goals[h.id] : effectiveGoal(h, key); }
  function targetUnits(h, goal) { return h.kind === "timer" ? goal * 60 : goal; } // timers store seconds
  function progressOf(h, day) { return (day && day.progress && day.progress[h.id]) || 0; }
  function activeOn(h, key) { return !(h.archivedFrom && key >= h.archivedFrom); }
  function isDone(h, day, key) {
    if (!day) return false;
    if (h.kind === "lichess") return lichessDone(day.lichess);
    if (h.kind === "duolingo") return !!(day.duo && day.duo[h.lang]);
    var g = goalOf(h, day, key);
    return g > 0 && progressOf(h, day) >= targetUnits(h, g);
  }
  function fractionOf(h, day, key, liveExtraUnits) {
    if (!day) day = null;
    if (h.kind === "lichess") return lichessFraction(day && day.lichess);
    if (h.kind === "duolingo") return day && day.duo && day.duo[h.lang] ? 1 : 0;
    var g = goalOf(h, day, key), t = targetUnits(h, g);
    if (!(t > 0)) return 0;
    return Math.min(1, (progressOf(h, day) + (liveExtraUnits || 0)) / t);
  }

  // S = { habits, days, today }
  /* All Duolingo languages count as ONE practice (like Lichess): done when every language has XP that day. */
  function duoOn(S, key) { return S.habits.filter(function (h) { return h.kind === "duolingo" && activeOn(h, key); }); }
  function duoDoneAll(S, key) { var l = duoOn(S, key); return l.length > 0 && l.every(function (h) { return isDone(h, S.days[key], key); }); }
  function dayStats(S, key) {
    var day = S.days[key], nd = duoOn(S, key).length;
    var non = S.habits.filter(function (h) { return h.kind !== "duolingo"; });
    if (key === S.today) {
      var act = non.filter(function (h) { return activeOn(h, key); });
      return { done: act.filter(function (h) { return isDone(h, day, key); }).length + (duoDoneAll(S, key) ? 1 : 0), total: act.length + (nd ? 1 : 0) };
    }
    var dn = non.filter(function (h) { return isDone(h, day, key); }).length + (duoDoneAll(S, key) ? 1 : 0);
    var total = day && day.total ? Math.max(dn, day.total - Math.max(0, nd - 1)) : dn;
    return { done: dn, total: total };
  }
  function ratioFor(S, key) { var s = dayStats(S, key); return s.total ? s.done / s.total : 0; }
  function tierIndex(r) {
    var i = 0;
    for (var j = 1; j < TIERS.length; j++) { if (r >= TIERS[j].min - 1e-9) i = j; }
    return i;
  }
  function tierOf(r) { return TIERS[tierIndex(r)]; }

  /* ---------- streaks ---------- */
  function runEndingAt(test, key) { var n = 0, k = key; while (n < 5000 && test(k)) { n++; k = shift(k, -1); } return n; }
  function streakFor(test, today) {
    var t = runEndingAt(test, today);
    if (t > 0) return { n: t, doneToday: true };
    return { n: runEndingAt(test, shift(today, -1)), doneToday: false };
  }
  function duoStreak(S) { return streakFor(function (k) { return duoDoneAll(S, k); }, S.today); }
  function habitStreak(S, h) { return streakFor(function (k) { return isDone(h, S.days[k], k); }, S.today); }
  function overallStreak(S) { return streakFor(function (k) { return ratioFor(S, k) >= GOOD - 1e-9; }, S.today); }
  function bestRun(nums) {
    nums.sort(function (a, b) { return a - b; });
    var best = 0, run = 0, prev = null;
    nums.forEach(function (n) { run = (prev !== null && n === prev + 1) ? run + 1 : 1; prev = n; if (run > best) best = run; });
    return best;
  }
  function habitBest(S, h) {
    var nums = [];
    Object.keys(S.days).forEach(function (k) { if (isDone(h, S.days[k], k)) nums.push(keyNum(k)); });
    return bestRun(nums);
  }
  function habitTotal(S, h) {
    var c = 0;
    Object.keys(S.days).forEach(function (k) { if (isDone(h, S.days[k], k)) c++; });
    return c;
  }
  function overallBest(S) {
    var nums = [];
    Object.keys(S.days).forEach(function (k) { if (ratioFor(S, k) >= GOOD - 1e-9) nums.push(keyNum(k)); });
    return bestRun(nums);
  }
  function goodDays(S) {
    return Object.keys(S.days).filter(function (k) { return ratioFor(S, k) >= GOOD - 1e-9; }).length;
  }
  function nextMilestone(n) { for (var i = 0; i < MILESTONES.length; i++) { if (MILESTONES[i] > n) return MILESTONES[i]; } return null; }

  /* ---------- cube stats ---------- */
  function mean(a) { var s = 0; a.forEach(function (x) { s += x; }); return s / a.length; }
  function aoN(times, n) {
    if (times.length < n) return null;
    var w = times.slice(-n).slice().sort(function (a, b) { return a - b; });
    return mean(w.slice(1, -1));
  }

  var Core = {
    TIERS: TIERS, GOOD: GOOD, LICHESS_RULE: LICHESS_RULE, MILESTONES: MILESTONES,
    pad: pad, dayKey: dayKey, keyToDate: keyToDate, keyNum: keyNum, shift: shift, dayBounds: dayBounds, slug: slug,
    emptyLichess: emptyLichess, tallyLichess: tallyLichess, lichessDone: lichessDone, lichessFraction: lichessFraction,
    effectiveGoal: effectiveGoal, goalOf: goalOf, targetUnits: targetUnits, progressOf: progressOf, activeOn: activeOn,
    isDone: isDone, fractionOf: fractionOf, dayStats: dayStats, ratioFor: ratioFor, tierIndex: tierIndex, tierOf: tierOf,
    habitStreak: habitStreak, overallStreak: overallStreak, duoOn: duoOn, duoDoneAll: duoDoneAll, duoStreak: duoStreak, habitBest: habitBest, habitTotal: habitTotal,
    overallBest: overallBest, goodDays: goodDays, nextMilestone: nextMilestone, aoN: aoN, mean: mean
  };
  if (typeof module !== "undefined" && module.exports) module.exports = Core;
  else root.Core = Core;
})(typeof self !== "undefined" ? self : this);
