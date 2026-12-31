import assert from 'node:assert/strict';
import { it } from 'vitest';
import { BattleSimulation } from './simulation';
import { getBattleArtResource } from './targetting';
import { battleBuffSourceValues, describeBattleBuff, describeBattleEffects } from './describeArt';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { celestialArts } from '../data/battleArts/celestial/celestialArts';
import { sunweavingRay } from '../data/battleArts/celestial/solarCrown/sunweavingRay';
import { nightweavingRay } from '../data/battleArts/celestial/lunarShroud/nightweavingRay';
import { solarLance } from '../data/battleArts/celestial/solarCrown/specials/solarLance';
import { supernova } from '../data/battleArts/celestial/solarCrown/specials/supernova';
import {
  nightfall,
  lunarWeight,
} from '../data/battleArts/celestial/lunarShroud/specials/nightfall';
import {
  moonMirror,
  moonMirrorBuff,
} from '../data/battleArts/celestial/lunarShroud/specials/moonMirror';
import { solarCrown } from '../data/battleArts/celestial/solarCrown/solarCrown';
import { lunarShroud } from '../data/battleArts/celestial/lunarShroud/lunarShroud';
import { sunbrand } from '../data/battleArts/celestial/buffs/sunbrand';
import { moonseal } from '../data/battleArts/celestial/buffs/moonseal';
import { validateVfxAction } from '../data/vfx/validateVfxAction';
import type { BattleArt } from '../types/battleArt';
import type { BattlePosition, BattleRosterUnit, BattleUnitDefinition } from '../types/battle';

const idle: BattleArt = {
  name: 'Celestial Test Idle',
  icon: '',
  school: 'none',
  type: 'martial',
  role: 'protector',
  targetting: { target: 'self' },
  castTime: 0,
  cooldown: 100,
  effects: [],
};
function unit(art = idle, power = 100): BattleUnitDefinition {
  return {
    name: art.name,
    realm: 'qiCondensation',
    primarySchool: 'celestial',
    image: {},
    stats: { maxhp: 10000, power, maxbarrier: 100, speed: 0 },
    arts: art.type === 'martial' ? { martial: art } : { martial: idle, [art.type]: art },
  };
}
function setup(
  art: BattleArt,
  enemies: BattlePosition[] = [{ x: 7, y: 6 }],
  friends: BattleUnitDefinition[] = [],
) {
  const definitions = [unit({ ...art, castTime: 0, cooldown: 100 }), ...friends];
  const roster: BattleRosterUnit[] = definitions.map((definition, index) => ({
    id: String(index),
    source: 'sectMember',
    sourceId: String(index),
    unit: definition,
    availability: 'available',
    knownArts: Object.values(definition.arts).map((entry) => entry.name),
    unlockedSlots: ['martial', 'special', 'finisher', 'utility', 'lifesaving'],
  }));
  const simulation = BattleSimulation.create(
    { arts: {}, buffs: battleBuffMap, enemies: { idle: unit() } },
    {
      name: 'Celestial mechanics',
      description: '',
      background: '',
      width: 24,
      depth: 14,
      deploymentArea: { x: 0, y: 0, width: 6, depth: 14 },
      capacity: definitions.length,
      enemies: enemies.map((position) => ({ unit: 'idle', position })),
    },
    roster,
    {
      name: '',
      treasures: [],
      units: definitions.map((_, index) => ({
        rosterUnitId: String(index),
        position: { x: 3, y: 6 + index * 1.5 },
      })),
    },
    42,
  );
  return {
    simulation,
    caster: simulation.state.actors[0],
    enemies: simulation.state.actors.slice(definitions.length),
  };
}
function near(actual: number, expected: number) {
  assert(Math.abs(actual - expected) < 0.00001, `${actual} should equal ${expected}`);
}

it('ticks a shared Sunbrand using each contributor’s captured Power and damage credit', () => {
  const burn: BattleArt = {
    ...sunweavingRay,
    effects: [
      {
        kind: 'createBuff',
        buff: sunbrand,
        amount: { value: 2, stat: undefined },
        chargeFraction: { value: 0, stat: undefined },
      },
    ],
  };
  const {
    simulation,
    caster,
    enemies: [enemy],
  } = setup(burn, undefined, [unit({ ...burn, castTime: 0, cooldown: 100 }, 300)]);
  const other = simulation.state.actors[1];
  for (const actor of [caster, other]) {
    actor.definition = {
      ...actor.definition,
      arts: {
        ...actor.definition.arts,
        finisher: {
          ...idle,
          name: 'Celestial Test Finisher',
          type: 'finisher',
          finisher: { requiredQi: 100 },
          condition: { kind: 'condition', condition: 'hp < 0' },
        },
      },
    };
    actor.maxFinisherQi = 100;
  }
  enemy.power = 999;
  simulation.advance(0.1);
  assert.equal(enemy.resources.Sunbrand.stacks, 4);
  near(caster.finisherQi, 0);
  near(other.finisherQi, 0);
  near(battleBuffSourceValues(sunbrand, enemy.resources.Sunbrand)?.power ?? 0, 200);
  caster.base.power = caster.power = 1000;
  other.base.power = other.power = 1000;
  simulation.advance(1.05);
  near(enemy.maxhp - enemy.hp, 20);
  near(caster.statistics.damage, 5);
  near(other.statistics.damage, 15);
  assert(caster.finisherQi > 0);
  assert(other.finisherQi > caster.finisherQi);
  const burnVisuals = simulation.state.visuals.filter((event) => event.kind === 'damage');
  assert(burnVisuals.every((event) => event.art.name === sunbrand.name));
  assert(burnVisuals.every((event) => event.art.vfx?.[0].attack[0].name === 'Sunbrand Burn'));
  simulation.advance(6);
  const healthAfterExpiry = enemy.hp;
  simulation.advance(1);
  near(enemy.hp, healthAfterExpiry);
  assert.equal(enemy.resources.Sunbrand.stacks, 0);
});

it('detonates each enemy’s own burn stacks once, including allies’ contributions', () => {
  const { simulation, caster, enemies } = setup(supernova, [
    { x: 7, y: 6 },
    { x: 8.2, y: 6 },
    { x: 7, y: 7.5 },
  ]);
  caster.resources[solarCrown.name] = { stacks: 6 };
  enemies[0].resources.Sunbrand = { stacks: 2 };
  enemies[1].resources.Sunbrand = { stacks: 5 };
  simulation.advance(0.1);
  for (const [index, damage] of [124, 172, 92].entries()) {
    near(enemies[index].maxhp - enemies[index].hp, damage);
    assert.equal(enemies[index].resources.Sunbrand?.stacks ?? 0, 0);
  }
  near(caster.statistics.damage, 388);
  assert.equal(caster.resources[solarCrown.name].stacks, 0);
});

it('pierces enemies on the aimed line and leaves enemies beside it untouched', () => {
  const { simulation, caster, enemies } = setup(solarLance, [
    { x: 7, y: 6 },
    { x: 9, y: 6 },
    { x: 8, y: 8 },
  ]);
  caster.resources[solarCrown.name] = { stacks: 4 };
  simulation.advance(0.1);
  near(enemies[0].maxhp - enemies[0].hp, 140);
  near(enemies[1].maxhp - enemies[1].hp, 140);
  near(enemies[2].maxhp - enemies[2].hp, 0);
  assert.equal(enemies[0].resources.Sunbrand.stacks, 3);
  assert.equal(enemies[1].resources.Sunbrand.stacks, 3);
});

it('Nightfall slows casting and movement for six seconds without damage, displacement or stun', () => {
  const {
    simulation,
    caster,
    enemies: [anchor, nearby, distant],
  } = setup(nightfall, [
    { x: 7, y: 6 },
    { x: 8.8, y: 7.2 },
    { x: 12, y: 6 },
  ]);
  caster.resources[lunarShroud.name] = { stacks: 5 };
  anchor.base.speed = 2;
  anchor.definition = {
    ...anchor.definition,
    arts: {
      martial: {
        ...idle,
        name: 'Nightfall Test Attack',
        castTime: 1,
        targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
        effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
      },
    },
  };
  simulation.advance(0.1);
  for (const target of [anchor, nearby]) {
    near(simulation.getStatBonuses(target.id)?.actionSpeed ?? 0, -28);
    near(target.hp, target.maxhp);
    near(target.stunUntil, 0);
    assert(target.statuses.some((status) => status.definition.name === lunarWeight.name));
  }
  near(anchor.position.x, 7);
  near(nearby.position.x, 8.8);
  near(anchor.speed, 1.44);
  assert(anchor.cast);
  near(anchor.cast.ends - anchor.cast.starts, 1 / 0.72);
  assert.equal(distant.statuses.length, 0);
  simulation.advance(6.1);
  near(simulation.getStatBonuses(anchor.id)?.actionSpeed ?? 0, 0);
  near(anchor.speed, 2);
  assert(!anchor.statuses.some((status) => status.definition.name === lunarWeight.name));
});

const strike: BattleArt = {
  ...idle,
  name: 'Moon Mirror Test Strike',
  targetting: { target: 'enemy', range: 'far', count: 1, selection: { lowest: 'healthPercent' } },
  effects: [{ kind: 'damage', amount: { value: 40, stat: undefined } }],
};

it('multiple Moon cultivators refresh Lunar Weight instead of multiplying its slow', () => {
  const {
    simulation,
    caster,
    enemies: [enemy],
  } = setup(nightfall, undefined, [unit({ ...nightfall, castTime: 0, cooldown: 100 })]);
  const other = simulation.state.actors[1];
  for (const actor of [caster, other]) actor.resources[lunarShroud.name] = { stacks: 5 };
  simulation.advance(0.1);
  near(simulation.getStatBonuses(enemy.id)?.actionSpeed ?? 0, -28);
  assert.equal(
    enemy.statuses.filter((status) => status.definition.name === lunarWeight.name).length,
    1,
  );
  assert.equal(other.resources[lunarShroud.name].stacks, 5);
  simulation.advance(5.2);
  near(simulation.getStatBonuses(enemy.id)?.actionSpeed ?? 0, -28);
  assert.equal(
    enemy.statuses.filter((status) => status.definition.name === lunarWeight.name).length,
    1,
  );
  assert.equal(other.resources[lunarShroud.name].stacks, 0);
});

it('Moon Mirror shields the lowest-health ally and repeatedly returns damage to the actual attacker', () => {
  const {
    simulation,
    caster,
    enemies: [attacker, bystander],
  } = setup(
    moonMirror,
    [
      { x: 9, y: 8 },
      { x: 4.2, y: 8 },
    ],
    [unit(), unit()],
  );
  const protectedAlly = simulation.state.actors[1];
  protectedAlly.hp = 5000;
  protectedAlly.base.maxbarrier = protectedAlly.maxbarrier = 150;
  caster.resources[lunarShroud.name] = { stacks: 4 };
  simulation.advance(0.1);
  near(protectedAlly.barrier, 150);
  near(caster.barrier, 0);
  assert(protectedAlly.statuses.some((status) => status.definition.name === moonMirrorBuff.name));
  attacker.definition = { ...attacker.definition, arts: { martial: strike } };
  for (let hit = 1; hit <= 4; hit++) {
    attacker.nextAction = simulation.time;
    attacker.cooldowns = {};
    simulation.advance(0.1);
    near(attacker.maxhp - attacker.hp, Math.min(150, 40 * hit) * 0.5);
    near(bystander.hp, bystander.maxhp);
  }
  near(protectedAlly.barrier, 0);
  near(protectedAlly.hp, 4990);
  assert(!protectedAlly.statuses.some((status) => status.definition.name === moonMirrorBuff.name));
  near(caster.statistics.damage, 75);
  const returns = simulation.state.visuals.filter(
    (event) => event.kind === 'damage' && event.caster === caster.id,
  );
  assert.equal(returns.length, 4);
  assert(
    returns.every(
      (event) => event.target === attacker.id && event.from.x === protectedAlly.position.x,
    ),
  );
  protectedAlly.barrier = 50;
  attacker.nextAction = simulation.time;
  attacker.cooldowns = {};
  simulation.advance(0.1);
  near(attacker.maxhp - attacker.hp, 75);
});

it('Moon Mirror retaliation expires after four seconds even if Barrier remains', () => {
  const {
    simulation,
    caster,
    enemies: [enemy],
  } = setup(moonMirror);
  caster.base.maxbarrier = caster.maxbarrier = 300;
  caster.resources[lunarShroud.name] = { stacks: 4 };
  simulation.advance(4.2);
  near(caster.barrier, 225);
  assert(!caster.statuses.some((status) => status.definition.name === moonMirrorBuff.name));
  enemy.definition = { ...enemy.definition, arts: { martial: strike } };
  enemy.nextAction = simulation.time;
  simulation.advance(0.1);
  near(caster.barrier, 185);
  near(enemy.hp, enemy.maxhp);
});

it('two Moon Mirrors do not reflect each other indefinitely', () => {
  const {
    simulation,
    caster,
    enemies: [enemy],
  } = setup(moonMirror);
  caster.base.maxbarrier = caster.maxbarrier = 300;
  enemy.base.maxbarrier = enemy.maxbarrier = 300;
  for (const actor of [caster, enemy]) actor.resources[lunarShroud.name] = { stacks: 4 };
  enemy.definition = {
    ...enemy.definition,
    arts: { martial: idle, special: { ...moonMirror, castTime: 0, cooldown: 100 } },
  };
  simulation.advance(0.1);
  near(caster.barrier, 225);
  near(enemy.barrier, 225);
  caster.definition = { ...caster.definition, arts: { martial: strike } };
  caster.cooldowns = {};
  caster.nextAction = simulation.time;
  simulation.advance(0.1);
  near(enemy.barrier, 185);
  near(caster.barrier, 205);
  near(caster.statistics.damage, 40);
  near(enemy.statistics.damage, 20);
});

// Keep the generic Barrier-transfer checks independent of authored arts.
const transfer: BattleArt = {
  ...idle,
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      recipients: {
        target: 'selfOrAlly',
        range: 'far',
        count: 3,
        selection: { lowest: 'healthPercent' },
        condition: { kind: 'condition', condition: 'target.barrier < target.maxbarrier' },
      },
    },
  },
  name: 'Celestial Test Transfer',
  type: 'special',
  finisher: undefined,
  costs: [{ resource: lunarShroud.name, amount: { value: 4, stat: undefined }, target: 'self' }],
  effects: [{ kind: 'transferBarrier', amount: { value: 1.5, stat: 'power' }, to: 'recipients' }],
};

it('transfers only existing Barrier, redistributes overflow, and leaves Health intact', () => {
  const {
    simulation,
    caster,
    enemies: [enemy],
  } = setup(transfer, undefined, [unit(), unit()]);
  caster.resources[lunarShroud.name] = { stacks: 4 };
  const allies = simulation.state.actors.filter((actor) => actor.side === 'ally');
  allies[1].base.maxbarrier = allies[1].maxbarrier = 10;
  allies[2].base.maxbarrier = allies[2].maxbarrier = 20;
  enemy.barrier = 80;
  simulation.advance(0.1);
  near(enemy.barrier, 0);
  near(enemy.hp, enemy.maxhp);
  near(caster.barrier, 50);
  near(allies[1].barrier, 10);
  near(allies[2].barrier, 20);
  near(
    allies.reduce((sum, ally) => sum + ally.barrier, 0),
    80,
  );
  near(caster.statistics.barrier, 80);
  for (const ally of allies)
    assert(ally.barrierSources?.every((layer) => layer.context.caster === caster.id));
});

it('limits the drain to allied capacity and skips a transfer when nobody can receive it', () => {
  const {
    simulation,
    caster,
    enemies: [enemy],
  } = setup(transfer);
  caster.resources[lunarShroud.name] = { stacks: 8 };
  caster.barrier = 90;
  enemy.barrier = 80;
  simulation.advance(0.1);
  near(caster.barrier, 100);
  near(enemy.barrier, 70);
  caster.nextAction = simulation.time;
  caster.cooldowns = {};
  simulation.advance(0.1);
  assert.equal(caster.resources[lunarShroud.name].stacks, 4);
  near(enemy.barrier, 70);
});

it('builds only its own resource and gives Moonseal real, capped, expiring suppression', () => {
  for (const [martial, resource, other] of [
    [sunweavingRay, solarCrown, lunarShroud],
    [nightweavingRay, lunarShroud, solarCrown],
  ] as const) {
    assert.equal(getBattleArtResource(martial), resource.name);
    const {
      simulation,
      caster,
      enemies: [enemy],
    } = setup(martial);
    simulation.advance(0.1);
    assert.equal(caster.resources[resource.name].stacks, 1);
    assert.equal(caster.resources[other.name], undefined);
    if (martial === nightweavingRay) {
      near(simulation.getStatBonuses(enemy.id)?.weakness ?? 0, 3);
      assert.equal(enemy.resources[moonseal.name].stacks, 1);
      simulation.advance(4.1);
      near(simulation.getStatBonuses(enemy.id)?.weakness ?? 0, 0);
    }
  }
});

it('generates burn, detonation, Mirror and Nightfall descriptions from their mechanics', () => {
  const scope = {
    get: (key: string) => (key === 'power' ? 100 : undefined),
    getObject: () => undefined,
  };
  const burn = describeBattleBuff(sunbrand, scope).lines.join(' ');
  assert(burn.includes('take <num>2.5</num> damage per stack'), burn);
  const nova = describeBattleEffects(supernova.effects, scope, {
    art: supernova,
    targetInHeader: true,
  }).join(' ');
  assert(nova.includes('Consume all <name>Sunbrand</name> stacks'), nova);
  assert(nova.includes('<num>92</num> damage plus <num>16</num> per stack'), nova);
  const night = describeBattleEffects(nightfall.effects, scope, {
    art: nightfall,
    targetInHeader: true,
  }).join(' ');
  assert(night.includes('Inflict <name>Lunar Weight</name>'), night);
  assert(night.includes('6s</num>'), night);
  assert(describeBattleBuff(lunarWeight, scope).lines.join(' ').includes('-28%'));
  const mirror = describeBattleEffects(moonMirror.effects, scope, {
    art: moonMirror,
    targetInHeader: true,
  }).join(' ');
  assert(mirror.includes('Restore <num>225</num> barrier'), mirror);
  const reflection = describeBattleBuff(moonMirrorBuff, scope).lines.join(' ');
  assert(
    reflection
      .replace(/<[^>]*>/g, '')
      .includes('deal 50% of the damage absorbed back to the attacker'),
    reflection,
  );
  assert(reflection.includes('Removed when your Barrier breaks'), reflection);
  assert(!night.includes('stun') && !night.includes('pull'), night);
});

it('validates every Celestial release and keeps the Sun and Moon Special resources independent', () => {
  for (const periodic of sunbrand.intervalEffects ?? [])
    for (const vfx of periodic.vfx ?? [])
      for (const action of vfx.attack) assert.deepEqual(validateVfxAction(action, 'other'), []);
  for (const art of celestialArts) {
    for (const vfx of art.vfx ?? []) {
      for (const action of vfx.attack)
        assert.deepEqual(validateVfxAction(action, 'other'), [], art.name);
      for (const action of vfx.support)
        assert.deepEqual(validateVfxAction(action, 'self'), [], art.name);
    }
    if (art.type === 'special') {
      const resource = getBattleArtResource(art);
      for (const effect of art.effects)
        if (effect.kind === 'createBuff')
          assert(
            ![solarCrown.name, lunarShroud.name].includes(effect.buff.name),
            `${resource} must not generate the opposite resource`,
          );
    }
  }
});
