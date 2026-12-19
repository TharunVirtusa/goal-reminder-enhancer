/* GATE data and the daily PYQ picker. Syllabus sections and topic names follow the official GATE 2027 CS and EC
   syllabus PDFs (gate2027.iitm.ac.in). Papers and answer keys are linked on the official downloads page. */
(function (root) {
  "use strict";

  var BASE = "https://gate2027.iitm.ac.in/static/doc/download/";
  var DOWNLOADS = "https://gate2027.iitm.ac.in/download";
  var SYLLABUS = {
    cs: "https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf",
    ec: "https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/EC_GATE2027_Syllabus.pdf"
  };

  function S(id, name, topics) { return { id: id, name: name, topics: topics }; }

  var SYLLABUS_DATA = {
    cs: [
      S("m", "Engineering Mathematics", ["Propositional and first-order logic", "Sets, relations, functions, partial orders and lattices", "Monoids and groups", "Graphs: connectivity, matching, colouring", "Combinatorics: counting, recurrence relations, generating functions", "Matrices, determinants, systems of linear equations", "Eigenvalues, eigenvectors, LU decomposition", "Limits, continuity and differentiability", "Maxima and minima, mean value theorem", "Integration", "Random variables and distributions: uniform, normal, exponential, Poisson, binomial", "Mean, median, mode and standard deviation", "Conditional probability and Bayes theorem"]),
      S("dl", "Digital Logic", ["Boolean algebra and minimization", "Karnaugh map and tabular method", "Combinational circuit design", "Sequential circuit design", "Number representation and arithmetic"]),
      S("co", "Computer Organization and Architecture", ["Instruction set and addressing modes", "ALU design", "Control unit: hardwired and microprogrammed", "Memory interfacing and hierarchy", "Cache memory mapping", "I/O interface: interrupt and DMA", "Instruction pipelining", "Pipeline hazards"]),
      S("pd", "Programming and Data Structures", ["Programming in C", "Recursion", "Arrays", "Stacks and queues", "Linked lists", "Trees", "Binary search trees", "Binary heaps", "Graphs"]),
      S("al", "Algorithms", ["Searching", "Sorting", "Hashing", "Asymptotic time and space complexity", "Greedy", "Dynamic programming", "Divide and conquer", "Graph traversals", "Minimum spanning trees", "Shortest paths"]),
      S("toc", "Theory of Computation", ["Regular expressions and finite automata", "Context-free grammars and push-down automata", "Regular and context-free languages", "Pumping lemma", "Turing machines and undecidability"]),
      S("cd", "Compiler Design", ["Lexical analysis", "Parsing", "Syntax-directed translation", "Runtime environments", "Intermediate code generation", "Local optimisation", "Data flow analyses"]),
      S("os", "Operating System", ["System calls", "Processes and threads", "Inter-process communication", "Concurrency and synchronization", "Deadlock", "CPU and I/O scheduling", "Memory management and virtual memory", "File systems"]),
      S("db", "Databases", ["ER-model", "Relational model: algebra, tuple calculus, SQL", "Integrity constraints", "Normal forms", "File organization", "Indexing: B and B+ trees", "Transactions and concurrency control"]),
      S("cn", "Computer Networks", ["Principles of layering", "Switching: circuit, packet, virtual circuit", "Performance metrics", "Data link layer: error detection, MAC, Ethernet", "Distance vector and link state routing", "IPv4: fragmentation, CIDR, NAT", "TCP: flow control, congestion control, sockets", "DNS and HTTP"])
    ],
    ec: [
      S("m", "Engineering Mathematics", ["Linear Algebra", "Calculus", "Differential Equations", "Vector Analysis", "Complex Analysis", "Probability and Statistics"]),
      S("nss", "Networks, Signals and Systems", ["Circuit analysis: node, mesh, Thevenin, Norton", "Time and frequency domain analysis: RLC, Laplace, 2-port", "LTI systems: convolution, poles and zeroes, frequency response", "Continuous-time signals: Fourier series and transform, sampling", "Discrete-time signals: DTFT, DFT, z-transform, FIR and IIR filters"]),
      S("ed", "Electronic Devices", ["Energy bands and semiconductors", "Carrier transport", "Devices: P-N junction, Zener, BJT, MOS capacitor, MOSFET, LED, photodiode, solar cell"]),
      S("ac", "Analog Circuits", ["Diode circuits: clipping, clamping, rectifiers", "BJT and MOSFET amplifiers: biasing, small-signal, frequency response", "Op-amp circuits: amplifiers, filters, oscillators, compensation"]),
      S("dc", "Digital Circuits", ["Number representations", "Combinational circuits", "Sequential circuits", "Data converters: S/H, ADC, DAC", "Semiconductor memories: ROM, SRAM, DRAM", "Computer organization: ALU, data path, pipelining"]),
      S("cs", "Control Systems", ["Transfer functions, block diagrams, signal flow graphs", "Transient and steady-state analysis, frequency response", "Stability: Routh-Hurwitz and Nyquist", "Bode and root-locus plots, compensators, PID, state variable models"]),
      S("cm", "Communications", ["Random processes: autocorrelation, PSD, white noise", "Analog communications: AM, FM, receivers", "Information theory: entropy, channel capacity", "Digital communications: PCM, ASK, PSK, FSK, QAM, ISI, detection, BER, Hamming codes, CRC"]),
      S("em", "Electromagnetics", ["Maxwell's equations and wave equation", "Plane waves: reflection, refraction, polarization", "Transmission lines: impedance matching, S-parameters, Smith chart", "Waveguides, optical fibers, antennas"])
    ]
  };

  // Official paper and answer-key files for 2021 to 2026. 2019 and 2020 are not listed on the official page.
  function P(year, set, qp, key) { return { year: year, set: set, qp: BASE + qp, key: BASE + key }; }
  var PAPERS = {
    cs: [
      P(2026, "CS-1", "2026/QPs/CS1.pdf", "2026/Keys/CS1_Keys.pdf"), P(2026, "CS-2", "2026/QPs/CS2.pdf", "2026/Keys/CS2_Keys.pdf"),
      P(2025, "CS-1", "2025/CS12025.pdf", "2025_Key/CS1_Keys.pdf"), P(2025, "CS-2", "2025/CS22025.pdf", "2025_Key/CS2_Keys.pdf"),
      P(2024, "CS-1", "2024/CS124S5.pdf", "2024/CS1FinalAnswerKey.pdf"), P(2024, "CS-2", "2024/CS224S6.pdf", "2024/CS2FinalAnswerKey.pdf"),
      P(2023, "CS", "2023/cs_2023.pdf", "Answer_keys2023/CS_ANS_GATE2023.pdf"),
      P(2022, "CS", "2022/cs_2022.pdf", "Answer_keys2022/cs_2022.pdf"),
      P(2021, "CS", "2021/cs_2021.pdf", "Answer_keys2021/cs_merged_2021.pdf")
    ],
    ec: [
      P(2026, "EC", "2026/QPs/EC.pdf", "2026/Keys/EC_Keys.pdf"), P(2025, "EC", "2025/EC2025.pdf", "2025_Key/EC_Keys.pdf"),
      P(2024, "EC", "2024/EC24S7.pdf", "2024/ECFinalAnswerKey.pdf"), P(2023, "EC", "2023/ec_2023.pdf", "Answer_keys2023/EC_ANS_GATE2023.pdf"),
      P(2022, "EC", "2022/ec_2022.pdf", "Answer_keys2022/ec_2022.pdf"), P(2021, "EC", "2021/ec_2021.pdf", "Answer_keys2021/ec_2021.pdf")
    ]
  };

  // Deterministic generator so the same day always shows the same ten questions.
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // Ten distinct core questions (Q11 to Q65; Q1 to Q10 are General Aptitude) spread across the available papers.
  function pickPyqs(paper, dateKey, count) {
    count = count || 10;
    var papers = PAPERS[paper], rand = rng(hash(paper + "|" + dateKey)), seen = {}, out = [], guard = 0;
    while (out.length < count && guard++ < 1000) {
      var p = papers[Math.floor(rand() * papers.length)], q = 11 + Math.floor(rand() * 55), id = p.year + "-" + p.set + "-" + q;
      if (seen[id]) continue;
      seen[id] = 1;
      out.push({ id: id, year: p.year, set: p.set, q: q, qp: p.qp, key: p.key });
    }
    return out;
  }

  // Suggest topics from the least-covered subjects first. covered = { "subjectId:index": true }
  function suggest(paper, covered, dayNum, count) {
    count = count || 3;
    var subs = SYLLABUS_DATA[paper].map(function (s, i) {
      var done = 0;
      s.topics.forEach(function (t, j) { if (covered[s.id + ":" + j]) done++; });
      return { s: s, ratio: done / s.topics.length, order: (i + dayNum) % SYLLABUS_DATA[paper].length };
    });
    subs.sort(function (a, b) { return a.ratio - b.ratio || a.order - b.order; });
    var out = [];
    subs.forEach(function (x) {
      if (out.length >= count) return;
      for (var j = 0; j < x.s.topics.length; j++) {
        if (!covered[x.s.id + ":" + j]) { out.push({ key: x.s.id + ":" + j, subject: x.s.name, topic: x.s.topics[j] }); return; }
      }
    });
    return out;
  }

  var GateData = { BASE: BASE, DOWNLOADS: DOWNLOADS, SYLLABUS: SYLLABUS, SYLLABUS_DATA: SYLLABUS_DATA, PAPERS: PAPERS, pickPyqs: pickPyqs, suggest: suggest };
  if (typeof module !== "undefined" && module.exports) module.exports = GateData;
  else root.GateData = GateData;
})(typeof self !== "undefined" ? self : this);
