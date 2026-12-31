import assert from 'node:assert/strict';
import { it } from 'vitest';
import { BattleSimulation } from './simulation';
import { battleArtMap, battleArts } from '../data/battleArts/battleArts';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { scarletCitadel } from '../data/battleArts/blood/finisher/scarletCitadel';
import { goldenBeastDescent } from '../data/battleArts/fist/finisher/goldenBeastDescent';
import { goldenGuardian } from '../data/battleArts/fist/finisher/goldenGuardian';
import { returningSpring } from '../data/battleArts/blossom/finisher/returningSpring';
import { spreadingHost } from '../data/battleArts/blossom/finisher/spreadingHost';
import { dominionOfSteel } from '../data/battleArts/weapon/finisher/dominionOfSteel';
import { adamantShell } from '../data/battleArts/weapon/finisher/adamantShell';
import { thunderhead } from '../data/battleArts/cloud/finisher/thunderhead';
import { whiteout } from '../data/battleArts/cloud/finisher/whiteout';
import { daystarAscension } from '../data/battleArts/celestial/finisher/daystarAscension';
import { eclipseDominion } from '../data/battleArts/celestial/finisher/eclipseDominion';
import { finalReckoning } from '../data/battleArts/fate/finisher/finalReckoning';
import { finalReckoningStatus } from '../data/battleArts/fate/buffs/finalReckoning';
import { webOfInevitability } from '../data/battleArts/fate/finisher/webOfInevitability';
import { webOfInevitabilityStatus } from '../data/battleArts/fate/buffs/webOfInevitability';
import {
  grandScriptureRelease,
  grandScriptureInscription,
} from '../data/battleArts/enlightenment/finisher/grandScriptureRelease';
import {
  sanctuaryScripture,
  sanctuaryInscription,
} from '../data/battleArts/enlightenment/finisher/sanctuaryScripture';
import { hallOfMirrors } from '../data/battleArts/illusion/finisher/hallOfMirrors';
import { palaceOfFalseBodies } from '../data/battleArts/illusion/finisher/palaceOfFalseBodies';
import { omenNeedle } from '../data/battleArts/fate/doom/omenNeedle';
import { foreboding } from '../data/battleArts/fate/doom/foreboding';
import { misfortune, direMisfortune } from '../data/battleArts/fate/affliction/misfortune';
import { hammerOrder } from '../data/battleArts/weapon/puppetWrits/hammerOrder';
import { blightFungus } from '../data/battleArts/summons/blightFungus';
import { mendingFungus } from '../data/battleArts/summons/mendingFungus';
import { distance } from './rules';
import { describeBattleEffects, describeBattleBuff } from './describeArt';
import { validateVfxAction } from '../data/vfx/validateVfxAction';
import type { BattleArt } from '../types/battleArt';
import type { BattleRosterUnit, BattleUnitDefinition } from '../types/battle';
import type { BattleActor } from '../types/battleSimulation';

const idle: BattleArt = {
  name: 'Finisher Test Idle',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'protector',
  targetting: { target: 'self' },
  castTime: 0,
  cooldown: 100,
  effects: [],
};
const strike: BattleArt = {
  ...idle,
  name: 'Finisher Test Strike',
  targetting: { target: 'enemy', range: 'far', count: 1, selection: { lowest: 'healthPercent' } },
  effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
};
function setup(finisher: BattleArt, martial = idle, charged = true) {
  const definition: BattleUnitDefinition = {
    name: 'Finisher Test Cultivator',
    realm: 'qiCondensation',
    primarySchool: finisher.school,
    image: {},
    stats: { maxhp: 1000, power: 100, maxbarrier: 600, speed: 0 },
    arts: {
      martial: { ...martial, castTime: 0, cooldown: 100 },
      finisher: { ...finisher, castTime: 0 },
    },
  };
  const roster: BattleRosterUnit[] = [definition, { ...definition, arts: { martial: idle } }].map(
    (unit, index) => ({
      id: String(index),
      source: 'sectMember',
      sourceId: String(index),
      unit,
      availability: 'available',
      unlockedSlots: ['martial', 'finisher'],
      knownArts: Object.values(unit.arts).map((art) => art.name),
    }),
  );
  const simulation = BattleSimulation.create(
    {
      arts: battleArtMap,
      buffs: battleBuffMap,
      enemies: {
        idle: {
          ...definition,
          arts: { martial: idle },
          stats: { ...definition.stats, maxhp: 10000, power: 100, maxbarrier: 600, speed: 0 },
        },
      },
    },
    {
      name: 'Finisher Test',
      description: '',
      background: '',
      width: 20,
      depth: 14,
      deploymentArea: { x: 0, y: 0, width: 6, depth: 14 },
      capacity: 2,
      enemies: [
        { unit: 'idle', position: { x: 7, y: 6 } },
        { unit: 'idle', position: { x: 8.5, y: 6 } },
        { unit: 'idle', position: { x: 10, y: 8 } },
      ],
    },
    roster,
    {
      name: '',
      treasures: [],
      units: [
        { rosterUnitId: '0', position: { x: 4, y: 6 } },
        { rosterUnitId: '1', position: { x: 4, y: 7.5 } },
      ],
    },
    42,
  );
  const [owner, ally, ...enemies] = simulation.state.actors;
  if (charged) owner.finisherQi = 100;
  return { simulation, owner, ally, enemies };
}
function near(actual: number, expected: number) {
  assert(Math.abs(actual - expected) < 0.00001, `${actual} should equal ${expected}`);
}
function attack(simulation: BattleSimulation, actor: BattleActor, art = strike) {
  actor.definition = { ...actor.definition, arts: { ...actor.definition.arts, martial: art } };
  actor.cooldowns[art.name] = 0;
  actor.nextAction = simulation.time;
  actor.cast = undefined;
  simulation.advance(0.1);
}
function charge(simulation: BattleSimulation, actor: BattleActor) {
  actor.finisherQi = 100;
  actor.nextAction = simulation.time;
  actor.cast = undefined;
  simulation.advance(0.1);
}

it('Scarlet Citadel trades caster Health for allied protection and damage without granting lifesteal', () => {
  const { simulation, owner, ally, enemies } = setup(scarletCitadel);
  owner.hp = 650;
  ally.hp = 500;
  simulation.advance(0.1);
  near(owner.hp, 500);
  near(ally.barrier, 200);
  near(simulation.getStatBonuses(ally.id)?.damageBoost ?? 0, 25);
  attack(simulation, ally);
  near(enemies[0].maxhp - enemies[0].hp, 125);
  near(ally.hp, 500);
  near(owner.finisherQi, 0);
  attack(simulation, owner);
  near(enemies[0].maxhp - enemies[0].hp, 250);
  near(owner.hp, 500);
});

it('Golden Beast Descent leaps into melee, delivers its timed combo, then hits nearby enemies with the last blow', () => {
  const { simulation, owner, enemies } = setup(goldenBeastDescent);
  simulation.advance(0.1);
  assert(distance(owner.position, enemies[0].position) <= 1.01);
  near(enemies[0].maxhp - enemies[0].hp, 80);
  near(owner.barrier, 150);
  simulation.advance(0.8);
  near(enemies[0].maxhp - enemies[0].hp, 600);
  near(enemies[1].maxhp - enemies[1].hp, 200);
  near(enemies[2].hp, enemies[2].maxhp);
  near(owner.finisherQi, 0);
});

it('Golden Guardian intercepts allied hits and returns a share of the damage it actually suffers', () => {
  const { simulation, owner, ally, enemies } = setup(goldenGuardian);
  ally.hp = 500;
  simulation.advance(0.1);
  near(owner.barrier, 231);
  attack(simulation, enemies[0]);
  near(ally.hp, 437);
  near(owner.barrier, 203.25);
  near(owner.statistics.damageIntercepted, 37);
  near(enemies[0].maxhp - enemies[0].hp, 5.61);
});

it('Returning Spring heals first, converts excess into Barrier, and continues growing protection without free healing Qi', () => {
  const { simulation, owner, ally } = setup(returningSpring);
  ally.hp = 900;
  ally.hostileWounds = 100;
  simulation.advance(0.1);
  near(ally.hp, 988);
  near(ally.barrier, 0);
  near(owner.barrier, 88);
  near(owner.finisherQi, 0);
  simulation.advance(1);
  near(ally.hp, 1000);
  near(ally.barrier, 3);
  near(owner.barrier, 103);
  near(owner.finisherQi, 0);
});

it('Spreading Host preserves fungal roles, commands extra attacks and heals, and respects the three-fungus limit', () => {
  const summon: BattleArt = {
    ...idle,
    name: 'Finisher Test Fungi',
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: 'closest',
      named: {
        friend: {
          target: 'selfOrAlly',
          range: 'far',
          count: 1,
          selection: { lowest: 'healthPercent' },
        },
      },
    },
    effects: [
      { kind: 'summon', unit: blightFungus, amount: { value: 1, stat: undefined }, maxActive: 3 },
      {
        kind: 'summon',
        targetting: 'friend',
        unit: mendingFungus,
        amount: { value: 1, stat: undefined },
        maxActive: 3,
      },
    ],
  };
  const { simulation, owner, ally, enemies } = setup(spreadingHost, summon, false);
  ally.hp = 500;
  simulation.advance(0.1);
  charge(simulation, owner);
  const fungi = simulation.state.actors.filter((unit) => unit.ownerId === owner.id);
  assert.equal(fungi.length, 3);
  for (const fungus of fungi) {
    fungus.nextAction = 100;
    fungus.cast = undefined;
    near(simulation.getStatBonuses(fungus.id)?.damageReduction ?? 0, 10);
    near(fungus.hp, fungus.maxhp);
  }
  const beforeHealth = ally.hp;
  const beforeEnemyHealth = enemies[0].hp;
  simulation.advance(1);
  near(ally.hp - beforeHealth, 21.6);
  near(beforeEnemyHealth - enemies[0].hp, 45.6);
  assert(fungi.every((fungus) => fungus.nextAction === 100));
  near(owner.finisherQi, 0);
});

it('Dominion of Steel creates only three swords and makes all of them release four timed volleys', () => {
  const { simulation, owner } = setup(dominionOfSteel);
  simulation.advance(1.1);
  assert.equal(simulation.state.actors.filter((unit) => unit.ownerId === owner.id).length, 3);
  near(owner.artStatistics?.[dominionOfSteel.name].damage ?? 0, 432);
  for (const sword of simulation.state.actors.filter((unit) => unit.ownerId === owner.id))
    near(simulation.getStatBonuses(sword.id)?.actionSpeed ?? 0, 147);
  near(owner.finisherQi, 0);
});

it('Adamant Shell fortifies the existing puppet, makes it guard allies, and adds shockwaves to its attacks', () => {
  const { simulation, owner, ally, enemies } = setup(adamantShell, hammerOrder, false);
  ally.hp = 500;
  simulation.advance(0.1);
  const puppet = simulation.state.actors.find((unit) => unit.ownerId === owner.id);
  assert(puppet);
  puppet.hp = 200;
  puppet.position = { x: 6.1, y: 6 };
  charge(simulation, owner);
  near(puppet.maxhp, 411);
  near(puppet.hp, 261);
  near(puppet.maxbarrier, 140);
  near(puppet.barrier, 61);
  assert.equal(simulation.state.actors.filter((unit) => unit.ownerId === owner.id).length, 1);
  puppet.cast = undefined;
  puppet.nextAction = 100;
  attack(simulation, enemies[0]);
  near(ally.hp, 433);
  near(puppet.barrier, 31.0195);
  const enemyBefore = enemies[0].hp;
  const qiBefore = owner.finisherQi;
  attack(simulation, puppet, { ...puppet.definition.arts.martial, castTime: 0 });
  near(enemyBefore - enemies[0].hp, 20);
  near(owner.finisherQi - qiBefore, 0.12);
});

it('Thunderhead rewards Storm Mantle with extra waves of lightning rather than a single damage number', () => {
  const { simulation, owner, enemies } = setup(thunderhead);
  owner.resources['Storm Mantle'] = { stacks: 2 };
  simulation.advance(3);
  assert.equal(owner.resources['Storm Mantle'].stacks, 5);
  for (const enemy of enemies) near(enemy.maxhp - enemy.hp, 396);
  near(owner.finisherQi, 0);
});

it('Whiteout freezes a group before shattering each enemy’s own shared Frostbite stacks', () => {
  const { simulation, owner, enemies } = setup(whiteout);
  owner.resources['Storm Mantle'] = { stacks: 2 };
  enemies[0].resources.Frostbite = { stacks: 10 };
  simulation.advance(0.1);
  near(enemies[0].hp, enemies[0].maxhp);
  assert(enemies[0].stunUntil >= 1.7);
  assert.equal(enemies[0].resources.Frostbite.stacks, 18);
  simulation.advance(1.3);
  near(enemies[0].maxhp - enemies[0].hp, 576.4);
  near(enemies[1].maxhp - enemies[1].hp, 378.4);
  assert.equal(enemies[0].resources.Frostbite.stacks, 0);
  near(owner.finisherQi, 0);
});

it('Daystar Ascension adds piercing Sunbrand beams to later Martials without feeding its own Finisher Qi', () => {
  const { simulation, owner, enemies } = setup(daystarAscension);
  simulation.advance(0.1);
  near(enemies[0].maxhp - enemies[0].hp, 52);
  const before = enemies.map((enemy) => enemy.hp);
  attack(simulation, owner);
  near(before[0] - enemies[0].hp, 119);
  near(before[1] - enemies[1].hp, 19);
  assert.equal(enemies[0].resources.Sunbrand.stacks, 4);
  assert.equal(enemies[1].resources.Sunbrand.stacks, 4);
  near(owner.finisherQi, 1.5);
});

it('Eclipse Dominion weakens unshielded enemies and turns their remaining damage into protection for their victims', () => {
  const { simulation, owner, ally, enemies } = setup(eclipseDominion);
  ally.hp = 500;
  simulation.advance(0.1);
  for (const enemy of enemies) {
    near(enemy.hp, enemy.maxhp);
    near(simulation.getStatBonuses(enemy.id)?.weakness ?? 0, 40);
  }
  attack(simulation, enemies[0]);
  near(ally.hp, 440);
  near(ally.barrier, 30);
  near(owner.finisherQi, 0);
});

it('Final Reckoning pools direct hits, excludes indirect damage and detonates each mark only once', () => {
  const { simulation, owner, ally, enemies } = setup(finalReckoning);
  simulation.advance(0.1);
  assert(enemies[0].statuses.some((status) => status.definition.name === finalReckoning.name));
  assert(enemies[1].statuses.some((status) => status.definition.name === finalReckoning.name));
  assert(!enemies[2].statuses.some((status) => status.definition.name === finalReckoning.name));
  attack(simulation, ally);
  attack(simulation, ally);
  const directDamage = enemies[0].maxhp - enemies[0].hp;
  attack(simulation, ally, {
    ...strike,
    effects: [
      {
        kind: 'createBuff',
        amount: { value: 1, stat: undefined },
        buff: {
          name: 'Finisher Test Indirect Hit',
          icon: '',
          canStack: false,
          targetting: { target: 'self' },
          intervalEffects: [{ interval: 0.1, once: true, effects: strike.effects }],
        },
      },
    ],
  });
  simulation.advance(0.2);
  const indirectDamage = enemies[0].maxhp - enemies[0].hp - directDamage;
  assert(indirectDamage > 0);
  const [base, bonus] = finalReckoningStatus.intervalEffects?.[0].effects ?? [];
  assert(base?.kind === 'damage' && bonus?.kind === 'damage' && bonus.amount.max);
  const payout =
    Math.floor(base.amount.value * owner.power) +
    Math.floor(Math.min(directDamage * bonus.amount.value, bonus.amount.max.value * owner.power));
  owner.hp = 0;
  owner.defeated = true;
  simulation.advance(3);
  near(enemies[0].maxhp - enemies[0].hp, directDamage + indirectDamage + payout);
  near(enemies[1].maxhp - enemies[1].hp, payout);
  near(enemies[2].hp, enemies[2].maxhp);
  assert(
    enemies.every(
      (enemy) => !enemy.statuses.some((status) => status.definition.name === finalReckoning.name),
    ),
  );
  const after = enemies.map((enemy) => enemy.hp);
  simulation.advance(3);
  enemies.forEach((enemy, index) => near(enemy.hp, after[index]));
  near(owner.finisherQi, 0);
});

it('Final Reckoning bounds the shared bonus without feeding its own detonations back into the group', () => {
  const { simulation, owner, ally, enemies } = setup(finalReckoning);
  simulation.advance(0.1);
  attack(simulation, ally, {
    ...strike,
    effects: [{ kind: 'damage', amount: { value: 5000, stat: undefined } }],
  });
  const before = enemies.map((enemy) => enemy.hp);
  const [base, bonus] = finalReckoningStatus.intervalEffects?.[0].effects ?? [];
  assert(base?.kind === 'damage' && bonus?.kind === 'damage' && bonus.amount.max);
  const capped = (base.amount.value + bonus.amount.max.value) * owner.power;
  simulation.advance(3);
  near(before[0] - enemies[0].hp, capped);
  near(before[1] - enemies[1].hp, capped);
});

it('Web of Inevitability splits a bounded echo instead of multiplying it by the linked enemy count', () => {
  for (const linkedCount of [2, 3]) {
    const { simulation, owner, ally, enemies } = setup(webOfInevitability);
    if (linkedCount === 3) enemies[2].position = { x: 8, y: 7 };
    simulation.advance(0.1);
    assert.equal(enemies[0].resources[misfortune.name]?.stacks, 3);
    assert.equal(enemies[0].resources[direMisfortune.name]?.stacks, 2);
    const before = enemies.map((enemy) => enemy.hp);
    attack(simulation, ally);
    const directDamage = before[0] - enemies[0].hp;
    const echo = webOfInevitabilityStatus.triggeredEffects?.[0].effects[0];
    assert(echo?.kind === 'damage' && echo.amount.max);
    const expected = Math.min(
      directDamage * echo.amount.value,
      echo.amount.max.value * owner.power,
    );
    const perEnemy = Math.floor(expected / (linkedCount - 1));
    const echoes = enemies
      .slice(1, linkedCount)
      .map((enemy, index) => before[index + 1] - enemy.hp);
    near(
      echoes.reduce((sum, amount) => sum + amount, 0),
      perEnemy * (linkedCount - 1),
    );
    echoes.forEach((amount) => near(amount, perEnemy));
    if (linkedCount === 2) near(enemies[2].hp, before[2]);
    const beforeLargeHit = enemies.map((enemy) => enemy.hp);
    attack(simulation, ally, {
      ...strike,
      effects: [{ kind: 'damage', amount: { value: 6000, stat: undefined } }],
    });
    near(
      enemies
        .slice(1, linkedCount)
        .reduce((sum, enemy, index) => sum + beforeLargeHit[index + 1] - enemy.hp, 0),
      echo.amount.max.value * owner.power,
    );
    near(owner.finisherQi, 0);
    simulation.advance(6);
    const expired = enemies.map((enemy) => enemy.hp);
    attack(simulation, ally);
    enemies.slice(1).forEach((enemy, index) => near(enemy.hp, expired[index + 1]));
  }
});

it("Grand Scripture persists and fires using the inscription writer's Power after the bearer's Specials", () => {
  const { simulation, owner, ally, enemies } = setup(grandScriptureRelease);
  ally.base.power = 400;
  ally.power = 400;
  simulation.advance(0.1);
  assert.equal(ally.resources[grandScriptureInscription.name]?.stacks, 1);
  simulation.advance(12);
  const before = enemies[0].hp;
  attack(simulation, ally, { ...strike, type: 'special' });
  simulation.advance(0.3);
  const glyph = grandScriptureInscription.triggeredEffects?.[0].effects[0];
  assert(glyph?.kind === 'damage' && glyph.hits);
  near(before - enemies[0].hp, 100 + owner.power * glyph.amount.value * glyph.hits.value);
  assert.equal(ally.resources[grandScriptureInscription.name]?.stacks, 1);
  near(owner.finisherQi, 0);
});

it("Sanctuary Scripture responds to the bearer's hits with the writer's Barrier and nearby healing", () => {
  const { simulation, owner, ally, enemies } = setup(sanctuaryScripture);
  ally.hp = 500;
  ally.base.power = 400;
  ally.power = 400;
  simulation.advance(0.1);
  assert.equal(ally.resources[sanctuaryInscription.name]?.stacks, 1);
  assert(ally.barrier > 0);
  ally.barrier = 0;
  attack(simulation, enemies[0]);
  near(ally.hp, 400);
  near(ally.barrier, 0);
  attack(simulation, enemies[0]);
  const effects = sanctuaryInscription.triggeredEffects?.[0].effects;
  const barrier = effects?.find((effect) => effect.kind === 'barrier');
  const heal = effects?.find((effect) => effect.kind === 'heal');
  assert(barrier?.kind === 'barrier' && heal?.kind === 'heal');
  near(ally.hp, 300 + Math.floor(heal.amount.value * owner.power));
  near(ally.barrier, Math.floor(barrier.amount.value * owner.power));
  near(owner.finisherQi, 0);
});

it('Hall images accelerate their copied ally on every Martial without exceeding the existing image limit', () => {
  const { simulation, owner, ally } = setup(hallOfMirrors);
  ally.definition = { ...ally.definition, arts: { martial: omenNeedle } };
  ally.nextAction = 1000;
  simulation.advance(0.1);
  const image = simulation.state.actors.find((actor) => actor.ownerId === owner.id);
  assert(image && image.creation?.reflection?.copyMartial);
  assert.equal(image.reflectionOf, ally.id);
  const before = ally.resources[foreboding.name]?.stacks ?? 0;
  attack(simulation, image, { ...image.definition.arts.martial, castTime: 0 });
  assert.equal(ally.resources[foreboding.name]?.stacks, before + 1);
  attack(simulation, image, { ...image.definition.arts.martial, castTime: 0 });
  assert.equal(ally.resources[foreboding.name]?.stacks, before + 2);
  for (let cast = 0; cast < 5; cast++) {
    owner.cooldowns[hallOfMirrors.name] = 0;
    charge(simulation, owner);
  }
  const summon = hallOfMirrors.effects.find((effect) => effect.kind === 'summon');
  assert(summon?.kind === 'summon');
  assert(
    simulation.state.actors.filter((actor) => actor.ownerId === owner.id && actor.hp > 0).length <=
      summon.maxActive,
  );
  near(owner.finisherQi, 0);
});

it('Palace guards grant their original resources when hit and once more when shattered', () => {
  const { simulation, owner, ally, enemies } = setup(palaceOfFalseBodies);
  ally.definition = { ...ally.definition, arts: { martial: omenNeedle } };
  ally.nextAction = 1000;
  simulation.advance(0.1);
  const image = simulation.state.actors.find((actor) => actor.ownerId === owner.id);
  assert(image && image.creation?.reflection);
  image.cast = undefined;
  image.nextAction = 1000;
  assert.equal(image.reflectionOf, ally.id);
  const shot: BattleArt = {
    ...strike,
    targetting: { target: 'enemy', range: 'far', count: 1, selection: { lowest: 'health' } },
    effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
  };
  const gain = image.creation.reflection.resourceGain;
  assert(gain?.trigger === 'damageTaken');
  const before = ally.resources[foreboding.name]?.stacks ?? 0;
  attack(simulation, enemies[0], shot);
  assert(image.hp > 0);
  assert.equal(ally.resources[foreboding.name]?.stacks, before + gain.amount);
  attack(simulation, enemies[0], shot);
  assert.equal(image.hp, 0);
  assert((ally.resources[foreboding.name]?.stacks ?? 0) > before + 2 * gain.amount);
  const after = ally.resources[foreboding.name]?.stacks;
  const qiAfterIncomingHits = owner.finisherQi;
  simulation.advance(0.5);
  assert.equal(ally.resources[foreboding.name]?.stacks, after);
  near(owner.finisherQi, qiAfterIncomingHits);
});

it('all twelve main-school Finishers have valid visuals, generated mechanics and the shared Qi cost', () => {
  const schools = ['blood', 'fist', 'blossom', 'weapon', 'cloud', 'celestial'];
  const finishers = battleArts.filter(
    (art) => art.type === 'finisher' && schools.includes(art.school),
  );
  assert.equal(finishers.length, 12);
  const scope = { get: () => 100, getObject: () => undefined };
  for (const art of finishers) {
    assert.equal(art.finisher?.requiredQi, 100);
    assert.equal(art.costs, undefined, `${art.name} should not also spend its Martial resource`);
    assert(describeBattleEffects(art.effects, scope, { art }).join(' ').length, art.name);
    for (const effect of art.effects)
      if (effect.kind === 'createBuff')
        assert(describeBattleBuff(effect.buff, scope).lines.length, effect.buff.name);
    for (const vfx of art.vfx ?? []) {
      for (const action of vfx.attack)
        assert.deepEqual(validateVfxAction(action, 'other'), [], art.name);
      for (const action of vfx.support)
        assert.deepEqual(validateVfxAction(action, 'self'), [], art.name);
    }
  }
});
