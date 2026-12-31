import assert from 'node:assert/strict';
import { it } from 'vitest';
import { BattleSimulation } from './simulation';
import { getBattleRoster } from './roster';
import { distance } from './rules';
import { describeBattleEffects, type BattleEffectDetail } from './describeArt';
import { guidingSword } from '../data/battleArts/weapon/edgeDirectives/guidingSword';
import { edgeDirectives } from '../data/battleArts/weapon/edgeDirectives/edgeDirectives';
import { swordConvergence } from '../data/battleArts/weapon/edgeDirectives/specials/swordConvergence';
import { whirlingArray } from '../data/battleArts/weapon/edgeDirectives/specials/whirlingArray';
import { hammerOrder } from '../data/battleArts/weapon/puppetWrits/hammerOrder';
import { puppetWrits } from '../data/battleArts/weapon/puppetWrits/puppetWrits';
import {
  furnaceCommand,
  furnaceCommandBuff,
} from '../data/battleArts/weapon/puppetWrits/specials/furnaceCommand';
import { bastionCommand } from '../data/battleArts/weapon/puppetWrits/specials/bastionCommand';
import { flyingSword } from '../data/battleArts/summons/flyingSword';
import { greatSword } from '../data/battleArts/summons/greatSword';
import { boundPuppet } from '../data/battleArts/summons/boundPuppet';
import { dominionOfSteel } from '../data/battleArts/weapon/finisher/dominionOfSteel';
import { adamantShell, adamantShellBuff } from '../data/battleArts/weapon/finisher/adamantShell';
import { validateVfxAction } from '../data/vfx/validateVfxAction';
import { resolveImagePack } from '../util/resolveImagePack';
import type { BattleArt, BattleBuff } from '../types/battleArt';
import type { BattleRosterUnit, BattleUnitDefinition } from '../types/battle';
import type { BattleActor } from '../types/battleSimulation';

const idle: BattleArt = {
  name: 'Synthetic Idle',
  icon: '',
  school: 'none',
  type: 'martial',
  role: 'protector',
  targetting: { target: 'self' },
  castTime: 0,
  cooldown: 0,
  effects: [],
};

function setup(martial: BattleArt, attacking = false) {
  const strike: BattleArt = {
    ...idle,
    name: 'Synthetic Strike',
    castTime: 0.5,
    cooldown: 1,
    targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
    effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
  };
  const unit: BattleUnitDefinition = {
    name: 'Synthetic Artificer',
    realm: 'qiCondensation',
    primarySchool: 'weapon',
    image: {},
    stats: { maxhp: 1000, power: 100, maxbarrier: 0, speed: 0 },
    arts: { martial },
  };
  const ally: BattleUnitDefinition = { ...unit, name: 'Synthetic Ally', arts: { martial: idle } };
  const enemy: BattleUnitDefinition = {
    ...unit,
    name: 'Synthetic Enemy',
    stats: { maxhp: 100000, power: 100, maxbarrier: 0, speed: 0 },
    arts: { martial: attacking ? strike : idle },
  };
  const roster: BattleRosterUnit[] = [unit, ally, ally].map((unit, index) => ({
    id: String(index),
    source: 'sectMember',
    sourceId: String(index),
    unit,
    availability: 'available',
    knownArts: [martial.name, idle.name],
    unlockedSlots: ['martial', 'special'],
  }));
  const simulation = BattleSimulation.create(
    {
      arts: Object.fromEntries(
        [
          martial,
          idle,
          strike,
          swordConvergence,
          whirlingArray,
          furnaceCommand,
          bastionCommand,
        ].map((art) => [art.name, art]),
      ),
      buffs: {
        [edgeDirectives.name]: edgeDirectives,
        [puppetWrits.name]: puppetWrits,
        [furnaceCommandBuff.name]: furnaceCommandBuff,
      },
      enemies: { attacker: enemy, witness: { ...enemy, arts: { martial: idle } } },
    },
    {
      name: 'Synthetic Weapon Check',
      description: '',
      background: '',
      width: 20,
      depth: 8,
      deploymentArea: { x: 0, y: 0, width: 8, depth: 8 },
      capacity: 3,
      enemies: [
        { unit: 'attacker', position: { x: 9, y: 4 } },
        { unit: 'witness', position: { x: 10.5, y: 5 } },
      ],
    },
    roster,
    {
      name: '',
      treasures: [],
      units: [
        { rosterUnitId: '0', position: { x: 4, y: 4 } },
        { rosterUnitId: '1', position: { x: 4, y: 6 } },
        { rosterUnitId: '2', position: { x: 3, y: 5 } },
      ],
    },
    42,
  );
  return { simulation, owner: simulation.state.actors[0], ally: simulation.state.actors[1] };
}

function owned(simulation: BattleSimulation, owner: BattleActor, name?: string) {
  return simulation.state.actors.filter(
    (unit) =>
      unit.ownerId === owner.id && !unit.defeated && (!name || unit.creation?.name === name),
  );
}

function arm(
  simulation: BattleSimulation,
  owner: BattleActor,
  art: BattleArt,
  resource: string,
  stacks: number,
) {
  owner.definition = { ...owner.definition, arts: { martial: idle, special: art } };
  owner.cast = undefined;
  owner.nextAction = simulation.time;
  owner.resources[resource] = { stacks };
}

it('builds eight small attacking swords and replenishes losses without a rebuild delay', () => {
  const { simulation, owner } = setup(guidingSword);
  simulation.advance(8.5);
  const swords = owned(simulation, owner, flyingSword.name);
  assert.equal(swords.length, 8);
  assert(swords.every((unit) => unit.definition.scale === 0.5));
  assert(swords.some((unit) => unit.statistics.damage > 0));
  const lost = swords[0];
  lost.hp = 0;
  lost.defeated = true;
  simulation.advance(1.1);
  assert.equal(owned(simulation, owner, flyingSword.name).length, 8);
  assert.equal(edgeDirectives.intervalEffects, undefined, 'no second passive stacking resource');
});

it('lets a single-target melee enemy walk through the swarm and defeat its cultivator', () => {
  const { simulation, owner } = setup(guidingSword, true);
  const enemy = simulation.state.actors[3];
  enemy.base.speed = 2;
  enemy.definition = {
    ...enemy.definition,
    arts: {
      martial: {
        ...enemy.definition.arts.martial,
        targetting: { target: 'enemy', range: 'touch', count: 1, selection: 'closest' },
      },
    },
  };
  simulation.advance(6.5);
  assert(owned(simulation, owner, flyingSword.name).length > 0);
  assert(owner.hp < owner.maxhp, 'small swords must not distract single-target attacks');
  simulation.advance(8);
  assert(owner.defeated, 'a non-AoE enemy must be able to reach and kill the cultivator');
  assert.equal(owned(simulation, owner, flyingSword.name).length, 0);
});

it('still allows enemy area damage to destroy the small swords', () => {
  const { simulation, owner } = setup(guidingSword);
  simulation.advance(2);
  owner.definition = { ...owner.definition, arts: { martial: idle } };
  const swords = owned(simulation, owner, flyingSword.name);
  swords.forEach((unit, index) => {
    unit.position = { x: 8.4, y: 3.4 + index * 1.2 };
  });
  const enemy = simulation.state.actors[3];
  enemy.definition = {
    ...enemy.definition,
    arts: {
      martial: {
        ...idle,
        name: 'Synthetic Area Attack',
        targetting: { target: 'enemy', type: 'circle', center: 'self', range: 'close' },
        effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
      },
    },
  };
  enemy.nextAction = 0;
  simulation.advance(0.1);
  assert(swords.every((unit) => unit.defeated));
  assert(!owner.defeated);
});

it('pushes attacking swords aside without displacing cultivators or blocking their movement', () => {
  const { simulation, owner } = setup(guidingSword);
  simulation.advance(1);
  owner.definition = { ...owner.definition, arts: { martial: idle } };
  owner.base.speed = 2;
  const sword = owned(simulation, owner, flyingSword.name)[0];
  sword.position = { x: 8.4, y: 4 };
  simulation.advance(1 / 30);
  assert(sword.cast, 'test must cover a sword that is attacking');
  for (const offset of [0.5, 0.05]) {
    const position = { ...owner.position };
    sword.position = { x: owner.position.x + offset, y: owner.position.y };
    assert(
      simulation.legalPlacement(sword.position, false, owner.id),
      'normal units can advance through small swords',
    );
    assert(
      !simulation.legalPlacement(owner.position, false, sword.id),
      'swords must yield to normal units',
    );
    simulation.advance(1 / 30);
    assert.deepEqual(owner.position, position, 'the sword must never shove the cultivator');
    assert(
      distance(owner.position, sword.position) > offset,
      'the sword must be moved aside even during its cast',
    );
  }
});

it("commands only the owner's selected swords to strike around themselves without consuming them", () => {
  const { simulation, owner, ally } = setup(guidingSword);
  simulation.advance(8.5);
  const swords = owned(simulation, owner, flyingSword.name);
  swords.forEach((unit, index) => {
    unit.stunUntil = simulation.time + 10;
    unit.cast = undefined;
    unit.position = { x: 4, y: 0.5 + index * 0.5 };
  });
  const foreign = swords[swords.length - 1];
  foreign.ownerId = ally.id;
  foreign.position = { x: 9, y: 5 };
  swords[0].position = { x: 8.2, y: 3.6 };
  swords[1].position = { x: 8.3, y: 4.3 };
  swords[2].position = { x: 8.8, y: 3.2 };
  const swordHealth = swords.map((unit) => unit.hp);
  const foes = simulation.state.actors.filter((unit) => unit.side === 'enemy');
  const before = foes.map((unit) => unit.hp);
  arm(simulation, owner, whirlingArray, edgeDirectives.name, 4);
  simulation.advance(0.8);
  assert.equal(owned(simulation, owner, flyingSword.name).length, 7);
  assert(!foreign.defeated, "other cultivators' swords must survive");
  assert.deepEqual(
    swords.map((unit) => unit.hp),
    swordHealth,
    'the command must not harm the swords',
  );
  foes.forEach((unit, index) => assert.equal(before[index] - unit.hp, 120));
});

it('combines three small swords into a Great Sword that pulls nearby enemies into its cleave', () => {
  const { simulation, owner } = setup(guidingSword);
  simulation.advance(8.5);
  owned(simulation, owner).forEach((unit) => {
    unit.stunUntil = simulation.time + 10;
    unit.cast = undefined;
  });
  arm(simulation, owner, swordConvergence, edgeDirectives.name, 7);
  simulation.advance(0.8);
  const combined = owned(simulation, owner, greatSword.name)[0];
  assert(combined);
  assert.equal(owned(simulation, owner, flyingSword.name).length, 5);
  assert.equal(combined.base.power, 40);
  assert.equal(combined.maxhp, 250);
  assert.equal(combined.definition.scale, 1.5);
  simulation.advance(2);
  assert(
    combined.statistics.damage > 0,
    'the larger sword must be able to approach and attack naturally',
  );
  combined.position = { x: 8.2, y: 4 };
  combined.cast = undefined;
  combined.cooldowns = {};
  combined.nextAction = 0;
  const foes = simulation.state.actors.filter((unit) => unit.side === 'enemy');
  const before = foes.map((unit) => unit.hp);
  const distanceBefore = distance(foes[1].position, combined.position);
  assert(distanceBefore > 2, 'the second enemy must start outside Melee range');
  simulation.advance(0.7);
  foes.forEach((unit, index) => assert.equal(before[index] - unit.hp, 40));
  assert(
    distance(foes[1].position, combined.position) < distanceBefore - 0.5,
    'the Great Sword must pull surrounding enemies toward itself',
  );
});

it('does not consume the remaining swords or create a Great Sword if a required sword dies during the cast', () => {
  const { simulation, owner } = setup(guidingSword);
  simulation.advance(2.5);
  const swords = owned(simulation, owner, flyingSword.name);
  swords.slice(3).forEach((unit) => {
    unit.hp = 0;
    unit.defeated = true;
  });
  arm(simulation, owner, swordConvergence, edgeDirectives.name, 7);
  simulation.advance(0.1);
  assert(owner.cast?.context.art.name === swordConvergence.name);
  swords[0].hp = 0;
  swords[0].defeated = true;
  simulation.advance(0.6);
  assert.equal(owned(simulation, owner, greatSword.name).length, 0);
  assert.equal(owned(simulation, owner, flyingSword.name).length, 2);
});

it('makes independent frontline puppets that attract attacks away from the cultivator', () => {
  const { simulation, owner } = setup(hammerOrder, true);
  simulation.advance(3.5);
  const puppets = owned(simulation, owner, boundPuppet.name);
  assert.equal(puppets.length, 1);
  assert(
    puppets.every(
      (unit) => unit.guardTarget === undefined && unit.creation?.behaviour === 'pursue',
    ),
  );
  assert(puppets.some((unit) => unit.statistics.damageTaken > 0));
  assert(
    puppets.every(
      (unit) =>
        distance(unit.position, simulation.state.actors[3].position) <
        distance(owner.position, simulation.state.actors[3].position),
    ),
  );
  assert.equal(
    puppetWrits.intervalEffects,
    undefined,
    'no passive barrier feed through an assigned ally',
  );
});

it('allows ordinary allied heals and buffs to target a wounded puppet', () => {
  const { simulation, owner, ally } = setup(hammerOrder);
  simulation.advance(2);
  owner.definition = { ...owner.definition, arts: { martial: idle } };
  const puppet = owned(simulation, owner, boundPuppet.name)[0];
  puppet.hp = 100;
  const buff: BattleBuff = {
    name: 'Synthetic Blessing',
    icon: '',
    canStack: false,
    stats: { damageBoost: { value: 10, stat: undefined } },
  };
  const heal: BattleArt = {
    ...idle,
    name: 'Synthetic Heal',
    targetting: { target: 'ally', range: 'far', count: 1, selection: { lowest: 'healthPercent' } },
    effects: [
      { kind: 'heal', amount: { value: 200, stat: undefined } },
      { kind: 'createBuff', buff, amount: { value: 1, stat: undefined } },
    ],
  };
  ally.definition = { ...ally.definition, arts: { martial: heal } };
  ally.nextAction = 0;
  simulation.advance(0.1);
  assert.equal(puppet.hp, 300);
  assert(puppet.statuses.some((status) => status.definition.name === buff.name));
});

it('repairs and reinforces puppets without buffing swords in a mixed army', () => {
  const { simulation, owner } = setup(hammerOrder);
  simulation.advance(2);
  owner.definition = { ...owner.definition, arts: { martial: guidingSword } };
  simulation.advance(2);
  const puppets = owned(simulation, owner, boundPuppet.name);
  puppets.forEach((unit) => {
    unit.hp = 200;
  });
  const swords = owned(simulation, owner, flyingSword.name);
  assert(swords.length > 0);
  swords.forEach((unit) => {
    unit.hp = 20;
    unit.stunUntil = simulation.time + 10;
  });
  arm(simulation, owner, furnaceCommand, puppetWrits.name, 4);
  simulation.advance(0.8);
  assert(puppets.every((unit) => unit.hp === 270 && unit.barrier === 43));
  assert(
    puppets.every((unit) =>
      unit.statuses.some((status) => status.definition.name === furnaceCommandBuff.name),
    ),
  );
  assert(
    swords.every(
      (unit) =>
        unit.hp === 20 &&
        !unit.statuses.some((status) => status.definition.name === furnaceCommandBuff.name),
    ),
  );
});

it('commands the existing puppet to damage and stun nearby enemies without granting Barrier', () => {
  const { simulation, owner } = setup(hammerOrder);
  simulation.advance(2);
  const puppet = owned(simulation, owner, boundPuppet.name)[0];
  puppet.position = { x: 8.2, y: 4 };
  puppet.cast = undefined;
  puppet.definition = { ...puppet.definition, arts: { martial: idle } };
  const enemies = simulation.state.actors.filter((unit) => unit.side === 'enemy');
  const health = enemies.map((unit) => unit.hp);
  arm(simulation, owner, bastionCommand, puppetWrits.name, 5);
  simulation.advance(0.8);
  assert.deepEqual(
    owned(simulation, owner).map((unit) => unit.id),
    [puppet.id],
  );
  assert.equal(puppet.barrier, 0);
  enemies.forEach((unit, index) => {
    assert.equal(health[index] - unit.hp, 90);
    assert(unit.stunUntil > simulation.time);
  });
});

it('describes only the puppet damage and stun together', () => {
  const lines = describeBattleEffects(
    bastionCommand.effects,
    { get: (key) => (key === 'power' ? 100 : undefined), getObject: () => undefined },
    { art: bastionCommand, targetInHeader: true },
  );
  assert.equal(lines.length, 1);
  assert(lines[0].includes('Deal <num>90</num> damage'));
  assert(
    lines[0].includes('within <name>Close</name> range of your <name>Frontline Puppet</name>'),
  );
  assert(lines[0].includes('and stun them for <num>0.5s</num>'));
  assert(!lines.join(' ').includes('Barrier'));
  assert(!lines.join(' ').includes('the source'));
  assert(!lines.join(' ').includes('using its reach'));
});

it('maintains one puppet per cultivator and waits five seconds after defeat before rebuilding beside its owner', () => {
  const { simulation, owner, ally } = setup(hammerOrder);
  ally.definition = { ...ally.definition, arts: { martial: hammerOrder } };
  simulation.advance(4);
  assert.equal(owned(simulation, owner, boundPuppet.name).length, 1);
  assert.equal(owned(simulation, ally, boundPuppet.name).length, 1);
  const previous = owned(simulation, owner, boundPuppet.name)[0];
  const enemy = simulation.state.actors[3];
  previous.position = { x: 8, y: 2 };
  enemy.position = { x: 9, y: 2 };
  enemy.definition = {
    ...enemy.definition,
    arts: {
      martial: {
        ...idle,
        name: 'Synthetic Puppet Destroyer',
        cooldown: 100,
        targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
        effects: [{ kind: 'damage', amount: { value: 10000, stat: undefined } }],
      },
    },
  };
  enemy.nextAction = simulation.time;
  const attackedAt = simulation.time;
  simulation.advance(0.1);
  assert(previous.defeated, 'a real defeat must start the rebuild timer');
  const rebuildAt = owner.rebuildAt[boundPuppet.name];
  assert(rebuildAt >= attackedAt + 5 && rebuildAt <= simulation.time + 5);
  simulation.advance(rebuildAt - simulation.time - 0.05);
  assert.equal(owned(simulation, owner, boundPuppet.name).length, 0);
  assert.equal(owned(simulation, ally, boundPuppet.name).length, 1);
  for (let step = 0; step < 40 && !owned(simulation, owner, boundPuppet.name).length; step++)
    simulation.advance(0.05);
  const replacement = owned(simulation, owner, boundPuppet.name);
  assert.equal(replacement.length, 1);
  assert.notEqual(replacement[0].id, previous.id);
  assert(simulation.time >= rebuildAt, 'must not rebuild before five seconds have elapsed');
  assert(distance(replacement[0].position, owner.position) < 2, 'must respawn beside its owner');
  assert(distance(replacement[0].position, enemy.position) > 3, 'must not respawn at the enemy');
  assert.equal(owned(simulation, ally, boundPuppet.name).length, 1);
});

it('initially summons beside its cultivator and uses Azurite Puppet art for every pose', () => {
  const { simulation, owner } = setup(hammerOrder);
  simulation.advance(0.3);
  const puppet = owned(simulation, owner, boundPuppet.name)[0];
  assert(puppet);
  assert(distance(puppet.position, owner.position) < 2);
  const images = resolveImagePack(puppet.definition.image);
  for (const pose of [
    'idle',
    'hit',
    'offensive',
    'aggressive',
    'support',
    'defensive',
    'utility',
  ] as const)
    assert(images[pose].includes('azuritePuppet'), `${pose} must use Azurite Puppet art`);
});

it('refreshes saved puppet loadouts from the catalogue instead of retaining old multi-puppet effects', () => {
  const entry = getBattleRoster({}).find(
    (unit) =>
      unit.unit.arts.martial.name === hammerOrder.name &&
      unit.unit.arts.special?.name === bastionCommand.name,
  );
  assert(entry);
  const outdated: BattleArt = {
    ...bastionCommand,
    effects: [
      {
        kind: 'summon',
        unit: { ...boundPuppet, familyLimit: 4 },
        amount: { value: 3, stat: undefined },
        maxActive: 4,
      },
    ],
  };
  const refreshed = getBattleRoster({
    [entry.id]: {
      martial: { ...hammerOrder, effects: [] },
      special: outdated,
    },
  }).find((unit) => unit.id === entry.id);
  assert(refreshed);
  assert.equal(refreshed.unit.arts.martial, hammerOrder);
  assert.equal(refreshed.unit.arts.special, bastionCommand);
  assert(!refreshed.unit.arts.special.effects.some((effect) => effect.kind === 'summon'));
});

it('uses the sword Finisher to refill part of the swarm and command a strike from every sword', () => {
  const { simulation, owner } = setup(guidingSword);
  simulation.advance(3.5);
  const swords = owned(simulation, owner);
  swords.forEach((unit, index) => {
    unit.stunUntil = simulation.time + 10;
    unit.cast = undefined;
    unit.position = {
      x: 9 + Math.cos((index * Math.PI) / 2) * 0.8,
      y: 4 + Math.sin((index * Math.PI) / 2) * 0.8,
    };
  });
  owner.definition = { ...owner.definition, arts: { martial: idle, finisher: dominionOfSteel } };
  owner.nextAction = 0;
  owner.cast = undefined;
  owner.maxFinisherQi = dominionOfSteel.finisher?.requiredQi ?? 0;
  owner.finisherQi = owner.maxFinisherQi;
  const before = owner.statistics.damage;
  simulation.advance(1.8);
  assert.equal(owned(simulation, owner, flyingSword.name).length, 7);
  assert(
    owner.statistics.damage - before >= swords.length * 35,
    'each sword must release its own commanded volleys',
  );
});

it('uses Adamant Shell to fortify, heal and shield its single puppet', () => {
  const { simulation, owner } = setup(hammerOrder);
  simulation.advance(2);
  const puppets = owned(simulation, owner);
  puppets.forEach((unit) => {
    unit.hp = 200;
  });
  owner.definition = { ...owner.definition, arts: { martial: idle, finisher: adamantShell } };
  owner.nextAction = 0;
  owner.cast = undefined;
  owner.maxFinisherQi = adamantShell.finisher?.requiredQi ?? 0;
  owner.finisherQi = owner.maxFinisherQi;
  simulation.advance(1);
  assert(puppets.every((unit) => unit.maxhp === 411 && unit.hp === 261 && unit.barrier === 61));
  assert(
    puppets.every((unit) =>
      unit.statuses.some((status) => status.definition.name === adamantShellBuff.name),
    ),
  );
});

it('keeps the Weapon effects valid for attack and support rendering', () => {
  for (const art of [
    guidingSword,
    hammerOrder,
    swordConvergence,
    whirlingArray,
    furnaceCommand,
    bastionCommand,
    dominionOfSteel,
    adamantShell,
    greatSword.arts.martial,
  ]) {
    for (const vfx of art.vfx ?? []) {
      for (const action of vfx.attack) assert.deepEqual(validateVfxAction(action, 'other'), []);
      for (const action of vfx.support) assert.deepEqual(validateVfxAction(action, 'self'), []);
    }
  }
});

it('describes sword commands, fusion and the Great Sword pull using calculated values', () => {
  for (const art of [whirlingArray, swordConvergence]) {
    const details: BattleEffectDetail[] = [];
    const lines = describeBattleEffects(
      art.effects,
      {
        get: (key) => (key === 'power' || key === 'basePower' ? 100 : undefined),
        getObject: () => undefined,
      },
      { art, targetInHeader: true, addDetail: (detail) => details.push(detail) },
    );
    if (art === whirlingArray) {
      assert.equal(lines.length, 1);
      assert.equal(
        lines[0],
        'Deal <num>40</num> damage to all enemies within <name>Close</name> range of each selected <name>Flying Sword</name>.',
      );
    } else {
      assert.equal(
        lines.join(' '),
        'Combine <num>3</num> <name>Flying Swords</name> into <num>1</num> <name>Great Sword</name>. Maximum <num>2</num> active.',
      );
      assert(
        details.some(
          (detail) =>
            detail.title === greatSword.name &&
            detail.lines.join(' ').includes('<num>250</num>') &&
            detail.lines
              .join(' ')
              .includes(
                'pull all enemies within <name>Close</name> range toward the summon and deal <num>40</num> damage',
              ),
        ),
        JSON.stringify(details),
      );
    }
  }
});
