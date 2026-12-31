import { bloomSap } from './blossom/bloomSap/bloomSap';
import { graveMulch } from './blossom/graveMulch/graveMulch';
import { warCadence } from './fist/warCadence/warCadence';
import { finalDetonation } from './none/lifesaving/finalDetonation';
import { describe, expect, it } from 'vitest';
import type { BattleArt, BattleArtEffect, BattleBuff } from '../../types/battleArt';
import type { BattleEncounter, BattleRosterUnit } from '../../types/battle';
import { battleBuffMap } from './battleBuffs';
import { BattleSimulation } from '../../battle/simulation';
import { createBattleStart, replayBattle } from '../../battle/replay';
import { BattlePlayback } from '../../battle/playback';
import { BATTLE_STEP, desperation, distance, splitDamage, UNIT_RADIUS } from '../../battle/rules';
import type { BattleCatalogue } from '../../types/battleSimulation';
const testCharge: BattleBuff = { name: 'Synthetic Charge', icon: '', canStack: true };
const attack = (
  name: string,
  effects: BattleArtEffect[],
  extra: Partial<BattleArt> = {},
): BattleArt => ({
  name,
  icon: '',
  type: 'martial',
  school: 'fist',
  role: 'striker',
  castTime: 0.2,
  cooldown: 0,
  effects,
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
  },
  ...extra,
});
const hit: BattleArtEffect = {
  kind: 'damage',
  amount: { value: 100, stat: undefined },
};
const encounter: BattleEncounter = {
  name: 'test',
  description: '',
  background: '',
  width: 20,
  depth: 8,
  deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
  capacity: 1,
  enemies: [{ unit: 'enemy', position: { x: 6, y: 4 } }],
};
function fixture(
  art: BattleArt = attack('attack', [hit], {
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: 'closest',
    },
  }),
  other = attack('wait', [], {
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: 'closest',
    },
  }),
  additions: BattleArt[] = [],
  encounterOverride: BattleEncounter = encounter,
): BattleSimulation {
  const unit = {
    name: 'ally',
    image: {},
    realm: 'qiCondensation' as const,
    primarySchool: 'fist' as const,
    arts: { martial: art },
    stats: { maxhp: 1000, power: 100, maxbarrier: 600, speed: 2 },
  };
  const roster: BattleRosterUnit[] = [
    {
      id: 'ally',
      source: 'sectMember',
      sourceId: 'ally',
      unit,
      availability: 'available',
      knownArts: [art.name],
      unlockedSlots: ['martial'],
    },
  ];
  const catalogue: BattleCatalogue = {
    arts: {
      [art.name]: art,
      [other.name]: other,
      ...Object.fromEntries(additions.map((entry) => [entry.name, entry])),
    },
    buffs: { ...battleBuffMap, [testCharge.name]: testCharge },
    enemies: { enemy: { ...unit, name: 'enemy', arts: { martial: other } } },
  };
  return BattleSimulation.create(
    catalogue,
    encounterOverride,
    roster,
    {
      name: '',
      treasures: [],
      units: [{ rosterUnitId: 'ally', position: { x: 4, y: 4 } }],
    },
    42,
  );
}
describe('battle simulation', () => {
  it('starts the desperation clock after the last reinforcement wave arrives', () => {
    const waveEncounter: BattleEncounter = {
      ...encounter,
      waves: [{ delay: 35, units: [{ unit: 'enemy', position: { x: 6, y: 6 } }] }],
    };
    const simulation = fixture(attack('idle', []), attack('wait', []), [], waveEncounter);

    simulation.advance(34.9);
    expect(simulation.state.waves).toEqual([]);
    expect(simulation.pressureTime).toBe(0);

    simulation.advance(0.2);
    expect(simulation.state.waves).toEqual([0]);
    expect(simulation.state.desperationStartTime).toBeCloseTo(35, 5);
    expect(simulation.pressureTime).toBeCloseTo(0.1, 5);

    simulation.advance(30);
    expect(desperation(simulation.pressureTime).damage).toBeGreaterThan(1);
    simulation.advance(10);
    expect(desperation(simulation.pressureTime).damage).toBeCloseTo(1.5, 1);
  });

  it.each([1, 100])('captures realm-independent visual impact at Power scale %s', (scale) => {
    const simulation = fixture(
      attack(
        'heavy strike',
        [
          {
            kind: 'damage',
            amount: { value: 3, stat: 'power' },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    const [ally, enemy] = simulation.state.actors;
    ally.base.power *= scale;
    enemy.base.maxhp *= scale;
    enemy.hp *= scale;
    simulation.advance(0.5);
    const damage = simulation.state.visuals.find((event) => event.kind === 'damage');
    expect(damage?.amount).toBe(300 * scale);
    expect(damage?.impact).toBe(3);
    expect(
      simulation.state.visuals.find((event) => event.kind === 'release')?.impact,
    ).toBeUndefined();
  });
  it('includes temporary Power buffs in visual impact without changing its baseline', () => {
    const simulation = fixture(
      attack(
        'empowered strike',
        [
          {
            kind: 'damage',
            amount: { value: 1, stat: 'power' },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    simulation.advance(BATTLE_STEP);
    const [ally] = simulation.state.actors;
    const context = ally.cast?.context;
    if (!context) throw new Error('Expected a preparing attack');
    ally.statuses.push({
      id: 100,
      stacks: 1,
      definition: {
        name: 'Synthetic Modifier 100',
        canStack: false,
        icon: '',
        duration: { value: 10, stat: undefined },
        stats: {
          power: { value: 100, stat: undefined },
        },
      },
      caster: ally.id,
      art: context.art,
      expires: 10,
      nextTicks: [],
      variables: {},
      context,
    });
    simulation.advance(0.5);
    const damage = simulation.state.visuals.find((event) => event.kind === 'damage');
    expect(damage?.amount).toBe(200);
    expect(damage?.impact).toBe(2);
  });
  it.each([
    { hp: 1000, barrier: 600, expected: 3 },
    { hp: 50, barrier: 0, expected: 0.5 },
  ])('captures actual Health and Barrier loss for impact: %o', ({ hp, barrier, expected }) => {
    const simulation = fixture(
      attack(
        'heavy strike',
        [
          {
            kind: 'damage',
            amount: { value: 3, stat: 'power' },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    const enemy = simulation.state.actors[1];
    enemy.hp = hp;
    enemy.barrier = barrier;
    simulation.advance(0.5);
    expect(simulation.state.visuals.find((event) => event.kind === 'damage')?.impact).toBe(
      expected,
    );
  });
  it('attributes outgoing effects and incoming damage to the responsible battle arts', () => {
    const simulation = fixture(
      attack(
        'restoring strike',
        [
          hit,
          {
            kind: 'heal',
            targetting: 'self',
            amount: { value: 20, stat: undefined },
          },
          {
            kind: 'barrier',
            targetting: 'self',
            amount: { value: 15, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
      attack('enemy strike', [hit], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
    );
    simulation.state.actors[0].hp = 500;
    simulation.state.actors[0].barrier = 0;
    simulation.advance(2);
    const ally = simulation.state.actors[0];
    expect(ally.artStatistics?.['restoring strike'].damage).toBeGreaterThan(0);
    expect(ally.artStatistics?.['restoring strike'].healing).toBeGreaterThan(0);
    expect(ally.artStatistics?.['restoring strike'].barrier).toBeGreaterThan(0);
    expect(ally.artStatistics?.['enemy strike'].damageTaken).toBe(ally.statistics.damageTaken);
    expect(ally.damageTakenBySource?.[simulation.state.actors[1].id]).toBe(
      ally.statistics.damageTaken,
    );
    for (const metric of [
      'damage',
      'damageTaken',
      'barrier',
      'healing',
      'kills',
    ] satisfies (keyof Omit<typeof ally.statistics, 'artUses'>)[]) {
      expect(
        Object.values(ally.artStatistics ?? {}).reduce((sum, art) => sum + art[metric], 0),
      ).toBe(ally.statistics[metric]);
    }
    expect(ally.artStatistics?.['restoring strike'].artUses).toEqual(ally.statistics.artUses);
  });
  it('replays frozen starting inputs identically across frame rates, speeds and roster edits', () => {
    const original = fixture(
      attack(
        'random hit',
        [
          {
            kind: 'damage',
            amount: {
              value: 100,
              stat: undefined,
              scaling: 'value * (0.5 + {rng})',
            },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    const { encounter, roster, formation, random } = original.snapshot();
    const initial = createBattleStart(original.catalogue, encounter, roster, formation, random);
    const direct = replayBattle(original.catalogue, initial);
    direct.advance(110);
    expect(direct.state.result).toBeDefined();
    roster[0].unit.arts.martial.effects = [];
    formation.units[0].position.x = 1;
    encounter.enemies = [];
    const changedCatalogue = { ...original.catalogue, enemies: {} };
    for (const [frame, speed] of [
      [1 / 60, 0.5],
      [1 / 24, 1],
      [0.1, 8],
    ]) {
      const replay = new BattlePlayback(replayBattle(changedCatalogue, structuredClone(initial)));
      for (let frames = 0; frames < 30000 && !replay.finished; frames++) {
        replay.advance(frame, speed);
      }
      expect(replay.finished).toBe(true);
      expect(replay.simulation.snapshot()).toEqual(direct.snapshot());
    }
  });
  it('adds independent stat bonuses and evaluates their conditions without changing the battle', () => {
    const simulation = fixture(
      attack('preparing', [hit], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
        castTime: 10,
      }),
    );
    simulation.advance(BATTLE_STEP);
    const [ally] = simulation.state.actors;
    const context = ally.cast?.context;
    if (!context) throw new Error('Expected the unit to be preparing an art');
    ally.statuses.push(
      {
        id: 100,
        stacks: 1,
        definition: {
          canStack: false,
          name: 'Synthetic Modifier 100',
          icon: '',
          duration: { value: 10, stat: undefined },
          stats: {
            damageBoost: { value: 15, stat: undefined },
          },
        },
        caster: ally.id,
        art: context.art,
        expires: 10,
        nextTicks: [],
        variables: {},
        context,
      },
      {
        stacks: 1,
        id: 101,
        definition: {
          canStack: false,
          name: 'Synthetic Modifier 101',
          icon: '',
          duration: { value: 10, stat: undefined },
          stats: {
            damageBoost: { value: 25, stat: undefined },
          },
        },
        caster: ally.id,
        art: context.art,
        expires: 10,
        nextTicks: [],
        variables: {},
        context,
      },
      {
        stacks: 1,
        id: 102,
        definition: {
          canStack: false,
          name: 'Synthetic Modifier 102',
          icon: '',
          duration: { value: 10, stat: undefined },
          stats: {
            damageBoost: { value: 5, stat: undefined },
          },
        },
        caster: ally.id,
        art: context.art,
        expires: 10,
        nextTicks: [],
        variables: {},
        context,
      },
      {
        stacks: 1,
        id: 103,
        definition: {
          canStack: false,
          name: 'Synthetic Modifier 103',
          icon: '',
          duration: { value: 10, stat: undefined },
          stats: {
            healingBoost: { value: 20, stat: undefined, eqn: 'hp < maxhp' },
          },
        },
        caster: ally.id,
        art: context.art,
        expires: 10,
        nextTicks: [],
        variables: {},
        context,
      },
    );
    const before = simulation.snapshot();
    expect(simulation.getStatBonuses(ally.id)).toMatchObject({
      damageBoost: 45,
      healingBoost: 0,
      actionSpeed: 0,
    });
    expect(simulation.getStatBonuses(-1)).toBeUndefined();
    expect(simulation.snapshot()).toEqual(before);
    ally.hp -= 10;
    expect(simulation.getStatBonuses(ally.id)?.healingBoost).toBe(20);
  });
  it('spreads tightly packed units while keeping them inside the arena', () => {
    const simulation = fixture(
      attack('idle', [], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
    );
    const [ally, enemy] = simulation.state.actors;
    ally.position = { x: UNIT_RADIUS, y: UNIT_RADIUS };
    enemy.position = { x: UNIT_RADIUS + 0.6, y: UNIT_RADIUS };
    simulation.advance(1);
    expect(distance(ally.position, enemy.position)).toBeGreaterThan(0.85);
    for (const unit of simulation.state.actors)
      expect(simulation.legalPlacement(unit.position, false, unit.id)).toBe(true);
  });
  it.each(['cast', 'stun', 'stationary'] as const)(
    'keeps a %s unit in place while its neighbour gives it room',
    (control) => {
      const simulation = fixture(
        attack('idle', [], {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        }),
      );
      const [ally, enemy] = simulation.state.actors;
      enemy.position = { x: 4.6, y: 4 };
      if (control === 'cast') {
        ally.definition.arts.martial = attack('preparing', [hit], {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
          castTime: 10,
        });
      } else if (control === 'stun') ally.stunUntil = 10;
      else ally.base.speed = 0;
      const position = { ...ally.position };
      simulation.advance(1);
      expect(ally.position).toEqual(position);
      expect(distance(ally.position, enemy.position)).toBeGreaterThan(0.85);
    },
  );
  it('holds range when an eligible target is nearby instead of chasing a distant priority target', () => {
    const simulation = fixture(
      attack('ranged strike', [hit], {
        targetting: {
          target: 'enemy',
          range: 'close',
          count: 1,
          selection: {
            lowest: 'health',
          },
        },
      }),
    );
    const [ally, enemy] = simulation.state.actors;
    const distant = structuredClone(enemy);
    distant.id = ++simulation.state.sequence;
    distant.position = { x: 9, y: 4 };
    distant.hp = 100;
    simulation.state.actors.push(distant);
    ally.nextAction = 10;
    const position = { ...ally.position };
    simulation.advance(0.5);
    expect(ally.position).toEqual(position);
  });
  it('keeps a full melee battle spaced and deterministic across fixed steps and saves', () => {
    const strike = attack('melee', [{ ...hit, amount: { value: 1, stat: undefined } }], {
      targetting: {
        target: 'enemy',
        range: 'touch',
        count: 1,
        selection: 'closest',
      },
      castTime: 0.05,
    });
    const base = fixture(strike, strike);
    const roster = Array.from({ length: 12 }, (_, index) => ({
      ...base.state.roster[0],
      id: `unit${index}`,
      sourceId: `unit${index}`,
    }));
    const simulation = BattleSimulation.create(
      base.catalogue,
      {
        ...encounter,
        capacity: 12,
        enemies: roster.map((_, index) => ({
          unit: 'enemy',
          position: {
            x: 14 + Math.floor(index / 4) * 1.5,
            y: 1 + (index % 4) * 1.8,
          },
        })),
      },
      roster,
      {
        name: 'melee',
        treasures: [],
        units: roster.map((entry, index) => ({
          rosterUnitId: entry.id,
          position: {
            x: 3 + Math.floor(index / 4) * 1.5,
            y: 1 + (index % 4) * 1.8,
          },
        })),
      },
      42,
    );
    simulation.advance(8);
    const resumed = new BattleSimulation(simulation.catalogue, simulation.snapshot());
    simulation.advance(4);
    for (let step = 0; step < 120; step++) resumed.advance(BATTLE_STEP);
    const { remainder: resumedRemainder, ...resumedState } = resumed.snapshot();
    const { remainder, ...state } = simulation.snapshot();
    expect(resumedRemainder).toBeCloseTo(remainder);
    expect(resumedState).toEqual(state);
    const units = simulation.state.actors;
    const nearest = units.map((unit) =>
      Math.min(
        ...units
          .filter((other) => other.id !== unit.id)
          .map((other) => distance(unit.position, other.position)),
      ),
    );
    expect(nearest.reduce((sum, value) => sum + value, 0) / units.length).toBeGreaterThan(0.85);
    for (const unit of units) {
      expect(simulation.legalPlacement(unit.position, false, unit.id)).toBe(true);
      expect(unit.statistics.artUses.melee).toBeGreaterThan(0);
    }
  });
  it('accepts incomplete formations and rejects empty or over-capacity deployments', () => {
    const base = fixture();
    expect(() =>
      BattleSimulation.create(
        base.catalogue,
        { ...encounter, capacity: 12 },
        base.state.roster,
        base.state.formation,
        42,
      ),
    ).not.toThrow();
    expect(() =>
      BattleSimulation.create(
        base.catalogue,
        encounter,
        base.state.roster,
        { ...base.state.formation, units: [] },
        42,
      ),
    ).toThrow('Invalid deployment size');
    expect(() =>
      BattleSimulation.create(
        base.catalogue,
        encounter,
        base.state.roster,
        {
          ...base.state.formation,
          units: [...base.state.formation.units, ...base.state.formation.units],
        },
        42,
      ),
    ).toThrow('Invalid deployment size');
  });
  it('summons embedded definitions without registration and retains their rules across saves', () => {
    const summonStrike = attack(
      'unregistered guardian strike',
      [
        {
          kind: 'damage',
          amount: { value: 1, stat: 'power' },
        },
      ],
      {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      },
    );
    const summon = attack(
      'custom summon',
      [
        {
          kind: 'summon',
          unit: {
            name: 'customGuardian',
            image: {},
            school: 'illusion',
            arts: { martial: summonStrike },
            behaviour: 'guard',
            guardCondition: {
              kind: 'condition',
              condition: 'guardEnabled == 1',
            },
            additionalVariables: { guardEnabled: 1 },
            stats: {
              maxhp: { value: 2, stat: 'power' },
              power: { value: 0.2, stat: 'power' },
              maxbarrier: { value: 0, stat: undefined },
              speed: { value: 2, stat: undefined },
            },
          },
          amount: { value: 1, stat: undefined },
          maxActive: 1,
          rebuildDelay: 8,
        },
      ],
      {
        targetting: {
          target: 'self',
        },
        condition: {
          kind: 'condition',
          condition: 'owned.customGuardian < 1',
        },
      },
    );
    const simulation = fixture(summon);
    simulation.advance(2);
    const owner = simulation.state.actors[0];
    const creations = simulation.state.actors.filter((unit) => unit.ownerId === owner.id);
    expect(creations).toHaveLength(1);
    expect(creations[0].maxhp).toBe(200);
    expect(creations[0].power).toBe(20);
    expect(creations[0].statistics.damage).toBeGreaterThan(0);
    expect(creations[0].guardTarget).toBe(owner.id);
    expect(creations[0].creation?.guardCondition).toEqual({
      kind: 'condition',
      condition: 'guardEnabled == 1',
    });
    creations[0].expiresAt = simulation.time + 0.1;
    simulation.advance(0.2);
    expect(owner.rebuildAt.customGuardian).toBeGreaterThan(simulation.time + 7);
    const resumed = new BattleSimulation(
      simulation.catalogue,
      structuredClone(simulation.snapshot()),
    );
    for (const battle of [simulation, resumed]) {
      battle.advance(1);
      expect(
        battle.state.actors.filter((unit) => unit.ownerId === owner.id && unit.hp > 0),
      ).toHaveLength(0);
      battle.advance(8);
      expect(
        battle.state.actors.filter((unit) => unit.ownerId === owner.id && unit.hp > 0),
      ).toHaveLength(1);
    }
    expect(resumed.snapshot()).toEqual(simulation.snapshot());
  });
  it('splits typed damage using the remaining unspent Power', () => {
    expect(splitDamage(100, 100, 1000, 'disruption')).toEqual({
      barrier: 100,
      health: 25,
    });
    expect(splitDamage(100, 25, 1000, 'corrupt')).toEqual({
      barrier: 25,
      health: 100,
    });
    expect(splitDamage(100, 0, 10)).toEqual({ barrier: 0, health: 10 });
  });
  it('resolves costs once, snapshots paid quantities and produces identical fixed-step results', () => {
    const art = attack(
      'paid',
      [
        {
          kind: 'damage',
          amount: { value: 20, stat: undefined, scaling: 'consumed' },
          hits: { value: 3, stat: undefined },
          interval: 0.1,
        },
      ],
      {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
        costs: [{ resource: warCadence.name, amount: { value: 3, stat: undefined } }],
      },
    );
    const first = fixture(art),
      second = fixture(art);
    for (const simulation of [first, second])
      simulation.state.actors[0].resources[warCadence.name] = { stacks: 3 };
    first.advance(2);
    for (let i = 0; i < 60; i++) second.advance(1 / 30);
    expect(first.state.actors[1].hp).toBe(820);
    expect(first.state.actors[0].statistics.resourcesSpent).toBe(3);
    expect(first.snapshot()).toEqual(second.snapshot());
  });
  it('resumes a snapshot including pending repeated hits', () => {
    const simulation = fixture(
      attack('burst', [{ ...hit, hits: { value: 3, stat: undefined }, interval: 0.7 }], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
    );
    simulation.advance(0.4);
    expect(JSON.stringify(simulation.snapshot())).not.toContain('null');
    const resumed = new BattleSimulation(
      simulation.catalogue,
      structuredClone(simulation.snapshot()),
    );
    simulation.advance(1);
    resumed.advance(1);
    expect(resumed.snapshot()).toEqual(simulation.snapshot());
  });
  it('filters recipient conditions before ranking and does not heal a full ally', () => {
    const art = attack(
      'heal',
      [
        {
          kind: 'heal',
          targetting: 'friends',
          amount: { value: 100, stat: undefined },
        },
      ],
      {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
          named: {
            friends: {
              target: 'selfOrAlly',
              range: 'far',
              count: 1,
              selection: {
                lowest: 'healthPercent',
              },
              condition: {
                kind: 'condition',
                condition: 'target.hp < target.maxhp',
              },
            },
          },
        },
      },
    );
    const simulation = fixture(art);
    simulation.state.actors[0].hp = 800;
    simulation.advance(0.4);
    expect(simulation.state.actors[0].hp).toBe(900);
    expect(simulation.state.actors[0].statistics.healing).toBe(100);
  });
  it('does not cast an ally-only art when the caster has no allies', () => {
    const simulation = fixture(
      attack(
        'ally buff',
        [
          {
            kind: 'createBuff',
            buff: warCadence,
            amount: { value: 2, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'ally',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    simulation.advance(0.4);
    const owner = simulation.state.actors[0];
    expect(owner.statistics.artUses['ally buff']).toBeUndefined();
    expect(owner.resources[warCadence.name]).toBeUndefined();
  });
  it('arms death detonations even when the threshold crossing is lethal', () => {
    const simulation = fixture(
      attack('idle', [], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
      attack(
        'lethal',
        [
          {
            kind: 'damage',
            amount: { value: 2000, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
      [finalDetonation],
    );
    simulation.state.actors[0].definition.arts.lifesaving = finalDetonation;
    simulation.advance(0.5);
    expect(simulation.state.actors[0].lifesavingUsed).toBe(true);
    expect(simulation.state.actors[1].hp).toBe(775);
  });
  it('enforces the Desperation deadline in a stalemate', () => {
    const simulation = fixture(
      attack('idle', [], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
    );
    simulation.advance(111);
    expect(simulation.state.result?.outcome).toBe('mutualDefeat');
    expect(simulation.state.result?.duration).toBeLessThanOrEqual(110.001);
  });
  it('lets a released impact finish after its last allied source is defeated', () => {
    const simulation = fixture(
      attack(
        'projectile',
        [
          {
            kind: 'damage',
            amount: { value: 2000, stat: undefined },
            travelTime: 1,
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
      attack(
        'lethal',
        [
          {
            kind: 'damage',
            amount: { value: 2000, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    simulation.advance(0.5);
    expect(simulation.state.actors[0].hp).toBe(0);
    expect(simulation.state.result).toBeUndefined();
    simulation.advance(1);
    expect(simulation.state.result?.outcome).toBe('mutualDefeat');
  });
  it('retains state while waiting for a reinforcement wave', () => {
    const simulation = fixture(
      attack(
        'heavy',
        [
          {
            kind: 'damage',
            amount: { value: 2000, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    simulation.state.encounter.waves = [{ delay: 3, units: encounter.enemies }];
    simulation.advance(1);
    expect(simulation.state.result).toBeUndefined();
    simulation.advance(3);
    expect(simulation.state.waves).toEqual([0]);
    expect(simulation.state.result?.outcome).toBe('victory');
  });
  it('records the killing direction when a lethal field is centered on its victim', () => {
    const simulation = fixture(
      attack(
        'lethal field',
        [
          {
            kind: 'field',
            targetting: { target: 'enemy', type: 'circle', range: 'touch' },
            duration: { value: 1, stat: undefined },
            interval: 0.1,
            maxActive: 1,
            effects: [
              {
                kind: 'damage',
                amount: { value: 2000, stat: undefined },
              },
            ],
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    const [source, victim] = simulation.state.actors;
    const origin = { ...source.position };
    simulation.advance(0.5);
    const damage = simulation.state.visuals.find((event) => event.kind === 'damage');
    const defeat = simulation.state.visuals.find((event) => event.kind === 'defeat');
    expect(damage?.from).toEqual(victim.position);
    expect(defeat?.from).toEqual(origin);
    expect(defeat?.to).toEqual(victim.position);
    source.position.x += 3;
    expect(defeat?.from).toEqual(origin);
  });
  it('keeps all resource gains without caps or growth gates', () => {
    const simulation = fixture(
      attack(
        'build',
        [
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: testCharge,
            amount: { value: 5, stat: undefined },
          },
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: testCharge,
            amount: { value: 5, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    simulation.advance(2);
    expect(simulation.state.actors[0].resources[testCharge.name].stacks).toBe(20);
    simulation.advance(0.5);
    expect(simulation.state.actors[0].resources[testCharge.name].stacks).toBe(30);
  });
  it('retains Sap without passive decay or conversion', () => {
    const simulation = fixture(
      attack(
        'sap',
        [
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: bloomSap,
            amount: { value: 1, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    simulation.advance(5.5);
    expect(simulation.state.actors[0].resources[graveMulch.name]?.stacks).toBeUndefined();
    expect(simulation.state.actors[0].statistics.resourcesSpent).toBe(0);
  });
  it('cancels paid preparation without refunding or releasing its effects', () => {
    const simulation = fixture(
      attack('paid', [hit], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
        castTime: 1,
        costs: [{ resource: warCadence.name, amount: { value: 3, stat: undefined } }],
      }),
      attack(
        'stun',
        [
          {
            kind: 'stun',
            duration: { value: 0.3, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    );
    simulation.state.actors[0].resources[warCadence.name] = { stacks: 3 };
    simulation.advance(1.5);
    expect(simulation.state.actors[0].resources[warCadence.name].stacks).toBe(0);
    expect(simulation.state.actors[1].hp).toBe(1000);
    expect(simulation.state.actors[0].statistics.artUses.paid).toBeUndefined();
  });
  it('reads current retained stacks on each field tick without restarting the field', () => {
    const field = attack(
      'field',
      [
        {
          kind: 'field',
          targetting: { target: 'enemy', type: 'circle', range: 'close' },
          duration: { value: 3, stat: undefined },
          interval: 1,
          maxActive: 1,
          evaluateEachTick: true,
          effects: [
            {
              kind: 'damage',
              amount: {
                value: 1,
                stat: 'power',
                customScaling: { multiplier: 0.1, scaling: testCharge.name },
              },
            },
          ],
        },
      ],
      {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
        type: 'utility',
        oncePerBattle: true,
      },
    );
    const simulation = fixture(
      attack('idle', [], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
      attack('wait', [], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
      [field],
    );
    simulation.state.actors[0].definition.arts.utility = field;
    simulation.state.actors[0].resources[testCharge.name] = { stacks: 2 };
    simulation.advance(1.3);
    expect(simulation.state.actors[1].hp).toBe(880);
    simulation.state.actors[0].resources[testCharge.name].stacks = 5;
    simulation.advance(1);
    expect(simulation.state.actors[1].hp).toBe(730);
  });


  it('does not let an Finisher charge itself through its own repeated damage', () => {
    const finisher = attack(
      'finisher',
      [{ ...hit, hits: { value: 3, stat: undefined }, interval: 0.1 }],
      {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
        type: 'finisher',
        finisher: { requiredQi: 100 },
      },
    );
    const simulation = fixture(
      attack('idle', [], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
      attack('wait', [], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
      [finisher],
    );
    const unit = simulation.state.actors[0];
    unit.definition.arts.finisher = finisher;
    unit.maxFinisherQi = 100;
    unit.finisherQi = 100;
    simulation.advance(1);
    expect(unit.finisherQi).toBe(0);
    expect(unit.statistics.finisherQiGenerated).toBe(0);
    expect(unit.statistics.artUses.finisher).toBe(1);
  });
  it('does not multiply an amplification budget by area recipients', () => {
    const boost = attack(
      'boost',
      [
        {
          kind: 'amplify',
          targetting: 'self',
          amount: { value: 100, stat: undefined },
          budget: { value: 50, stat: undefined },
          uses: { value: 1, stat: undefined },
          duration: { value: 3, stat: undefined },
        },
      ],
      {
        type: 'utility',
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
        castTime: 0,
        oncePerBattle: true,
      },
    );
    const base = fixture(
      attack('area', [hit], {
        targetting: {
          target: 'enemy',
          type: 'circle',
          center: 'target',
          range: 'close',
        },
      }),
      attack('wait', [], {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      }),
      [boost],
    );
    const simulation = BattleSimulation.create(
      base.catalogue,
      {
        ...encounter,
        enemies: [
          { unit: 'enemy', position: { x: 6, y: 4 } },
          { unit: 'enemy', position: { x: 6, y: 5 } },
        ],
      },
      base.state.roster,
      base.state.formation,
      1,
    );
    simulation.state.actors[0].definition.arts.utility = boost;
    simulation.advance(0.7);
    expect(simulation.state.actors[0].statistics.damage).toBe(250);
  });
  it.each([
    { type: 'normal' as const, remaining: 910, intercepted: 10 },
    { type: 'corrupt' as const, remaining: 810, intercepted: 5 },
    { type: 'disruption' as const, remaining: 960, intercepted: 20 },
  ])(
    "bounds $type interception by the guard's remaining Health",
    ({ type, remaining, intercepted }) => {
      const protect = attack(
        'protect',
        [
          {
            kind: 'intercept',
            percent: { value: 50, stat: undefined },
            interceptor: 'caster',
            guardRange: 'touch',
            duration: { value: 3, stat: undefined },
          },
        ],
        {
          type: 'utility',
          targetting: {
            target: 'ally',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
          castTime: 0,
        },
      );
      const base = fixture(
        attack('idle', [], {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        }),
        attack('strike', [{ ...hit, damageType: type }], {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        }),
        [protect],
      );
      const guard: BattleRosterUnit = {
        ...base.state.roster[0],
        id: 'guard',
        sourceId: 'guard',
        knownArts: ['idle', 'protect'],
        unlockedSlots: ['martial', 'utility'],
        unit: {
          ...base.state.roster[0].unit,
          arts: {
            martial: base.state.roster[0].unit.arts.martial,
            utility: protect,
          },
          stats: { maxhp: 10, power: 100, maxbarrier: 0, speed: 0 },
        },
      };
      const simulation = BattleSimulation.create(
        base.catalogue,
        { ...encounter, capacity: 2 },
        [...base.state.roster, guard],
        {
          ...base.state.formation,
          units: [
            ...base.state.formation.units,
            { rosterUnitId: 'guard', position: { x: 4, y: 4.7 } },
          ],
        },
        1,
      );
      simulation.advance(0.5);
      expect(simulation.state.actors[0].hp).toBe(remaining);
      expect(simulation.state.actors[1].hp).toBe(0);
      expect(simulation.state.actors[1].statistics.damageIntercepted).toBe(intercepted);
    },
  );
  it('uses deterministic expression randomness without consuming the shared game RNG', () => {
    const art = attack(
      'random damage',
      [
        {
          kind: 'damage',
          amount: { value: 100, stat: undefined, eqn: '{rng}' },
        },
      ],
      {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      },
    );
    const first = fixture(art),
      second = fixture(art);
    first.advance(5);
    for (let index = 0; index < 50; index++) second.advance(0.1);
    expect(first.state.actors).toEqual(second.state.actors);
    expect(first.state.actors[0].statistics.damage).toBeGreaterThan(0);
  });
});
