/* Daily graded question sets built from the official papers and answer keys in pyqbank.js. */
(function (root) {
  "use strict";
  var BANK = root.PyqBank || [];
  var SUB_FALLBACK = { ga: "General Aptitude" };

  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var s = seed || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function shuffle(list, rand) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function byId(id) { for (var i = 0; i < BANK.length; i++) if (BANK[i].id === id) return BANK[i]; return null; }
  function pool(track, sub) { return BANK.filter(function (q) { return q.t === track && (sub ? q.u === sub : q.u !== "ga"); }); }

  /* 10 questions for one paper on one day: 5 select-all (MSQ), 4 single answer (MCQ), 1 numerical (NAT).
     Questions you have not attempted on an earlier day come first. */
  function dailySet(track, dateKey, seen) {
    var rand = rng(hash("daily|" + track + "|" + dateKey)), all = pool(track);
    var fresh = all.filter(function (q) { return !seen[q.id]; }), used = {}, out = [];
    function take(list, type, n) {
      shuffle(list.filter(function (q) { return q.k === type && !used[q.id]; }), rand).slice(0, n).forEach(function (q) { used[q.id] = 1; out.push(q); });
    }
    take(fresh, "MSQ", 5); take(fresh, "MCQ", 4); take(fresh, "NAT", 1);
    if (out.length < 10) shuffle(fresh.filter(function (q) { return !used[q.id]; }), rand).slice(0, 10 - out.length).forEach(function (q) { used[q.id] = 1; out.push(q); });
    if (out.length < 10) shuffle(all.filter(function (q) { return !used[q.id]; }), rand).slice(0, 10 - out.length).forEach(function (q) { used[q.id] = 1; out.push(q); });
    return out;
  }


  /* Structured day: 7 questions from today's subject (unseen first, mixed types) and 3 revision questions
     from the subjects you studied before it (rotating daily). Returns {focus:[...], rev:[...]}. */
  function planSet(track, dateKey, seen, focusSub, revSubs) {
    var rand = rng(hash("plan|" + track + "|" + focusSub + "|" + dateKey)), used = {};
    function pick(sub, n) {
      var all = pool(track, sub), fresh = shuffle(all.filter(function (q) { return !seen[q.id] && !used[q.id]; }), rand), old = shuffle(all.filter(function (q) { return seen[q.id] && !used[q.id]; }), rand), out = [];
      var types = ["MSQ", "MCQ", "NAT"];
      // spread the question types where the subject has them
      types.forEach(function (t) { var f = fresh.filter(function (q) { return q.k === t && !used[q.id]; })[0]; if (f && out.length < n) { used[f.id] = 1; out.push(f); } });
      fresh.concat(old).forEach(function (q) { if (out.length < n && !used[q.id]) { used[q.id] = 1; out.push(q); } });
      return out;
    }
    var focus = pick(focusSub, 7), rev = [], day = Math.floor(Date.parse(dateKey + "T00:00:00Z") / 864e5), subs = (revSubs || []).filter(function (s) { return pool(track, s).length; });
    for (var i = 0; i < subs.length && rev.length < 3; i++) rev = rev.concat(pick(subs[(day + i) % subs.length], 1));
    if (subs.length && rev.length < 3) rev = rev.concat(pick(subs[day % subs.length], 3 - rev.length));
    if (focus.length + rev.length < 10) focus = focus.concat(pick(focusSub, 10 - focus.length - rev.length));
    return { focus: focus, rev: rev };
  }

  /* 5 questions of one subject, unattempted ones first. */
  function subjectSet(track, sub, dateKey, seen) {
    var rand = rng(hash("sub|" + track + "|" + sub + "|" + dateKey)), all = pool(track, sub);
    var fresh = shuffle(all.filter(function (q) { return !seen[q.id]; }), rand), old = shuffle(all.filter(function (q) { return seen[q.id]; }), rand);
    return fresh.concat(old).slice(0, 5);
  }

  /* n questions for a test. sub = subject id, or "" for a mix across every subject. Different on every attempt. */
  function examSet(track, sub, n, seed) {
    var rand = rng(hash("exam|" + track + "|" + sub + "|" + seed));
    if (sub) return shuffle(pool(track, sub), rand).slice(0, n);
    var by = {}, ids = [];
    pool(track, null).forEach(function (q) { (by[q.u] = by[q.u] || []).push(q); });
    Object.keys(by).forEach(function (u) { by[u] = shuffle(by[u], rand); });
    var out = [], i = 0, keys = Object.keys(by).sort();
    while (out.length < n && keys.some(function (u) { return by[u].length > i; })) {
      keys.forEach(function (u) { if (out.length < n && by[u][i]) out.push(by[u][i]); });
      i++;
    }
    return shuffle(out, rand);
  }

  function subjects(track) {
    var count = {};
    pool(track, null).forEach(function (q) { count[q.u] = (count[q.u] || 0) + 1; });
    return count;
  }

  /* answer: "B" for MCQ, ["A","C"] for MSQ, a number or numeric text for NAT */
  function gradeOne(q, key, answer) {
    if (q.k === "MCQ") return String(answer) === key[0];
    if (q.k === "MSQ") {
      var a = (Array.isArray(answer) ? answer : []).slice().sort().join(";");
      return a.length > 0 && a === key.slice().sort().join(";");
    }
    var v = parseFloat(String(answer).replace(",", "."));
    if (!isFinite(v)) return false;
    return v >= key[0] - 1e-9 && v <= key[1] + 1e-9;
  }
  /* some official keys accept more than one answer */
  function grade(q, answer) {
    if (!q) return false;
    var keys = [q.a].concat(q.o || []);
    for (var i = 0; i < keys.length; i++) if (gradeOne(q, keys[i], answer)) return true;
    return false;
  }
  function keyOne(q, key) {
    if (q.k === "NAT") return key[0] === key[1] ? String(key[0]) : key[0] + " to " + key[1];
    return key.join(", ");
  }
  function keyText(q) { return [q.a].concat(q.o || []).map(function (k) { return keyOne(q, k); }).join(" or "); }
  function hasAnswer(q, answer) {
    if (q.k === "MCQ") return /^[A-D]$/.test(answer || "");
    if (q.k === "MSQ") return Array.isArray(answer) && answer.length > 0;
    return isFinite(parseFloat(String(answer == null ? "" : answer).replace(",", ".")));
  }

  function years(track) {
    var seen = {}, out = [];
    pool(track, null).forEach(function (q) { if (!seen[q.y]) { seen[q.y] = 1; out.push(q.y); } });
    return out.sort().join(", ");
  }
  var api = { years: years, examSet: examSet, BANK: BANK, byId: byId, dailySet: dailySet, planSet: planSet, subjectSet: subjectSet, subjects: subjects, grade: grade, keyText: keyText, hasAnswer: hasAnswer, SUB_FALLBACK: SUB_FALLBACK };
  root.Pyq = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
