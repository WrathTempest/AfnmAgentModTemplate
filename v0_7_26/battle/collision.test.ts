import { describe, expect, it } from 'vitest';
import Prando from 'prando';
import type { BattlePosition, BattleUnitDefinition } from '../types/battle';
import type { BattleArt, BattleBuff } from '../types/battleArt';
import { BattleSimulation } from './simulation';
import { UNIT_RADIUS } from './rules';

const idle: BattleArt = {
  name: 'Collision test idle',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: { target: 'self' },
  castTime: 0.1,
  cooldown: 1,
  effects: [],
};
const definition: BattleUnitDefinition = {
  name: 'Collision test unit',
  realm: 'qiCondensation',
  primarySchool: 'none',
  image: {},
  stats: { maxhp: 1000, maxbarrier: 600, power: 100, speed: 2 },
  arts: { martial: idle },
};

function fixture() {
  const simulation = BattleSimulation.create(
    { arts: {}, buffs: {}, enemies: { unit: definition } },
    {
      name: 'Collision test',
      description: '',
      background: '',
      width: 26,
      depth: 10,
      capacity: 0,
      deploymentArea: { x: 1, y: 1, width: 8, depth: 8 },
      enemies: Array.from({ length: 12 }, (_, i) => ({
        unit: 'unit',
        position: { x: 3 + (i % 4) * 2, y: 3 + Math.floor(i / 4) * 2 },
      })),
    },
    [],
    { name: 'test', units: [], treasures: [] },
    42,
  );
  simulation.state.actors.forEach((actor, i) => {
    actor.side = i % 2 ? 'enemy' : 'ally';
  });
  return simulation;
}

type Body = Pick<BattleUnitDefinition, 'scale' | 'collisionScale' | 'yieldsToUnits'>;

function referencePlacement(
  simulation: BattleSimulation,
  position: BattlePosition,
  deployment: boolean,
  ignore?: number,
  body?: Body,
): boolean {
  body ??= ignore
    ? simulation.state.actors.find((actor) => actor.id === ignore)?.definition
    : undefined;
  const radius = UNIT_RADIUS * (body?.collisionScale ?? body?.scale ?? 1);
  const area = deployment
    ? simulation.state.encounter.deploymentArea
    : { x: 0, y: 0, width: 26, depth: 10 };
  if (
    !Number.isFinite(position.x) ||
    !Number.isFinite(position.y) ||
    position.x < area.x + radius ||
    position.x > area.x + area.width - radius ||
    position.y < area.y + radius ||
    position.y > area.y + area.depth - radius
  )
    return false;
  return simulation.state.actors
    .filter((actor) => actor.hp > 0 && !actor.defeated)
    .every(
      (actor) =>
        actor.id === ignore ||
        (actor.definition.yieldsToUnits && !body?.yieldsToUnits) ||
        Math.hypot(actor.position.x - position.x, actor.position.y - position.y) >=
          radius +
            UNIT_RADIUS * (actor.definition.collisionScale ?? actor.definition.scale ?? 1) -
            1e-6,
    );
}

describe('battle collision probes', () => {
  it.each([
    [false, { scale: 3 }],
    [true, { scale: 3 }],
    [false, { scale: 0.5, collisionScale: 3 }],
    [true, { scale: 0.5, collisionScale: 3 }],
  ] satisfies [boolean, Body][])(
    'keeps larger bodies fixed while smaller bodies separate, reversed=%s body=%j',
    (reversed, body) => {
      const simulation = fixture();
      simulation.state.actors.slice(2).forEach((actor) => {
        actor.hp = 0;
      });
      const [first, second] = simulation.state.actors;
      const large = reversed ? second : first;
      const small = reversed ? first : second;
      large.definition = { ...large.definition, ...body };
      for (const actor of [large, small]) actor.cooldowns[idle.name] = 10;
      large.position = { x: 5, y: 4 };
      small.position = { x: 5.8, y: 4 };

      simulation.advance(1);

      expect(large.position).toEqual({ x: 5, y: 4 });
      expect(small.position.x).toBeGreaterThan(6.11);
      expect(small.position.y).toBe(4);
    },
  );

  it('still separates both bodies when they have equal collision sizes', () => {
    const simulation = fixture();
    simulation.state.actors.slice(2).forEach((actor) => {
      actor.hp = 0;
    });
    const [a, b] = simulation.state.actors;
    for (const actor of [a, b]) actor.cooldowns[idle.name] = 10;
    a.position = { x: 5, y: 4 };
    b.position = { x: 5.4, y: 4 };

    simulation.advance(0.3);

    expect(a.position.x).toBeLessThan(5);
    expect(b.position.x).toBeGreaterThan(5.4);
  });

  it('reconsiders available targets after an instant action changes resources', () => {
    const simulation = fixture();
    simulation.state.actors.slice(3).forEach((actor) => {
      actor.hp = 0;
    });
    const [caster, near, far] = simulation.state.actors;
    caster.position = { x: 5, y: 4 };
    near.position = { x: 7, y: 4 };
    far.position = { x: 12, y: 4 };
    far.side = 'enemy';
    const fuel: BattleBuff = {
      name: 'Collision test fuel',
      icon: '',
      school: 'none',
      canStack: true,
      maxStacks: { value: 1, stat: undefined },
    };
    simulation.catalogue.buffs[fuel.name] = fuel;
    const utility: BattleArt = {
      ...idle,
      name: 'Collision test ranged art',
      type: 'utility',
      castTime: 0,
      targetting: { target: 'enemy', range: 'close', count: 1, selection: 'furthest' },
      costs: [{ resource: fuel.name, amount: { value: 1, stat: undefined } }],
      effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
    };
    caster.definition = {
      ...caster.definition,
      arts: {
        utility,
        martial: {
          ...idle,
          castTime: 0,
          effects: [{ kind: 'createBuff', buff: fuel, amount: { value: 1, stat: undefined } }],
        },
      },
    };
    simulation.advance(1 / 30);
    expect(caster.resources[fuel.name]?.stacks).toBe(1);
    expect(caster.position).toEqual({ x: 5, y: 4 });
  });

  it('reconsiders targets when an expired guard changes movement conditions', () => {
    const simulation = fixture();
    simulation.state.actors.slice(3).forEach((actor) => {
      actor.hp = 0;
    });
    const [caster, near, far] = simulation.state.actors;
    caster.position = { x: 5, y: 4 };
    near.position = { x: 7, y: 4 };
    far.position = { x: 12, y: 4 };
    far.side = 'enemy';
    caster.guardTarget = far.id;
    caster.guardUntil = 0;
    caster.cooldowns[idle.name] = 1;
    caster.definition = {
      ...caster.definition,
      arts: {
        martial: idle,
        utility: {
          ...idle,
          name: 'Collision test guard condition',
          type: 'utility',
          targetting: { target: 'enemy', range: 'close', count: 1, selection: 'furthest' },
          condition: { kind: 'condition', condition: 'guardTargetId == 0' },
          effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
        },
      },
    };
    simulation.advance(1 / 30);
    expect(caster.guardTarget).toBeUndefined();
    expect(caster.position).toEqual({ x: 5, y: 4 });
  });

  it('matches the circular collision rule across scales, boundaries, ignored actors and yielding units', () => {
    const simulation = fixture();
    const random = new Prando(123);
    const bodies: Body[] = [
      {},
      { scale: 0.7 },
      { collisionScale: 2 },
      { yieldsToUnits: true, scale: 1.4 },
    ];
    simulation.state.actors.forEach((actor, i) => {
      actor.definition = { ...actor.definition, ...bodies[i % bodies.length] };
      if (i === 3) actor.hp = 0;
      if (i === 6) actor.defeated = true;
    });
    for (let i = 0; i < 1000; i++) {
      const position = { x: random.next(-1, 27), y: random.next(-1, 11) };
      const ignore = i % 3 ? simulation.state.actors[i % 12].id : undefined;
      const body = i % 2 ? bodies[i % bodies.length] : undefined;
      const deployment = i % 5 === 0;
      expect(simulation.legalPlacement(position, deployment, ignore, body)).toBe(
        referencePlacement(simulation, position, deployment, ignore, body),
      );
    }
    for (const x of [NaN, Infinity, -Infinity])
      expect(simulation.legalPlacement({ x, y: 4 })).toBe(false);
  });

  it('preserves the contact tolerance around nearby bodies', () => {
    const simulation = fixture();
    const actor = simulation.state.actors[0];
    for (const offset of [0.56 - 2e-6, 0.56 - 1e-6, 0.56, 0.56 + 1e-6]) {
      const position = { x: actor.position.x + offset, y: actor.position.y };
      expect(simulation.legalPlacement(position)).toBe(
        referencePlacement(simulation, position, false),
      );
    }
  });

  it('lets overlapping units separate while respecting a stunned blocker', () => {
    const simulation = fixture();
    simulation.state.actors.slice(2).forEach((actor) => {
      actor.hp = 0;
    });
    const [a, b] = simulation.state.actors;
    a.position = { x: 5, y: 4 };
    b.position = { x: 5.4, y: 4 };
    a.stunUntil = 10;
    simulation.advance(0.3);
    expect(a.position).toEqual({ x: 5, y: 4 });
    expect(Math.hypot(b.position.x - a.position.x, b.position.y - a.position.y)).toBeGreaterThan(
      0.9,
    );
  });

  it.each([true, false])('keeps knockback collision decisions unchanged, blocked=%s', (blocked) => {
    const simulation = fixture();
    simulation.state.actors.slice(3).forEach((actor) => {
      actor.hp = 0;
    });
    const [caster, target, blocker] = simulation.state.actors;
    caster.position = { x: 5, y: 4 };
    target.position = { x: 6.2, y: 4 };
    blocker.position = { x: 7.4, y: 4 };
    if (!blocked) blocker.hp = 0;
    const knockback: BattleArt = {
      ...idle,
      name: 'Collision test knockback',
      castTime: 0,
      cooldown: 30,
      targetting: { target: 'enemy', range: 'close', count: 1, selection: 'closest' },
      effects: [
        { kind: 'damage', amount: { value: 0.1, stat: 'power' } },
        { kind: 'move', mode: 'knockback', amount: { value: 2, stat: undefined } },
      ],
    };
    caster.definition = { ...caster.definition, arts: { martial: knockback } };
    simulation.advance(0.1);
    expect(target.hp).toBeLessThan(1000);
    expect(target.position.x).toBeCloseTo(blocked ? 6.2 : 7.4, 10);
  });
});
