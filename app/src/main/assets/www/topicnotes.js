/* One short note per GATE syllabus topic, in the same order as the syllabus lists in gate.js.
   Quick revision aids: confirm details in your textbook before relying on them. */
(function (root) {
  "use strict";
  var T = { cs: {}, ec: {} };

  T.cs.m = [
    "Propositional logic: p→q equals ¬p∨q. First-order logic adds ∀ and ∃; negating swaps them (¬∀x P ≡ ∃x ¬P). A formula is valid if true in every interpretation.",
    "A relation is a partial order if reflexive, antisymmetric and transitive. A lattice has a least upper bound and greatest lower bound for every pair. Functions: one-one, onto, bijective; a bijection has an inverse.",
    "A group has closure, associativity, identity and inverses. A monoid needs only closure, associativity and identity. Lagrange: the size of a subgroup divides the size of the group; a cyclic group of order n has φ(n) generators.",
    "A graph is connected if a path joins every pair of vertices. A matching pairs vertices with no shared vertex. Chromatic number is the fewest colours for a proper colouring; bipartite means 2-colourable; planar graphs need at most 4 colours.",
    "Counting: n!, C(n,r), inclusion–exclusion. A recurrence like a(n) = a(n−1) + a(n−2) is solved by its characteristic equation. A generating function packs a sequence into a power series.",
    "Matrices: det(AB) = det A × det B; A is invertible iff det ≠ 0. Ax = b has a unique solution when rank = number of unknowns, none when rank(A) ≠ rank(A|b), and infinitely many otherwise.",
    "Eigenvalues solve det(A − λI) = 0. Their sum is the trace and their product is the determinant. LU decomposition writes A as lower times upper triangular and solves in two easy steps.",
    "A limit exists if the left and right limits agree. A function is continuous if its limit equals its value; differentiable implies continuous but not the reverse (|x| at 0).",
    "At a maximum or minimum f′ = 0; f″ < 0 gives a maximum and f″ > 0 a minimum. Mean value theorem: some c has f′(c) = (f(b) − f(a)) / (b − a).",
    "Integration by parts: ∫u dv = uv − ∫v du. Definite integrals give area; use symmetry, since an odd function integrates to 0 over a symmetric range.",
    "Uniform(a,b) has mean (a+b)/2. Exponential has mean 1/λ and no memory. Poisson has mean = variance = λ. Binomial has mean np and variance np(1−p). Normal is symmetric with mean = median = mode.",
    "Mean is the average, median the middle value, mode the most frequent. Standard deviation is the square root of the variance; adding a constant does not change it, scaling by c multiplies it by |c|.",
    "P(A|B) = P(A∩B)/P(B). Bayes: P(A|B) = P(B|A)P(A)/P(B). Total probability sums over a partition. Independent events satisfy P(A∩B) = P(A)P(B)."
  ];
  T.cs.dl = [
    "De Morgan: (AB)′ = A′ + B′ and (A+B)′ = A′B′. Duality swaps AND with OR and 0 with 1. Absorption: A + AB = A. Consensus: AB + A′C + BC = AB + A′C.",
    "On a K-map group adjacent 1s in sizes of 1, 2, 4, 8, as large as possible; wrap around edges. Don't-cares may be used if they help. Tabular (Quine–McCluskey) merges minterms that differ by one bit.",
    "Combinational output depends only on the current input. Build adders, comparators, multiplexers, decoders. A 2^n:1 multiplexer with n selects implements any function of n+1 variables.",
    "Sequential circuits have memory. Derive the excitation table from the flip-flop type, then the next-state logic. Moore output depends on state only; Mealy output depends on state and input.",
    "Two's complement range is −2^(n−1) to 2^(n−1) − 1. Overflow in addition occurs when two numbers of the same sign give a result of the opposite sign. IEEE 754 single precision uses 1+8+23 bits with bias 127."
  ];
  T.cs.co = [
    "Addressing modes: immediate, direct, indirect, register, register indirect, indexed, base-register, PC-relative. Know how many memory accesses each needs. Instruction formats: fixed length is easy to decode.",
    "The ALU does arithmetic and logic. Booth's algorithm multiplies signed numbers by recoding runs of 1s. A carry-lookahead adder is faster than ripple carry because it computes carries in parallel.",
    "Hardwired control is a fixed logic circuit: fast but hard to change. Microprogrammed control stores micro-instructions in a control memory: flexible but slower.",
    "Memory hierarchy: registers, cache, main memory, disk, trading speed for size. Interleaving spreads consecutive addresses over banks. Memory interfacing decodes address lines to chip selects.",
    "Direct mapped: one possible line per block. Set associative: one set, any line in it. Fully associative: any line. Address = tag | index | offset. AMAT = hit time + miss rate × penalty.",
    "Programmed I/O polls; interrupt-driven I/O lets the device call the CPU; DMA moves blocks without the CPU (cycle stealing or burst). Interrupts are vectored or polled.",
    "Pipelining overlaps instruction stages. Ideal speedup for k stages is close to k. Time for n instructions on k stages = (k + n − 1) cycles.",
    "Hazards: structural (resource clash), data (RAW, WAR, WAW), control (branches). Fixes: stalls, forwarding, branch prediction, delay slots."
  ];
  T.cs.pd = [
    "C: pointers store addresses; arrays decay to pointers; sizeof, static, and storage classes matter. Watch operator precedence, integer division, and pass-by-value semantics.",
    "Recursion needs a base case and shrinking input. Each call uses a stack frame. Trace small inputs by hand; compare with iteration for space use.",
    "Array element address = base + index × size. 2D row-major: base + (i × cols + j) × size. Searching is O(n), binary search on sorted data is O(log n).",
    "Stack is last-in-first-out: used for recursion, expression evaluation, undo. Queue is first-in-first-out: used for BFS and scheduling. A circular queue avoids wasted space.",
    "A singly linked list has O(1) insert at the head and O(n) search. Reversal uses three pointers. Floyd's tortoise and hare detects cycles.",
    "Binary tree traversals: inorder, preorder, postorder, level order. Inorder plus preorder (or postorder) fixes the tree. Max nodes at height h is 2^(h+1) − 1.",
    "BST: left < node < right; inorder is sorted. Search, insert, delete take O(height): O(log n) balanced, O(n) skewed. AVL keeps balance factor in −1, 0, 1.",
    "A heap is a complete tree with the heap property. Build heap is O(n); insert and delete-max are O(log n). Heap sort is O(n log n). Priority queues use heaps.",
    "Represent graphs by adjacency matrix (O(V²) space, O(1) edge test) or list (O(V+E) space). Know degree, path, cycle, connected components."
  ];
  T.cs.al = [
    "Linear search O(n); binary search O(log n) on a sorted array. Know how to find first or last occurrence and count the comparisons.",
    "Bubble, insertion, selection: O(n²). Merge sort O(n log n) and stable; quick sort O(n log n) average, O(n²) worst; heap sort O(n log n). Comparison sorts need Ω(n log n).",
    "A hash function maps keys to slots. Collisions: chaining or open addressing (linear, quadratic, double hashing). Load factor α = n/m; chaining costs about 1 + α.",
    "Big-O is an upper bound, Ω a lower bound, Θ tight. Compare growth: log n < n < n log n < n² < 2^n < n!. Master theorem solves T(n) = aT(n/b) + f(n).",
    "Greedy makes the best local choice and never revisits it. It works for Huffman coding, activity selection, fractional knapsack, Kruskal and Prim. It fails for 0/1 knapsack.",
    "Dynamic programming stores answers to overlapping subproblems. Examples: LCS, edit distance, matrix chain, 0/1 knapsack, Floyd–Warshall. Write the recurrence first.",
    "Divide and conquer splits, solves, combines: merge sort, quick sort, binary search, Strassen. Cost: T(n) = aT(n/b) + f(n).",
    "BFS uses a queue and finds shortest paths in unweighted graphs; DFS uses a stack or recursion and gives discovery and finish times. Both take O(V + E).",
    "A minimum spanning tree connects all vertices with least total weight. Kruskal sorts edges and uses union-find; Prim grows from one vertex. The MST is unique if edge weights are distinct.",
    "Dijkstra: non-negative weights, O((V+E) log V) with a heap. Bellman–Ford: handles negative edges, O(VE). Floyd–Warshall: all pairs, O(V³)."
  ];
  T.cs.toc = [
    "Regular expressions and DFAs/NFAs describe the same languages. Convert an NFA to a DFA by subset construction (up to 2^n states). Minimise using equivalent states.",
    "A CFG has productions with one variable on the left. A PDA is a finite automaton with a stack; a deterministic PDA is weaker than a non-deterministic one. Check ambiguity with two parse trees.",
    "Regular ⊂ context-free. Closure: regular is closed under union, intersection, complement, concatenation, star; CFLs are not closed under intersection or complement.",
    "The pumping lemma shows a language is NOT regular (or not context-free). Assume it is, pick a long string, split it, and find a pumped string outside the language.",
    "A Turing machine has an infinite tape. Decidable means a TM always halts; recognisable means it halts on yes-answers. The halting problem is undecidable; Rice's theorem covers non-trivial properties."
  ];
  T.cs.cd = [
    "The lexer turns characters into tokens using regular expressions and a DFA. It takes the longest match; keywords beat identifiers on ties. It removes whitespace and comments.",
    "Top-down parsers (LL(1), recursive descent) need no left recursion and use FIRST/FOLLOW tables. Bottom-up parsers (LR(0), SLR(1), LALR(1), LR(1)) shift and reduce; LR(1) is most powerful.",
    "Syntax-directed translation attaches rules to grammar productions. Synthesised attributes flow up the tree, inherited ones flow down or across. S-attributed uses only synthesised.",
    "Runtime environment: activation records on the stack hold locals, parameters, return address and links. Parameter passing: by value, by reference, by name. Heap holds dynamic data.",
    "Intermediate code is machine-independent: three-address code in quadruples (op, a, b, result) or triples, syntax trees, DAGs. It makes optimisation and retargeting easier.",
    "Local optimisation works within a basic block: constant folding, common subexpression elimination, dead code removal, strength reduction. A DAG helps find shared expressions.",
    "Data flow analysis finds facts at each program point: reaching definitions, live variables, available expressions. Solve with iterative equations using in/out sets over the flow graph."
  ];
  T.cs.os = [
    "System calls are how user programs ask the OS for services such as file I/O and process creation. They switch from user mode to kernel mode through a trap.",
    "A process has its own address space; threads share the process's memory but have their own stack and registers. A context switch saves and loads the process control block.",
    "IPC: shared memory (fast, needs synchronisation), message passing, pipes, sockets, signals. Shared memory needs the program to avoid races itself.",
    "A race condition happens when the result depends on timing. Semaphores (wait/signal), mutexes and monitors give mutual exclusion. Classic problems: producer–consumer, readers–writers, dining philosophers.",
    "Deadlock needs mutual exclusion, hold and wait, no preemption and circular wait. Prevent by breaking one, avoid with the banker's algorithm (safe states), or detect and recover.",
    "FCFS, SJF (minimum average wait), SRTF, round robin (quantum), priority (aging stops starvation). Waiting time = turnaround − burst. Disk scheduling: FCFS, SSTF, SCAN, C-SCAN.",
    "Paging removes external fragmentation; a page table maps pages to frames; a TLB caches translations. Page replacement: FIFO (Belady's anomaly), LRU, optimal. Thrashing: too little memory per process.",
    "File systems: allocation (contiguous, linked, indexed), inodes with direct and indirect pointers, directories, free-space management. Max file size follows from pointer counts and block size."
  ];
  T.cs.db = [
    "Entity–relationship model: entities, attributes, relationships, cardinalities (1:1, 1:N, M:N), weak entities. Convert to tables: M:N needs a separate relation.",
    "Relational algebra: select, project, join, union, difference, division. SQL: SELECT, WHERE, GROUP BY, HAVING, joins, nested queries. NULL gives unknown in comparisons; aggregates ignore NULL.",
    "Integrity: domain, entity (primary key not null), referential (foreign key matches a key). Check constraints and triggers enforce rules. Deleting a referenced row needs cascade or restrict.",
    "1NF atomic values; 2NF no partial dependency; 3NF no transitive dependency for non-prime attributes; BCNF every determinant is a superkey. Find keys with attribute closure; check lossless join.",
    "Records are stored in blocks. Blocking factor = block size / record size. Heap, sorted and hashed files trade search and insert costs.",
    "A B+ tree keeps all data in linked leaves; internal nodes guide search. Order p means up to p pointers and p−1 keys per node. Height is about log of the number of records. Clustered versus non-clustered indexes.",
    "ACID properties. Conflict serialisable iff the precedence graph is acyclic. Two-phase locking gives serialisability; strict 2PL also avoids cascading aborts. Timestamp ordering and deadlock detection by wait-for graph."
  ];
  T.cs.cn = [
    "Layering splits communication into layers with interfaces: OSI has 7, TCP/IP has 4. Each layer adds a header (encapsulation). Know which device works at which layer.",
    "Circuit switching reserves a path; packet switching sends independent packets (datagram) or follows one route (virtual circuit). Packet switching uses links better but has queueing delay.",
    "Delay = transmission (L/R) + propagation (d/v) + queueing + processing. Throughput is limited by the slowest link; the bandwidth–delay product is the data in flight.",
    "Error detection: parity, checksum, CRC. MAC: ALOHA (efficiency 18.4%, slotted 36.8%), CSMA/CD in Ethernet (minimum frame time ≥ 2 × propagation). Sliding window: stop-and-wait, Go-Back-N, selective repeat.",
    "Distance vector (Bellman–Ford, RIP) shares tables with neighbours and can count to infinity. Link state (OSPF) floods the topology and runs Dijkstra. BGP is path vector between systems.",
    "IPv4 addresses are 32 bits; CIDR uses prefix/length. Fragmentation uses an offset in 8-byte units and the more-fragments flag. NAT shares one public address among many private hosts.",
    "TCP gives reliable ordered delivery with a three-way handshake. Flow control uses the receiver window; congestion control uses slow start, congestion avoidance and fast retransmit. Sockets are IP + port.",
    "DNS maps names to addresses with a hierarchy of servers and caching. HTTP is request–response over TCP; persistent connections reuse the socket, and HTTP/1.1 supports pipelining."
  ];

  T.ec.m = [
    "Rank + nullity = n. A system Ax = b is consistent iff rank(A) = rank(A|b). Eigenvalues solve det(A − λI) = 0; trace is their sum and det their product. Symmetric matrices have real eigenvalues.",
    "Taylor series expands a function about a point. Maxima need f′ = 0 and f″ < 0. Mean value and Rolle's theorems need continuity and differentiability. Use L'Hôpital for 0/0 forms.",
    "First order linear: y′ + Py = Q with integrating factor e^(∫P). Second order with constant coefficients: solve the characteristic equation. Laplace transforms turn ODEs into algebra.",
    "Gradient points to the steepest increase; divergence measures outflow; curl measures rotation. Gauss: flux through a closed surface = volume integral of div. Stokes: loop integral = surface integral of curl.",
    "Analytic means Cauchy–Riemann holds. Cauchy's integral formula and residue theorem evaluate contour integrals: ∮ = 2πi × sum of residues. Know Taylor and Laurent series.",
    "Normal distribution: standardise with (x − μ)/σ. Binomial mean np, Poisson mean λ. Expected value is linear; variance of independent sums adds. Conditional probability and Bayes appear often."
  ];
  T.ec.nss = [
    "Node analysis uses KCL, mesh analysis uses KVL. Thevenin: replace the circuit with one source and one resistor. Norton is its current-source twin. Max power transfer when R_load = R_th.",
    "Solve RLC circuits in the s-domain with Laplace transforms. First-order response: final + (initial − final)e^(−t/τ). Two-port: Z, Y, h and ABCD parameters; reciprocal means Z12 = Z21.",
    "Output = input convolved with the impulse response. Poles in the left half plane mean stable; zeros shape the response. Frequency response is H(jω): magnitude and phase.",
    "Fourier series expands periodic signals; the transform handles aperiodic ones. Multiplication in time is convolution in frequency. Sampling above twice the highest frequency avoids aliasing.",
    "The z-transform is the discrete Laplace transform: stable iff poles are inside the unit circle. DFT samples the DTFT; the FFT computes it in N log N. FIR filters are always stable; IIR have feedback."
  ];
  T.ec.ed = [
    "Silicon band gap 1.12 eV. In equilibrium n·p = n_i². Donors give n-type, acceptors give p-type. The Fermi level sits near the conduction band in n-type and the valence band in p-type.",
    "Drift current J = qnμE; diffusion current depends on the concentration gradient. Einstein relation D/μ = kT/q ≈ 26 mV at 300 K. Mobility falls as temperature rises.",
    "A PN junction forms a depletion region with a built-in potential. Zener and avalanche are breakdown effects. A BJT amplifies with a small base current (I_C = βI_B); a MOSFET is voltage-controlled: saturation when V_DS ≥ V_GS − V_T. LED, photodiode and solar cell convert between light and current."
  ];
  T.ec.ac = [
    "Clippers cut a waveform at a level; clampers shift its DC level. A half-wave rectifier has Vdc = Vm/π; a full-wave has 2Vm/π. A capacitor filter lowers the ripple.",
    "Bias the transistor in its active region first (DC), then find gain with the small-signal model: g_m, r_π, r_o. Common-emitter has gain and inversion; common-collector (emitter follower) has gain ≈ 1. Capacitors set the low and high cutoff frequencies.",
    "Ideal op-amp: virtual short. Inverting gain −Rf/R1, non-inverting 1 + Rf/R1. Active filters, oscillators (Barkhausen: loop gain 1) and compensation follow from the feedback network. Gain–bandwidth product is constant."
  ];
  T.ec.dc = [
    "Binary, octal and hex conversions. Two's complement range −2^(n−1) to 2^(n−1) − 1. Gray code changes one bit at a time. Floating point uses sign, exponent and fraction.",
    "Combinational circuits: adders, multiplexers, decoders, encoders, comparators. A MUX implements any function with the right data inputs. Minimise with K-maps; watch for hazards.",
    "Flip-flops (SR, D, JK, T) store a bit. Counters and shift registers are built from them. Moore versus Mealy machines; setup and hold times set the maximum clock rate.",
    "Sample-and-hold freezes the input for conversion. Flash ADC is fastest (2^n − 1 comparators); successive approximation takes n steps; dual slope is accurate but slow. DAC: weighted resistor or R-2R ladder.",
    "ROM is non-volatile. SRAM stores bits in latches (fast, no refresh); DRAM uses a capacitor per bit and needs refresh. Memory with n address lines has 2^n words.",
    "ALU, registers and buses form the data path. Pipelining overlaps instruction stages; hazards need stalls or forwarding. Know the 8085-style basics: registers, flags and instruction cycles."
  ];
  T.ec.cs = [
    "Transfer function = output / input in the s-domain with zero initial conditions. Reduce block diagrams stepwise; use Mason's gain formula for signal flow graphs. Feedback gain is G/(1 + GH).",
    "Second-order: overshoot e^(−πζ/√(1−ζ²)), settling time ≈ 4/(ζωn). Steady-state error depends on system type and the input (step, ramp, parabola). Frequency response shows bandwidth and resonance.",
    "Routh–Hurwitz: sign changes in the first column count right-half-plane poles. Nyquist: Z = N + P. Gain and phase margins must both be positive for stability.",
    "Bode plots use −20 dB per decade for each pole. Root locus shows pole movement as gain changes. Lead compensators add phase; lag compensators improve steady-state error; PID combines proportional, integral and derivative action. State space: poles are eigenvalues of A."
  ];
  T.ec.cm = [
    "A wide-sense stationary process has a constant mean and autocorrelation depending only on the time difference. PSD is the Fourier transform of the autocorrelation. White noise has a flat PSD of N0/2.",
    "AM: s = Ac[1 + μ cos ωm t] cos ωc t, bandwidth 2fm, efficiency μ²/(2 + μ²). FM: bandwidth ≈ 2(Δf + fm) (Carson). Superheterodyne receivers mix to a fixed intermediate frequency.",
    "Entropy H = −Σ p log2 p, maximum log2 M when equally likely. Channel capacity C = B log2(1 + S/N). Source coding removes redundancy; channel coding adds it.",
    "PCM samples, quantises and encodes: SNR ≈ 6n + 1.8 dB. BPSK error probability Q(√(2Eb/N0)). ISI is removed by Nyquist pulses. Hamming codes correct single errors; CRC detects bursts."
  ];
  T.ec.em = [
    "Maxwell: ∇·D = ρ, ∇·B = 0, ∇×E = −∂B/∂t, ∇×H = J + ∂D/∂t. In free space they give a wave equation with speed c = 1/√(μ0ε0).",
    "Plane waves have E ⟂ H ⟂ direction, E/H = η (377 Ω in free space). Reflection: Γ = (η2 − η1)/(η2 + η1). Brewster angle gives no reflection for parallel polarisation; total internal reflection beyond the critical angle.",
    "Γ = (ZL − Z0)/(ZL + Z0), VSWR = (1 + |Γ|)/(1 − |Γ|). A quarter-wave transformer matches with Zin = Z0²/ZL. Use the Smith chart to read impedance along the line.",
    "Rectangular waveguide: cutoff fc = (c/2)√((m/a)² + (n/b)²); TE10 is dominant. Optical fibre guides light by total internal reflection, NA = √(n1² − n2²). Half-wave dipole has gain 1.64 and radiation resistance about 73 Ω."
  ];

  root.TopicNotes = T;
  if (typeof module !== "undefined") module.exports = T;
})(typeof self !== "undefined" ? self : this);
