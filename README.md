# Cinder Court: Ashen Duels

An original card duel for the make.fun "Make the best card game" bounty.
It runs offline in a desktop browser from the static files in `game/`,
with keyboard and mouse and no network request.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder with any
static file server). You and the Ashen Magistrate each start at 24 life
with a five card hand lying face up, so every turn is a reading exercise:
his threats are visible, and so are yours.

- Click a glowing card, or press keys 1-6, to play it for its energy cost.
- Energy refills each turn and grows from 3 to 8 as rounds pass.
- The second card of the same suit in one turn resonates: its numbers
  grow by 2 and the court awards favour.
- Four suits, each with its own shape and colour: Ember damage, Tide
  drawing and mending, Thorn damage with guard, Stone shields and
  finishers.
- From round 10, falling ash damages the active duelist each turn, so a
  duel of shields still ends.
- Space or the End Turn button hands the table to the Magistrate. M
  toggles sound, R restarts after a duel.

First life total to zero decides the duel, on a victory or defeat screen
with rounds, remaining life, court favour and biggest hit.

## Layout

- `game/index.html`, `game/style.css`: the court and the cards (DOM, so
  costs, suits and values stay crisp at any size)
- `game/src/cards.js`: the 16 card pool and deck building
- `game/src/state.js`: duel rules, resonance, reshuffle, ash
- `game/src/ai.js`: the Magistrate's judgement
- `game/src/render.js`: table rendering and floating numbers
- `game/src/audio.js`: synthesized WebAudio sounds, no audio files
- `game/src/shots.js`: deterministic screenshot poses
- `game/src/main.js`: entry point and turn choreography
- `main.ts`: hand-in program, copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `vendor/makefun-game.ts`: vendored make.fun library, unchanged

MIT licensed. See `LICENSE`.
