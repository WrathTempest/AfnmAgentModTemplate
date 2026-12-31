import { getBattleTargetRange } from './targetting';
import { describe, expect, it, vi } from 'vitest';
import type { BattleFormation, BattleRosterUnit } from '../types/battle';
import {
  defaultBattleLoadout,
  autoPlaceBattleUnits,
  autoPlaceBattleEnemies,
  autoBuildBattleFormation,
  battleEncounters,
  canPlaceBattleUnit,
} from './content';
import { groupBattleRoster, reconcileBattleFormation } from './formationRoster';
import { UNIT_RADIUS, distance } from './rules';
const empty: BattleFormation = { name: '', units: [], treasures: [] };
function member(
  id: string,
  availability: BattleRosterUnit['availability'] = 'available',
): BattleRosterUnit {
  return {
    id,
    source: 'sectMember',
    sourceId: id,
    availability,
    knownArts: [],
    unlockedSlots: ['martial', 'special', 'utility', 'finisher', 'lifesaving'],
    unit: {
      name: id,
      image: { idle: `${id}.webp` },
      realm: 'qiCondensation',
      primarySchool: 'fist',
      arts: defaultBattleLoadout('fist'),
    },
  };
}
describe('formation reserve groups', () => {
  it('allows deployment again when a full saved formation refers to a replaced roster', () => {
    const encounter = battleEncounters('qiCondensation').encounters[0];
    const roster = [member('new-disciple')];
    const saved: BattleFormation = {
      ...empty,
      units: Array.from({ length: encounter.capacity }, (_, index) => ({
        rosterUnitId: `old-disciple-${index}`,
        position: { x: 2, y: 2 },
      })),
    };
    const reconciled = reconcileBattleFormation(saved, roster);
    expect(reconciled.units).toHaveLength(0);
    expect(saved.units).toHaveLength(encounter.capacity);
    const placed = autoPlaceBattleUnits(encounter, reconciled, roster);
    expect(placed.units).toHaveLength(1);
    expect(placed.units[0].rosterUnitId).toBe('new-disciple');
    expect(groupBattleRoster(roster, placed)[0].deployed).toHaveLength(1);
    expect(groupBattleRoster(roster, reconciled)[0].reserves).toHaveLength(1);
  });

  it('preserves valid placements and equipment when removing missing units', () => {
    const roster = [member('kept', 'injured')];
    const kept = { rosterUnitId: 'kept', position: { x: 3, y: 4 } };
    const saved: BattleFormation = {
      name: 'Saved formation',
      treasures: ['treasure'],
      units: [kept, { rosterUnitId: 'missing', position: { x: 5, y: 4 } }],
    };
    const reconciled = reconcileBattleFormation(saved, roster);
    expect(reconciled).toEqual({ ...saved, units: [kept] });
    expect(reconciled.units[0]).toBe(kept);
    expect(reconcileBattleFormation(reconciled, roster)).toBe(reconciled);
  });

  it('groups matching builds while retaining distinct disciples, deployment and recovery', () => {
    const roster = [
      member('placed'),
      member('reserve'),
      member('injured', 'injured'),
      member('busy', 'busy'),
    ];
    const groups = groupBattleRoster(roster, {
      ...empty,
      units: [{ rosterUnitId: 'placed', position: { x: 2, y: 2 } }],
    });
    expect(groups).toHaveLength(1);
    expect(groups[0].members.map((unit) => unit.id)).toEqual([
      'placed',
      'reserve',
      'injured',
      'busy',
    ]);
    expect(groups[0].deployed.map((unit) => unit.id)).toEqual(['placed']);
    expect(groups[0].reserves.map((unit) => unit.id)).toEqual(['reserve']);
  });
  it('separates different realms, loadouts and unlocked slots', () => {
    const roster = [
      member('base'),
      member('realm'),
      member('loadout'),
      member('slots'),
    ];
    roster[1].unit.realm = 'coreFormation';
    roster[2].unit.arts = defaultBattleLoadout('fist', 1);
    roster[3].unlockedSlots = ['martial'];
    expect(groupBattleRoster(roster, empty)).toHaveLength(4);
  });
  it('deploys successive reserves once each and restores counts when removed', () => {
    const roster = [member('first'), member('second')];
    const encounter = battleEncounters('qiCondensation').encounters[0];
    let formation = empty;
    for (let index = 0; index < 2; index++) {
      const next = groupBattleRoster(roster, formation)[0].reserves[0];
      formation = autoPlaceBattleUnits(encounter, formation, [next]);
    }
    expect(new Set(formation.units.map((unit) => unit.rosterUnitId)).size).toBe(
      2,
    );
    expect(groupBattleRoster(roster, formation)[0].reserves).toHaveLength(0);
    formation = { ...formation, units: formation.units.slice(1) };
    expect(
      groupBattleRoster(roster, formation)[0].reserves.map((unit) => unit.id),
    ).toEqual(['first']);
  });
});
describe('automatic deployment positions', () => {
  const encounter = battleEncounters('qiCondensation').encounters[0];
  it('places melee ahead of ranged attackers and ranged healers behind them', () => {
    const melee = member('melee');
    const ranged = member('ranged');
    ranged.unit.arts = defaultBattleLoadout('weapon');
    const healer = member('healer');
    healer.unit.arts = defaultBattleLoadout('blossom');
    const meleePosition = autoPlaceBattleUnits(encounter, empty, [melee])
      .units[0].position;
    const rangedPosition = autoPlaceBattleUnits(encounter, empty, [ranged])
      .units[0].position;
    const healerPosition = autoPlaceBattleUnits(encounter, empty, [healer])
      .units[0].position;
    expect(meleePosition.x).toBeGreaterThan(rangedPosition.x);
    expect(rangedPosition.x).toBeGreaterThan(healerPosition.x);
  });
  it('aligns the first unit with the enemy formation instead of starting at the top', () => {
    const lowerEnemies = {
      ...encounter,
      enemies: [{ ...encounter.enemies[0], position: { x: 15, y: 6 } }],
    };
    const position = autoPlaceBattleUnits(lowerEnemies, empty, [
      member('melee'),
    ]).units[0].position;
    expect(position.y).toBeCloseTo(6);
  });
  it('spreads successive units while preserving manually placed units and the input formation', () => {
    const manual = { rosterUnitId: 'manual', position: { x: 8.5, y: 4 } };
    const formation = { ...empty, units: [manual] };
    const result = autoPlaceBattleUnits(encounter, formation, [
      member('first'),
      member('second'),
    ]);
    expect(result.units[0]).toEqual(manual);
    expect(formation.units).toEqual([manual]);
    expect(result.units).toHaveLength(3);
    for (let index = 1; index < result.units.length; index++) {
      const placement = result.units[index];
      for (const other of result.units.slice(0, index)) {
        expect(distance(placement.position, other.position)).toBeGreaterThan(1);
      }
    }
  });
  it('fits units into a smaller deployment area without using fixed rows and columns', () => {
    const smallEncounter = {
      ...encounter,
      capacity: 3,
      deploymentArea: { x: 1, y: 1, width: 2, depth: 2 },
    };
    const roster = [member('first'), member('second'), member('third')];
    const result = autoPlaceBattleUnits(smallEncounter, empty, roster);
    expect(result.units).toHaveLength(3);
    for (const placement of result.units) {
      expect(
        canPlaceBattleUnit(
          smallEncounter,
          result,
          placement.position,
          placement.rosterUnitId,
        ),
      ).toBe(true);
    }
  });
  it('fills capacity legally while skipping unavailable and already deployed units', () => {
    const roster = Array.from({ length: encounter.capacity + 1 }, (_, index) =>
      member(`unit-${index}`),
    );
    const result = autoPlaceBattleUnits(encounter, empty, [
      member('injured', 'injured'),
      member('busy', 'busy'),
      roster[0],
      ...roster,
    ]);
    expect(result.units).toHaveLength(encounter.capacity);
    expect(new Set(result.units.map((unit) => unit.rosterUnitId)).size).toBe(
      encounter.capacity,
    );
    expect(
      result.units.some((unit) =>
        ['injured', 'busy'].includes(unit.rosterUnitId),
      ),
    ).toBe(false);
    for (const placement of result.units) {
      expect(
        canPlaceBattleUnit(
          encounter,
          result,
          placement.position,
          placement.rosterUnitId,
        ),
      ).toBe(true);
    }
    expect(autoPlaceBattleUnits(encounter, result, roster)).toEqual(result);
  });
});
describe('automatic enemy formations', () => {
  const encounter = battleEncounters('qiCondensation').encounters[0];
  it.each(['fist', 'weapon', 'blossom'] as const)(
    'mirrors the player placement algorithm for a %s unit',
    (school) => {
      const entry = member('unit');
      entry.unit.arts = defaultBattleLoadout(school);
      const area = encounter.deploymentArea;
      const opposingCentre = {
        x: encounter.width - (area.x + area.width / 2),
        y: area.y + area.depth / 2,
      };
      const allied = autoPlaceBattleUnits(
        {
          ...encounter,
          enemies: [{ unit: 'enemy', position: opposingCentre }],
        },
        empty,
        [entry],
      ).units[0].position;
      const enemy = autoPlaceBattleEnemies(encounter, { unit: entry.unit }, [
        'unit',
      ])[0].position;
      expect(enemy.x).toBeCloseTo(encounter.width - allied.x);
      expect(enemy.y).toBeCloseTo(allied.y);
    },
  );
  it('keeps manual positions and reserves their space before placing automatic entries', () => {
    const definitions = { unit: member('unit').unit };
    const manual = autoPlaceBattleEnemies(encounter, definitions, ['unit'])[0];
    const before = structuredClone(manual);
    const result = autoPlaceBattleEnemies(encounter, definitions, [
      'unit',
      manual,
    ]);
    expect(result).toHaveLength(2);
    expect(result[1]).toEqual(before);
    expect(manual).toEqual(before);
    expect(
      distance(result[0].position, manual.position),
    ).toBeGreaterThanOrEqual(UNIT_RADIUS * 2);
    expect(autoPlaceBattleEnemies(encounter, definitions, [manual])).toEqual([
      manual,
    ]);
  });
  it('uses legal, spread-out formations for every encounter and reinforcement wave', () => {
    const { encounters, catalogue } = battleEncounters('qiCondensation');
    expect(encounters.map((entry) => entry.enemies.length)).toEqual([
      10, 8, 12, 10,
    ]);
    expect(
      encounters.flatMap(
        (entry) => entry.waves?.map((wave) => wave.units.length) ?? [],
      ),
    ).toEqual([8, 8]);
    for (const entry of encounters) {
      const enemyEncounter = {
        ...entry,
        deploymentArea: {
          ...entry.deploymentArea,
          x: entry.width - entry.deploymentArea.x - entry.deploymentArea.width,
        },
      };
      for (const placements of [
        entry.enemies,
        ...(entry.waves?.map((wave) => wave.units) ?? []),
      ]) {
        const formation: BattleFormation = {
          ...empty,
          units: placements.map((placement, index) => ({
            rosterUnitId: `${index}`,
            position: placement.position,
          })),
        };
        for (const placement of formation.units) {
          expect(
            canPlaceBattleUnit(
              enemyEncounter,
              formation,
              placement.position,
              placement.rosterUnitId,
            ),
          ).toBe(true);
        }
        const melee = placements.filter(
          (placement) =>
            getBattleTargetRange(
              catalogue.enemies[placement.unit].arts.martial.targetting,
            ) === 'touch',
        );
        const ranged = placements.filter(
          (placement) =>
            getBattleTargetRange(
              catalogue.enemies[placement.unit].arts.martial.targetting,
            ) === 'far',
        );
        if (melee.length && ranged.length) {
          expect(
            Math.max(...melee.map((placement) => placement.position.x)),
          ).toBeLessThan(
            Math.min(...ranged.map((placement) => placement.position.x)),
          );
        }
      }
    }
  });
});
describe('automatic formation selection', () => {
  const encounter = battleEncounters('qiCondensation').encounters[0];
  it('can choose different equally scored reserves when rebuilding a formation', () => {
    const roster = Array.from({ length: 24 }, (_, index) =>
      member(`equal-${index}`),
    );
    const before = structuredClone(roster);
    const random = vi.spyOn(Math, 'random');
    try {
      random.mockReturnValue(0.999);
      const first = autoBuildBattleFormation(encounter, empty, roster);
      random.mockReturnValue(0);
      const second = autoBuildBattleFormation(encounter, empty, roster);
      const firstIds = first.units.map((placement) => placement.rosterUnitId);
      const secondIds = second.units.map((placement) => placement.rosterUnitId);
      expect(firstIds).toHaveLength(encounter.capacity);
      expect(secondIds).toHaveLength(encounter.capacity);
      expect(new Set(secondIds).size).toBe(encounter.capacity);
      expect(new Set(secondIds)).not.toEqual(new Set(firstIds));
      expect(roster).toEqual(before);
      expect(empty.units).toEqual([]);
    } finally {
      random.mockRestore();
    }
  });
  it('selects a balanced full team when melee, ranged and support units have similar strength', () => {
    const roster = ['fist', 'cloud', 'blossom'].flatMap((school) =>
      Array.from({ length: 12 }, (_, index) => {
        const entry = member(`${school}-${index}`);
        if (school === 'cloud') entry.unit.arts = defaultBattleLoadout('cloud');
        if (school === 'blossom')
          entry.unit.arts = defaultBattleLoadout('blossom');
        return entry;
      }),
    );
    const result = autoBuildBattleFormation({ ...encounter, capacity: 12 }, empty, roster);
    const counts = { fist: 0, cloud: 0, blossom: 0 };
    for (const placement of result.units) {
      if (placement.rosterUnitId.startsWith('fist-')) counts.fist++;
      if (placement.rosterUnitId.startsWith('cloud-')) counts.cloud++;
      if (placement.rosterUnitId.startsWith('blossom-')) counts.blossom++;
      expect(
        canPlaceBattleUnit(
          encounter,
          result,
          placement.position,
          placement.rosterUnitId,
        ),
      ).toBe(true);
    }
    expect(counts).toEqual({ fist: 4, cloud: 5, blossom: 3 });
  });
  it('prioritizes substantially stronger units over weak units that would fill missing roles', () => {
    const strong = Array.from({ length: 3 }, (_, index) => {
      const entry = member(`strong-${index}`);
      entry.unit.realm = 'coreFormation';
      return entry;
    });
    const healer = member('weak-healer');
    healer.unit.arts = defaultBattleLoadout('blossom');
    const ranged = member('weak-ranged');
    ranged.unit.arts = defaultBattleLoadout('cloud');
    const result = autoBuildBattleFormation(
      { ...encounter, capacity: 3 },
      empty,
      [healer, ranged, ...strong],
    );
    expect(result.units.map((placement) => placement.rosterUnitId)).toEqual(
      expect.arrayContaining(strong.map((entry) => entry.id)),
    );
    expect(result.units).toHaveLength(strong.length);
  });
  it('considers equipped unlocked arts when choosing otherwise equivalent units', () => {
    const basic = member('basic');
    basic.unlockedSlots = ['martial'];
    const trained = member('trained');
    const result = autoBuildBattleFormation(
      { ...encounter, capacity: 1 },
      empty,
      [basic, trained],
    );
    expect(result.units.map((placement) => placement.rosterUnitId)).toEqual([
      'trained',
    ]);
  });
  it('fills remaining slots without moving existing units or changing formation equipment', () => {
    const roster = [member('first'), member('second')];
    const formation: BattleFormation = {
      name: 'Saved formation',
      treasures: ['treasure'],
      units: [{ rosterUnitId: 'old', position: { x: 2, y: 2 } }],
    };
    const before = structuredClone(formation);
    const smallEncounter = { ...encounter, capacity: 2 };
    const result = autoBuildBattleFormation(smallEncounter, formation, roster);
    expect(result.units).toHaveLength(2);
    expect(roster.map((entry) => entry.id)).toContain(result.units[1].rosterUnitId);
    expect(result.units[0]).toEqual(before.units[0]);
    expect(result.name).toBe(formation.name);
    expect(result.treasures).toEqual(formation.treasures);
    expect(formation).toEqual(before);
    expect(autoBuildBattleFormation(smallEncounter, result, roster)).toEqual(
      result,
    );
  });
  it('uses all available units when there are too few, skipping injured and busy units', () => {
    const roster = [
      member('injured', 'injured'),
      member('ready'),
      member('busy', 'busy'),
    ];
    const result = autoBuildBattleFormation(encounter, empty, roster);
    expect(result.units.map((placement) => placement.rosterUnitId)).toEqual([
      'ready',
    ]);
    expect(autoBuildBattleFormation(encounter, result, [])).toEqual(result);
  });
  it('counts deployed roles when selecting reserves and never selects an existing unit twice', () => {
    const roster = [
      member('placed-first'),
      member('placed-second'),
      member('reserve-melee'),
    ];
    const ranged = member('reserve-ranged');
    ranged.unit.arts = defaultBattleLoadout('cloud');
    roster.push(ranged);
    const formation: BattleFormation = {
      ...empty,
      units: [
        { rosterUnitId: 'placed-first', position: { x: 8, y: 2 } },
        { rosterUnitId: 'placed-second', position: { x: 8, y: 6 } },
      ],
    };
    const result = autoBuildBattleFormation(
      { ...encounter, capacity: 3 },
      formation,
      roster,
    );
    expect(result.units.slice(0, 2)).toEqual(formation.units);
    expect(result.units.map((placement) => placement.rosterUnitId)).toEqual([
      'placed-first',
      'placed-second',
      'reserve-ranged',
    ]);
    expect(
      canPlaceBattleUnit(
        encounter,
        result,
        result.units[2].position,
        'reserve-ranged',
      ),
    ).toBe(true);
  });
  it('leaves full or over-capacity formations unchanged even if stronger reserves exist', () => {
    const stronger = member('stronger');
    stronger.unit.realm = 'coreFormation';
    const formation: BattleFormation = {
      ...empty,
      units: [{ rosterUnitId: 'manual', position: { x: 2, y: 2 } }],
    };
    for (const capacity of [0, 1]) {
      expect(
        autoBuildBattleFormation({ ...encounter, capacity }, formation, [
          stronger,
        ]),
      ).toEqual(formation);
    }
  });
});
