// Sound: WebAudio only, everything synthesised — no audio files. A low warm drone
// hums through the session and a soft chime sounds when a piece settles. Both fade
// as the dusk deepens. Sound starts only after the player's first interaction
// (browser autoplay rule) and a mute toggle is always present.

const DRONE_HZ = 110;      // low warm drone
const HUM_HZ = 220;        // soft warmth above it
const DRONE_START_VOL = 0.05;
const QUIET_VOL = 0.01;    // drone at the dimmest

let context = null;
let master = null;
let drone = null;
let hum = null;
let droneGain = null;
let started = false;
let muted = false;

function ensure() {
  if (context) return;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(context.destination);

  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 220;
  filter.connect(master);

  drone = context.createOscillator();
  drone.type = 'triangle';
  drone.frequency.value = DRONE_HZ;
  drone.connect(filter);

  hum = context.createOscillator();
  hum.type = 'sine';
  hum.frequency.value = HUM_HZ;
  const humGain = context.createGain();
  humGain.gain.value = 0.03;
  hum.connect(humGain);
  humGain.connect(filter);
}

export function createAudio() {
  return {
    // Begin the drone on the first interaction; ramped in, never a pop.
    start() {
      ensure();
      if (started) return;
      context.resume();
      drone.start();
      hum.start();
      master.gain.linearRampToValueAtTime(muted ? 0 : 1, context.currentTime + 1.0);
      droneGain = context.createGain();
      droneGain.gain.value = DRONE_START_VOL;
      droneGain.connect(context.destination); // separate soft bus for the drone
      // Re-wire: drone plays through its own gain so the dusk can quiet it alone.
      drone.disconnect();
      drone.connect(droneGain);
      droneGain.connect(master);
      started = true;
    },
    // Soft chime when a ring settles: two decaying sine tones.
    chime() {
      if (!started || muted || !context) return;
      const now = context.currentTime;
      const high = context.createOscillator();
      high.type = 'sine';
      high.frequency.value = 660;
      const low = context.createOscillator();
      low.type = 'sine';
      low.frequency.value = 520;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.7);
      high.connect(gain);
      low.connect(gain);
      gain.connect(master);
      high.start(now);
      low.start(now);
      high.stop(now + 0.8);
      low.stop(now + 0.8);
    },
    // Mute / un-mute everything, smoothly.
    setMuted(value) {
      muted = !!value;
      if (!master) return;
      master.gain.linearRampToValueAtTime(muted ? 0 : 1, context.currentTime + 0.3);
    },
    isMuted() { return muted; },
    // Quiet the drone as the dusk deepens; call each frame with 0 (bright) .. 1 (dimmest).
    setDusk(t) {
      if (!droneGain) return;
      const vol = QUIET_VOL + (DRONE_START_VOL - QUIET_VOL) * (1 - t);
      droneGain.gain.linearRampToValueAtTime(vol, context.currentTime + 0.05);
    },
  };
}
