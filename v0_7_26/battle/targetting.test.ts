import { describe, expect, it } from 'vitest';
import type {
  BattleArt,
  BattleArtTargetting,
  BattleTargetMetric,
  BattleBuff,
} from '../types/battleArt';
import type { BattleRosterUnit, BattlePosition } from '../types/battle';
import { BattleSimulation } from './simulation';
import { battlePreviewScope, describeBattleEffects } from './describeArt';
import { getBattleArtResource } from './targetting';
const testFuel: BattleBuff = {
  canStack: true,
  name: 'Test Fuel',
  icon: '',
  school: 'blood',
};
const testReserve: BattleBuff = {
  canStack: true,
  name: 'Test Reserve',
  icon: '',
  school: 'blood',
};
const testStrength: BattleBuff = {
  canStack: true,
  name: 'Test Strength',
  icon: '',
  school: 'blood',
};
const testDamageBuff: BattleBuff = {
  canStack: false,
  name: 'Test Damage Buff',
  icon: '',
  duration: { value: 6, stat: undefined },
  stats: {
    damageBoost: { value: 20, stat: undefined },
  },
};
const testResources = Object.fromEntries(
  [testFuel, testReserve, testStrength].map((resource) => [resource.name, resource]),
);
const testArt: BattleArt = {
  name: 'Synthetic Support',
  icon: '',
  type: 'special',
  school: 'blood',
  role: 'enhancer',
  targetting: { target: 'ally', range: 'far', count: 1, selection: 'random' },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: testFuel.name,
      amount: { value: 3, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'createBuff',
      buff: testDamageBuff,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'createBuff',
      buff: testStrength,
      amount: { value: 2, stat: undefined },
    },
  ],
};
const testCircleArt: BattleArt = {
  ...testArt,
  name: 'Synthetic Circle',
  targetting: {
    target: 'selfOrAlly',
    type: 'circle',
    center: 'self',
    range: 'close',
  },
  effects: [
    { kind: 'heal', amount: { value: 10, stat: undefined } },
    {
      kind: 'createBuff',
      buff: testStrength,
      amount: { value: 1, stat: undefined },
    },
  ],
};
const idle: BattleArt = {
  name: 'idle',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: { target: 'self' },
  castTime: 0.25,
  cooldown: 0,
  effects: [],
};
function fixture(
  special: BattleArt,
  enemies: BattlePosition[] = [{ x: 10, y: 4 }],
): BattleSimulation {
  const unit = {
    name: 'disciple',
    image: {},
    realm: 'qiCondensation' as const,
    primarySchool: 'blood' as const,
    arts: { martial: idle },
    stats: { maxhp: 1000, maxbarrier: 600, power: 100, speed: 2 },
  };
  const roster: BattleRosterUnit[] = Array.from({ length: 5 }, (_, index) => ({
    id: `ally${index}`,
    source: 'sectMember',
    sourceId: `ally${index}`,
    unit: index === 0 ? { ...unit, arts: { martial: idle, special } } : unit,
    availability: 'available',
    knownArts: [idle.name, special.name],
    unlockedSlots: ['martial', 'special'],
  }));
  const simulation = BattleSimulation.create(
    {
      arts: { [idle.name]: idle, [special.name]: special },
      buffs: testResources,
      enemies: { enemy: unit },
    },
    {
      name: 'target groups',
      description: '',
      background: '',
      width: 24,
      depth: 8,
      deploymentArea: { x: 0, y: 0, width: 10, depth: 8 },
      capacity: 5,
      enemies: enemies.map((position) => ({ unit: 'enemy', position })),
    },
    roster,
    {
      name: '',
      treasures: [],
      units: [
        { rosterUnitId: 'ally0', position: { x: 8, y: 4 } },
        { rosterUnitId: 'ally1', position: { x: 7, y: 4.9 } },
        { rosterUnitId: 'ally2', position: { x: 6, y: 4.9 } },
        { rosterUnitId: 'ally3', position: { x: 8, y: 6 } },
        { rosterUnitId: 'ally4', position: { x: 1, y: 1 } },
      ],
    },
    42,
  );
  const [owner, first, second, third, distant] = simulation.state.actors;
  owner.resources[testFuel.name] = { stacks: 3 };
  owner.hp = 50;
  owner.barrier = 0;
  first.hp = 100;
  second.hp = 110;
  third.hp = 150;
  distant.hp = 1;
  return simulation;
}
const mixedTargetting: BattleArtTargetting = {
  target: 'enemy',
  range: 'far',
  count: 1,
  named: {
    woundedAllies: {
      target: 'ally',
      range: 'close',
      count: 2,
      selection: { lowest: 'health' },
    },
  },
};
const mixedArt: BattleArt = {
  ...testArt,
  name: 'shared target test',
  targetting: mixedTargetting,
  effects: [
    { kind: 'damage', amount: { value: 25, stat: undefined } },
    {
      kind: 'heal',
      targetting: 'woundedAllies',
      amount: { value: 100, stat: undefined },
    },
    {
      kind: 'createBuff',
      targetting: 'woundedAllies',
      buff: testStrength,
      amount: { value: 2, stat: undefined },
      delay: 0.4,
    },
    {
      kind: 'barrier',
      targetting: 'self',
      amount: { value: 50, stat: undefined },
    },
  ],
};
const comparisons: {
  metric: BattleTargetMetric;
  lowest: number;
  highest: number;
}[] = [
  { metric: 'health', lowest: 2, highest: 3 },
  { metric: 'healthPercent', lowest: 3, highest: 2 },
  { metric: 'maxHealth', lowest: 2, highest: 3 },
  { metric: 'missingHealth', lowest: 2, highest: 3 },
  { metric: 'missingHealthPercent', lowest: 2, highest: 3 },
  { metric: 'barrier', lowest: 3, highest: 2 },
  { metric: 'barrierPercent', lowest: 2, highest: 3 },
  { metric: 'maxBarrier', lowest: 3, highest: 2 },
  { metric: 'missingBarrier', lowest: 3, highest: 2 },
  { metric: 'missingBarrierPercent', lowest: 3, highest: 2 },
  { metric: 'power', lowest: 1, highest: 2 },
  { metric: 'finisherQi', lowest: 1, highest: 3 },
  { metric: 'finisherQiPercent', lowest: 1, highest: 3 },
  { metric: 'resources', lowest: 3, highest: 1 },
  { metric: 'movementSpeed', lowest: 2, highest: 3 },
  { metric: { resource: testFuel.name }, lowest: 1, highest: 2 },
];
describe('shared battle targetting', () => {
  it('pulls a group into separate melee positions without overlapping the caster', () => {
    const pull: BattleArt = {
      ...testArt,
      name: 'Synthetic Gathering Pulse',
      castTime: 0,
      cooldown: 30,
      costs: [],
      targetting: { target: 'enemy', type: 'circle', center: 'self', range: 'close' },
      effects: [
        { kind: 'move', mode: 'pull', amount: { value: 3, stat: undefined } },
        { kind: 'stun', duration: { value: 0.5, stat: undefined } },
      ],
    };
    const simulation = fixture(pull, [
      { x: 10.7, y: 4 },
      { x: 10.5, y: 5 },
      { x: 14, y: 4 },
    ]);
    for (const actor of simulation.state.actors) actor.speed = actor.base.speed = 0;
    simulation.advance(1 / 30);
    const owner = simulation.state.actors[0];
    const enemies = simulation.state.actors.filter((actor) => actor.side !== owner.side);
    for (const enemy of enemies.slice(0, 2)) {
      const reach = Math.hypot(
        enemy.position.x - owner.position.x,
        enemy.position.y - owner.position.y,
      );
      expect(reach).toBeLessThanOrEqual(1);
      expect(reach).toBeGreaterThanOrEqual(0.56);
      expect(enemy.stunUntil).toBeGreaterThan(simulation.time);
    }
    expect(
      Math.hypot(
        enemies[0].position.x - enemies[1].position.x,
        enemies[0].position.y - enemies[1].position.y,
      ),
    ).toBeGreaterThanOrEqual(0.56);
    expect(enemies[2].position).toEqual({ x: 14, y: 4 });
    expect(enemies[2].stunUntil).toBe(0);
  });

  it('identifies the paid resource when a special grants a different stacking buff', () => {
    expect(getBattleArtResource(testArt)).toBe(testFuel.name);
  });

  it('releases true self damage once on the acting unit and bypasses its defenses', () => {
    const simulation = fixture({
      ...testArt,
      targetting: { target: 'enemy', range: 'far', count: 3 },
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.02, stat: 'maxhp' },
          damageType: 'true',
        },
      ],
    });
    const protection: BattleBuff = {
      ...testStrength,
      name: 'Synthetic Defenses',
      stats: {
        damageReduction: { value: 90, stat: undefined },
        damageBoost: { value: 500, stat: undefined },
        weakness: { value: 90, stat: undefined },
      },
      triggeredEffects: [
        {
          trigger: 'selfHarm',
          effects: [
            {
              kind: 'createBuff',
              targetting: 'self',
              buff: testStrength,
              amount: { value: 1, stat: undefined, eqn: 'event.amount' },
            },
          ],
        },
      ],
    };
    simulation.catalogue.buffs[protection.name] = protection;
    const [owner, ...others] = simulation.state.actors;
    owner.resources[protection.name] = { stacks: 1 };
    owner.hp = 400;
    owner.barrier = 600;
    owner.maxFinisherQi = 100;
    owner.finisherQi = 10;
    simulation.advance(0.2);
    expect(owner.hp).toBe(400);
    simulation.advance(0.4);
    expect(owner.hp).toBe(380);
    expect(owner.barrier).toBe(600);
    expect(owner.finisherQi).toBe(10);
    expect(owner.resources[testStrength.name]?.stacks).toBe(20);
    expect(owner.statistics.damageTaken).toBe(20);
    expect(owner.statistics.damage).toBe(0);
    expect(others.every((unit) => unit.statistics.damageTaken === 0)).toBe(true);
  });

  it('lets self damage defeat the acting unit rather than blocking an unaffordable payment', () => {
    const simulation = fixture({
      ...testArt,
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 100, stat: undefined },
          damageType: 'true',
        },
      ],
    });
    const owner = simulation.state.actors[0];
    owner.hp = 10;
    simulation.advance(0.6);
    expect(owner.hp).toBe(0);
    expect(owner.defeated).toBe(true);
    expect(owner.statistics.resourcesSpent).toBe(3);
    expect(simulation.state.actors[5].hp).toBe(1000);
  });

  it('applies ordinary self damage through Barrier and damage reduction', () => {
    const simulation = fixture({
      ...testArt,
      effects: [{ kind: 'damageSelf', amount: { value: 100, stat: undefined } }],
    });
    const protection: BattleBuff = {
      ...testStrength,
      name: 'Synthetic Self Protection',
      stats: {
        damageReduction: { value: 50, stat: undefined },
      },
    };
    simulation.catalogue.buffs[protection.name] = protection;
    const owner = simulation.state.actors[0];
    owner.resources[protection.name] = { stacks: 1 };
    owner.barrier = 20;
    simulation.advance(0.6);
    expect(owner.barrier).toBe(0);
    expect(owner.hp).toBe(20);
  });

  it('allows an equipped Lifesaving art to rescue lethal self damage', () => {
    const simulation = fixture({
      ...testArt,
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.5, stat: 'maxhp' },
          damageType: 'true',
        },
      ],
    });
    const rescue: BattleArt = {
      ...idle,
      name: 'Synthetic Self Damage Rescue',
      type: 'lifesaving',
      castTime: 0,
      oncePerBattle: true,
      lifesavingFloor: 0.1,
      condition: { kind: 'condition', condition: 'hp > 0 && hp < maxhp * 0.3' },
      effects: [{ kind: 'heal', amount: { value: 100, stat: undefined } }],
    };
    simulation.catalogue.arts[rescue.name] = rescue;
    const owner = simulation.state.actors[0];
    owner.definition.arts.lifesaving = rescue;
    owner.hp = 400;
    simulation.advance(0.6);
    expect(owner.hp).toBe(200);
    expect(owner.lifesavingUsed).toBe(true);
    expect(owner.defeated).not.toBe(true);
  });

  it('preserves temporary self-damage protection without suppressing other effects', () => {
    const simulation = fixture({
      ...testArt,
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 20, stat: undefined },
          damageType: 'true',
        },
        {
          kind: 'createBuff',
          targetting: 'self',
          buff: testStrength,
          amount: { value: 1, stat: undefined },
        },
      ],
    });
    const owner = simulation.state.actors[0];
    owner.variables.selfDamageBlockedUntil = 1;
    simulation.advance(0.6);
    expect(owner.hp).toBe(50);
    expect(owner.resources[testStrength.name]?.stacks).toBe(1);
  });

  it('describes self damage as an effect using its max health percentage', () => {
    const art: BattleArt = {
      ...testArt,
      effects: [
        {
          kind: 'damageSelf',
          amount: { value: 0.02, stat: 'maxhp' },
          damageType: 'true',
        },
      ],
    };
    const simulation = fixture(art);
    expect(
      describeBattleEffects(art.effects, battlePreviewScope(art, simulation.state.actors[0]), {
        art,
      }),
    ).toEqual(['Lose <num>2%</num> of max health as <name>True Damage</name>.']);
  });

  it('always provides self independently of the primary recipient count and selection', () => {
    const simulation = fixture({
      ...testArt,
      targetting: {
        target: 'ally',
        range: 'far',
        count: 3,
        selection: 'random',
      },
      effects: [
        { kind: 'heal', amount: { value: 10, stat: undefined } },
        {
          kind: 'createBuff',
          targetting: 'self',
          buff: testStrength,
          amount: { value: 2, stat: undefined },
        },
      ],
    });
    simulation.advance(0.6);
    const [owner, ...others] = simulation.state.actors;
    expect(owner.resources[testStrength.name]?.stacks).toBe(2);
    expect(others.every((unit) => unit.resources[testStrength.name] === undefined)).toBe(true);
    expect(owner.statistics.resourcesSpent).toBe(3);
  });

  it('casts a root self group without range, count or selection', () => {
    const simulation = fixture({
      ...testArt,
      targetting: { target: 'self' },
      effects: [{ kind: 'barrier', amount: { value: 50, stat: undefined } }],
    });
    const [owner, ...others] = simulation.state.actors;
    const position = { ...owner.position };
    simulation.advance(0.6);
    expect(owner.barrier).toBe(50);
    expect(owner.position).toEqual(position);
    expect(others.every((unit) => unit.barrier === 0)).toBe(true);
  });

  it.each(
    comparisons.flatMap(({ metric, lowest, highest }) => [
      {
        label: metric,
        selection: { lowest: metric },
        expected: lowest,
        order: 'lowest',
      },
      {
        label: metric,
        selection: { highest: metric },
        expected: highest,
        order: 'highest',
      },
    ]),
  )('selects the $order $label recipient within range', ({ selection, expected }) => {
    const simulation = fixture({
      ...testArt,
      targetting: { target: 'ally', range: 'close', count: 1, selection },
      effects: [
        {
          kind: 'createBuff',
          buff: testStrength,
          amount: { value: 2, stat: undefined },
        },
      ],
    });
    const attributes = [
      {
        maxhp: 2000,
        hp: 900,
        maxbarrier: 400,
        barrier: 100,
        power: 100,
        speed: 2,
        qi: 10,
        maxQi: 100,
        stacks: 1,
      },
      {
        maxhp: 1000,
        hp: 600,
        maxbarrier: 1000,
        barrier: 200,
        power: 300,
        speed: 1,
        qi: 40,
        maxQi: 200,
        stacks: 3,
      },
      {
        maxhp: 4000,
        hp: 1000,
        maxbarrier: 100,
        barrier: 50,
        power: 200,
        speed: 4,
        qi: 60,
        maxQi: 100,
        stacks: 2,
      },
    ];
    attributes.forEach((values, index) => {
      const unit = simulation.state.actors[index + 1];
      unit.base = {
        maxhp: values.maxhp,
        maxbarrier: values.maxbarrier,
        power: values.power,
        speed: values.speed,
      };
      unit.hp = values.hp;
      unit.barrier = values.barrier;
      unit.finisherQi = values.qi;
      unit.maxFinisherQi = values.maxQi;
      unit.resources[testFuel.name] = { stacks: values.stacks };
    });
    simulation.state.actors[1].resources[testReserve.name] = { stacks: 100 };
    simulation.advance(0.6);
    const recipients = simulation.state.actors.filter(
      (unit) => (unit.resources[testStrength.name]?.stacks ?? 0) > 0,
    );
    expect(recipients.map((unit) => unit.id)).toEqual([simulation.state.actors[expected].id]);
  });
  it.each([
    { selection: 'closest', expected: 1 },
    { selection: 'furthest', expected: 2 },
  ] as const)('selects the $selection eligible ally', ({ selection, expected }) => {
    const simulation = fixture({
      ...testArt,
      targetting: { target: 'ally', range: 'close', count: 1, selection },
    });
    simulation.advance(0.6);
    expect(simulation.state.actors[expected].resources[testStrength.name].stacks).toBe(2);
    expect(simulation.state.actors[4].resources[testStrength.name]).toBeUndefined();
  });
  it('breaks equal selection values by distance, then stable unit ID', () => {
    const simulation = fixture({
      ...testArt,
      targetting: {
        target: 'ally',
        range: 'close',
        count: 1,
        selection: { highest: 'power' },
      },
    });
    const [owner, first, second] = simulation.state.actors;
    first.base.power = second.base.power = 300;
    first.position = { x: owner.position.x - 1, y: owner.position.y };
    second.position = { x: owner.position.x + 1, y: owner.position.y };
    simulation.advance(0.6);
    expect(first.resources[testStrength.name].stacks).toBe(2);
    expect(second.resources[testStrength.name]).toBeUndefined();
  });
  it('applies both default buffs to the same capped group for one resource payment', () => {
    const simulation = fixture({
      ...testArt,
      targetting: {
        target: 'ally',
        range: 'close',
        count: 2,
        selection: 'random',
      },
    });
    simulation.advance(0.6);
    const owner = simulation.state.actors[0];
    const buffed = simulation.state.actors.filter((unit) =>
      unit.statuses.some((status) => status.definition.name === testDamageBuff.name),
    );
    const strengthened = simulation.state.actors.filter(
      (unit) => (unit.resources[testStrength.name]?.stacks ?? 0) > 0,
    );
    expect(buffed).toHaveLength(2);
    expect(strengthened.map((unit) => unit.id)).toEqual(buffed.map((unit) => unit.id));
    expect(buffed.every((unit) => unit.id !== owner.id)).toBe(true);
    expect(simulation.state.actors[4].resources[testStrength.name]).toBeUndefined();
    expect(owner.statistics.resourcesSpent).toBe(3);
    expect(owner.statistics.artUses[testArt.name]).toBe(1);
  });
  it('applies a circle to every friendly unit in range', () => {
    const simulation = fixture(testCircleArt);
    const [owner, first, second, third, distant, enemy] = simulation.state.actors;
    owner.resources[testFuel.name].stacks = 6;
    // More than three allies must still be affected. The enemy remains untouched.
    distant.position = { x: owner.position.x, y: owner.position.y - 2.5 };
    simulation.advance(0.6);
    for (const ally of [owner, first, second, third, distant]) {
      expect(ally.resources[testStrength.name]?.stacks).toBe(1);
    }
    expect(enemy.resources[testStrength.name]).toBeUndefined();
    expect(owner.statistics.resourcesSpent).toBe(3);
    expect(owner.position).toEqual({ x: 8, y: 4 });
  });
  it('excludes allies outside the caster-centered circle', () => {
    const simulation = fixture(testCircleArt);
    const [owner, , , , distant] = simulation.state.actors;
    owner.resources[testFuel.name].stacks = 6;
    simulation.advance(0.6);
    expect(distant.resources[testStrength.name]).toBeUndefined();
    expect(distant.statuses).toHaveLength(0);
  });
  it('shares named recipients across healing, delayed buffs and snapshot replay', () => {
    const simulation = fixture(mixedArt);
    simulation.advance(0.6);
    const [owner, first, second, third, distant, enemy] = simulation.state.actors;
    expect(first.hp).toBe(200);
    expect(second.hp).toBe(210);
    expect(third.hp).toBe(150);
    expect(distant.hp).toBe(1);
    expect(enemy.hp).toBe(975);
    expect(owner.barrier).toBe(50);
    expect(first.resources[testStrength.name]).toBeUndefined();
    const resumed = new BattleSimulation(
      simulation.catalogue,
      structuredClone(simulation.snapshot()),
    );
    simulation.advance(0.6);
    resumed.advance(0.6);
    expect(first.resources[testStrength.name].stacks).toBe(2);
    expect(second.resources[testStrength.name].stacks).toBe(2);
    expect(third.resources[testStrength.name]).toBeUndefined();
    expect(distant.resources[testStrength.name]).toBeUndefined();
    expect(owner.resources[testStrength.name]).toBeUndefined();
    expect(simulation.state.actors).toEqual(resumed.state.actors);
  });
  it('describes named targets using the shared range and count', () => {
    const simulation = fixture(mixedArt);
    const scope = battlePreviewScope(mixedArt, simulation.state.actors[0]);
    const text = describeBattleEffects(mixedArt.effects, scope, {
      art: mixedArt,
      target: 'enemy',
      range: 'far',
    }).join(' ');
    expect(text).toContain(
      'Restore <num>100</num> health to up to <num>2</num> <name>Close</name> allies.',
    );
    expect(text).toContain(
      'Apply <num>2</num> stacks of <name>Test Strength</name> to up to <num>2</num> <name>Close</name> allies.',
    );
    expect(text).not.toContain('woundedAllies');
  });
  it('uses the correct indefinite article for a singular enemy recipient', () => {
    const art: BattleArt = {
      ...testArt,
      targetting: {
        target: 'self',
        named: {
          nearbyEnemy: { target: 'enemy', range: 'touch', count: 1 },
        },
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'nearbyEnemy',
          amount: { value: 10, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art);
    const text = describeBattleEffects(
      art.effects,
      battlePreviewScope(art, simulation.state.actors[0]),
      { art },
    ).join(' ');

    expect(text).toContain(
      'Deal <num>10</num> damage to an enemy within <name>Melee</name> range.',
    );
  });
  it('creates three independent bursts around three distinct random enemies', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Explosions',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 3,
        selection: 'random',
        named: {
          explosions: {
            target: 'enemy',
            type: 'circle',
            center: 'target',
            range: 'close',
          },
        },
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'explosions',
          amount: { value: 10, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art, [
      { x: 10, y: 3 },
      { x: 11, y: 4 },
      { x: 10, y: 5 },
      { x: 12, y: 4 },
    ]);
    simulation.advance(0.6);
    expect(simulation.state.actors.slice(5).map((unit) => unit.hp)).toEqual([970, 970, 970, 970]);
    expect(simulation.state.actors[0].statistics.resourcesSpent).toBe(3);
    expect(simulation.state.actors[0].statistics.artUses[art.name]).toBe(1);
  });
  it('deals the full damage to every recipient of each overlapping burst', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Overlapping Bursts',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 3,
        selection: 'random',
        named: {
          explosions: {
            target: 'enemy',
            type: 'circle',
            center: 'target',
            range: 'close',
          },
        },
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'explosions',
          amount: { value: 100, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art, [
      { x: 10, y: 3 },
      { x: 11, y: 4 },
      { x: 10, y: 5 },
      { x: 12, y: 4 },
    ]);
    simulation.advance(0.6);
    expect(simulation.state.actors.slice(5).map((unit) => unit.hp)).toEqual([700, 700, 700, 700]);
    expect(simulation.state.actors[0].statistics.damage).toBe(1200);
  });
  it('retains every burst across delayed hits and snapshot replay', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Delayed Bursts',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 3,
        selection: 'random',
        named: {
          explosions: {
            target: 'enemy',
            type: 'circle',
            center: 'target',
            range: 'close',
          },
        },
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'explosions',
          amount: { value: 10, stat: undefined },
          delay: 0.2,
          hits: { value: 2, stat: undefined },
          interval: 0.2,
        },
      ],
    };
    const simulation = fixture(art, [
      { x: 10, y: 3 },
      { x: 11, y: 4 },
      { x: 10, y: 5 },
    ]);
    simulation.advance(0.6);
    const resumed = new BattleSimulation(
      simulation.catalogue,
      structuredClone(simulation.snapshot()),
    );
    simulation.advance(0.5);
    resumed.advance(0.5);
    expect(simulation.state.actors.slice(5).map((unit) => unit.hp)).toEqual([940, 940, 940]);
    expect(simulation.snapshot()).toEqual(resumed.snapshot());
  });
  it('filters circles by allegiance and excludes every selected center when requested', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Splash',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 2,
        selection: 'closest',
        named: {
          splash: {
            target: 'enemy',
            type: 'circle',
            center: 'target',
            range: 'close',
            excludeSelected: true,
          },
        },
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'splash',
          amount: { value: 10, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art, [
      { x: 10, y: 3 },
      { x: 11, y: 4 },
      { x: 10, y: 5 },
    ]);
    simulation.advance(0.6);
    const enemies = simulation.state.actors.slice(5);
    expect(enemies.map((unit) => unit.hp).sort((a, b) => a - b)).toEqual([980, 1000, 1000]);
    expect(simulation.state.actors[0].hp).toBe(50);
  });
  it.each(['cone', 'line'] as const)('uses categorical reach and direction for a %s', (type) => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Directional Attack',
      targetting:
        type === 'cone'
          ? { target: 'enemy', type, center: 'self', range: 'far', angle: 60 }
          : {
              target: 'enemy',
              type,
              center: 'self',
              range: 'far',
              width: 'touch',
            },
      effects: [{ kind: 'damage', amount: { value: 10, stat: undefined } }],
    };
    const simulation = fixture(art, [
      { x: 10, y: 4 },
      { x: 13, y: 4 },
      { x: 10, y: 7 },
      { x: 16, y: 4 },
    ]);
    simulation.advance(0.6);
    expect(simulation.state.actors.slice(5).map((unit) => unit.hp)).toEqual([990, 990, 1000, 1000]);
  });
  it('shares named recipients between damage and a resource mark', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Marking Burst',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 2,
        selection: 'random',
        named: {
          explosions: {
            target: 'enemy',
            type: 'circle',
            center: 'target',
            range: 'close',
          },
        },
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'explosions',
          amount: { value: 10, stat: undefined },
        },
        {
          kind: 'createBuff',
          targetting: 'explosions',
          buff: testStrength,
          amount: { value: 1, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art, [
      { x: 10, y: 3 },
      { x: 11, y: 4 },
      { x: 10, y: 5 },
    ]);
    simulation.advance(0.6);
    for (const enemy of simulation.state.actors.slice(5)) {
      expect(enemy.hp).toBe(980);
      expect(enemy.resources[testStrength.name]?.stacks).toBe(2);
    }
  });
  it('releases an area from each selected owned unit', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Owned Burst',
      targetting: {
        target: 'owned',
        range: 'far',
        count: 2,
        named: {
          burst: {
            target: 'enemy',
            type: 'circle',
            center: 'source',
            range: 'close',
            origin: 'selectedSummon',
          },
        },
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'burst',
          amount: { value: 10, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art);
    const [owner, first, second] = simulation.state.actors;
    first.ownerId = second.ownerId = owner.id;
    first.position = { x: 9, y: 3 };
    second.position = { x: 9, y: 5 };
    simulation.advance(0.6);
    expect(simulation.state.actors[5].hp).toBe(980);
  });
  it('places a separate field at each selected enemy with its own tick targets', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Fields',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 3,
      },
      effects: [
        {
          kind: 'field',
          targetting: { target: 'enemy', type: 'circle', range: 'touch' },
          interval: 0.2,
          duration: { value: 0.45, stat: undefined },
          maxActive: 3,
          effects: [
            {
              kind: 'damage',
              amount: { value: 10, stat: undefined },
            },
          ],
        },
      ],
    };
    const simulation = fixture(art, [
      { x: 10, y: 2 },
      { x: 12, y: 4 },
      { x: 10, y: 6 },
    ]);
    simulation.advance(0.6);
    expect(simulation.state.fields).toHaveLength(3);
    expect(
      new Set(simulation.state.fields.map((field) => `${field.position.x},${field.position.y}`))
        .size,
    ).toBe(3);
    simulation.advance(0.4);
    expect(simulation.state.actors.slice(5).map((unit) => unit.hp)).toEqual([980, 980, 980]);
  });
  it("pulls enemies toward the caster's named field, allowing an occupied center", () => {
    const fieldName = 'Synthetic Vortex';
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Field Pull',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 1,
        named: {
          pulled: { target: 'enemy', range: 'far', count: 2 },
        },
      },
      effects: [
        {
          kind: 'field',
          targetting: { target: 'enemy', type: 'circle', range: 'close' },
          identity: fieldName,
          interval: 1,
          duration: { value: 2, stat: undefined },
          maxActive: 1,
          effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
        },
        {
          kind: 'move',
          targetting: 'pulled',
          mode: 'pull',
          field: fieldName,
          amount: { value: 2, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art, [
      { x: 10, y: 4 },
      { x: 12, y: 4 },
    ]);
    simulation.advance(0.6);
    const [, pulled] = simulation.state.actors.slice(5);
    expect(simulation.state.fields[0].position).toEqual({ x: 10, y: 4 });
    expect(pulled.position.x).toBeGreaterThan(10);
    expect(pulled.position.x).toBeLessThan(12);
    expect(Math.hypot(pulled.position.x - 10, pulled.position.y - 4)).toBeLessThan(2);
    expect(Math.hypot(pulled.position.x - 12, pulled.position.y - 4)).toBeLessThanOrEqual(2);
  });
  it('does not retaliate against indirect counterattack damage', () => {
    const counter: BattleBuff = {
      name: 'Synthetic Counter',
      icon: '',
      canStack: false,
      duration: { value: 4, stat: undefined },
      targetting: {
        target: 'self',
        named: { enemy: { target: 'enemy', range: 'far', count: 1 } },
      },
      triggeredEffects: [
        {
          trigger: 'directHitTaken',
          effects: [{ kind: 'damage', targetting: 'enemy', amount: { value: 5, stat: undefined } }],
        },
      ],
    };
    const stance: BattleArt = {
      ...idle,
      name: 'Synthetic Counter Stance',
      type: 'utility',
      cooldown: 10,
      effects: [{ kind: 'createBuff', buff: counter, amount: { value: 1, stat: undefined } }],
    };
    const strike: BattleArt = {
      ...idle,
      name: 'Synthetic Direct Strike',
      targetting: { target: 'enemy', range: 'far', count: 1 },
      effects: [{ kind: 'damage', amount: { value: 10, stat: undefined } }],
    };
    const simulation = fixture(testArt);
    const owner = simulation.state.actors[0];
    const enemy = simulation.state.actors[5];
    owner.definition = { ...owner.definition, arts: { martial: strike, utility: stance } };
    enemy.definition = { ...enemy.definition, arts: { martial: idle, utility: stance } };
    simulation.catalogue.buffs[counter.name] = counter;
    simulation.advance(1.2);
    expect(owner.hp).toBe(45);
    expect(enemy.hp).toBe(990);
  });
  it('does not substitute the caster when a requested pull field is absent', () => {
    const art: BattleArt = {
      ...testArt,
      targetting: { target: 'enemy', range: 'far', count: 1 },
      effects: [
        { kind: 'damage', amount: { value: 1, stat: undefined } },
        {
          kind: 'move',
          mode: 'pull',
          field: 'Synthetic Missing Field',
          amount: { value: 2, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art);
    simulation.advance(0.6);
    expect(simulation.state.actors[5].position).toEqual({ x: 10, y: 4 });
    expect(simulation.state.actors[5].hp).toBe(999);
  });
  it('reselects occupants each tick while keeping the field at its placement position', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Healing Field',
      targetting: {
        target: 'selfOrAlly',
        range: 'far',
        count: 1,
        selection: { lowest: 'healthPercent' },
      },
      effects: [
        {
          kind: 'field',
          targetting: { target: 'selfOrAlly', type: 'circle', range: 'close' },
          duration: { value: 1, stat: undefined },
          interval: 0.2,
          maxActive: 1,
          effects: [{ kind: 'heal', amount: { value: 10, stat: undefined } }],
        },
      ],
    };
    const simulation = fixture(art);
    const [owner, anchor, second, third, entrant, enemy] = simulation.state.actors;
    owner.hp = 500;
    anchor.hp = 10;
    simulation.advance(0.8);
    expect(simulation.state.fields[0].position).toEqual({ x: 7, y: 4.9 });
    expect([owner.hp, anchor.hp, second.hp, third.hp, entrant.hp, enemy.hp]).toEqual([
      510, 20, 120, 160, 1, 1000,
    ]);

    anchor.position = { x: 1, y: 4 };
    owner.position = { x: 1, y: 2 };
    entrant.position = { x: 7, y: 6.2 };
    const resumed = new BattleSimulation(
      simulation.catalogue,
      structuredClone(simulation.snapshot()),
    );
    simulation.advance(0.2);
    resumed.advance(0.2);
    expect(simulation.state.fields[0].position).toEqual({ x: 7, y: 4.9 });
    expect([owner.hp, anchor.hp, second.hp, third.hp, entrant.hp, enemy.hp]).toEqual([
      510, 20, 130, 170, 11, 1000,
    ]);
    expect(simulation.snapshot()).toEqual(resumed.snapshot());
  });
  it('waits for hostile field ticks after a self-targeted caster dies', () => {
    const art: BattleArt = {
      ...testArt,
      targetting: { target: 'self' },
      effects: [
        {
          kind: 'field',
          targetting: { target: 'enemy', type: 'circle', range: 'close' },
          interval: 0.2,
          duration: { value: 0.5, stat: undefined },
          maxActive: 1,
          effects: [{ kind: 'damage', amount: { value: 1000, stat: undefined } }],
        },
      ],
    };
    const simulation = fixture(art);
    simulation.advance(0.6);
    simulation.state.actors.slice(0, 5).forEach((unit) => {
      unit.hp = 0;
    });
    simulation.advance(0.04);
    expect(simulation.state.result).toBeUndefined();
    simulation.advance(0.2);
    expect(simulation.state.result?.outcome).toBe('mutualDefeat');
  });
  it("evaluates field membership from the field's own targeting", () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Field Filter',
      targetting: { target: 'self' },
      effects: [
        {
          kind: 'field',
          targetting: {
            target: 'enemy',
            type: 'circle',
            range: 'close',
            named: {
              marked: {
                target: 'enemy',
                type: 'circle',
                range: 'close',
                withinField: 'Synthetic Field',
              },
            },
          },
          identity: 'Synthetic Field',
          interval: 0.2,
          duration: { value: 0.3, stat: undefined },
          maxActive: 1,
          effects: [
            {
              kind: 'damage',
              targetting: 'marked',
              amount: { value: 10, stat: undefined },
            },
          ],
        },
      ],
    };
    const membership = fixture(art, [
      { x: 10, y: 4 },
      { x: 13, y: 4 },
    ]);
    membership.advance(0.8);
    expect(membership.state.actors.slice(5).map((unit) => unit.hp)).toEqual([990, 1000]);
  });
  it('uses a resource passive target block independently of the equipped art', () => {
    const passive: BattleBuff = {
      canStack: true,
      name: 'Synthetic Recovery',
      icon: '',
      school: 'blood',
      targetting: {
        target: 'ally',
        range: 'far',
        count: 1,
        selection: { lowest: 'healthPercent' },
      },
      intervalEffects: [
        {
          interval: 1,
          effects: [{ kind: 'heal', amount: { value: 10, stat: undefined } }],
        },
      ],
    };
    const simulation = fixture({ ...testArt, effects: [] });
    simulation.catalogue.buffs = {
      ...testResources,
      [passive.name]: passive,
    };
    simulation.state.actors[0].resources[passive.name] = {
      stacks: 1,
      nextEffectAt: [0.5],
    };
    simulation.advance(0.6);
    expect(simulation.state.actors[0].hp).toBe(50);
    expect(simulation.state.actors[1].hp).toBe(110);
    expect(simulation.state.actors[5].hp).toBe(1000);
  });

  it('uses a timed buff target block for its applying source', () => {
    const buff: BattleBuff = {
      ...testDamageBuff,
      name: 'Synthetic Returning Ward',
      stats: {},
      targetting: { target: 'source', range: 'touch', count: 1 },
      intervalEffects: [
        {
          interval: 0.2,
          effects: [{ kind: 'barrier', amount: { value: 5, stat: undefined } }],
        },
      ],
    };
    const simulation = fixture({
      ...testArt,
      targetting: { target: 'enemy', range: 'far', count: 1 },
      effects: [{ kind: 'createBuff', buff, amount: { value: 1, stat: undefined } }],
    });
    simulation.advance(0.8);
    expect(simulation.state.actors[0].barrier).toBe(5);
    expect(simulation.state.actors[5].barrier).toBe(0);
  });

  it('commands a whole family including creations summoned earlier in the release', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Family Command',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 1,
        named: {
          strikes: {
            target: 'enemy',
            range: 'far',
            count: 1,
            origin: { owned: 'Synthetic Family' },
          },
        },
      },
      effects: [
        {
          kind: 'summon',
          amount: { value: 2, stat: undefined },
          maxActive: 2,
          unit: {
            name: 'Synthetic Creation',
            school: 'none',
            image: {},
            family: 'Synthetic Family',
            behaviour: 'stationary',
            arts: { martial: idle },
            stats: {
              maxhp: { value: 100, stat: undefined },
              maxbarrier: { value: 0, stat: undefined },
              power: { value: 0, stat: undefined },
              speed: { value: 0, stat: undefined },
            },
          },
        },
        {
          kind: 'damage',
          targetting: 'strikes',
          amount: { value: 100, stat: undefined },
          shareAmount: true,
        },
      ],
    };
    const simulation = fixture(art);
    simulation.advance(0.6);
    expect(
      simulation.state.actors.filter((unit) => unit.ownerId === simulation.state.actors[0].id),
    ).toHaveLength(2);
    expect(simulation.state.actors[5].hp).toBe(900);
  });

  it('shares an armed damage budget across all recipients of its area', () => {
    const buff: BattleBuff = {
      ...testDamageBuff,
      name: 'Synthetic Armed Area',
      stats: {},
      targetting: { target: 'self' },
      intervalEffects: [
        {
          interval: 0.2,
          effects: [
            {
              kind: 'damage',
              amount: { value: 1, stat: undefined, scaling: 'status.payload' },
            },
          ],
        },
      ],
    };
    const art: BattleArt = {
      ...testArt,
      targetting: {
        target: 'enemy',
        type: 'circle',
        center: 'self',
        range: 'far',
      },
      effects: [
        {
          kind: 'createBuff',
          buff,
          amount: { value: 1, stat: undefined },
          initialState: {
            payload: { value: 1, stat: 'power', eqn: 'min(1, 2 / recipients)' },
          },
        },
      ],
    };
    const simulation = fixture(art, [
      { x: 10, y: 3 },
      { x: 11, y: 4 },
      { x: 10, y: 5 },
      { x: 12, y: 4 },
    ]);
    simulation.advance(0.8);
    expect(simulation.state.actors.slice(5).map((unit) => unit.hp)).toEqual([950, 950, 950, 950]);
  });

  it('describes each random center and its categorical circle reach', () => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Area Description',
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 3,
        selection: 'random',
        named: {
          explosions: {
            target: 'enemy',
            type: 'circle',
            center: 'target',
            range: 'close',
          },
        },
      },
      effects: [
        {
          kind: 'damage',
          targetting: 'explosions',
          amount: { value: 10, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art);
    const text = describeBattleEffects(
      art.effects,
      battlePreviewScope(art, simulation.state.actors[0]),
      { art, target: 'enemy' },
    ).join(' ');
    expect(text).toContain(
      'all enemies within <name>Close</name> range of each of up to <num>3</num> random enemies within <name>Far</name> range',
    );
    expect(text).not.toMatch(/radius|ground units|explosions/);
  });
  it('rejects an unknown group before paying the art cost', () => {
    const simulation = fixture({
      ...mixedArt,
      effects: [
        {
          kind: 'heal',
          targetting: 'missingGroup',
          amount: { value: 100, stat: undefined },
        },
      ],
    });
    expect(() => simulation.advance(0.1)).toThrow('no targetting group named missingGroup');
    expect(simulation.state.actors[0].resources[testFuel.name].stacks).toBe(3);
  });
  it('uses the root range when approaching a recipient before casting', () => {
    const simulation = fixture({
      ...testArt,
      targetting: { target: 'enemy', range: 'touch', count: 1 },
      effects: [{ kind: 'damage', amount: { value: 25, stat: undefined } }],
    });
    const owner = simulation.state.actors[0];
    simulation.advance(0.1);
    expect(owner.position.x).toBeGreaterThan(8);
    expect(owner.statistics.resourcesSpent).toBe(0);
    simulation.advance(2);
    expect(owner.statistics.resourcesSpent).toBe(3);
    expect(simulation.state.actors[5].hp).toBe(975);
  });
  it.each(['cone', 'line'] as const)('approaches an enemy before casting a %s', (type) => {
    const art: BattleArt = {
      ...testArt,
      name: 'Synthetic Approaching Shape',
      targetting:
        type === 'cone'
          ? {
              target: 'enemy',
              type,
              center: 'self',
              range: 'touch',
              angle: 60,
            }
          : {
              target: 'enemy',
              type,
              center: 'self',
              range: 'touch',
              width: 'touch',
            },
      effects: [{ kind: 'damage', amount: { value: 25, stat: undefined } }],
    };
    const simulation = fixture(art);
    const owner = simulation.state.actors[0];
    simulation.advance(0.1);
    expect(owner.position.x).toBeGreaterThan(8);
    expect(owner.statistics.resourcesSpent).toBe(0);
    simulation.advance(2);
    expect(simulation.state.actors[5].hp).toBe(975);
  });
  it('captures timed buff modifiers at application and credits the support application', () => {
    const buff: BattleBuff = {
      ...testDamageBuff,
      stats: {
        damageBoost: { value: 0.2, stat: 'power' },
      },
    };
    const art: BattleArt = {
      ...testArt,
      effects: [
        {
          kind: 'createBuff',
          buff,
          amount: { value: 1, stat: undefined },
        },
      ],
    };
    const simulation = fixture(art);
    const owner = simulation.state.actors[0];
    owner.definition = {
      ...owner.definition,
      arts: {
        ...owner.definition.arts,
        finisher: {
          ...idle,
          name: 'Synthetic Finisher',
          type: 'finisher',
          finisher: { requiredQi: 100 },
          cooldown: 60,
        },
      },
    };
    owner.maxFinisherQi = 100;
    simulation.advance(0.6);
    const recipient = simulation.state.actors.find((unit) =>
      unit.statuses.some((status) => status.definition.name === buff.name),
    );
    if (!recipient) throw new Error('Missing synthetic buff recipient');
    expect(simulation.getStatBonuses(recipient.id)?.damageBoost).toBe(20);
    expect(owner.finisherQi).toBeGreaterThan(0);
    owner.base.power = 1000;
    simulation.advance(0.1);
    expect(simulation.getStatBonuses(recipient.id)?.damageBoost).toBe(20);
  });
  it('reacquires the default group when its recipient dies during the cast', () => {
    const simulation = fixture({ ...testArt, tracking: 'reacquire' });
    simulation.advance(0.1);
    const targetId = simulation.state.actors[0].cast?.context.target;
    const original = simulation.state.actors.find((unit) => unit.id === targetId);
    if (!original) throw new Error('No initial cast recipient');
    original.hp = 0;
    simulation.advance(0.6);
    const buffed = simulation.state.actors.filter((unit) =>
      unit.statuses.some((status) => status.definition.name === testDamageBuff.name),
    );
    expect(buffed).toHaveLength(1);
    expect(buffed[0].id).not.toBe(targetId);
    expect(buffed[0].resources[testStrength.name].stacks).toBe(2);
  });
});

describe('unified battle buff stacks', () => {
  it('keeps an untimed buff until its stack pays an authored cost', () => {
    const blessing: BattleBuff = {
      name: 'Synthetic Blessing',
      icon: '',
      canStack: false,
    };
    const simulation = fixture({
      ...idle,
      name: 'Synthetic Blessing Grant',
      type: 'special',
      castTime: 0.1,
      oncePerBattle: true,
      effects: [
        {
          kind: 'createBuff',
          buff: blessing,
          amount: { value: 1, stat: undefined },
        },
      ],
    });
    simulation.advance(0.2);
    const owner = simulation.state.actors[0];
    expect(owner.statuses.find((buff) => buff.definition.name === blessing.name)?.stacks).toBe(1);
    expect(
      owner.statuses.find((buff) => buff.definition.name === blessing.name)?.expires,
    ).toBeUndefined();
    owner.definition.arts.special = {
      ...idle,
      name: 'Synthetic Blessing Spend',
      type: 'special',
      castTime: 0.1,
      oncePerBattle: true,
      costs: [{ resource: blessing.name, amount: { value: 1, stat: undefined } }],
      effects: [{ kind: 'heal', amount: { value: 100, stat: undefined } }],
    };
    simulation.advance(0.5);
    expect(owner.hp).toBe(150);
    expect(owner.statuses).toHaveLength(0);
    expect(owner.statistics.resourcesSpent).toBe(1);
  });

  it('uses a protection stack for one ordinary hit and leaves it intact for True Damage', () => {
    const protection: BattleBuff = {
      name: 'Synthetic One Hit Ward',
      icon: '',
      canStack: false,
      stats: {
        damageReduction: { value: 50, stat: undefined },
      },
      targetting: { target: 'self' },
      triggeredEffects: [
        {
          trigger: 'damageTaken',
          condition: { kind: 'condition', condition: 'event.trueDamage == 0' },
          effects: [
            {
              kind: 'consumeBuff',
              buff: 'self',
              amount: { value: 1, stat: undefined },
            },
          ],
        },
      ],
    };
    const simulation = fixture({
      ...idle,
      name: 'Synthetic Ward Grant',
      type: 'special',
      castTime: 0.1,
      oncePerBattle: true,
      effects: [
        {
          kind: 'createBuff',
          buff: protection,
          amount: { value: 1, stat: undefined },
        },
      ],
    });
    const owner = simulation.state.actors[0];
    owner.hp = 1000;
    simulation.advance(0.2);
    const enemy = simulation.state.actors.find((actor) => actor.side !== owner.side);
    if (!enemy) throw new Error('Missing synthetic enemy');
    enemy.definition.arts.martial = {
      ...idle,
      name: 'Synthetic Ward Probe',
      castTime: 0.1,
      cooldown: 10,
      targetting: { target: 'enemy', range: 'far', count: 1 },
      effects: [
        {
          kind: 'damage',
          damageType: 'true',
          amount: { value: 100, stat: undefined },
        },
        { kind: 'damage', amount: { value: 100, stat: undefined } },
        { kind: 'damage', amount: { value: 100, stat: undefined } },
      ],
    };
    simulation.advance(0.6);
    expect(owner.hp).toBe(750);
    expect(owner.statuses).toHaveLength(0);
  });

  it.each([false, true])(
    'strips one beneficial stack from each enemy in an area with canStack=%s',
    (canStack) => {
      const boon: BattleBuff = {
        name: 'Synthetic Enemy Boon',
        icon: '',
        canStack,
        duration: canStack ? undefined : { value: 10, stat: undefined },
      };
      const simulation = fixture(
        {
          ...testArt,
          name: 'Synthetic Area Dispel',
          targetting: { target: 'enemy', type: 'circle', center: 'self', range: 'far' },
          effects: [
            { kind: 'createBuff', buff: boon, amount: { value: 2, stat: undefined } },
            { kind: 'damage', amount: { value: 100, stat: undefined } },
            { kind: 'cleanse', amount: { value: 1, stat: undefined } },
          ],
        },
        [
          { x: 10, y: 3 },
          { x: 10, y: 5 },
          { x: 20, y: 4 },
        ],
      );
      simulation.catalogue.buffs[boon.name] = boon;
      const owner = simulation.state.actors[0];
      const enemies = simulation.state.actors.filter((actor) => actor.side !== owner.side);
      for (const enemy of enemies)
        enemy.definition.arts.martial = {
          ...idle,
          name: 'Synthetic Boon Grant',
          castTime: 0.1,
          oncePerBattle: true,
          effects: [{ kind: 'createBuff', buff: boon, amount: { value: 3, stat: undefined } }],
        };
      simulation.advance(0.8);
      for (const enemy of enemies.slice(0, 2)) {
        expect(enemy.hp).toBe(900);
        if (canStack) {
          const state = enemy.resources[boon.name];
          expect(state.stacks).toBe(4);
          expect(state.sources?.[enemy.id].stacks).toBe(2);
          expect(state.sources?.[owner.id].stacks).toBe(2);
        } else {
          expect(enemy.statuses.map((buff) => buff.caster)).toEqual([owner.id]);
        }
      }
      const distant = enemies[2];
      expect(distant.hp).toBe(1000);
      if (canStack) expect(distant.resources[boon.name].stacks).toBe(3);
      else expect(distant.statuses.map((buff) => buff.caster)).toEqual([distant.id]);
      expect(owner.resources[testFuel.name].stacks).toBe(0);
    },
  );

  it('automatically uses an enemy cleanse when the enemy has a beneficial buff', () => {
    const boon: BattleBuff = {
      name: 'Synthetic Protection',
      icon: '',
      canStack: false,
      duration: { value: 10, stat: undefined },
    };
    const special: BattleArt = {
      ...testArt,
      name: 'Synthetic Offensive Cleanse',
      targetting: { target: 'enemy', range: 'far', count: 1 },
      effects: [{ kind: 'cleanse', amount: { value: 1, stat: undefined } }],
    };
    const simulation = fixture(special);
    const owner = simulation.state.actors[0];
    const enemy = simulation.state.actors.find((actor) => actor.side !== owner.side);
    if (!enemy) throw new Error('Missing synthetic enemy');
    enemy.definition.arts.martial = {
      ...idle,
      name: 'Synthetic Self Protection',
      castTime: 0.1,
      oncePerBattle: true,
      effects: [{ kind: 'createBuff', buff: boon, amount: { value: 1, stat: undefined } }],
    };
    simulation.advance(0.9);
    expect(owner.statistics.artUses[special.name]).toBe(1);
    expect(enemy.statuses).toHaveLength(0);
  });

  it('cleanses hostile stacks while preserving allied stacks of the same buff', () => {
    const exposure: BattleBuff = {
      name: 'Synthetic Exposure',
      icon: '',
      canStack: true,
    };
    const simulation = fixture({
      ...idle,
      name: 'Synthetic Exposure Grant',
      type: 'special',
      castTime: 0.1,
      oncePerBattle: true,
      targetting: { target: 'enemy', range: 'far', count: 1 },
      effects: [
        {
          kind: 'createBuff',
          buff: exposure,
          amount: { value: 3, stat: undefined },
        },
      ],
    });
    simulation.catalogue.buffs[exposure.name] = exposure;
    simulation.advance(0.2);
    const owner = simulation.state.actors[0];
    const enemy = simulation.state.actors.find((actor) => actor.side !== owner.side);
    if (!enemy) throw new Error('Missing synthetic enemy');
    enemy.definition.arts.martial = {
      ...idle,
      name: 'Synthetic Cleanse',
      castTime: 0.1,
      cooldown: 10,
      effects: [
        {
          kind: 'createBuff',
          buff: exposure,
          amount: { value: 5, stat: undefined },
        },
        { kind: 'cleanse', amount: { value: 2, stat: undefined } },
      ],
    };
    simulation.advance(0.6);
    const state = enemy.resources[exposure.name];
    expect(state.stacks).toBe(6);
    expect(state.sources?.[owner.id].stacks).toBe(1);
    expect(state.sources?.[enemy.id].stacks).toBe(5);
  });

  it.each([false, true])('runs application effects and expiry with canStack=%s', (canStack) => {
    const recovery: BattleBuff = {
      name: 'Synthetic Brief Recovery',
      icon: '',
      canStack,
      duration: { value: 0.3, stat: undefined },
      targetting: { target: 'self' },
      triggeredEffects: [
        {
          trigger: 'applied',
          effects: [
            {
              kind: 'heal',
              amount: { value: 10, stat: undefined, scaling: 'stacks' },
            },
          ],
        },
      ],
    };
    const simulation = fixture({
      ...idle,
      name: 'Synthetic Recovery Grant',
      type: 'special',
      castTime: 0.1,
      oncePerBattle: true,
      effects: [
        {
          kind: 'createBuff',
          buff: recovery,
          amount: { value: 2, stat: undefined },
        },
      ],
    });
    simulation.catalogue.buffs[recovery.name] = recovery;
    simulation.advance(0.2);
    const owner = simulation.state.actors[0];
    expect(owner.hp).toBe(canStack ? 70 : 60);
    simulation.advance(0.4);
    expect(owner.resources[recovery.name]?.stacks ?? 0).toBe(0);
    expect(owner.statuses).toHaveLength(0);
  });
});

describe('buff stats belong to their holders', () => {
  it('applies an aura by creating recipient buffs, which expire after recipients leave', () => {
    const recipientBuff: BattleBuff = {
      name: 'Synthetic Aura Blessing',
      icon: '',
      canStack: false,
      duration: { value: 0.15, stat: undefined },
      stats: {
        damageBoost: { value: 10, stat: undefined, scaling: 'stacks' },
      },
    };
    const aura: BattleBuff = {
      name: 'Synthetic Ally Aura',
      icon: '',
      canStack: true,
      stats: {
        power: { value: 5, stat: undefined },
      },
      intervalEffects: [
        {
          interval: 0.1,
          effects: [
            {
              kind: 'createBuff',
              buff: recipientBuff,
              targetting: 'nearbyAllies',
              amount: { value: 1, stat: undefined },
              chargeFraction: { value: 0, stat: undefined },
            },
          ],
        },
      ],
      targetting: {
        target: 'self',
        named: {
          nearbyAllies: {
            target: 'ally',
            type: 'circle',
            center: 'self',
            range: 'close',
          },
        },
      },
    };
    const simulation = fixture({
      ...idle,
      name: 'Synthetic Aura Setup',
      type: 'special',
    });
    simulation.catalogue.buffs[aura.name] = aura;
    const [owner, nearby, , , distant, enemy] = simulation.state.actors;
    owner.resources[aura.name] = { stacks: 2, nextEffectAt: [0.1] };
    owner.definition.arts.finisher = {
      ...idle,
      name: 'Synthetic Aura Finisher',
      type: 'finisher',
      finisher: { requiredQi: 100 },
    };
    owner.maxFinisherQi = 100;
    simulation.advance(0.2);
    expect(simulation.getStatBonuses(owner.id)?.power).toBe(5);
    expect(simulation.getStatBonuses(owner.id)?.damageBoost).toBe(0);
    expect(nearby.statuses.some((buff) => buff.definition.name === recipientBuff.name)).toBe(true);
    expect(simulation.getStatBonuses(nearby.id)?.damageBoost).toBe(20);
    expect(simulation.getStatBonuses(distant.id)?.damageBoost).toBe(0);
    expect(simulation.getStatBonuses(enemy.id)?.damageBoost).toBe(0);
    expect(owner.finisherQi).toBe(0);
    nearby.position = { x: 1, y: 1 };
    simulation.advance(0.2);
    expect(simulation.getStatBonuses(nearby.id)?.damageBoost).toBe(0);
    expect(owner.finisherQi).toBe(0);
  });

  it('keeps an applied buff on its holder without leaking stats to the caster or summons', () => {
    const command: BattleBuff = {
      name: 'Synthetic Holder Command',
      icon: '',
      canStack: false,
      duration: { value: 3, stat: undefined },
      stats: {
        damageBoost: { value: 15, stat: undefined },
      },
    };
    const simulation = fixture({
      ...testArt,
      costs: [],
      oncePerBattle: true,
      targetting: {
        target: 'ally',
        range: 'close',
        count: 1,
        selection: 'closest',
      },
      effects: [
        {
          kind: 'createBuff',
          buff: command,
          amount: { value: 1, stat: undefined },
        },
      ],
    });
    const [caster, holder, casterSummon, holderSummon] = simulation.state.actors;
    casterSummon.ownerId = caster.id;
    holderSummon.ownerId = holder.id;
    simulation.advance(0.6);
    expect(holder.statuses.some((buff) => buff.definition.name === command.name)).toBe(true);
    expect(simulation.getStatBonuses(holder.id)?.damageBoost).toBe(15);
    expect(simulation.getStatBonuses(holderSummon.id)?.damageBoost).toBe(0);
    expect(simulation.getStatBonuses(casterSummon.id)?.damageBoost).toBe(0);
    expect(simulation.getStatBonuses(caster.id)?.damageBoost).toBe(0);
  });

  it('applies a debuff to the marked recipient and expires it when the mark changes', () => {
    const mark: BattleBuff = {
      name: 'Synthetic Mark Debuff',
      icon: '',
      canStack: false,
      duration: { value: 0.15, stat: undefined },
      stats: {
        weakness: { value: 3, stat: undefined, scaling: 'stacks' },
      },
    };
    const exposure: BattleBuff = {
      name: 'Synthetic Mark Aura',
      icon: '',
      canStack: true,
      intervalEffects: [
        {
          interval: 0.1,
          effects: [
            {
              kind: 'createBuff',
              buff: mark,
              targetting: 'marked',
              amount: { value: 1, stat: undefined },
              chargeFraction: { value: 0, stat: undefined },
            },
          ],
        },
      ],
      targetting: {
        target: 'self',
        named: {
          marked: {
            target: 'enemy',
            range: 'far',
            count: 1,
            condition: {
              kind: 'condition',
              condition: 'target.id == selectedMark',
            },
          },
        },
      },
    };
    const simulation = fixture({ ...idle, name: 'Synthetic Mark Setup', type: 'special' }, [
      { x: 10, y: 4 },
      { x: 12, y: 4 },
    ]);
    simulation.catalogue.buffs[exposure.name] = exposure;
    const [owner] = simulation.state.actors;
    const [first, second] = simulation.state.actors.filter((actor) => actor.side !== owner.side);
    owner.resources[exposure.name] = { stacks: 2, nextEffectAt: [0.1] };
    owner.markedEnemy = first.id;
    owner.variables.selectedMark = first.id;
    simulation.advance(0.2);
    expect(simulation.getStatBonuses(first.id)?.weakness).toBe(6);
    expect(simulation.getStatBonuses(second.id)?.weakness).toBe(0);
    owner.markedEnemy = second.id;
    owner.variables.selectedMark = second.id;
    simulation.advance(0.2);
    expect(simulation.getStatBonuses(first.id)?.weakness).toBe(0);
    expect(simulation.getStatBonuses(second.id)?.weakness).toBe(6);
  });
});
