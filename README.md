# Pokémon Overfit

A fan-made Pokémon roguelike in the style of the Game Boy Advance games: walk pixel-art routes, towns, caves and gyms, catch Pokémon, fight single battles with third-generation rules, and beat the Elite Four. Every trainer is played by the MIND, a small neural network with search that writes down your habits and uses them. It never sees the move you are picking.

Free, no ads, no permissions, no network. All art, maps, fonts and music come from the pokeemerald-expansion project next door (`../emerald-roguelike`); Pokémon belongs to Nintendo, Creatures and GAME FREAK.

## Play
`dist/index.html` in a browser (one file, works offline) or `dist/pokemon-overfit.apk` on Android.

| Button | Keyboard | Does |
|---|---|---|
| D-pad | arrows | walk, move the cursor |
| A | Z | talk, choose |
| B | X | go back, hold to run |
| START | Enter | menu |
| FAST | Space (hold) | three times the speed |

## Build
```
node tools/species.mjs            # Pokémon list
node tools/pack.mjs               # maps, sprites, fonts → build/assets.*
node tools/sound.mjs              # songs, effects, cries → build/sound.*, build/cries.bin
node build.mjs                    # → dist/index.html
android/build.ps1 -JavaHome <JDK folder>   # → dist/pokemon-overfit.apk (test key)
```

## Test
```
node --test "test/*.test.mjs"     # rules, AI, sound, planning
GOD=45 SECS=45 node tools/bot.mjs 61 4 200000   # plays a whole journey with a strong team
node tools/cities.mjs             # every building can be reached
node tools/page.mjs shots         # touches the real page at phone sizes, save and continue
TEST=1 node build.mjs && node tools/battlepage.mjs 4   # a Champion battle on a 4× slower processor
```

## Where things are
| File | What it does |
|---|---|
| `src/gba.js` `src/core.js` | the 240×160 picture, buttons, text boxes, menus |
| `src/world.js` `src/grid.js` | walking, trainers who spot you, tall grass, ledges, weather |
| `src/battle.js` `src/sim.js` | battles; rules by Pokémon Showdown's simulator in Gen 3 mode, without the Fairy type |
| `src/ai.js` `src/gen/net.json` | the MIND |
| `src/run.js` `src/game.js` `src/puzzles.js` | journeys, towns, gyms, special places, puzzles |
| `src/sound.js` | plays the original songs with a small synthesizer |
| `src/main.js` `index.html` | the page: screen size, touch buttons, saving |
