# Pokémon Labyrinth

A fan-made Pokémon roguelike that looks like a third-generation Game Boy Advance game and plays by today's rules. Kanto and Hoenn have been folded into a labyrinth of rings. Every route, cave and tower is a room, the exits lead somewhere else each time, and at the heart of every ring is a town whose gym stays sealed until you bring it enough SIGNs. At the centre sits the MIND.

- **The labyrinth.** 4 or 8 rings of 4 to 8 rooms each. Coloured keys, one-way bolts, red and blue blocks switched by crystals, tears that join far places, chests, lanterns, and humming doors with a trial behind each. Every ring is checked for a solution before you see it. MAP remembers what you found; the ESCAPE ROPE gets you out of dead ends.
- **The Underside.** Mirrors lead to a second copy of each room, seen in reverse: left is right, other ways are open, and the type chart is turned around.
- **ECHO.** Something walks your own trail behind you, with your own team.
- **Tera.** One TERA ORB, refilled at POKéMON CENTERs. Gym leaders have one too.
- **The MIND.** Trainers think with this project's own search engine (poke-engine as WebAssembly, the one behind its Showdown bot) and bend its guess towards the habits they have written down about you. It never sees the move you are picking.
- **Modern where it helps.** Fairy type, physical and special by move, reusable TMs, relearning, running from the start, effectiveness arrows, a lead Pokémon that walks behind you, wild Pokémon you can see.

Free, no ads, no permissions, no network. All art, maps, fonts and music come from the pokeemerald-expansion project next door (`../emerald-roguelike`); Pokémon belongs to Nintendo, Creatures and GAME FREAK.

## Play
`dist/index.html` in a browser (one file, works offline) or `dist/pokemon-labyrinth.apk` on Android.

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
android/build.ps1 -JavaHome <JDK folder>   # → dist/pokemon-labyrinth.apk (test key)
```

## Test
```
node --test "test/*.test.mjs"     # rules, AI, sound, planning
GOD=45 SECS=45 node tools/bot.mjs 61 4 200000   # plays a whole journey with a strong team
node tools/cities.mjs             # every building can be reached
node tools/page.mjs shots         # touches the real page at phone sizes, save and continue
node tools/maze.mjs 1 5            # folds 40 rings and proves each can be solved
node tools/lastring.mjs 5 8       # last ring, finale and Hall of Fame (ENG=1 to use the engine)
node tools/shots.mjs shots/lab.png 3 2   # pictures of rooms, maps, battles
TEST=1 node build.mjs && node tools/battlepage.mjs 4   # a Champion battle on a 4× slower processor
```

## Where things are
| File | What it does |
|---|---|
| `src/gba.js` `src/core.js` | the 240×160 picture, buttons, text boxes, menus |
| `src/world.js` `src/grid.js` | walking, trainers who spot you, tall grass, ledges, weather |
| `src/battle.js` `src/sim.js` | battles; rules by Pokémon Showdown's simulator in Gen 9 mode (plus Inverse Battles) |
| `src/maze.js` | folds a ring, proves it can be solved, finds the shortest way |
| `src/labyrinth.js` `src/art.js` | rooms, keys, mirrors, tears, map, ECHO and their pictures |
| `src/engine.js` `src/thinker.js` `src/mind.js` | the project's search engine, its worker, and the MIND around it |
| `src/ai.js` `src/gen/net.json` | the small reserve mind, used if the engine cannot run |
| `src/run.js` `src/game.js` `src/puzzles.js` | journeys, towns, gyms, special places, puzzles |
| `src/sound.js` | plays the original songs with a small synthesizer |
| `src/main.js` `index.html` | the page: screen size, touch buttons, saving |

## Credits and licences
- Battle search: [poke-engine](https://github.com/pmariglia/poke-engine), MIT. The project's Foul Play port is GPL-3.0 and the project itself AGPL-3.0.
- Battle rules: Pokémon Showdown through `@pkmn/sim`, MIT.
- Maps, sprites, fonts, music: pret/pokeemerald, rh-hideout/pokeemerald-expansion and their contributors.
