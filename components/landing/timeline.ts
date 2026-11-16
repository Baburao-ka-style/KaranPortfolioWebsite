// Scroll position inside the pinned landing, shared by the DOM overlay and the 3D scene
// without going through React state (it changes every frame).
export const journey = {
  progress: 0,
  // scene clock time once the first frame has compiled; -1 until then, and to replay the opening
  readyAt: -1,
  // true while the scene fills the screen, so the code field behind the page can rest
  covering: false,
};

// Seconds since the scene appeared, so a slow shader compile doesn't eat the opening animation
export const sinceReady = (elapsed: number) => (journey.readyAt < 0 ? 0 : elapsed - journey.readyAt);

export const beats = [
  { id: "boot", label: "Boot", start: 0, end: 0.1 },
  { id: "descent", label: "Descent", start: 0.1, end: 0.35 },
  { id: "discovery", label: "Discovery", start: 0.35, end: 0.5 },
  { id: "design", label: "Design", start: 0.5, end: 0.62 },
  { id: "build", label: "Build", start: 0.62, end: 0.75 },
  { id: "launch", label: "Launch", start: 0.75, end: 0.85 },
  { id: "handoff", label: "Handoff", start: 0.85, end: 1 },
] as const;

// One plain line per beat, shown over the scene.
export const lines = [
  { id: "descent", start: 0.16, end: 0.33, text: "A city full of screens, all fighting to be seen." },
  { id: "discovery", start: 0.37, end: 0.49, text: "First, I learn your business." },
  { id: "design", start: 0.51, end: 0.61, text: "Then we design it together." },
  { id: "build", start: 0.63, end: 0.74, text: "Then I build it." },
  { id: "launch", start: 0.76, end: 0.92, text: "Then it goes live." },
] as const;

// The moment the finished site is up on the billboard and the camera starts flying into it
export const LIVE = 0.75;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// Story progress for a scroll position through the landing (both 0 to 1). The story moves at one
// pace up to the finished build; the fly-in after it takes a third as much scrolling, so the camera
// goes straight into the screen; the last stretch, where the screen fills the view and the page
// fades in, is back at the normal pace.
const PACE: [scroll: number, progress: number][] = [
  [0, 0],
  [0.863, LIVE],
  [0.932, 0.94],
  [1, 1],
];
export function progressAt(scroll: number) {
  let i = 1;
  while (i < PACE.length - 1 && scroll > PACE[i][0]) i++;
  const [s0, p0] = PACE[i - 1];
  const [s1, p1] = PACE[i];
  return p0 + ((clamp01(scroll) - s0) / (s1 - s0)) * (p1 - p0);
}

// 0 before a, 1 after b, eased in between
export function range(p: number, a: number, b: number) {
  const t = clamp01((p - a) / (b - a));
  return t * t * (3 - 2 * t);
}

// Fades in after a and out before b, with a short ramp at each end.
export function window01(p: number, a: number, b: number, ramp = 0.02) {
  return Math.min(range(p, a, a + ramp), 1 - range(p, b - ramp, b));
}

export function beatAt(p: number) {
  const i = beats.findIndex((b) => p >= b.start && p < b.end);
  return i === -1 ? beats.length - 1 : i;
}
