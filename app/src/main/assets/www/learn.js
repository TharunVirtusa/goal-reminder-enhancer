/* GATE study plan: exam dates, subject order, a day-by-day schedule, and the questions that make you understand each subject. */
(function (root) {
  "use strict";
  var EXAM = { cs: "2027-02-06", ec: "2027-02-13" };
  var FINAL_DAYS = 14; // the last two weeks are for revision and full mock tests
  var PASS = 0.7;
  var ORDER = { cs: ["m", "dl", "co", "pd", "al", "toc", "cd", "os", "db", "cn"], ec: ["m", "nss", "ed", "ac", "dc", "cs", "cm", "em"] };
  // Relative time a subject needs. CS is already well known, so its subjects are mostly check and fill the gaps.
  var WEIGHT = { cs: { m: 1, dl: .6, co: 1, pd: 1, al: 1.2, toc: 1, cd: .8, os: 1, db: 1, cn: 1 }, ec: { m: .8, nss: 1.6, ed: 1.3, ac: 1.4, dc: .6, cs: 1.2, cm: 1.3, em: 1.2 } };
  var INFO = {
    cs: {
      m: { big: ["Why must a connected graph with n vertices and n-1 edges be a tree? Prove it.", "What does an eigenvalue say about what a matrix does to space?", "Derive inclusion and exclusion for three events instead of memorising it."] },
      dl: { big: ["Why can every Boolean function be built from NAND gates alone? Build XOR from NAND.", "Why does a flip-flop need a clock edge instead of a level? Trace what goes wrong with a level.", "How does two's complement make subtraction the same operation as addition?"] },
      co: { big: ["Why does a cache work at all? Explain locality with a loop.", "What causes each kind of pipeline hazard, and how does forwarding fix it?", "Why is virtual memory a kind of cache?"] },
      pd: { big: ["Trace a recursive call by hand and show where each local variable lives.", "Why is a pointer to a local variable dangerous after the function returns?", "Why is search in a balanced binary tree O(log n) but O(n) in a skewed one?"] },
      al: { big: ["Draw the recursion tree for T(n) = 2T(n/2) + n and see why it is n log n.", "When does a greedy choice give the optimum? Find one problem where it fails.", "Why is dynamic programming recursion with memory? Convert Fibonacci."] },
      toc: { big: ["Why can a DFA not count? Prove a^n b^n is not regular with the pumping lemma.", "Walk through the halting problem argument in your own words.", "A PDA is a finite automaton plus a stack. Why does that add power, and what is still missing?"] },
      cd: { big: ["Why is lexing separate from parsing? What would break if they were merged?", "How does an LR parser decide between shift and reduce?", "Why do compilers convert to three-address code before optimising?"] },
      os: { big: ["Show the exact interleaving that corrupts a shared counter without a lock.", "Name the four conditions for deadlock and which one each prevention method breaks.", "Why does thrashing start when the working set no longer fits in memory?"] },
      db: { big: ["How does a functional dependency cause redundancy, and how does normalisation remove it?", "What does serialisable mean, and why does two-phase locking guarantee it?", "Why does a B+ tree stay only three or four levels deep for millions of rows?"] },
      cn: { big: ["Describe step by step what happens from typing a URL to seeing the page.", "Why does TCP slow down when it sees loss? Explain congestion control.", "Why do routers use the longest matching prefix?"] }
    },
    ec: {
      m: { needs: "Everything else uses this, so it comes first.", big: ["What does the curl of a field measure physically?", "Why do complex numbers make AC analysis easy?", "What does an eigenvector mean for a physical system, not only for a matrix?"] },
      nss: { needs: "Needs complex numbers, differential equations and Laplace transforms from Engineering Mathematics.", big: ["Why is the output of an LTI system the convolution of the input with the impulse response?", "What does the Laplace variable s really represent, and how does it relate to frequency?", "Show with a cosine why sampling below twice the highest frequency causes aliasing."] },
      ed: { needs: "Needs basic electrostatics and an idea of semiconductors. Do this before analog circuits.", big: ["Why does a P-N junction form a depletion region even with no voltage applied?", "How does a MOSFET channel form, and why does it saturate?", "Follow the carriers inside a BJT and see why a small base current controls a large collector current."] },
      ac: { needs: "Needs network analysis and how the devices behave.", big: ["Why does negative feedback trade gain for stability and bandwidth?", "Why does the virtual short follow from the very high gain of an op-amp?", "Why does a common-source amplifier invert the signal?"] },
      dc: { needs: "You know most of this from digital logic. Focus on timing, circuits and converters.", big: ["How can any combinational circuit be built from multiplexers?", "What limits the clock speed of a synchronous circuit: setup, hold and propagation delay?", "How does the resolution of an ADC set its quantisation noise?"] },
      cs: { needs: "Needs Laplace transforms, poles and zeros from Networks, Signals and Systems.", big: ["Why does the sign of the real part of every pole decide stability?", "What does a Bode plot show that the transfer function hides?", "How does adding a zero change the root locus?"] },
      cm: { needs: "Needs probability, random processes and Fourier analysis.", big: ["Why does FM trade bandwidth for better noise performance?", "What does Shannon's capacity say you can never beat?", "Why does a matched filter maximise the signal to noise ratio?"] },
      em: { needs: "Needs vector calculus. Learn Maxwell's equations as one story, not four formulas.", big: ["How does a changing magnetic field create an electric field, and how do Maxwell's equations then give a wave?", "Why does a mismatched transmission line reflect, and how does a stub fix it?", "Why does a metal shield block fields? Use skin depth."] }
    }
  };
  var ROUTINE = ["Understand: explain it in your own words without notes, and say what problem it solves.", "Derive: re-derive the key result or trace one worked example by hand.", "Apply: solve 3 official questions on it, then read the key and find why each wrong option is wrong.", "Connect: name one place it appears in another subject or in a real device."];


  var SESSION = [["Recall", 10, "Close the notes. Write what you remember of yesterday's topic and of one earlier subject."], ["Learn", 35, "Study today's topic from your book or lectures. Stop at every definition and say it aloud."], ["Derive or work an example", 15, "Re-derive the key result or trace one worked example by hand."], ["Questions", 20, "Solve official questions on the topic, then read the key and find why each wrong option is wrong."], ["Notes and formulae", 10, "Write today's formulae and one connection to another subject in your own words."]];
  var JUGGLE = [
    { name: "1. One ball", days: 3, drills: ["Toss one ball from hand to hand in an arc to eye height. Keep the arc steady. 50 throws.", "Throw to the same spot each time. Do not chase the ball with your hands. 50 throws."] },
    { name: "2. Two balls", days: 7, drills: ["Hold a ball in each hand. Throw the right ball; when it peaks, throw the left. Catch both. 30 rounds.", "Do the same starting with the left hand. Aim for 30 clean rounds."] },
    { name: "3. Three balls, a few throws", days: 14, drills: ["Hold two balls in the starting hand. Throw 1, 2, 3 and catch all three. Count 10 clean attempts.", "Stop after three throws and catch everything. Do not push for more until it is calm."] },
    { name: "4. Cascade", days: 30, drills: ["Aim for 10 catches in a row, then 20, then 30. Count out loud.", "Look at the peak of the throws, not at your hands. Keep your elbows by your sides."] },
    { name: "5. Variations", days: 999, drills: ["Reverse cascade: throw the balls over the top.", "Columns: each hand throws its own ball straight up.", "Try a 4-ball fountain with two balls in each hand."] }
  ];
  var CUBE_PLAN = [
    { under: 60, name: "Under 1 minute: build speed from your method", steps: ["Learn the full 2-look OLL (the 7 algorithms) and 2-look PLL (the 6 algorithms) if you have not already.", "Plan the cross during inspection, then keep your eyes one pair ahead of your hands.", "Do 10 timed solves a day, then 3 slow solves where you only look for the next pair.", "Drill one algorithm for 2 minutes before you start."] },
    { under: 45, name: "Under 45 seconds", steps: ["Solve the cross in 8 moves or fewer, and plan the first F2L pair in inspection.", "Practise F2L pairs one at a time until you stop pausing between them.", "Learn finger tricks for R, U and F so turns flow."] },
    { under: 30, name: "Under 30 seconds", steps: ["Learn the full PLL (21 cases) and then the common OLL cases.", "Work on lookahead and turning speed, not on rushing the algorithms."] }
  ];
  var CUBE = [
    { name: "1. Cross", note: "Solve the four edges around one centre so each edge also matches its side centre. Look at the whole cross before you start turning.", algs: [] },
    { name: "2. First two layers (F2L)", note: "Join a corner with its edge into a pair, then insert the pair. Learn to build the pair first, speed comes later. Every move is built from the trigger below.", algs: [["Trigger (sexy move)", "R U R' U'"]] },
    { name: "3. Orient the last layer (2-look OLL)", note: "First make the yellow cross, then turn all yellow stickers up.", algs: [["Line to cross", "F R U R' U' F'"], ["L-shape to cross", "f R U R' U' f'"], ["Dot to cross", "F R U R' U' F' f R U R' U' f'"], ["Sune", "R U R' U R U2 R'"], ["Anti-Sune", "R U2 R' U' R U' R'"]] },
    { name: "4. Permute the last layer (2-look PLL)", note: "First put the corners in place, then the edges.", algs: [["Corners: A-perm", "x R' U R' D2 R U' R' D2 R2"], ["Corners: Y-perm", "F R U' R' U' R U R' F' R U R' U' R' F R F'"], ["Edges: Ua", "R U' R U R U R U' R' U' R2"], ["Edges: Ub", "R2 U R U R' U' R' U' R' U R'"], ["Edges: H", "M2 U M2 U2 M2 U M2"], ["Edges: Z", "M' U M2 U M2 U M' U2 M2"], ["Swap two corners and two edges: T-perm", "R U R' U' R' F R2 U' R' U' R U R' F'"]] }
  ];
  var CUBE_DRILLS = ["Do 5 slow solves and never stop turning. Smooth beats fast.", "Solve only the cross 10 times, planning every move before you start.", "Practise one algorithm 20 times until your fingers know it.", "Solve with your eyes on the next pair while your hands finish the current one."];

  function dn(k) { var p = k.split("-"); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function key(n) { var d = new Date(n * 864e5); return d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + d.getUTCDate()).slice(-2); }

  /* counts: {subjectId: number of topics}. Returns the whole schedule and what today holds. */
  function plan(track, startKey, todayKey, counts) {
    var order = ORDER[track], E = dn(EXAM[track]), S = Math.min(dn(startKey), dn(todayKey)), T = dn(todayKey);
    var mockFrom = E - FINAL_DAYS, L = Math.max(order.length * 2, mockFrom - S), w = WEIGHT[track];
    var sum = 0; order.forEach(function (s) { sum += w[s] * Math.max(1, counts[s] || 1); });
    var days = {}, used = 0;
    order.forEach(function (s) { days[s] = Math.max(2, Math.floor(L * w[s] * Math.max(1, counts[s] || 1) / sum)); used += days[s]; });
    var big = order.slice().sort(function (a, b) { return days[b] - days[a]; })[0];
    days[big] += L - used; // leftover days go to the biggest subject
    if (days[big] < 2) days[big] = 2;
    var blocks = [], cur = S;
    order.forEach(function (s) {
      var d = days[s], n = Math.max(1, counts[s] || 1), study = Math.max(1, d - 1), topics = [];
      for (var i = 0; i < study; i++) topics.push([]);
      for (var j = 0; j < n; j++) topics[Math.min(study - 1, Math.floor(j * study / n))].push(j);
      blocks.push({ sub: s, from: cur, to: cur + d - 1, examDay: cur + d - 1, topics: topics });
      cur += d;
    });
    var out = { track: track, exam: EXAM[track], daysLeft: E - T, mockFrom: key(mockFrom), blocks: blocks, phase: T >= E ? "done" : (T >= mockFrom || T >= cur ? "final" : "learn"), today: null };
    for (var b = 0; b < blocks.length; b++) {
      var bl = blocks[b];
      if (T >= bl.from && T <= bl.to) { var idx = T - bl.from; out.today = { sub: bl.sub, idx: idx, study: idx < bl.topics.length ? bl.topics[idx] : [], examDay: T === bl.examDay, from: key(bl.from), to: key(bl.to) }; break; }
    }
    if (out.phase === "final") out.final = { sub: order[((T - mockFrom) % order.length + order.length) % order.length], day: T - mockFrom + 1 };
    return out;
  }

  /* spaced revision after passing a subject exam: stage 0 now, then 3, 7, 14, 21 days */
  var GAPS = [3, 7, 14, 21];
  function afterExam(rec, todayKey, ok) {
    rec = rec || { hist: [], stage: 0 };
    var stage = rec.stage || 0;
    if (ok) { stage = rec.passedAt ? Math.min(stage + 1, GAPS.length) : 0; rec.passedAt = rec.passedAt || todayKey; rec.due = key(dn(todayKey) + GAPS[Math.min(stage, GAPS.length - 1)]); rec.stage = stage; }
    else { rec.stage = 0; rec.due = key(dn(todayKey) + 2); }
    return rec;
  }

  var api = { EXAM: EXAM, ORDER: ORDER, WEIGHT: WEIGHT, INFO: INFO, CUBE: CUBE, SESSION: SESSION, JUGGLE: JUGGLE, CUBE_PLAN: CUBE_PLAN, CUBE_DRILLS: CUBE_DRILLS, ROUTINE: ROUTINE, PASS: PASS, FINAL_DAYS: FINAL_DAYS, plan: plan, afterExam: afterExam, dn: dn, key: key };
  root.Learn = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
