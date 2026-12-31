import { describe, expect, it } from 'vitest';
import type { BattleFormation, BattleRosterUnit } from '../types/battle';
import {
  autoPlaceBattleEnemies,
  autoPlaceBattleUnits,
  battleEncounters,
  canPlaceBattleUnit,
  defaultBattleLoadout,
} from './content';

describe('organic automatic deployment', () => {
  it.each(
    (['fist', 'weapon', 'blossom', 'mixed'] as const).flatMap((school) =>
      [4, 12].map((capacity) => ({ school, capacity })),
    ),
  )(
    'scatters $capacity allied and enemy $school units across a broad area while keeping placements stable and legal',
    ({ school, capacity }) => {
      const encounter = { ...battleEncounters('qiCondensation').encounters[0], capacity };
      const empty: BattleFormation = { name: '', units: [], treasures: [] };
      const roster: BattleRosterUnit[] = Array.from({ length: encounter.capacity }, (_, index) => {
        const primarySchool =
          school === 'mixed' ? (index < 4 ? 'fist' : index < 9 ? 'weapon' : 'blossom') : school;
        return {
          id: `unit-${index}`,
          source: 'sectMember',
          sourceId: `unit-${index}`,
          availability: 'available',
          knownArts: [],
          unlockedSlots: ['martial'],
          unit: {
            name: 'unit',
            image: { idle: 'unit.webp' },
            realm: 'qiCondensation',
            primarySchool,
            arts: defaultBattleLoadout(primarySchool),
          },
        };
      });
      const allies = autoPlaceBattleUnits(encounter, empty, roster);
      const incremental = roster.reduce(
        (formation, entry) => autoPlaceBattleUnits(encounter, formation, [entry]),
        empty,
      );
      expect(allies).toEqual(incremental);

      const definitions = Object.fromEntries(roster.map((entry) => [entry.id, entry.unit]));
      const names = roster.map((entry) => entry.id);
      const enemies = autoPlaceBattleEnemies(encounter, definitions, names);
      expect(autoPlaceBattleEnemies(encounter, definitions, names)).toEqual(enemies);
      const enemyFormation: BattleFormation = {
        ...empty,
        units: enemies.map((enemy, index) => ({
          rosterUnitId: `enemy-${index}`,
          position: enemy.position,
        })),
      };
      const area = encounter.deploymentArea;
      const enemyEncounter = {
        ...encounter,
        deploymentArea: { ...area, x: encounter.width - area.x - area.width },
      };
      for (const [formation, battlefield] of [
        [allies, encounter],
        [enemyFormation, enemyEncounter],
      ] as const) {
        expect(formation.units).toHaveLength(encounter.capacity);
        const positions = formation.units.map((unit) => unit.position);
        if (capacity === 12) {
          const ys = positions.map((position) => position.y);
          const centreY = area.y + area.depth / 2;
          expect(Math.min(...ys)).toBeLessThan(area.y + area.depth * 0.2);
          expect(Math.max(...ys)).toBeGreaterThan(area.y + area.depth * 0.8);
          expect(Math.abs(ys.reduce((sum, y) => sum + y, 0) / ys.length - centreY)).toBeLessThan(
            area.depth * 0.1,
          );
        }
        for (const axis of ['x', 'y'] as const) {
          expect(
            new Set(positions.map((position) => position[axis].toFixed(3))).size,
          ).toBeGreaterThan(encounter.capacity * 0.75);
          const values = positions.map((position) => position[axis]);
          expect(Math.max(...values) - Math.min(...values)).toBeGreaterThan(
            axis === 'x' ? 1.5 : 0.5,
          );
        }
        for (const unit of formation.units) {
          expect(canPlaceBattleUnit(battlefield, formation, unit.position, unit.rosterUnitId)).toBe(
            true,
          );
        }
      }
    },
  );
});
