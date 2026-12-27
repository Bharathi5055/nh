/* ==========================================================================
   COMPASS ABACUS — 5 Levels & 10 Handcrafted Nautical Puzzle Challenges
   ========================================================================== */

window.GAME_LEVELS = [
  {
    id: 1,
    name: "Basic Abacus Introduction",
    shortTitle: "Harbor Basics",
    difficulty: "Easy",
    badgeClass: "badge-easy",
    timeLimit: 120,
    description: "Learn to slide beads and represent single and two-digit place values.",
    showCompass: false,
    challenges: [
      {
        id: "1-1",
        title: "First Bearing",
        story: "Before leaving harbor, set your abacus to 7 by sliding 7 beads on the Ones rod to the right.",
        equation: "Represent: 7",
        startValue: 0,
        targetValue: 7,
        hint: "Use the bottom rod labeled Ones (×1). Slide 5 teal beads plus 2 cream beads to the right.",
        guideMode: "intro"
      },
      {
        id: "1-2",
        title: "Charting Harbor Depth",
        story: "Sound the channel! The harbor chart reads 43 fathoms. Set 4 on Tens and 3 on Ones.",
        equation: "Represent: 43",
        startValue: 0,
        targetValue: 43,
        hint: "40 is 4 beads on the Tens rod (×10), and 3 is 3 beads on the Ones rod (×1).",
        guideMode: "intro"
      }
    ]
  },
  {
    id: 2,
    name: "Simple Addition",
    shortTitle: "Trade Winds",
    difficulty: "Easy",
    badgeClass: "badge-easy",
    timeLimit: 120,
    description: "Add knots and cargo crates with smooth carries across rods.",
    showCompass: false,
    challenges: [
      {
        id: "2-1",
        title: "Tailwind Boost",
        story: "Your ship sails at 12 knots and catches a 15-knot tailwind. Add them on the abacus.",
        equation: "12 + 15 = ?",
        startValue: 12,
        targetValue: 27,
        hint: "Add 1 more bead to Tens (1→2) and 5 more beads to Ones (2→7) to reach 27.",
        guideMode: "addition"
      },
      {
        id: "2-2",
        title: "Supply Manifest",
        story: "You have 36 crates aboard and load 28 more at port. Carry 10 Ones into 1 Ten!",
        equation: "36 + 28 = ?",
        startValue: 36,
        targetValue: 64,
        hint: "6 + 8 = 14 (4 Ones, carry 1 Ten). Tens: 3 + 2 + 1 = 6. Target is 64!",
        guideMode: "addition"
      }
    ]
  },
  {
    id: 3,
    name: "Basic Subtraction",
    shortTitle: "Coral Reef",
    difficulty: "Medium",
    badgeClass: "badge-medium",
    timeLimit: 125,
    description: "Master subtraction and borrowing across Tens and Ones rods.",
    showCompass: false,
    challenges: [
      {
        id: "3-1",
        title: "Rations Remaining",
        story: "From 58 barrels of fresh water, the crew used 23 during the crossing. How many remain?",
        equation: "58 − 23 = ?",
        startValue: 58,
        targetValue: 35,
        hint: "Subtract 2 from Tens (5→3) and 3 from Ones (8→5) to leave 35 barrels.",
        guideMode: "subtraction"
      },
      {
        id: "3-2",
        title: "Reef Sounding",
        story: "The seabed rises! Depth drops by 38 fathoms from 72. Borrow 1 Ten into Ones to compute it.",
        equation: "72 − 38 = ?",
        startValue: 72,
        targetValue: 34,
        hint: "Borrow 1 Ten so Ones becomes 12. 12 − 8 = 4 Ones, and 6 − 3 = 3 Tens. Target: 34.",
        guideMode: "subtraction"
      }
    ]
  },
  {
    id: 4,
    name: "Navigation Challenges",
    shortTitle: "Open Sea",
    difficulty: "Hard",
    badgeClass: "badge-hard",
    timeLimit: 135,
    description: "Combine addition and subtraction to lock accurate compass bearings.",
    showCompass: true,
    challenges: [
      {
        id: "4-1",
        title: "Eastward Heading",
        story: "Sailing East (90°), turn +45° starboard, then correct −15° port. Set your final bearing!",
        equation: "90° + 45° − 15° = ?",
        startValue: 90,
        targetValue: 120,
        hint: "90 + 45 = 135, then 135 − 15 = 120° (South-East course).",
        guideMode: "navigation"
      },
      {
        id: "4-2",
        title: "Storm Detour",
        story: "From heading 240°, detour −85° to dodge a squall, then swing +35° back toward port.",
        equation: "240° − 85° + 35° = ?",
        startValue: 240,
        targetValue: 190,
        hint: "240 − 85 = 155, then 155 + 35 = 190°. Watch the compass needle align!",
        guideMode: "navigation"
      }
    ]
  },
  {
    id: 5,
    name: "Master Navigator",
    shortTitle: "Lighthouse Meridian",
    difficulty: "Expert",
    badgeClass: "badge-expert",
    timeLimit: 150,
    description: "Command all four brass rods and guide the flagship home.",
    showCompass: true,
    challenges: [
      {
        id: "5-1",
        title: "Grand Passage",
        story: "At mile 345, sail 278 miles north and backtrack 123 miles around the shoals.",
        equation: "345 + 278 − 123 = ?",
        startValue: 345,
        targetValue: 500,
        hint: "345 + 278 = 623. Subtract 123 to reach an exact 500 nautical miles!",
        guideMode: "master"
      },
      {
        id: "5-2",
        title: "Lighthouse Meridian",
        story: "Final lock! From 1024 miles, log +486 miles with the current, then −310 miles into harbor.",
        equation: "1024 + 486 − 310 = ?",
        startValue: 1024,
        targetValue: 1200,
        hint: "1024 + 486 = 1510. Subtract 310 to lock the flagship beacon at 1200!",
        guideMode: "master"
      }
    ]
  }
];
