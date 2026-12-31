import assert from 'node:assert/strict';
import { it } from 'vitest';
import { BattleSimulation } from './simulation';
import { describeBattleBuff, describeBattleEffects, type BattleEffectDetail } from './describeArt';
import { battleBuffs, battleBuffMap } from '../data/battleArts/battleBuffs';
import { puppetWrits } from '../data/battleArts/weapon/puppetWrits/puppetWrits';
import { edgeDirectives } from '../data/battleArts/weapon/edgeDirectives/edgeDirectives';
import { graveMulch } from '../data/battleArts/blossom/graveMulch/graveMulch';
import { boundPuppet } from '../data/battleArts/summons/boundPuppet';
import { flyingSword } from '../data/battleArts/summons/flyingSword';
import { mendingFungus } from '../data/battleArts/summons/mendingFungus';
import { solarCrown } from '../data/battleArts/celestial/solarCrown/solarCrown';
import { sunweavingRay } from '../data/battleArts/celestial/solarCrown/sunweavingRay';
import { sunbrand } from '../data/battleArts/celestial/buffs/sunbrand';
import type { BattleArt, BattleBuff, BattleStat } from '../types/battleArt';
import type { BattleRosterUnit, BattleUnitDefinition } from '../types/battle';

const idle: BattleArt = {
  name: 'Passive Test Idle',
  icon: '',
  school: 'none',
  type: 'martial',
  role: 'protector',
  targetting: { target: 'self' },
  castTime: 0,
  cooldown: 0,
  effects: [],
};

function setup() {
  const summon: BattleArt = {
    ...idle,
    name: 'Passive Test Summon',
    cooldown: 100,
    effects: [boundPuppet, flyingSword, mendingFungus].map((creation) => ({
      kind: 'summon',
      unit: { ...creation, arts: { martial: idle }, diesWithoutTargets: false },
      amount: { value: 1, stat: undefined },
      maxActive: 1,
    })),
  };
  const unit: BattleUnitDefinition = {
    name: 'Passive Test Cultivator',
    realm: 'qiCondensation',
    primarySchool: 'weapon',
    image: {},
    stats: { maxhp: 1000, power: 100, maxbarrier: 0, speed: 0 },
    arts: { martial: summon },
  };
  const enemy = { ...unit, arts: { martial: idle } };
  const roster: BattleRosterUnit[] = ['owner', 'other'].map((id) => ({
    id,
    source: 'sectMember',
    sourceId: id,
    unit,
    availability: 'available',
    knownArts: [summon.name],
    unlockedSlots: ['martial'],
  }));
  const simulation = BattleSimulation.create(
    {
      arts: { [summon.name]: summon, [idle.name]: idle },
      buffs: battleBuffMap,
      enemies: { enemy },
    },
    {
      name: 'Passive Test',
      description: '',
      background: '',
      width: 24,
      depth: 12,
      deploymentArea: { x: 0, y: 0, width: 10, depth: 12 },
      capacity: 2,
      enemies: [{ unit: 'enemy', position: { x: 20, y: 6 } }],
    },
    roster,
    {
      name: '',
      treasures: [],
      units: [
        { rosterUnitId: 'owner', position: { x: 4, y: 3 } },
        { rosterUnitId: 'other', position: { x: 4, y: 9 } },
      ],
    },
    42,
  );
  simulation.advance(0.1);
  const owner = simulation.state.actors[0];
  const other = simulation.state.actors[1];
  return { simulation, owner, other };
}

it('gives every catalogued buff a mechanical effect and a generated description', () => {
  const scope = { get: () => 100, getObject: () => undefined };
  for (const buff of battleBuffs) {
    assert(
      Object.keys(buff.stats ?? {}).length ||
        Object.keys(buff.ownedStats?.stats ?? {}).length ||
        buff.intervalEffects?.some((periodic) => periodic.effects.length) ||
        buff.triggeredEffects?.some((trigger) => trigger.effects.length),
      `${buff.name} must do something beyond storing stacks`,
    );
    assert(describeBattleBuff(buff, scope).lines.length, `${buff.name} must explain its effects`);
  }
});

it('scales the formerly empty self buffs and enemy debuffs on their actual holders', () => {
  const { simulation, owner } = setup();
  const cases: [string, BattleStat, number][] = [
    ['Malice', 'actionSpeed', 1.5],
    ['Foreboding', 'damageBoost', 1.5],
    ['Facet Echoes', 'actionSpeed', 2],
    ['Veil Folds', 'damageReduction', 1.26],
    ['Feral Drive', 'actionSpeed', 2],
    ['Quarry Scent', 'vulnerability', 3.85],
  ];
  for (const [name, stat, perStack] of cases) {
    owner.resources = { [name]: { stacks: 1 } };
    assert.equal(simulation.getStatBonuses(owner.id)?.[stat], perStack, name);
    owner.resources[name].stacks = 6;
    const uncapped = perStack * 6 > 10 ? Math.floor(perStack * 6) : perStack * 6;
    const expected = name === 'Quarry Scent' ? Math.min(20, uncapped) : uncapped;
    assert(Math.abs((simulation.getStatBonuses(owner.id)?.[stat] ?? 0) - expected) < 1e-8, name);
    owner.resources[name].stacks = 0;
    assert.equal(simulation.getStatBonuses(owner.id)?.[stat], 0, name);
  }
});

it("applies capped summon passives only to the owning cultivator's matching creations", () => {
  const { simulation, owner, other } = setup();
  for (const buff of [puppetWrits, edgeDirectives, graveMulch]) {
    const passive = buff.ownedStats;
    assert(passive);
    const stat = buff === edgeDirectives ? 'actionSpeed' : 'damageReduction';
    const perStack = buff === edgeDirectives ? 1 : buff === graveMulch ? 1.54 : 2;
    const matching = simulation.state.actors.find(
      (actor) => actor.ownerId === owner.id && actor.creation?.family === passive.family,
    );
    assert(matching);
    owner.resources = { [buff.name]: { stacks: 3 } };
    assert(Math.abs((simulation.getStatBonuses(matching.id)?.[stat] ?? 0) - perStack * 3) < 1e-8);
    for (const actor of simulation.state.actors.filter((actor) => actor.id !== matching.id))
      assert.equal(simulation.getStatBonuses(actor.id)?.[stat], 0, `${buff.name}: ${actor.id}`);
    owner.resources[buff.name].stacks = 100;
    const cap = buff === edgeDirectives ? 10 : 20;
    assert.equal(simulation.getStatBonuses(matching.id)?.[stat], cap);
    owner.resources[buff.name].stacks = 0;
    assert.equal(simulation.getStatBonuses(matching.id)?.[stat], 0, 'spending removes the bonus');
    owner.resources[buff.name].stacks = 3;
    owner.defeated = true;
    assert.equal(simulation.getStatBonuses(matching.id)?.[stat], 0, 'a dead owner grants no bonus');
    owner.defeated = false;
    assert.equal(simulation.getStatBonuses(other.id)?.[stat], 0);
    const text = describeBattleBuff(buff, {
      get: () => 100,
      getObject: () => undefined,
    }).lines.join(' ');
    assert(text.includes(passive.label.toString()));
    assert(text.includes(`+${Math.round(perStack * 10) / 10}%`), text);
    assert(text.includes(`${cap}%`), text);
  }
  assert.equal(graveMulch.intervalEffects, undefined, 'fungal healing must stay removed');
});

it('reduces actual damage to the puppet and removes that protection when its owner spends stacks', () => {
  const { simulation, owner } = setup();
  const puppet = simulation.state.actors.find(
    (actor) => actor.ownerId === owner.id && actor.creation?.name === boundPuppet.name,
  );
  assert(puppet);
  const enemy = simulation.state.actors[2];
  puppet.position = { x: 10, y: 6 };
  enemy.position = { x: 11, y: 6 };
  enemy.definition = {
    ...enemy.definition,
    arts: {
      martial: {
        ...idle,
        name: 'Passive Test Strike',
        cooldown: 100,
        targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
        effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
      },
    },
  };
  owner.resources[puppetWrits.name] = { stacks: 10 };
  const initialHealth = puppet.hp;
  enemy.nextAction = simulation.time;
  simulation.advance(0.1);
  assert.equal(puppet.hp, initialHealth - 80);
  owner.resources[puppetWrits.name].stacks = 0;
  enemy.nextAction = simulation.time;
  enemy.cooldowns = {};
  simulation.advance(0.1);
  assert.equal(puppet.hp, initialHealth - 180);
});

it('includes Sunbrand alongside Solar Crown when previewing Sunweaving Ray', () => {
  const details: BattleEffectDetail[] = [];
  describeBattleEffects(
    sunweavingRay.effects,
    { get: (key) => (key === 'power' ? 100 : undefined), getObject: () => undefined },
    { art: sunweavingRay, targetInHeader: true, addDetail: (detail) => details.push(detail) },
  );
  assert.deepEqual(
    details.map((detail) => detail.name),
    [solarCrown.name, sunbrand.name],
  );
  const description = details[1].lines.join(' ');
  assert(description.includes('take <num>2.5</num> damage per stack'), description);
  assert(description.includes('6s</num>'), description);
});

it('includes the applied debuff in generated and custom periodic buff descriptions', () => {
  const wrapper: BattleBuff = {
    ...solarCrown,
    targetting: { target: 'self' },
    intervalEffects: [
      {
        interval: 1,
        effects: [{ kind: 'createBuff', buff: sunbrand, amount: { value: 1, stat: undefined } }],
      },
    ],
  };
  for (const buff of [wrapper, { ...wrapper, tooltip: 'Synthetic description.' }]) {
    const details: BattleEffectDetail[] = [];
    describeBattleBuff(buff, { get: () => undefined, getObject: () => undefined }, (detail) =>
      details.push(detail),
    );
    assert.deepEqual(
      details.map((detail) => detail.name),
      [sunbrand.name],
    );
    assert(details[0].lines.join(' ').includes('per stack'));
  }
});

it('bounds recursive buff references and keeps the parent description before nested details', () => {
  const recursive: BattleBuff = {
    name: 'Synthetic Recursive Buff',
    icon: '',
    canStack: true,
    targetting: { target: 'self' },
    intervalEffects: [{ interval: 1, effects: [] }],
  };
  recursive.intervalEffects?.[0].effects.push({
    kind: 'createBuff',
    buff: recursive,
    amount: { value: 1, stat: undefined },
  });
  const details: BattleEffectDetail[] = [];
  describeBattleEffects(
    [{ kind: 'createBuff', buff: recursive, amount: { value: 1, stat: undefined } }],
    { get: () => undefined, getObject: () => undefined },
    { addDetail: (detail) => details.push(detail) },
  );
  assert(details.length > 0 && details.length <= 5);
  assert(details[0].lines.join(' ').includes('gain <num>1</num> stack'));
});
