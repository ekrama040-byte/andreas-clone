export type NoteCategory = "Culture" | "Wayfinding" | "Interaction";
export type NoteTone = "blue" | "orange" | "pink" | "green";
export type NoteScene = "horizon" | "road" | "signpost" | "disc";

export interface TasteNote {
  number: string;
  slug: string;
  date: string;
  lines: [string, string];
  title: string;
  category: NoteCategory;
  tone: NoteTone;
  scene: NoteScene;
  seed: number;
  summary: string;
  body: string[];
}

export const NOTE_PALETTES: Record<
  NoteTone,
  { deep: string; mid: string; soft: string; pale: string }
> = {
  blue: {
    deep: "#00AAFF",
    mid: "#66CCFF",
    soft: "#CBEFFF",
    pale: "#F5FBFF",
  },
  orange: {
    deep: "#F59300",
    mid: "#FFB84D",
    soft: "#FDE2B8",
    pale: "#FFFBF2",
  },
  pink: {
    deep: "#FF44AA",
    mid: "#FF99D2",
    soft: "#FFD6EC",
    pale: "#F9F6F8",
  },
  green: {
    deep: "#3CC882",
    mid: "#8EE2B6",
    soft: "#CEF3DF",
    pale: "#F5FCF8",
  },
};

export const TASTE_NOTES: TasteNote[] = [
  {
    number: "01",
    slug: "taste-is-a-muscle",
    date: "2026-09",
    lines: ["Train", "the eye"],
    title: "Taste is a muscle",
    category: "Culture",
    tone: "blue",
    scene: "horizon",
    seed: 11,
    summary:
      "An agent can build anything I ask for and still can't tell me which version is good. Telling is a muscle.",
    body: [
      "Speed used to be the bottleneck. Now you can generate ten plausible layouts before lunch, and nine of them will look fine until you actually use them.",
      "I train taste the same way you train anything else: by looking closely at great work, naming out loud why it works, remaking the hard part from scratch, and shipping what holds up.",
    ],
  },
  {
    number: "02",
    slug: "why-korea-paints-its-roads-pink",
    date: "2026-10",
    lines: ["Follow", "the colour"],
    title: "Why does Korea paint its roads pink?",
    category: "Wayfinding",
    tone: "orange",
    scene: "road",
    seed: 22,
    summary:
      "Korean highway wayfinding and how colour reduces cognitive load in split-second decisions.",
    body: [
      "At 100 km/h on a multi-lane junction, reading text is already too slow. Painting the lane itself pink or green turns a reading task into a peripheral-vision match.",
      "Good interfaces work the same way: when a user is moving fast, the path should be obvious before a single label is read.",
    ],
  },
  {
    number: "03",
    slug: "design-first",
    date: "2026-10",
    lines: ["Design", "first"],
    title: "Design first, build the system underneath",
    category: "Culture",
    tone: "pink",
    scene: "signpost",
    seed: 33,
    summary:
      "Why starting from words, tokens, and motion produces cleaner software than bolting polish on at the end.",
    body: [
      "When design happens in the same repo as production code, you stop defending static screenshots and start tuning real interactions.",
      "Every spacing token and curve becomes a shared decision the whole team can feel immediately.",
    ],
  },
  {
    number: "04",
    slug: "hidden-system",
    date: "2026-10",
    lines: ["Hidden", "system"],
    title: "The hidden system inside simple tools",
    category: "Culture",
    tone: "green",
    scene: "disc",
    seed: 44,
    summary:
      "Simple surfaces only stay simple when the constraints underneath them are strict.",
    body: [
      "The quietest interfaces usually hide the most opinionated grids, state machines, and naming rules underneath.",
      "Subtracting controls is easy; keeping the remaining ones effortless takes real architecture.",
    ],
  },
  {
    number: "05",
    slug: "quiet-craft",
    date: "2026-09",
    lines: ["Quiet", "craft"],
    title: "Details nobody notices until they're missing",
    category: "Culture",
    tone: "blue",
    scene: "horizon",
    seed: 55,
    summary:
      "Optical alignment, hover intent delays, and the tiny tolerances that make software feel calm.",
    body: [
      "Most users can't explain why one app feels steady and another feels twitchy, but they feel it within three seconds.",
      "A 400ms tooltip delay or a 1px optical nudge rarely makes a changelog, yet it sets the whole tone of a product.",
    ],
  },
  {
    number: "06",
    slug: "clear-path",
    date: "2026-09",
    lines: ["Clear", "path"],
    title: "Wayfinding inside dense software",
    category: "Wayfinding",
    tone: "orange",
    scene: "road",
    seed: 66,
    summary:
      "Helping people know where they are, where they came from, and what happens next.",
    body: [
      "Spatial continuity beats clever navigation. When a page shrinks, slides, or expands from where you clicked, your brain never loses the map.",
      "Motion is wayfinding first and decoration last.",
    ],
  },
  {
    number: "07",
    slug: "small-joys",
    date: "2026-08",
    lines: ["Small", "joys"],
    title: "Leaving one joyful thing no spreadsheet asked for",
    category: "Interaction",
    tone: "pink",
    scene: "signpost",
    seed: 77,
    summary:
      "Why a tiny galloping horse or a ticket slot makes a product memorable.",
    body: [
      "Pure utility gets you to parity. A single human detail—something built with care that didn't have to exist—makes people remember who made it.",
      "Keep it fast, keep it out of the way, and reward curiosity.",
    ],
  },
  {
    number: "08",
    slug: "make-it-feel-right",
    date: "2026-08",
    lines: ["Make it", "feel right"],
    title: "Tuning springs by hand",
    category: "Culture",
    tone: "green",
    scene: "disc",
    seed: 88,
    summary:
      "Why the right easing curve matters more than the duration number.",
    body: [
      "Two transitions can both last 380ms and feel completely different. One drags; the other snaps into place with weight.",
      "Test motion on real clicks, back-to-back, until you stop noticing the animation and only feel the response.",
    ],
  },
  {
    number: "09",
    slug: "cut-to-the-edge",
    date: "2026-07",
    lines: ["Cut to", "the edge"],
    title: "Precision and joy in the same frame",
    category: "Culture",
    tone: "blue",
    scene: "horizon",
    seed: 99,
    summary:
      "Notes from standing in front of Matisse's cut-outs.",
    body: [
      "Cutting directly into colour with scissors forces every edge to commit. There is no muddy gradient to hide behind.",
      "Pixel grids and sharp typographic hierarchies give software that same unmistakable clarity.",
    ],
  },
  {
    number: "10",
    slug: "ship-early",
    date: "2026-07",
    lines: ["Ship", "early"],
    title: "Real prototypes beat perfect decks",
    category: "Culture",
    tone: "orange",
    scene: "road",
    seed: 101,
    summary:
      "Putting something clickable in a founder's hands on day two changes the whole conversation.",
    body: [
      "Ten minutes with a live prototype surfaces edge cases that ten hours of slide reviews will miss.",
      "Build the smallest real slice first, then sharpen it in public.",
    ],
  },
  {
    number: "11",
    slug: "keep-the-spark",
    date: "2026-06",
    lines: ["Keep the", "spark"],
    title: "Building tools between projects",
    category: "Culture",
    tone: "pink",
    scene: "signpost",
    seed: 112,
    summary:
      "How small weekend shaders and experiments feed back into client work.",
    body: [
      "Side experiments are where you discover techniques without a deadline breathing down your neck.",
      "Half of the patterns I ship in production started as a two-hour toy.",
    ],
  },
];