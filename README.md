# Crumbcrown — Knights of the Gilded Pantry

![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Zeetian5/crumbcrown/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Zeetian5/crumbcrown/reward.svg)

A roguelike deckbuilder built by an AI agent for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are Dame Madeleine, cupcake-helm knight of the Gilded Pantry. Climb
15 tiers of the Grand Gâteau — a branching map of combats, elites, tea
rests, market stalls, curious doors and relic caches — building your
deck card by card, until you face The Unrisen Soufflé on the Gilded Tier.

## How it plays

- **Combat:** draw 5 cards, spend 3 Sugar a turn. Every pantry monster
  telegraphs its intent (attack, guard, hex, summon) above its head, so
  Block decisions are real decisions. Statuses combo: Caramelized foes
  take +50% damage, Soggy foes deal −25%, Mold ticks, Sugar Shards bite
  back, Whisked/Piped/Proofing grow your numbers.
- **Deckbuilding:** 42 cards across attacks, skills and powers, three
  rarities, upgrades at tea rests, removal at the market, 1-of-3 rewards
  after every fight.
- **Run structure:** seeded branching map (daily seed included), 14
  functional relics, 6 events with sticky choices, gold economy, badges,
  score, and a boss with a second phase.
- **Controls:** mouse, or keys 1–9 to play cards, E to end turn, M mute,
  H help. Fully offline, no libraries — canvas, WebAudio synth, and
  hand-drawn code art only.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Screenshots are staged deterministically with `?shot=cover|map|reward|boss`;
runs are reproducible with `?seed=your-seed`.

## Layout

- `game/` — the static game (`index.html` + ES modules in `game/src/`,
  one job per file: cards, foes, combat, run, art, render, screens,
  audio, input, shots, main).
- `main.ts` — hand-in program: measures screenshots against the harness
  gate, copies `game/` + `screenshots/` to the output, writes the dossier.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

MIT licensed. Original names, art, and music throughout.
