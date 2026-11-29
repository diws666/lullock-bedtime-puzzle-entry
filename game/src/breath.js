// The closing breathing cue: a single slow circle, growing on "breathe in…"
// (about 4 s) and shrinking on "breathe out…" (about 6 s), for a few slow
// breaths, then a quiet "goodnight." No score, no timer, no fail state — just
// the cue and the dark.

const BREATHE_IN = 4.0;   // seconds growing
const BREATHE_OUT = 6.0;  // seconds shrinking
const BREATHS = 4;
const CORE_RADIUS = 40;
const FULL_RADIUS = 260;

export function createBreath() {
  let phase = 'in';      // 'in' growing, 'out' shrinking
  let t = 0.0;           // seconds inside the current phase
  let cycle = 0;         // completed in-and-out breaths
  let done = false;
  let goodnightSince = null;

  return {
    // True while the cue runs; false once "goodnight." is showing.
    active() { return !done; },
    // Showing "goodnight." after the last breath.
    closed() { return done; },
    update(dt) {
      if (done) return;
      const dur = phase === 'in' ? BREATHE_IN : BREATHE_OUT;
      t += dt;
      if (t >= dur) {
        t = 0;
        phase = phase === 'in' ? 'out' : 'in';
        if (phase === 'in') {
          cycle += 1;
          if (cycle >= BREATHS) { done = true; goodnightSince = 0; }
        }
      }
    },
    // Circle radius for the current moment.
    radius() {
      const p = phase === 'in' ? t / BREATHE_IN : 1 - t / BREATHE_OUT;
      return CORE_RADIUS + p * (FULL_RADIUS - CORE_RADIUS);
    },
    label() { return phase === 'in' ? 'breathe in…' : 'breathe out…'; },
    // Seconds since "goodnight." began showing (0 at the first frame).
    goodnightAge() { return goodnightSince === null ? null : goodnightSince; },
    tickGoodnight(dt) {
      if (done && goodnightSince !== null) goodnightSince += dt;
    },
  };
}
