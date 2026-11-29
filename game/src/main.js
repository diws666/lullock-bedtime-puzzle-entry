// Boot and the one loop: Lullock, one slow rotating puzzle per session. Every
// turn eases over about a second and a half; the scene gradually dims and quiets
// as pieces settle; the last ring closes on a breathing cue. No score, no timer,
// no fail state. ?shot=start|mid|dim|breath&seed=1 stages a session for a
// screenshot (the same seed stages the same puzzle, so the shots reproduce).
import { createPuzzle, update as updatePuzzle, turnRing as turnTo } from './puzzle.js';
import { createDusk } from './dim.js';
import { createBreath } from './breath.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';

const TAU = Math.PI * 2;
function clampAngle(a) {
  let r = a % TAU;
  if (r < 0) r += TAU;
  return r;
}

const canvas = document.getElementById('game');
const controls = document.getElementById('controls');
const muteBtn = document.getElementById('mute');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot'); // null | 'start' | 'mid' | 'dim' | 'breath'
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const puzzle = createPuzzle(seed);
const dusk = createDusk();
const breath = createBreath();
const renderer = createRenderer(canvas);
const audio = createAudio();

renderer.resize();
window.addEventListener('resize', () => renderer.resize());

let audioStarted = false;
let breathBegan = false;
let breathStartedAt = 0;
let resting = false; // "goodnight." is showing
let shotFrames = 0;

function settleRing(index) {
  const ring = puzzle.rings[index];
  ring.offset = ring.target;
  ring.goal = ring.target;
  if (!ring.settled) {
    ring.settled = true;
    puzzle.settledCount += 1;
  }
}

function restart() {
  Object.assign(puzzle, createPuzzle(seed));
  Object.assign(breath, createBreath());
  breathBegan = false;
  breathStartedAt = 0;
  resting = false;
  dusk.reset();
  controls.style.display = '';
  muteBtn.textContent = 'sound on';
  muteBtn.classList.remove('off');
}

function beginBreath() {
  breathBegan = true;
  breathStartedAt = performance.now();
  controls.style.display = 'none';
}

// Exposed for the local playtest harness only (never read by the game itself).
window.__lullock = { puzzle, turnTo, settleRing, dusk };

function settleShot(name) {
  if (name === 'start') {
    const ring = puzzle.rings[0];
    turnTo(puzzle, 0, clampAngle(ring.goal + 0.9));
  } else if (name === 'mid') {
    settleRing(0);
    settleRing(1);
    puzzle.selected = 2;
  } else if (name === 'dim') {
    settleRing(0);
    settleRing(1);
    settleRing(2);
    settleRing(3);
    const ring = puzzle.rings[4];
    turnTo(puzzle, 4, clampAngle(ring.goal + 0.5));
  } else if (name === 'breath') {
    for (let i = 0; i < puzzle.rings.length; i++) settleRing(i);
  }
}

if (shot) {
  settleShot(shot);
  if (shot === 'breath') beginBreath();
}

const input = createInput(canvas,
  // click selects a ring
  (index) => {
    if (!audioStarted) { audio.start(); audioStarted = true; }
    if (resting) { restart(); return false; }
    puzzle.selected = index;
    return true;
  },
  // drag / key turns the selected ring toward an absolute angle
  (index, angle) => {
    if (!audioStarted) { audio.start(); audioStarted = true; }
    if (resting) return;
    turnTo(puzzle, index, clampAngle(angle));
  }
);

input.setRingLookup((point, center) => {
  let best = -1;
  let bestGap = Infinity;
  for (let i = 0; i < puzzle.rings.length; i++) {
    const dx = point.x - center.x;
    const dy = point.y - center.y;
    const distance = Math.hypot(dx, dy);
    const gap = Math.abs(distance - puzzle.rings[i].radius);
    if (gap < 26 && gap < bestGap) { bestGap = gap; best = i; }
  }
  return best;
});
input.setRingGoal((index) => puzzle.rings[index].goal);

muteBtn.addEventListener('pointerdown', (event) => {
  event.stopPropagation();
});
muteBtn.addEventListener('click', () => {
  if (!audioStarted) { audio.start(); audioStarted = true; }
  audio.setMuted(!audio.isMuted());
  muteBtn.textContent = audio.isMuted() ? 'sound off' : 'sound on';
  muteBtn.classList.toggle('off', audio.isMuted());
});

window.addEventListener('pointerdown', () => {
  if (!audioStarted && !shot) { audio.start(); audioStarted = true; }
  if (resting) restart();
});
window.addEventListener('keydown', (event) => {
  if (!audioStarted && !shot && (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'a' || event.key === 'd' || event.key === 'A' || event.key === 'D')) {
    audio.start(); audioStarted = true;
  }
  if (resting && event.key.length === 1) restart();
});

// input.js handles the arrow keys itself; this keeps the reference alive.
window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'a' || event.key === 'd' || event.key === 'A' || event.key === 'D') {
    event.preventDefault();
  }
});

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;

  const fraction = puzzle.settledCount / puzzle.rings.length;
  dusk.update(fraction, dt);
  audio.setDusk(fraction);

  if (!shot) {
    const settledJustNow = updatePuzzle(puzzle, dt);
    if (settledJustNow.length && audioStarted) audio.chime();
    if (!breathBegan && puzzle.settledCount >= puzzle.rings.length) beginBreath();
    if (breathBegan) {
      breath.update(dt);
      if (breath.closed()) resting = true;
    }
  } else {
    // A staged shot still runs the easing so a turned ring shows mid-turn (or
    // settled) instead of freezing at its start angle; chimes stay silent
    // because audio never starts in a staged shot.
    updatePuzzle(puzzle, dt);
    if (breath.active()) breath.update(dt);
    shotFrames += 1;
    if (shotFrames === 60) window.__shotReady = true;
  }

  let ringAlpha = 1;
  if (breathBegan && breath.active()) {
    // Cross-fade the puzzle out into the breathing circle over the first "in".
    ringAlpha = Math.max(0, 1 - breathUpdateAge() / 1.5);
  }

  renderer.draw({
    width: canvas.clientWidth,
    height: canvas.clientHeight,
    rings: puzzle.rings,
    selectedIndex: puzzle.selected,
    duskAlpha: dusk.alpha,
    breath: breathBegan ? breath : null,
    ringAlpha,
  });
}

// Age inside the current breath phase, seconds.
function breathUpdateAge() {
  if (!breathStartedAt) return 0;
  return Math.min((performance.now() - breathStartedAt) / 1000, 1.5);
}

requestAnimationFrame(frame);
