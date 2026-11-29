// Render: the dusk, the rings and their star-petals, the breathing cue, all in a
// calm low-contrast palette — deep indigo dusk, warm amber glow, soft cream text.
// Nothing flashes, nothing pops.

const TAU = Math.PI * 2;
const AMBER = '#f5c96e';
const CREAM = '#e8e6d0';
const INDIGO = '#1e1a38';
const BG = '#0f0a24';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let width = 0;
  let height = 0;
  return {
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.parentElement.clientWidth || canvas.clientWidth;
      height = canvas.parentElement.clientHeight || canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    size() { return { width, height }; },
    // Draw one frame. `state`: { rings, settled, duskAlpha, breath, selectedIndex,
    // shot (staging), time }.
    draw(state) {
      const w = state.width;
      const h = state.height;
      const cx = w / 2;
      const cy = h / 2;
      const ringAlpha = state.ringAlpha === undefined ? 1 : state.ringAlpha;

      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);

      // The dusk overlay: deepens as pieces settle, never below readable.
      if (state.duskAlpha > 0) {
        ctx.fillStyle = `rgba(30, 26, 56, ${state.duskAlpha})`;
        ctx.fillRect(0, 0, w, h);
      }

      // The constellation line the rings are turning toward — faint, always there.
      ctx.strokeStyle = 'rgba(232, 230, 208, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, state.rings[state.rings.length - 1].radius + 22, 0, TAU);
      ctx.stroke();

      ctx.globalAlpha = ringAlpha;
      for (let i = 0; i < state.rings.length; i++) this.drawRing(state.rings[i], i, cx, cy, state);
      ctx.globalAlpha = 1;

      // Breathing cue: a single slow circle closing the session.
      if (state.breath && state.breath.active()) {
        const r = state.breath.radius();
        const pulse = 0.55 + 0.15 * Math.sin(Date.now() / 700);
        const dimmed = state.duskAlpha > 0.3;
        const strength = dimmed ? 1 : 0.6;
        ctx.fillStyle = `rgba(245, 201, 110, ${pulse * strength})`;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = `rgba(245, 201, 110, ${0.35 * strength})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 10, 0, TAU);
        ctx.stroke();

        // The breath pace, shown above the circle: "breathe in…" growing,
        // "breathe out…" shrinking, both slow and quiet.
        ctx.fillStyle = `rgba(232, 230, 208, ${0.75 * strength})`;
        ctx.font = '15px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.breath.label(), cx, cy - r - 30);
      }

      if (state.breath && state.breath.closed()) {
        ctx.fillStyle = CREAM;
        ctx.font = 'bold 20px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('goodnight.', cx, cy - 10);
        ctx.font = '14px ui-sans-serif, system-ui, sans-serif';
        ctx.fillStyle = 'rgba(232, 230, 208, 0.55)';
        ctx.fillText('click or press any key to rest again', cx, cy + 18);
      }
    },

    drawRing(ring, index, cx, cy, state) {
      const settled = ring.settled;
      const glow = settled ? 0.35 : 0.08;
      ctx.lineWidth = 3;
      ctx.strokeStyle = settled ? AMBER : `rgba(232, 230, 208, ${0.18 + glow})`;
      ctx.beginPath();
      ctx.arc(cx, cy, ring.radius, 0, TAU);
      ctx.stroke();

      // Petals: tiny stars at their angles on the ring. Settled rings glow amber.
      ring.petals.forEach((rel, k) => {
        const angle = state.shot ? ring.offset + rel : ring.offset + rel;
        const x = cx + Math.cos(angle) * ring.radius;
        const y = cy + Math.sin(angle) * ring.radius;
        const settledAngle = Math.abs(angle - (ring.target + rel)) < 0.15 || settled;
        ctx.fillStyle = settled ? AMBER : `rgba(232, 230, 208, ${0.35})`;
        ctx.beginPath();
        ctx.arc(x, y, settled ? 4.5 : 3, 0, TAU);
        ctx.fill();
        if (settled) {
          ctx.fillStyle = `rgba(245, 201, 110, 0.25)`;
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, TAU);
          ctx.fill();
        }
      });

      // Selected ring: a small bright marker at its top angle.
      if (state.selectedIndex === index && !settled) {
        const a = ring.offset;
        const x = cx + Math.cos(a) * ring.radius;
        const y = cy + Math.sin(a) * ring.radius;
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, TAU);
        ctx.fill();
      }
    },
  };
}
