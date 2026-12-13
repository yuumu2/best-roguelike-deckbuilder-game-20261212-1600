# OVERPRINT ATELIER

[Make.fun bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

[![make.fun contest](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/)
[![make.fun rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yuumu2/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/)
[![make.fun reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/yuumu2/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/)

Overprint Atelier is a canvas roguelike deckbuilder set in a letterpress tower. Climb 15 rooms across three acts, draft plates, collect press tools, and defeat the third boss. Each enemy shows its next three intentions. Your ink can rewrite any one of them before it fires.

## Play

Run `node serve.ts` and open `http://localhost:8080`. Choose a connected room on the map. In battle, click an intent or press **Q**, **W**, or **E** to aim at NOW, NEXT, or THEN. Click a card or press its number to spend PRESS and play it. Click **End Turn** or press **Enter** to resolve NOW and advance the queue. Each turn starts with 3 PRESS and up to five cards.

Same ink deepens a strike. Different inks add plate value and reduce the LEFT counter. When it reaches zero, the current intent becomes the corresponding rewrite.

| Inks | Rewrite | Resolution |
| --- | --- | --- |
| Cyan + Magenta | REFLECT | Returns the intent’s damage to the foe. |
| Magenta + Yellow | REFLUX | Heals you for the intent’s value. |
| Cyan + Yellow | ERASE | Deletes the intent. |
| Coloured ink + Black | OVERLOAD | Doubles the intent and fires it at the foe. |

**DRAW** fills your hand up to seven cards. **SURGE** grants extra PRESS for the current turn. **THORNS** retaliates against each hit that gets through your shield this turn. **DIM** reduces the selected intent’s value, with half the listed reduction rounded down against DIM-resistant foes. **STOCK** saves ink across turns for your next plate that can rewrite an intent. Some foes also build stock, increasing the value of their next unrewritten intent.

Visit a drying bench to upgrade a plate or recover HP. Earn tools from elites and bosses, and spend coin at press-shops. The score ledger tallies cards played, each mix, damage reflected, turns, and final deck size.

## File map

| Files | Role |
| --- | --- |
| `game/index.html`, `game/styles.css` | Responsive 1280×720 canvas and entry point |
| `main.js`, `state.js`, `config.js`, `random.js` | Game controls, run state, tuning, and seeded randomness |
| `overprint.js`, `intents.js`, `battle.js`, `ai.js` | Mixing rules, telegraphs, combat, and foe patterns |
| `cards_*.js`, `deck.js`, `foes_*.js` | Card and foe catalogs, deck, and upgrade handling |
| `map.js`, `rewards.js`, `relics.js`, `events.js` | Routes, drafts, press tools, and room encounters |
| `scoring.js`, `chase.js`, `audio.js` | Score ledger, score targets, and synthesized audio |
| `render*.js`, `shots.js` | Canvas scenes, drawing primitives, and staged run snapshots |
| `main.ts`, `shots.json`, `screenshots/` | Dossier handover, capture routes, and four screenshots |

The JavaScript modules are in `game/src/`. Run `MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts` to package the game and its screenshots. The four capture routes use `?scene=1` through `?scene=4`.
