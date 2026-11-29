// The puzzle: five concentric rings of star-petals, each ring turning toward its
// own quiet angle. One ring turns at a time and never instantly: every turn eases
// over about a second and a half. When a ring's rotation settles on its target its
// petals glow amber and the ring locks in place. Settle every ring and the session
// closes on the breathing cue. No score, no timer, no fail state.

const TAU = Math.PI * 2;
const RING_COUNT = 5;
const BASE_RADIUS = 80;
const RING_STEP = 56;
const PETALS_PER_RING = [6, 8, 6, 8, 6];
const SETTLE_TOLERANCE = 0.10; // radians
const EASE_DURATION = 1500;    // ms per turn, never instant
const KEY_STEP = 0.28;         // radians per key press
const DUSK_MAX_ALPHA = 0.50; // dimmest the dusk overlay ever gets

// Tiny seeded PRNG: the same seed stages the same puzzle, so screenshots reproduce.
export function createRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

function clampAngle(a) {
  let r = a % TAU;
  if (r < 0) r += TAU;
  return r;
}

function angularDistance(a, b) {
  let d = Math.abs(clampAngle(a - b));
  if (d > Math.PI) d = TAU - d;
  return d;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function createPuzzle(seed) {
  const random = createRandom(seed);
  const rings = [];
  for (let i = 0; i < RING_COUNT; i++) {
    const radius = BASE_RADIUS + i * RING_STEP;
    const count = PETALS_PER_RING[i];
    // Relative petal angles stay fixed on the ring; the ring's target angle turns
    // the whole constellation spoke into quiet alignment.
    const petals = [];
    for (let k = 0; k < count; k++) petals.push((TAU / count) * k + (random() - 0.5) * 0.15);
    const target = clampAngle((TAU / RING_COUNT) * i + (random() - 0.5) * 0.6);
    const offset = clampAngle(target + (random() * 1.0 + 0.35)); // scattered start
    rings.push({
      radius,
      count,
      petals,
      target,
      offset,
      goal: offset,   // where the player is turning the ring
      settled: false,
      easeStart: 0,   // performance.now() when the current ease began
      easeFrom: offset,
      easeTo: offset,
    });
  }
  return { rings, settledCount: 0, selected: 0 };
}

export function ringAngle(ring, angleIndex) {
  return clampAngle(ring.offset + ring.petals[angleIndex]);
}

export function selectRing(puzzle, index) {
  if (index < 0 || index >= RING_COUNT || puzzle.rings[index].settled) return false;
  // Only one ring turns at a time, and never while another ring is still easing.
  const active = puzzle.rings.some((r) => !r.settled && Date.now() - r.easeStart < EASE_DURATION);
  if (active) return false;
  puzzle.selected = index;
  return true;
}

export function turnRing(puzzle, index, goalAngle) {
  const ring = puzzle.rings[index];
  if (!ring || ring.settled) return;
  const active = puzzle.rings.some((r) => !r.settled && Date.now() - r.easeStart < EASE_DURATION);
  if (active) return;
  const now = Date.now();
  ring.easeStart = now;
  ring.easeFrom = ring.offset;
  ring.easeTo = clampAngle(goalAngle);
  ring.goal = ring.easeTo;
}

// A frame of slow easing. Returns the rings whose settle state changed this frame.
export function update(puzzle, dt) {
  const now = Date.now();
  let changed = [];
  for (const ring of puzzle.rings) {
    if (ring.settled) continue;
    const elapsed = now - ring.easeStart;
    const t = Math.min(elapsed / EASE_DURATION, 1);
    ring.offset = clampAngle(ring.easeFrom + (ring.easeTo - ring.easeFrom) * easeInOutCubic(t));
    if (t >= 1) ring.offset = ring.easeTo;
    if (!ring.settled && angularDistance(ring.offset, ring.target) < SETTLE_TOLERANCE && angularDistance(ring.goal, ring.target) < SETTLE_TOLERANCE) {
      ring.settled = true;
      ring.offset = ring.target;
      ring.goal = ring.target;
      puzzle.settledCount += 1;
      changed.push(ring);
    }
  }
  return changed;
}

export function settledFraction(puzzle) {
  return puzzle.settledCount / RING_COUNT;
}

export function allSettled(puzzle) {
  return puzzle.settledCount >= RING_COUNT;
}
