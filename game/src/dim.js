// The dusk: as pieces settle the overlay deepens and the ambient sound quiets,
// smoothly and continuously — never a sudden jump in light or volume. The puzzle
// stays readable at the dimmest: the overlay never passes half opacity.

const DUSK_MAX_ALPHA = 0.50; // deepest dusk, the puzzle still shows through
const QUIET_TO = 0.20;       // drone keeps a fifth of its volume at the dimmest

export function createDusk() {
  let alpha = 0;
  let targetAlpha = 0;
  return {
    get alpha() { return alpha; },
    // Call each frame with the settled fraction (0 .. 1); alpha eases toward it.
    update(fraction, dt) {
      targetAlpha = fraction * DUSK_MAX_ALPHA;
      alpha += (targetAlpha - alpha) * Math.min(dt * 2.5, 1);
    },
    // Ambient volume for the current alpha, 1 at bright start down to QUIET_TO.
    volume() {
      const t = alpha / DUSK_MAX_ALPHA;
      return 1 - (1 - QUIET_TO) * t;
    },
    reset() {
      alpha = 0;
      targetAlpha = 0;
    },
  };
}
