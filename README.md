# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/diws666/lullock-bedtime-puzzle-entry/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/diws666/lullock-bedtime-puzzle-entry/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Bounty: https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95

## The game

Lullock is one slow bedtime puzzle per session: five concentric rings of star-petals, each scattered at the start. You turn one ring at a time — drag it, click to select it, then ← → / A–D — and settle it into its quiet angle. Every turn eases over about 1.5 seconds, never instant; settling a ring is a soft amber glow, never a flash or pop. There is no score, no timer, no fail state, nothing that rushes or startles.

As rings settle, the session deepens into dusk: the overlay grows darker a little with every settled ring and the ambient drone quiets with it, smoothly and continuously. The puzzle stays readable right to the dimmest stage — deep indigo dusk, warm amber glow, soft cream text.

When the last ring settles, the puzzle fades into a single slow breathing circle: growing on "breathe in…" (about 4 s), shrinking on "breathe out…" (about 6 s), for a few slow breaths, then a quiet "goodnight."

## How to play

Open `game/index.html` in any desktop browser — it is plain static files, works offline, and makes no network requests.

- Drag a ring to turn it, or click a ring to select it.
- With a ring selected, press ← / A or → / D to turn it one gentle step.
- A ring can only turn while no other ring is still easing; one ring turns at a time.
- Settle every ring and the breathing cue closes the session. Click or press any key on "goodnight." to rest again.
- The sound toggle ("sound on"/"sound off") is always present. Sound is synthesised with WebAudio (a low warm drone plus a soft chime on each settle) and starts only after your first interaction.

## Hand-in

`main.ts` at the root copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json` with `buildDossier` from the vendored `vendor/makefun-game.ts`. Screenshots are real browser renders of the game at `?shot=start&seed=1`, `?shot=mid&seed=1`, `?shot=dim&seed=1` and `?shot=breath&seed=1`.
