/* One new thing to learn per practice. A different one is shown each day and added to that practice's reminder. */
(function (root) {
  "use strict";
  var T = {
    "read-a-book": [
      "Atomic Habits: tiny 1% improvements compound over time. Judge yourself by your system, not your goal.",
      "Zero to One: going from 0 to 1 means making something new. Copying what works is only 1 to n.",
      "Atomic Habits: every habit is a vote for the person you want to become. Decide the identity first.",
      "Zero to One: ask yourself what important truth very few people agree with you on.",
      "Atomic Habits: the four laws are make it obvious, make it attractive, make it easy, make it satisfying.",
      "Zero to One: competition pushes profits to zero. Aim for a corner of the market where you are unique.",
      "Atomic Habits: write an implementation intention: I will [habit] at [time] in [place].",
      "Zero to One: start with a small niche you can dominate, then expand step by step.",
      "Atomic Habits: habit stacking attaches a new habit to one you already do every day.",
      "Zero to One: the last mover wins. Build something that stays valuable for many years.",
      "Atomic Habits: shape your environment so good cues are visible and bad cues are hidden.",
      "Zero to One: a few bets matter far more than all the rest, the power law.",
      "Atomic Habits: the two-minute rule. Scale any habit down to a two-minute starter.",
      "Zero to One: great businesses start from a secret, something true that few people know yet.",
      "Atomic Habits: never miss twice. One slip is human, two starts a new pattern.",
      "Zero to One: a good product is not enough. Distribution is part of the business.",
      "Atomic Habits: temptation bundling pairs something you need to do with something you enjoy.",
      "Zero to One: definite optimism means having a concrete plan for the future, not just hoping.",
      "Atomic Habits: the Goldilocks rule. Motivation peaks on tasks just at the edge of your ability.",
      "Zero to One: small teams with a shared mission and clear roles beat large unfocused ones."
    ],
    "play-on-lichess": [
      "Control the center with pawns or pieces in the first ten moves.",
      "Fork: one piece attacks two targets at once. Look for knight forks first.",
      "Pin and skewer: line pieces up along a file, rank or diagonal behind a more valuable piece.",
      "Back-rank mate: keep an escape square for your king, and look for it against theirs.",
      "Opposition in king and pawn endings decides many games. Learn when to take it.",
      "Before every move ask: what is my opponent threatening now?",
      "Discovered attack: move one piece to unleash another behind it.",
      "Time management: spend your clock on critical moves, play quickly in known positions.",
      "Rook endings: put your rook behind a passed pawn.",
      "After a loss, replay the game on the analysis board and find the first mistake.",
      "Smothered mate: a knight checks a king surrounded by its own pieces.",
      "Develop minor pieces, castle early, connect your rooks."
    ],
    "research": [
      "Pick a problem that people face every day and nobody solves well. Write it in one sentence.",
      "Ask what this would look like if it were 10 times better, not 10 percent better.",
      "Combine two fields you know and list three things the combination could do.",
      "Find the stated limitation in a recent paper and sketch a way around it.",
      "Invert the problem: how would you make the system fail on purpose? Now design against that.",
      "SCAMPER an existing device: substitute, combine, adapt, modify, put to another use, eliminate, reverse.",
      "Write down an assumption everyone in your field makes, then ask what follows if it is false.",
      "List what became cheap or possible in the last five years. What can you build now that you could not before?",
      "Take an abandoned idea. Why did it fail then, and is that reason still true?",
      "Describe one person's worst hour with the current solution. Start your design from that hour.",
      "Constraint game: design it with a hundredth of the budget or a tenth of the power.",
      "Find a contradiction, such as faster but cheaper, and look for a way to get both.",
      "Explain your idea to a ten-year-old. Where the explanation breaks is where the real work is.",
      "Design the smallest experiment that could prove your idea wrong this week."
    ],
    "rubik-s-cube-practice": [
      "Inspection: plan the whole cross during the 15 seconds before you start.",
      "Solve the cross on the bottom so you can see the F2L pairs.",
      "F2L: solve a corner and its edge together instead of one by one.",
      "2-look OLL: first make the yellow cross, then orient the corners with Sune or anti-Sune.",
      "2-look PLL: learn the H, Z and U perms, then the corner swaps A and Y.",
      "Lookahead: keep your eyes one pair ahead of your hands.",
      "Finger tricks: use flicks and wrist turns instead of regripping.",
      "Cross efficiency: aim to solve the cross in 8 moves or fewer.",
      "Learn the T-perm. It is one of the most useful algorithms."
    ],
    "gate-cs-preparation": [],
    "gate-ec-preparation": [],
    "solve-gate-pyqs": [],
    "create-youtube-content": [
      "Hook: say what the viewer will get in the first 15 seconds.",
      "Audio matters more than video quality. Fix your sound first.",
      "Write the title and thumbnail idea before you film.",
      "Check the retention graph in analytics to see exactly where people leave.",
      "Plan one clear promise per video and cut everything that does not serve it.",
      "Use b-roll or a cut every few seconds to keep the picture moving.",
      "Click-through rate decides who sees your video. Test a new thumbnail.",
      "A steady schedule beats occasional bursts. Pick a day and keep it.",
      "End with one clear next step: the next video to watch."
    ],
    "archery": [
      "Stance: feet shoulder width apart, weight even, body square to the target.",
      "Anchor point: draw to the same spot on your face every shot.",
      "Draw with your back muscles, not just your arm.",
      "Keep a relaxed bow hand. Gripping hard twists the bow.",
      "Follow through: hold your form until the arrow hits the target.",
      "Group your arrows tightly first. Then adjust your sight to centre the group.",
      "Breathe in, draw, breathe out, release. Keep the same rhythm each time.",
      "Always check the area behind the target is clear before you shoot."
    ],
    "flute-practice": [
      "Long tones: hold one note for 8 counts and keep it steady and clear.",
      "Play a major scale slowly with a metronome, then raise the speed.",
      "Tonguing: say 'too' or 'doo' to start each note cleanly.",
      "Breathing: breathe low into your belly and plan where you breathe in a phrase.",
      "Practise slurred intervals to smooth the change between notes.",
      "Dynamics: play one phrase soft, then the same phrase loud.",
      "Tune to a reference note before you play.",
      "Learn a short tune by ear, then write the notes down."
    ],
    "juggling": [
      "Three-ball cascade: throw each ball to about eye height in an even rhythm.",
      "Practise with two balls first: throw, throw, catch, catch.",
      "Throw from the hand at waist height and catch at your sides.",
      "Reverse cascade: throw the balls over the top instead of under.",
      "Columns: each hand throws straight up and catches its own ball.",
      "Count your catches. Beat your record by one.",
      "Look at the peak of the throws, not at your hands.",
      "Fountain with four balls: two in each hand, throwing in a steady pairs rhythm."
    ],
    "cooking": [
      "Mise en place: chop and measure everything before the heat goes on.",
      "Dry the surface of meat and vegetables before searing so they brown.",
      "Taste and adjust salt in stages, not only at the end.",
      "Claw grip: curl your fingertips back when you cut so the knife slides on your knuckles.",
      "Deglaze: add liquid to a hot pan to lift the browned bits into a sauce.",
      "Rest cooked meat for a few minutes so the juices stay in.",
      "Vinaigrette is about three parts oil to one part acid. Whisk to emulsify.",
      "Bloom whole spices in hot oil first to bring out their flavour.",
      "Blanch green vegetables in boiling water, then plunge into ice water to keep the colour."
    ],
    "gym": [
      "Progressive overload: add a little weight or one rep each week.",
      "Hip hinge: push your hips back with a flat back for deadlifts and good mornings.",
      "Warm up with lighter sets of the first exercise before your working weight.",
      "Leave one or two reps in reserve on most sets to keep your form clean.",
      "Sleep 7 to 9 hours. Muscles grow while you recover.",
      "Protein: most guidelines for lifters suggest about 1.6 to 2.2 g per kg of bodyweight a day.",
      "Control the lowering part of each rep. It builds strength safely.",
      "Take an easier week every 4 to 8 weeks to let your body catch up.",
      "Brace your core before every heavy lift."
    ],
    "duo-any": [
      "Say five sentences out loud using today's new words. Speaking makes words stick.",
      "Learn the 10 most common verbs first. They appear in almost every sentence.",
      "Learn words in phrases, not on their own.",
      "Listen to a short clip in the language and write down three words you recognise.",
      "Review yesterday's mistakes before starting new lessons."
    ],
    "duo-ko": [
      "Korean: 은/는 marks the topic, 이/가 marks the subject.",
      "Korean: add 요 to most verb stems for the polite form.",
      "Korean has two number systems: native Korean for counting things, Sino-Korean for dates and money.",
      "Korean: 이에요 after a consonant, 예요 after a vowel, both mean 'is'.",
      "Korean word order is subject, object, verb. The verb comes last.",
      "Korean: 을/를 marks the object of the sentence."
    ],
    "duo-es": [
      "Spanish: ser is for what something is, estar is for how or where it is.",
      "Spanish: nouns are masculine or feminine, and adjectives must match.",
      "Spanish: preterite is for finished actions, imperfect is for habits and background.",
      "Spanish: por is for cause and duration, para is for purpose and destination.",
      "Spanish reflexive verbs such as levantarse use me, te, se before the verb.",
      "Spanish: the subject pronoun is usually dropped because the verb ending shows who it is."
    ],
    "duo-zh": [
      "Mandarin has four tones plus a neutral tone. Practise ma in all of them.",
      "Mandarin: use a measure word like 个 between a number and a noun.",
      "Mandarin: 了 after a verb usually shows a completed action.",
      "Mandarin: time words come before the verb, for example 我明天去.",
      "Mandarin: 的 links a possessor or a description to a noun.",
      "Mandarin: learn pinyin initials and finals first. They make every new word readable."
    ]
  };

  var SCIENCE = [
    "ISRO's Chandrayaan-3 landed near the Moon's south pole on 23 August 2023, the first landing that close to the pole.",
    "India's Mars Orbiter Mission reached Mars orbit in September 2014 on its first attempt, a first for any Asian country.",
    "ISRO's PSLV launched 104 satellites in a single flight in February 2017, a record at the time.",
    "Aditya-L1 is India's solar observatory. It sits near the Sun–Earth L1 point, about 1.5 million km from Earth, with a constant view of the Sun.",
    "XPoSat, launched in January 2024, is India's first mission to study the polarisation of cosmic X-rays.",
    "Aryabhata, launched in 1975, was India's first satellite. SLV-3 first put an Indian-built satellite in orbit in 1980.",
    "NavIC is India's own regional navigation system, made of satellites in geostationary and inclined geosynchronous orbits.",
    "Gaganyaan is India's human spaceflight programme. Its crew module must survive re-entry heating and a safe splashdown.",
    "SpaceX's Falcon 9 first stage made the first orbital-class rocket landing in December 2015. Reusing boosters cuts launch cost.",
    "Falcon Heavy's first flight in February 2018 put a car in orbit around the Sun. Its side boosters landed together.",
    "Starship is a fully reusable two-stage design. Its Super Heavy booster is meant to be caught by the launch tower arms.",
    "Starlink satellites orbit low, at roughly 550 km, so signals reach the ground in a few milliseconds.",
    "Crew Dragon's Demo-2 flight in May 2020 was the first crewed orbital launch from US soil in nine years.",
    "A geostationary orbit is about 35,786 km above the equator. A satellite there takes one day to orbit, so it hovers over one spot.",
    "GPS satellites orbit at about 20,200 km. A receiver needs four of them to solve for position and clock error.",
    "Low Earth orbit speed is about 7.8 km/s. A satellite there circles the Earth in roughly 90 minutes.",
    "The James Webb Space Telescope observes infrared light with a 6.5 m mirror, from the Sun–Earth L2 point about 1.5 million km away.",
    "The Hubble Space Telescope has a 2.4 m mirror and orbits at about 540 km. Its images are not limited by the atmosphere.",
    "The Chandra X-ray Observatory sees X-rays, which the atmosphere blocks, so it must fly above it.",
    "The Event Horizon Telescope linked radio dishes across the world to image the shadow of the black hole in M87 in 2019.",
    "LIGO detected gravitational waves from two merging black holes in 2015. The distance change it measured was far smaller than a proton.",
    "India's Giant Metrewave Radio Telescope near Pune has 30 dishes, each 45 m wide, and studies cold hydrogen in the early universe.",
    "Interferometry combines several telescopes so that together they work like one telescope as wide as the gap between them.",
    "The Voyager probes, launched in 1977, have both entered interstellar space and still send data using very small power.",
    "The TESS and Kepler missions find planets by the tiny dip in a star's brightness when a planet crosses in front of it.",
    "Gaia is mapping the positions and motions of about two billion stars to build a three-dimensional map of the Milky Way.",
    "The Vera C. Rubin Observatory will photograph the whole visible southern sky every few nights to look for things that change.",
    "Ion thrusters give very little force but very high efficiency, so they suit long, gentle journeys such as deep-space probes.",
    "The rocket equation: delta-v = exhaust velocity × ln(initial mass / final mass). That is why rockets are mostly fuel and why staging helps.",
    "Aerobraking and gravity assists let probes change speed and direction with almost no fuel."
  ];
  // research: alternate innovation prompts with a science fact, so the daily reminder teaches something new
  (function () { var r = T.research || [], out = [], n = Math.max(r.length, SCIENCE.length); for (var i = 0; i < n; i++) { if (r[i % r.length]) out.push(r[i % r.length]); out.push("Science: " + SCIENCE[i % SCIENCE.length]); } T.research = out; })();
  function forHabit(h) {
    if (!h) return [];
    if (h.kind === "duolingo") return T["duo-" + h.lang] || T["duo-any"];
    return T[h.id] || [];
  }
  var api = { TIPS: T, SCIENCE: SCIENCE, forHabit: forHabit };
  root.Tips = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
