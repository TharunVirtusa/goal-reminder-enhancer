/* Short notes and formulae for every GATE CS and EC subject. Revision aids written for quick recall:
   check any detail against your textbook before relying on it in an exam. */
(function (root) {
  "use strict";
  var N = { cs: {}, ec: {} };

  N.cs.m = {
    n: [
      "Logic: p→q is the same as ¬p ∨ q. The contrapositive ¬q→¬p is equivalent; the converse is not.",
      "Counting: pick order matters = permutations, order does not = combinations. Use inclusion–exclusion when sets overlap.",
      "Graphs: the sum of degrees is twice the edges. A tree on n nodes has n−1 edges. A bipartite graph has no odd cycle.",
      "Posets and lattices: draw the Hasse diagram, then look for least upper and greatest lower bounds. Lagrange: the order of a subgroup divides the order of the group.",
      "Linear algebra: a system Ax=b is consistent exactly when rank(A) = rank(A|b). Unique solution when that rank equals the number of unknowns.",
      "Probability: condition first, then use Bayes. Independent events multiply; mutually exclusive events add.",
      "Calculus: a maximum needs f′=0 and f″<0. Rolle and the mean value theorem need continuity and differentiability."
    ],
    f: [
      "P(r,n) = n!/(n−r)!    C(n,r) = n!/(r!(n−r)!)",
      "Non-negative solutions of x1+…+xk = n: C(n+k−1, k−1)",
      "Handshake: Σdeg = 2E.  Planar graph: V − E + F = 2 and E ≤ 3V − 6",
      "Labelled trees on n nodes: n^(n−2).  Relations on n elements: 2^(n²)",
      "Rank + nullity = n.  det = product of eigenvalues, trace = sum of eigenvalues",
      "Bayes: P(A|B) = P(B|A)P(A)/P(B)",
      "Var(X) = E[X²] − (E[X])².  Binomial: mean np, variance np(1−p).  Poisson: mean = variance = λ",
      "Geometric: mean 1/p.  Uniform(a,b): variance (b−a)²/12",
      "Newton–Raphson: x(n+1) = x(n) − f(x)/f′(x).  Simpson 1/3: (h/3)[y0 + 4y1 + 2y2 + … + yn]"
    ]
  };
  N.cs.dl = {
    n: [
      "n-bit two's complement range: −2^(n−1) to 2^(n−1) − 1. Sign extension copies the top bit.",
      "Minimise with a K-map: group 1s in powers of two, as large as possible, then cover with prime implicants.",
      "A full adder is two half adders plus an OR. Carry-lookahead removes the ripple delay.",
      "A 2^n:1 multiplexer with n select lines can implement any function of n+1 variables if you use the last variable as data.",
      "Counters: ring counter has n states for n flip-flops, Johnson counter has 2n, binary counter 2^n.",
      "Characteristic equations: D: Q+ = D.  T: Q+ = T ⊕ Q.  JK: Q+ = J·Q′ + K′·Q.  SR: Q+ = S + R′·Q with S·R = 0."
    ],
    f: [
      "Boolean functions of n variables: 2^(2^n)",
      "Half adder: sum = A⊕B, carry = AB.  Full adder: sum = A⊕B⊕C, carry = AB + BC + CA",
      "Decoder: n inputs to 2^n outputs.  Encoder: 2^n inputs to n outputs",
      "IEEE 754 single: 1 sign, 8 exponent (bias 127), 23 fraction; value = (−1)^s × 1.f × 2^(e−127)",
      "IEEE 754 double: 1, 11 (bias 1023), 52",
      "Max clock frequency = 1 / (t_clk→q + t_combinational + t_setup)"
    ]
  };
  N.cs.co = {
    n: [
      "Performance: a faster clock helps only if the cycle count does not grow. Compare machines on execution time.",
      "Pipeline hazards: structural, data (RAW, WAR, WAW) and control. Forwarding fixes many data hazards; branches cost stall cycles.",
      "Cache address = tag | index | block offset. Direct mapped has one line per set; fully associative has one set.",
      "Write-through writes memory every time; write-back sets a dirty bit and writes on eviction.",
      "Virtual memory: a TLB hit skips the page table walk. A page fault is far slower than any memory access.",
      "DMA moves data without the CPU; cycle stealing takes bus cycles one at a time.",
      "Know the addressing modes: immediate, direct, indirect, register, register indirect, indexed, base-register, PC-relative."
    ],
    f: [
      "CPU time = instruction count × CPI × clock period",
      "Amdahl: speedup = 1 / ((1 − f) + f/k)",
      "Ideal pipeline speedup for n instructions on k stages: n·k / (k + n − 1).  CPI = 1 + stall cycles per instruction",
      "AMAT = hit time + miss rate × miss penalty.  Two levels: H1 + M1(H2 + M2·P)",
      "Sets = lines / ways.  Index bits = log2(sets).  Offset bits = log2(block size)",
      "EAT with TLB (single-level page table) = h(t_tlb + t_mem) + (1−h)(t_tlb + 2·t_mem)",
      "EAT with page faults = (1−p)·t_mem + p·t_fault",
      "Disk access = seek + rotational latency (half a rotation on average) + transfer time"
    ]
  };
  N.cs.pd = {
    n: [
      "Arrays: 2D row-major address = base + (i × columns + j) × size. Column-major swaps the roles.",
      "Binary search tree: inorder traversal gives sorted order; a skewed tree has height n−1. Inorder plus preorder (or postorder) fixes the tree.",
      "AVL tree: balance factor is −1, 0 or 1 at every node. Heap: build in O(n), insert and delete in O(log n).",
      "Hashing: chaining probes about 1 + α; open addressing degrades quickly as the load factor approaches 1.",
      "Recursion: each call has its own stack frame. Trace small inputs by hand and watch what is passed by value or reference.",
      "Static scoping uses the place a function was written; dynamic scoping uses the call chain."
    ],
    f: [
      "Binary tree with n0 leaves and n2 nodes of degree 2: n0 = n2 + 1",
      "Max nodes of a binary tree of height h: 2^(h+1) − 1 (root at height 0)",
      "Minimum nodes in an AVL tree of height h: N(h) = N(h−1) + N(h−2) + 1",
      "Number of binary search trees with n keys: C(2n,n)/(n+1)",
      "Heap with 1-based index i: parent ⌊i/2⌋, children 2i and 2i+1",
      "Load factor α = n/m"
    ]
  };
  N.cs.al = {
    n: [
      "Compare f(n) with n^(log_b a) to pick the case of the master theorem.",
      "Quick sort is O(n log n) on average and O(n²) worst case; merge sort and heap sort are O(n log n) always.",
      "Any comparison sort needs Ω(n log n) comparisons. Counting and radix sort avoid this by not comparing.",
      "Dijkstra needs non-negative weights. Bellman–Ford handles negative edges and detects negative cycles.",
      "Greedy works when the greedy choice is safe: Huffman, activity selection, Kruskal, Prim, fractional knapsack.",
      "Dynamic programming: define the subproblem, write the recurrence, then fill the table. 0/1 knapsack is DP, not greedy.",
      "P ⊆ NP. SAT, 3-SAT, clique, vertex cover, Hamiltonian cycle and subset sum are NP-complete. 2-SAT is in P."
    ],
    f: [
      "Master theorem: T(n) = aT(n/b) + f(n)",
      "T(n) = T(n−1) + n = Θ(n²).  T(n) = 2T(n/2) + n = Θ(n log n).  T(n) = T(n/2) + 1 = Θ(log n)",
      "BFS and DFS: O(V + E).  Dijkstra with a heap: O((V+E) log V).  Bellman–Ford: O(VE).  Floyd–Warshall: O(V³)",
      "Kruskal or Prim: O(E log V).  Topological sort: O(V + E)",
      "LCS: O(mn).  0/1 knapsack: O(nW).  Matrix chain: O(n³)",
      "log(n!) = Θ(n log n).  Counting sort: O(n + k).  Radix sort: O(d(n + k))"
    ]
  };
  N.cs.toc = {
    n: [
      "Hierarchy: regular ⊂ context-free ⊂ context-sensitive ⊂ decidable ⊂ recursively enumerable.",
      "Regular languages are closed under union, intersection, complement, concatenation, star and reversal.",
      "Context-free languages are closed under union, concatenation, star and reversal, but not under intersection or complement. CFL ∩ regular is a CFL.",
      "Deterministic CFLs are closed under complement but not under union.",
      "a^n b^n is context-free but not regular. a^n b^n c^n is context-sensitive, not context-free. ww is not context-free; w·wR is.",
      "Undecidable: halting problem, whether a CFG is ambiguous, equality of two CFGs, any non-trivial property of a TM's language (Rice).",
      "Decidable: emptiness and membership for regular and context-free languages; membership for context-sensitive languages."
    ],
    f: [
      "NFA with n states converts to a DFA with up to 2^n states",
      "Pumping lemma (regular): any string with |w| ≥ p splits as xyz with |xy| ≤ p, |y| > 0 and xy^i z in L for all i ≥ 0",
      "Minimal DFA states = number of Myhill–Nerode equivalence classes",
      "(a+b)* = (a*b*)* = (a*+b*)*.  (ab)*a = a(ba)*"
    ]
  };
  N.cs.cd = {
    n: [
      "Phases: lexical, syntax, semantic, intermediate code, optimisation, code generation. The symbol table is used by all of them.",
      "Lexer takes the longest match; ties go to the earlier rule.",
      "Remove left recursion before building an LL parser, and left-factor common prefixes.",
      "Strength of parsers: LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ LR(1). LALR and SLR have the same number of states.",
      "Shift–reduce and reduce–reduce are the two LR conflicts. LALR can add reduce–reduce conflicts that LR(1) does not have.",
      "S-attributed grammars use only synthesised attributes; L-attributed allow inherited ones from the left.",
      "Basic block: straight-line code with a single entry and exit. Leaders are the first instruction, jump targets and instructions after jumps."
    ],
    f: [
      "FIRST and FOLLOW: FOLLOW(start) contains $. If A → αBβ then FIRST(β) − ε is in FOLLOW(B); if β can be empty, FOLLOW(A) is in FOLLOW(B)",
      "LL(1): for A → α | β, FIRST(α) and FIRST(β) are disjoint, and if α can be empty then FIRST(β) is disjoint from FOLLOW(A)",
      "Three-address code: quadruples hold (op, arg1, arg2, result); triples drop the result field",
      "Optimisations: constant folding, common subexpression elimination, dead code removal, loop-invariant motion, strength reduction"
    ]
  };
  N.cs.os = {
    n: [
      "Waiting time = turnaround − burst. Turnaround = completion − arrival.",
      "SJF gives the minimum average waiting time; preemptive SJF (SRTF) does better still. FCFS suffers the convoy effect.",
      "Critical section needs mutual exclusion, progress and bounded waiting. Peterson's solution and test-and-set satisfy them for two processes.",
      "Deadlock needs all four: mutual exclusion, hold and wait, no preemption, circular wait. Break any one to prevent it.",
      "With one instance per resource, a cycle in the resource allocation graph means deadlock. With several instances it only means possible deadlock.",
      "FIFO page replacement can show Belady's anomaly; LRU and optimal cannot.",
      "Thrashing: too many processes, too few frames, so the CPU spends its time paging.",
      "Disk scheduling: FCFS, SSTF, SCAN (elevator), C-SCAN, LOOK."
    ],
    f: [
      "n processes each needing at most m resources, R identical resources: deadlock-free if R ≥ n(m−1) + 1",
      "Page table size = number of pages × entry size.  Pages = virtual space / page size",
      "Max file size with d direct blocks and a block of B bytes with p-byte pointers: (d + B/p + (B/p)² + (B/p)³) × B",
      "n successive fork() calls give 2^n processes in total (2^n − 1 children)",
      "Round robin with quantum q and n processes: a process waits at most (n−1)q between turns",
      "Semaphore: wait decrements and blocks below zero; signal increments and wakes one"
    ]
  };
  N.cs.db = {
    n: [
      "ACID: atomicity, consistency, isolation, durability.",
      "A schedule is conflict-serialisable if its precedence graph has no cycle.",
      "Strict two-phase locking gives conflict serialisability and cascadeless schedules, but not freedom from deadlock.",
      "1NF: atomic values. 2NF: no partial dependency on a key. 3NF: no transitive dependency of a non-prime attribute. BCNF: every determinant is a superkey.",
      "A BCNF decomposition is always lossless but may lose dependencies; a 3NF decomposition can always be lossless and dependency-preserving.",
      "SQL: WHERE filters rows, HAVING filters groups. Aggregates ignore NULL. A comparison with NULL is unknown, not false.",
      "B+ tree: all data in the leaves, leaves linked, internal nodes only guide the search."
    ],
    f: [
      "Attribute closure X+ gives keys: X is a candidate key if X+ is every attribute and no subset works",
      "Blocking factor = ⌊block size / record size⌋.  Blocks = ⌈records / blocking factor⌉",
      "B+ tree of order p: internal node has up to p pointers and p−1 keys. Search cost ≈ tree height + 1",
      "Natural join size ≤ r × s tuples.  A relation with a single-attribute key and n attributes has 2^(n−1) superkeys"
    ]
  };
  N.cs.cn = {
    n: [
      "Layers: OSI has 7 (physical, data link, network, transport, session, presentation, application). The TCP/IP model has 4.",
      "Switches work at the data link layer, routers at the network layer.",
      "Distance vector uses Bellman–Ford and can count to infinity (split horizon helps); link state floods the map and runs Dijkstra.",
      "TCP: slow start doubles the window each RTT up to the threshold, then grows by 1 per RTT. On a timeout the threshold becomes half the window and the window drops to 1.",
      "On three duplicate ACKs TCP retransmits and halves the window instead of restarting.",
      "Go-Back-N needs a window of at most 2^k − 1 and selective repeat at most 2^(k−1) for k sequence bits.",
      "IPv4 fragment offset is counted in units of 8 bytes. Usable hosts in a subnet with h host bits: 2^h − 2."
    ],
    f: [
      "Transmission delay = L / R.  Propagation delay = d / v.  a = Tp / Tt",
      "Stop-and-wait efficiency = 1 / (1 + 2a).  Sliding window: min(1, N / (1 + 2a))",
      "CSMA/CD: minimum frame time ≥ 2 × propagation delay, so minimum frame length = 2 × Tp × bandwidth",
      "Pure ALOHA max efficiency 1/(2e) ≈ 18.4%.  Slotted ALOHA 1/e ≈ 36.8%",
      "Shannon: C = B log2(1 + SNR).  Nyquist (noiseless): C = 2B log2(L)",
      "Hamming distance d: detects d−1 errors, corrects ⌊(d−1)/2⌋.  Hamming code needs 2^r ≥ m + r + 1",
      "RSA: n = pq, φ = (p−1)(q−1), ed ≡ 1 (mod φ), ciphertext = m^e mod n, plaintext = c^d mod n",
      "Symmetric keys for n users: n(n−1)/2.  Asymmetric: 2n.  UDP header 8 bytes; TCP header 20 to 60 bytes"
    ]
  };

  N.ec.m = {
    n: [
      "Vector calculus: the divergence theorem turns a closed-surface flux into a volume integral; Stokes turns a loop integral into a surface integral of the curl.",
      "A function is analytic when the Cauchy–Riemann equations hold. Then its real and imaginary parts are harmonic.",
      "Residues: add the residues of the poles inside the contour, then multiply by 2πi.",
      "First-order linear equation: multiply by the integrating factor. Second-order with constant coefficients: solve the characteristic equation.",
      "Probability: for a normal variable, convert to the standard normal using (x − mean) / sigma. Sums of independent normals are normal.",
      "Numerical methods: Newton–Raphson converges fast near a simple root; trapezoidal and Simpson rules estimate integrals."
    ],
    f: [
      "Cauchy–Riemann: ∂u/∂x = ∂v/∂y and ∂u/∂y = −∂v/∂x",
      "Cauchy integral formula: f(a) = (1/2πi) ∮ f(z)/(z − a) dz",
      "∮ f dz = 2πi × (sum of residues).  Simple pole residue = lim (z − a) f(z)",
      "Stokes: ∮ F·dl = ∬ (∇×F)·dS.  Divergence: ∯ F·dS = ∭ ∇·F dV",
      "y′ + Py = Q: integrating factor e^(∫P dx)",
      "Rank + nullity = n.  det = product of eigenvalues.  Eigenvalues of a triangular matrix are its diagonal",
      "Var(X) = E[X²] − (E[X])².  Normal: Z = (X − μ)/σ"
    ]
  };
  N.ec.nss = {
    n: [
      "Thevenin and Norton: replace the rest of the circuit by one source and one resistance. Maximum power transfer when R_load = R_Thevenin.",
      "Superposition holds only for linear circuits; power does not superpose.",
      "First-order circuits: value(t) = final + (initial − final)·e^(−t/τ).",
      "LTI system: output = input convolved with the impulse response. Stable if the impulse response is absolutely integrable; causal if it is zero for t < 0.",
      "Laplace: stable when all poles are in the left half plane (ROC includes the jω axis). Z-transform: stable when the ROC includes the unit circle.",
      "Sampling must be at least twice the highest frequency, or aliasing folds the spectrum.",
      "Two-port: reciprocal if Z12 = Z21 (or AD − BC = 1); symmetric if A = D."
    ],
    f: [
      "Time constants: RC circuit τ = RC, RL circuit τ = L/R",
      "Series RLC: ω0 = 1/√(LC), Q = ω0 L / R, bandwidth = ω0 / Q.  Parallel RLC: Q = R / (ω0 L)",
      "Impedances: resistor R, inductor jωL, capacitor 1/(jωC).  Complex power S = V·I*",
      "Max power from Vth with Rth: P = Vth² / (4·Rth)",
      "Laplace: L{u(t)} = 1/s, L{e^(−at)} = 1/(s+a), L{t} = 1/s²",
      "Fourier: e^(−at)u(t) ↔ 1/(a + jω); rectangular pulse ↔ sinc; impulse ↔ 1",
      "Z: a^n u[n] ↔ 1/(1 − a·z^(−1)), ROC |z| > |a|",
      "Nyquist rate = 2 f_max.  N-point FFT: (N/2) log2 N complex multiplications"
    ]
  };
  N.ec.ed = {
    n: [
      "In equilibrium n·p = n_i². Doping one carrier type pushes the other down by the same factor.",
      "Drift current follows the electric field; diffusion current follows the concentration gradient.",
      "A forward-biased junction diode has an exponential current. At constant current the voltage falls about 2 mV per °C.",
      "Zener breakdown (low voltage) has a negative temperature coefficient; avalanche breakdown (higher voltage) is positive.",
      "BJT active region: emitter junction forward, collector junction reverse. MOSFET saturation needs V_DS ≥ V_GS − V_T.",
      "Early effect (BJT) and channel-length modulation (MOSFET) make the output resistance finite.",
      "Hall effect gives carrier type and density from the sideways voltage."
    ],
    f: [
      "Thermal voltage V_T = kT/q ≈ 26 mV at 300 K.  Einstein: D/μ = V_T",
      "Conductivity σ = q(nμn + pμp)",
      "Diode: I = I_s (e^(V/(η V_T)) − 1).  Built-in potential V0 = V_T ln(Na Nd / n_i²)",
      "BJT: I_C = β I_B, I_E = I_B + I_C, α = β/(1 + β).  g_m = I_C/V_T, r_π = β/g_m, r_o = V_A/I_C",
      "NMOS saturation: I_D = ½ μ Cox (W/L)(V_GS − V_T)².  g_m = 2 I_D / (V_GS − V_T)",
      "NMOS triode: I_D = μ Cox (W/L)[(V_GS − V_T) V_DS − V_DS²/2]",
      "Hall voltage V_H = B I / (q n t).  Band gaps: Si 1.12 eV, Ge 0.66 eV, GaAs 1.42 eV"
    ]
  };
  N.ec.ac = {
    n: [
      "Ideal op-amp: infinite gain and input resistance, zero output resistance, so the two inputs sit at the same voltage (virtual short).",
      "Negative feedback reduces gain, but raises bandwidth, steadies the gain and cuts distortion.",
      "Barkhausen: oscillation needs a loop gain of 1 with a phase shift of 0 or 360 degrees.",
      "Class A is the most linear but least efficient; class B is efficient but has crossover distortion; class AB removes most of it.",
      "Miller effect multiplies a feedback capacitance by one plus the gain, which lowers the bandwidth.",
      "Each pole adds a −20 dB/decade slope to the magnitude plot.",
      "Differential amplifier: good rejection of the common-mode signal (high CMRR)."
    ],
    f: [
      "Inverting amplifier gain −Rf/R1.  Non-inverting 1 + Rf/R1.  Integrator −1/(RC) ∫ vin dt",
      "Gain–bandwidth product is constant: A × f = GBW.  Slew rate limit f_max = SR / (2π Vp)",
      "Feedback: A_f = A / (1 + Aβ)",
      "RC phase-shift oscillator f = 1/(2πRC√6), needs gain ≥ 29.  Wien bridge f = 1/(2πRC), gain 3",
      "LC oscillator f = 1/(2π√(LC))",
      "Max efficiency: class A 25% (series-fed), transformer-coupled 50%, class B 78.5%",
      "Half-wave rectifier: Vdc = Vm/π, ripple factor 1.21.  Full-wave: Vdc = 2Vm/π, ripple factor 0.48",
      "555 timer: astable f = 1.44 / ((R1 + 2R2) C).  Monostable T = 1.1 R C",
      "Low-frequency cutoff f = 1/(2πRC).  Gain in dB = 20 log10 (Vout/Vin)"
    ]
  };
  N.ec.dc = {
    n: [
      "Minimise Boolean functions with K-maps; NAND and NOR are universal gates.",
      "Moore machine output depends only on the state; Mealy output depends on state and input.",
      "CMOS gates have almost no static power; the power is mostly dynamic.",
      "Carry-lookahead adder: carry is computed from generate and propagate signals, so it does not ripple.",
      "Flash ADC is fastest but needs many comparators; successive approximation takes one clock per bit.",
      "Memory: SRAM holds data without refresh, DRAM needs refresh. A memory with n address lines has 2^n locations.",
      "8085: 8-bit data bus, 16-bit address bus (64 KB). Flags: S, Z, AC, P, CY. Interrupts: TRAP, RST 7.5, 6.5, 5.5 and INTR."
    ],
    f: [
      "Carry lookahead: G = AB, P = A⊕B, C(i+1) = G + P·C(i)",
      "ADC: step = V_FS / 2^n.  Flash ADC uses 2^n − 1 comparators.  Ideal SNR = 6.02n + 1.76 dB",
      "CMOS dynamic power P = α C V² f",
      "Noise margins: NM_H = V_OH − V_IH, NM_L = V_IL − V_OL",
      "Counters: n flip-flops give modulus 2^n.  Ring counter n states, Johnson 2n states",
      "Max clock frequency = 1 / (t_clk→q + t_logic + t_setup)",
      "Memory capacity = 2^(address lines) × word width"
    ]
  };
  N.ec.cs = {
    n: [
      "Mason's gain formula gives the transfer function from a signal flow graph. Block diagram reduction gives the same result.",
      "Routh–Hurwitz: the number of sign changes in the first column equals the number of right-half-plane poles.",
      "System type is the number of poles at the origin. It sets the steady-state error for step, ramp and parabola inputs.",
      "Root locus starts at the open-loop poles and ends at the zeros (or at infinity).",
      "Bode and Nyquist: stable if gain margin and phase margin are both positive.",
      "Lead compensation improves phase margin and speed; lag compensation improves steady-state accuracy.",
      "State space: controllability and observability are tested with rank conditions; the poles are the eigenvalues of A."
    ],
    f: [
      "Closed loop: G / (1 + GH)",
      "Second order: ωn² / (s² + 2ζωn s + ωn²).  Overshoot Mp = exp(−πζ / √(1 − ζ²))",
      "Peak time tp = π / (ωn √(1 − ζ²)).  Settling time ts ≈ 4 / (ζωn) (2%) or 3 / (ζωn) (5%)",
      "Error constants: Kp = lim G, Kv = lim sG, Ka = lim s²G.  Steady-state error: step 1/(1+Kp), ramp 1/Kv, parabola 1/Ka",
      "Root locus asymptote angles (2k + 1)·180° / (P − Z); centroid = (Σ poles − Σ zeros) / (P − Z)",
      "Phase margin = 180° + ∠G(jω) at the gain crossover.  Gain margin = 1 / |G(jω)| at the phase crossover",
      "Resonant peak Mr = 1 / (2ζ√(1 − ζ²)).  Resonant frequency ωr = ωn √(1 − 2ζ²)",
      "Nyquist: Z = N + P (clockwise encirclements plus open-loop right-half-plane poles)",
      "State space: G(s) = C(sI − A)^(−1) B + D.  Controllable if [B AB … A^(n−1)B] has rank n"
    ]
  };
  N.ec.cm = {
    n: [
      "Amplitude modulation wastes power in the carrier. DSB-SC removes the carrier; SSB also removes one sideband and halves the bandwidth.",
      "An envelope detector needs the modulation index μ ≤ 1 for AM.",
      "FM has constant transmitted power. Bandwidth grows with the modulation index. Pre-emphasis boosts high frequencies before transmission.",
      "PCM: sample, quantise, encode. Each extra bit improves the signal-to-noise ratio by about 6 dB.",
      "Matched filter maximises the signal-to-noise ratio at the sampling instant.",
      "BPSK and QPSK have the same bit error rate for the same Eb/N0; QPSK uses half the bandwidth.",
      "Nyquist criterion for no inter-symbol interference; a raised-cosine pulse is one practical choice."
    ],
    f: [
      "AM: s(t) = Ac[1 + μ cos ωm t] cos ωc t.  Bandwidth 2 fm.  Power Pt = Pc(1 + μ²/2).  Efficiency μ²/(2 + μ²) (33.3% at μ = 1)",
      "FM: β = Δf / fm.  Carson bandwidth ≈ 2(Δf + fm) = 2 fm (β + 1)",
      "PCM: L = 2^n levels.  Step Δ = 2mp / L.  Quantisation noise Δ²/12.  SNR ≈ 6n + 1.8 dB.  Bit rate = n × fs",
      "Entropy H = −Σ p log2 p, maximum log2 M.  Capacity C = B log2(1 + S/N)",
      "BPSK error probability Pe = Q(√(2Eb/N0)).  Non-coherent BFSK ½·e^(−Eb/(2N0)).  DPSK ½·e^(−Eb/N0)",
      "Matched filter peak SNR = 2E / N0",
      "Thermal noise power = kTB.  White noise PSD = N0/2.  Friis noise: F = F1 + (F2 − 1)/G1",
      "Raised cosine bandwidth = (1 + α) Rs / 2.  Bit rate = symbol rate × log2 M"
    ]
  };
  N.ec.em = {
    n: [
      "Maxwell's four equations: Gauss for E, Gauss for B (no monopoles), Faraday, and Ampere with displacement current.",
      "Boundary conditions: tangential E and normal B are continuous; the jump in normal D equals the surface charge; the jump in tangential H equals the surface current.",
      "A plane wave has E and H perpendicular to each other and to the direction of travel; E/H = η.",
      "Transmission line: a matched load has no reflection; a short gives Γ = −1, an open circuit gives Γ = +1. A quarter-wave section inverts the impedance.",
      "Hollow rectangular waveguides carry TE and TM modes but no TEM mode. Below cutoff a mode does not propagate.",
      "Phase velocity in a waveguide is above c, group velocity below c.",
      "Polarisation: linear, circular (equal amplitudes, 90° apart) or elliptical."
    ],
    f: [
      "c = 1/√(μ0 ε0).  Intrinsic impedance of free space η0 = √(μ0/ε0) ≈ 377 Ω",
      "Wave in a medium: v = c/√(μr εr), β = ω√(με), η = √(μ/ε).  Average Poynting power = E²/(2η)",
      "Skin depth δ = 1/√(π f μ σ)",
      "Reflection at normal incidence: Γ = (η2 − η1)/(η2 + η1), τ = 1 + Γ",
      "Transmission line: Z0 = √(L/C), Γ = (ZL − Z0)/(ZL + Z0), VSWR = (1 + |Γ|)/(1 − |Γ|), quarter-wave Zin = Z0²/ZL",
      "Zin = Z0 (ZL + jZ0 tan βl) / (Z0 + jZL tan βl)",
      "Rectangular waveguide cutoff fc = (c/2)√((m/a)² + (n/b)²); TE10 fc = c/(2a).  λg = λ / √(1 − (fc/f)²).  vp · vg = c²",
      "Half-wave dipole: directivity 1.64 (2.15 dBi), radiation resistance ≈ 73 Ω",
      "Friis: Pr = Pt Gt Gr (λ / 4πR)².  Effective aperture Ae = λ² G / 4π",
      "Brewster angle tanθB = √(ε2/ε1).  Critical angle sinθc = n2/n1.  Fibre NA = √(n1² − n2²)",
      "Coulomb F = q1 q2 / (4π ε0 r²).  Parallel-plate capacitor C = εA/d.  Energy density ½ εE²"
    ]
  };

  root.Notes = N;
  if (typeof module !== "undefined") module.exports = N;
})(typeof self !== "undefined" ? self : this);
