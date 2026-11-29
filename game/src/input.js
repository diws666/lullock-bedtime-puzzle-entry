// Controls: mouse drag turns a ring, click selects a ring, arrow keys / A-D turn
// the selected ring. Mouse and keyboard both work; one ring turns at a time and
// every turn eases slowly, never instantly.

export function createInput(canvas, onSelect, onTurn) {
  let selected = 0;
  let dragging = null; // { ring, startAngle, startGoal }

  function pointerOf(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function angleOf(point, center) {
    return Math.atan2(point.y - center.y, point.x - center.x);
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const point = pointerOf(event);
    const rect = canvas.getBoundingClientRect();
    const center = { x: rect.width / 2, y: rect.height / 2 };
    const index = ringLookup(point, center);
    if (index < 0) return;
    if (!onSelect(index)) return;
    selected = index;
    dragging = { ring: index, startAngle: angleOf(point, center), startGoal: ringGoal(index) };
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const point = pointerOf(event);
    const rect = canvas.getBoundingClientRect();
    const center = { x: rect.width / 2, y: rect.height / 2 };
    const angle = angleOf(point, center);
    let delta = angle - dragging.startAngle;
    while (delta < -Math.PI) delta += Math.PI * 2;
    while (delta > Math.PI) delta -= Math.PI * 2;
    onTurn(dragging.ring, dragging.startGoal + delta);
  });

  canvas.addEventListener('pointerup', () => { dragging = null; });
  canvas.addEventListener('pointercancel', () => { dragging = null; });

  window.addEventListener('keydown', (event) => {
    if (dragging) return;
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      event.preventDefault();
      onTurn(selected, ringGoal(selected) - 0.28);
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      event.preventDefault();
      onTurn(selected, ringGoal(selected) + 0.28);
    }
  });

  // Filled in by the app once the puzzle exists.
  let ringLookup = () => -1;
  let ringGoal = () => 0;
  return {
    setRingLookup(fn) { ringLookup = fn; },
    setRingGoal(fn) { ringGoal = fn; },
    selected() { return selected; },
  };
}
