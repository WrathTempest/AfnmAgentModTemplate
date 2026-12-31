import type { BattleArtLoadout, BattleEncounter, BattleFormation, BattleRosterUnit } from '../types/battle';
import type { BattleCatalogue, BattleStart } from '../types/battleSimulation';
import { BattleSimulation } from './simulation';
import type { BattleArt } from '../types/battleArt';
import { getBattleEffectTargetting } from './targetting';
import { migrateFateArt, migratedFateArtName } from './fateMigration';
import type { BattleTreasureItem } from '../types/item';
import { resolveOwnedBattleTreasures } from './treasures';

/** Capture only deployed units and enemies that this encounter can use. */
export function createBattleStart(
  catalogue: BattleCatalogue,
  encounter: BattleEncounter,
  roster: BattleRosterUnit[],
  formation: BattleFormation,
  seed: number,
  ownedTreasures?: readonly BattleTreasureItem[],
): BattleStart {
  const deployed = new Set(formation.units.map((placement) => placement.rosterUnitId));
  const enemies = new Set([
    ...encounter.enemies.map((placement) => placement.unit),
    ...(encounter.waves ?? []).flatMap((wave) => wave.units.map((placement) => placement.unit)),
  ]);
  const treasureNames = new Set([...formation.treasures, ...(encounter.treasures ?? [])]);
  const treasures = ownedTreasures ? resolveOwnedBattleTreasures(catalogue.treasures ?? {}, formation, ownedTreasures) : catalogue.treasures;
  return structuredClone({
    seed,
    encounter,
    formation,
    treasures: Object.fromEntries(Object.entries(treasures ?? {}).filter(([name]) => treasureNames.has(name))),
    roster: roster.filter((unit) => deployed.has(unit.id)),
    enemies: Object.fromEntries(
      Object.entries(catalogue.enemies).filter(([name]) => enemies.has(name)),
    ),
  });
}

export function replayBattle(catalogue: BattleCatalogue, initial: BattleStart): BattleSimulation {
  // A development save can capture an art between hot updates, leaving effects
  // referring to removed groups. Preserve valid captured arts for deterministic
  // replays, and recover broken copies from the current catalogue.
  const restoreArt = (art: BattleArt): BattleArt => {
    art = migrateFateArt(art, catalogue.arts);
    const missingGroup = art.effects.some(effect => {
      const group = getBattleEffectTargetting(effect);
      return group !== undefined && group !== 'self' && !art.targetting.named?.[group];
    });
    return missingGroup ? (catalogue.arts[art.name] ?? art) : art;
  };
  const restoreLoadout = (arts: BattleArtLoadout): BattleArtLoadout => ({
    martial: restoreArt(arts.martial),
    ...(arts.special ? { special: restoreArt(arts.special) } : {}),
    ...(arts.utility ? { utility: restoreArt(arts.utility) } : {}),
    ...(arts.finisher ? { finisher: restoreArt(arts.finisher) } : {}),
    ...(arts.lifesaving ? { lifesaving: restoreArt(arts.lifesaving) } : {}),
  });
  const enemies = Object.fromEntries(Object.entries(initial.enemies).map(([name, unit]) => [
    name, { ...unit, arts: restoreLoadout(unit.arts) },
  ]));
  const roster = initial.roster.map(entry => ({
    ...entry, knownArts: entry.knownArts.map(migratedFateArtName),
    unit: { ...entry.unit, arts: restoreLoadout(entry.unit.arts) },
  }));
  return BattleSimulation.create(
    { ...catalogue, enemies, treasures: initial.treasures ?? catalogue.treasures },
    initial.encounter,
    roster,
    initial.formation,
    initial.seed,
  );
}
