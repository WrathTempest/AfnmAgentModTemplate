# Battles

Quest and calendar battle steps open squad preparation. Preparation uses the assigned sect disciples or temporary defenders, the player, and eligible nearby characters. Click a unit for grid placement or drag it into the deployment area. Deployed units can be dragged freely, and formations are saved separately from disciple progression.

`sectBuilds.ts` defines twelve shared disciple archetypes, one per Martial across the six sect schools. Generated disciples draw a build from their school using their full name as a deterministic seed. Deployment uses the disciple's persistent ID, so promotions, realm advancement, and roster ordering retain the same identity and build. Named sect members use explicit custom builds and remain separate reserve groups.

Outer and Inner disciples equip Martial, Special, and Utility. Core disciples have identity-seeded advanced learning: 60% have neither advanced slot, 25% have Lifesaving, 10% have Finisher, and 5% have both. Elders have both. Locked arts are absent from the loadout and known-art list. `sectRoster.ts` reads current ranks, realms, character definitions, and active membership for preparation. The player's advanced slots instead follow the Curator's quest unlocks. The old `roster.ts` pairing matrix remains a simulation test fixture.

`BattleSimulation` executes the battle-art catalogue on a 30 Hz fixed clock. `create` validates a fresh deployment, `advance` runs simulation time, and `snapshot` returns a detached copy for React inspectors. Live simulation, pause and speed stay in React. Redux stores the battle ID, seed and frozen starting deployment once. Reloading an unfinished battle replays it from the beginning, initially paused. Target selection and expression randomness use the saved seed. The renderer reads simulation state without changing it.

Art effects handle their own recipients and areas. Resource payments commit at preparation start. Released effects retain their payment and source values, while protection is evaluated at impact. Fields, status counters, linked cohorts, creations, guard assignments, rebuild timers, Ultimate charge and pending impacts are reconstructed deterministically during replay. Older saves can still resume their last snapshot without further checkpoint writes. Desperation limits battles to 110 seconds.

Quest battle steps author the live mission encounters and their outcome branches. `battleEncounters` also supplies four sandbox encounters with selectable realms. Sandbox rewards are granted on the first victory for each encounter and realm. Settlement records the final report and inventory rewards in one Redux action. Battle progress, pause, speed changes and unmounting never dispatch simulation snapshots. Returning to the screen reconstructs the battle from its saved starting inputs.

`BattleRenderer` uses the demo's arena, entity poses and school effect assets. Canvas animation and interpolation are separate from simulation time. The preparation and combat inspectors use the same battle-art data as the simulator.

Battle treasures are inventory items with `kind: 'battle_treasure'`, defined one treasure per file in `src/data/items/battleTreasures/` and registered in `src/data/items/battleTreasures/battleTreasures.ts`. Equip up to three different owned treasures by clicking the floating slots along the friendly edge during preparation. Formation saves retain slot order, including empty slots and the selected crafted augment. Quest rewards, crafting, and beast waves supply treasures.

`BattleEncounter.treasures` equips the enemy side in the same slot order. Treasure stats affect every friendly unit, including summons and later waves. Reactions use existing battle events and effects, with independent per-unit counters by default. `scope: 'side'` shares a counter, cooldown or once-only use. `healthLost` listens to health damage from hostile hits and self-harm. `healthBelow` is a percentage crossing check for surviving units. `intervalEffects` pulse once for the side, or once per living unit with `perUnit: true`. Individual treasure targets are selected across the battlefield rather than within a unit's art range. Area shapes retain their normal sizes.

Treasure effects use the activating unit's attributes and the existing battle-art resolver. Reaction counters and pulse clocks are captured in snapshots, and starting inputs freeze equipped treasure definitions for replay. Slots remain presentation objects rather than targetable actors. Treasure `vfx` definitions use the shared battle-art choreography and sprite assets for source activations and resolved effects. Retaliation projectiles travel from the treasure to the attacker. The tooltip uses generated effects and placeholder overrides for relative amounts.

Validation:

```sh
npm run lint
npx vitest run src/battle src/store/slices/battleSlice.test.ts src/data/battleArts src/data/calendar/beastWaveBattle.test.ts
npm run balance:battles -- --test
```
