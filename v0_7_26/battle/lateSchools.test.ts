import assert from 'node:assert/strict';
import { it } from 'vitest';
import { BattleSimulation } from './simulation';
import { createBattleStart, replayBattle } from './replay';
import { battleArtMap, battleArts } from '../data/battleArts/battleArts';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { foreboding } from '../data/battleArts/fate/doom/foreboding';
import { omenNeedle } from '../data/battleArts/fate/doom/omenNeedle';
import { reckoningBrand } from '../data/battleArts/fate/doom/reckoningBrand';
import { reckoningBrandStatus } from '../data/battleArts/fate/buffs/reckoningBrand';
import { misfortune } from '../data/battleArts/fate/affliction/misfortune';
import { getBattleArtResource } from './targetting';
import { volleyInscription, ruptureInscription, wardingInscription, mendingInscription, empowermentInscription, flourishingInscription } from '../data/battleArts/enlightenment/inscriptions';
import { shatterScripture } from '../data/battleArts/enlightenment/ruptureScript/specials/shatterScripture';
import { awakeningInscription } from '../data/battleArts/enlightenment/shelterScript/specials/awakeningInscription';
import { creationArts } from '../data/battleArts/creations/creationArts';
import { wardingStroke } from '../data/battleArts/enlightenment/shelterScript/wardingStroke';
import { shelterScript } from '../data/battleArts/enlightenment/shelterScript/shelterScript';
import { releaseSanctuary } from '../data/battleArts/enlightenment/shelterScript/specials/releaseSanctuary';
import { empowermentScript } from '../data/battleArts/enlightenment/empowermentScript/empowermentScript';
import { guidingStroke } from '../data/battleArts/enlightenment/empowermentScript/guidingStroke';
import { martialEdict } from '../data/battleArts/enlightenment/empowermentScript/specials/martialEdict';
import { quickeningVerse } from '../data/battleArts/enlightenment/empowermentScript/specials/quickeningVerse';
import { ruptureScript } from '../data/battleArts/enlightenment/ruptureScript/ruptureScript';
import { executionPassage } from '../data/battleArts/enlightenment/ruptureScript/specials/executionPassage';
import { etchingStroke } from '../data/battleArts/enlightenment/ruptureScript/etchingStroke';
import { mirrorShard } from '../data/battleArts/illusion/facetEchoes/mirrorShard';
import { shatteringChorus } from '../data/battleArts/illusion/facetEchoes/specials/shatteringChorus';
import { layeredRefuge } from '../data/battleArts/illusion/veilFolds/specials/layeredRefuge';
import { resonantDouble } from '../data/battleArts/illusion/resonantPrism/specials/resonantDouble';
import { facetEchoes } from '../data/battleArts/illusion/facetEchoes/facetEchoes';
import { prismaticHost } from '../data/battleArts/illusion/facetEchoes/specials/prismaticHost';
import { veilFolds } from '../data/battleArts/illusion/veilFolds/veilFolds';
import { mirageShelter } from '../data/battleArts/illusion/veilFolds/specials/mirageShelter';
import { resonantPrism } from '../data/battleArts/illusion/resonantPrism/resonantPrism';
import {
  reflectingTouch,
  mirrorFocus,
} from '../data/battleArts/illusion/resonantPrism/reflectingTouch';
import { echoedIntent, echoedIntentBuff } from '../data/battleArts/illusion/resonantPrism/specials/echoedIntent';
import { veiledNeedle, veiledResolve } from '../data/battleArts/illusion/veilFolds/veiledNeedle';
import { attackingReflection } from '../data/battleArts/summons/attackingReflection';
import { guardianReflection } from '../data/battleArts/summons/guardianReflection';
import type { BattleArt, BattleBuff } from '../types/battleArt';
import type { BattleArtLoadout, BattleRosterUnit, BattleUnitDefinition } from '../types/battle';
import type { BattleActor } from '../types/battleSimulation';

const idle: BattleArt = {
  name: 'Late School Test Idle',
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
  name: 'Late School Test Strike',
  targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
  effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
};
function setup(arts: BattleArtLoadout, companion: BattleArtLoadout = { martial: idle }, extraAllies = 0) {
  const stats = { maxhp: 2000, power: 100, maxbarrier: 600, speed: 0 };
  const unit: BattleUnitDefinition = {
    name: 'Late School Test Unit',
    image: { idle: 'owner.png' },
    realm: 'qiCondensation',
    primarySchool: arts.martial.school,
    stats,
    arts,
  };
  const roster: BattleRosterUnit[] = [
    unit,
    {
      ...unit,
      image: { idle: 'ally.png' },
      arts: companion,
      stats: { ...stats, power: 200 },
    },
    ...Array.from({ length: extraAllies }, () => ({ ...unit, arts: companion })),
  ].map((entry, index) => ({
    id: String(index),
    source: 'sectMember',
    sourceId: String(index),
    unit: entry,
    availability: 'available',
    unlockedSlots: ['martial', 'special', 'finisher'],
    knownArts: Object.values(entry.arts).map((art) => art.name),
  }));
  const simulation = BattleSimulation.create(
    {
      arts: battleArtMap,
      buffs: battleBuffMap,
      enemies: {
        idle: { ...unit, image: {}, stats: { ...stats, maxhp: 10000 }, arts: { martial: idle } },
      },
    },
    {
      name: 'Late School Test',
      description: '',
      background: '',
      width: 22,
      depth: 12,
      deploymentArea: { x: 0, y: 0, width: 6, depth: 12 },
      capacity: 2 + extraAllies,
      enemies: [
        { unit: 'idle', position: { x: 5, y: 6 } },
        { unit: 'idle', position: { x: 6.5, y: 6 } },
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
        ...Array.from({ length: extraAllies }, (_, index) => ({ rosterUnitId: String(index + 2), position: { x: 2, y: 4 + index * 2 } })),
      ],
    },
    42,
  );
  const [owner, ally] = simulation.state.actors;
  const enemies = simulation.state.actors.filter(actor => actor.side !== owner.side);
  return { simulation, owner, ally, enemies };
}
function seed(actor: BattleActor, buff: BattleBuff, stacks: number) {
  actor.resources[buff.name] = { stacks };
}
function force(simulation: BattleSimulation, actor: BattleActor, art: BattleArt) {
  const definition = actor.definition;
  actor.definition = { ...actor.definition, arts: { martial: { ...art, castTime: 0 } } };
  actor.cast = undefined;
  actor.nextAction = simulation.time;
  actor.cooldowns[art.name] = 0;
  simulation.advance(0.05);
  actor.definition = definition;
  actor.nextAction = 1000;
}
function near(actual: number, expected: number) {
  assert(Math.abs(actual - expected) < 0.00001, `${actual} should equal ${expected}`);
}

it('builds protective Ink on the caster while attacking and protecting an ally', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: { ...wardingStroke, cooldown: 100 } });
  ally.hp = 500;
  simulation.advance(0.4);
  assert(enemies[0].hp < enemies[0].maxhp);
  assert(ally.barrier > 0);
  assert.equal(owner.resources[shelterScript.name].stacks, 1);
  assert.equal(ally.resources[shelterScript.name], undefined);
});

for (const martial of [guidingStroke, reflectingTouch]) {
  it(`${martial.name} attacks an enemy while empowering an ally`, () => {
    const { simulation, owner, ally, enemies } = setup({ martial: { ...martial, cooldown: 100 } });
    simulation.advance(0.4);
    assert(enemies[0].hp < enemies[0].maxhp);
    assert.equal(ally.hp, ally.maxhp);
    assert.equal(owner.hp, owner.maxhp);
    if (martial === guidingStroke) {
      assert.equal(owner.resources[empowermentScript.name].stacks, 1);
      assert.equal(ally.resources[empowermentScript.name], undefined);
      assert((simulation.getStatBonuses(ally.id)?.actionSpeed ?? 0) > 0);
    } else {
      assert(ally.statuses.some(status => status.definition.name === mirrorFocus.name));
      assert.equal(owner.resources[resonantPrism.name].stacks, 1);
    }
  });
}

for (const special of [executionPassage, shatterScripture, releaseSanctuary, awakeningInscription, martialEdict, quickeningVerse]) {
  it(`${special.name} distributes repeated applications among allies without inscribing its caster`, () => {
    const { simulation, owner, enemies } = setup(
      { martial: idle }, { martial: reflectingTouch, special: echoedIntent }, 2,
    );
    const friends = simulation.state.actors.filter(actor => actor.side === owner.side && actor.id !== owner.id);
    friends.forEach(friend => { friend.nextAction = 100; });
    const cost = special.costs?.[0];
    const inscription = special.effects.find(effect => effect.kind === 'createBuff');
    assert(cost && inscription?.kind === 'createBuff');
    const ink = battleBuffMap[cost.resource];
    for (let index = 0; index < 18; index++) {
      seed(owner, ink, cost.amount.value);
      force(simulation, owner, special);
    }
    assert.equal(owner.resources[inscription.buff.name], undefined);
    assert(enemies.every(enemy => !enemy.resources[inscription.buff.name]));
    const inscribed = friends.filter(friend => (friend.resources[inscription.buff.name]?.stacks ?? 0) > 0);
    assert(inscribed.length > 1);
    near(friends.reduce((total, friend) => total + (friend.resources[inscription.buff.name]?.stacks ?? 0), 0), 18);
  });
}

it('stacks permanent volley spells and preserves partial Martial trigger progress', () => {
  const { simulation, owner, ally } = setup({ martial: idle }, { martial: strike });
  ally.nextAction = 100;
  seed(owner, ruptureScript, 3);
  force(simulation, owner, executionPassage);
  assert.equal(ally.resources[volleyInscription.name].stacks, 1);
  force(simulation, ally, strike);
  force(simulation, ally, strike);
  assert(!simulation.state.visuals.some(event => event.art.name === 'Volley Inscription Activation'));
  seed(owner, ruptureScript, 3);
  force(simulation, owner, executionPassage);
  assert.equal(ally.resources[volleyInscription.name].stacks, 2);
  force(simulation, ally, strike);
  simulation.advance(0.2);
  const hits = simulation.state.visuals.filter(event => event.kind === 'damage' && event.art.name === 'Volley Inscription Activation');
  assert.equal(hits.length, 2);
  hits.forEach(hit => near(hit.amount ?? 0, 30));
  assert.equal(ally.resources[volleyInscription.name].stacks, 2);
  assert.equal(owner.resources[ruptureScript.name].stacks, 0);
});

it('reapplication strengthens a periodic ward without postponing its next pulse', () => {
  const { simulation, owner, ally } = setup({ martial: idle });
  seed(owner, shelterScript, 4);
  force(simulation, owner, releaseSanctuary);
  const firstTick = ally.resources[wardingInscription.name].nextEffectAt?.[0];
  simulation.advance(2);
  force(simulation, owner, releaseSanctuary);
  assert.equal(ally.resources[wardingInscription.name].nextEffectAt?.[0], firstTick);
  ally.barrier = 0;
  simulation.advance(1);
  near(ally.barrier, 95);
  simulation.advance(3);
  near(ally.barrier, 190);
  assert.equal(ally.resources[wardingInscription.name].stacks, 2);
});

it('combines wards from different writers using each writers Power after one writer dies', () => {
  const { simulation, owner, ally } = setup({ martial: idle }, { martial: idle }, 1);
  const bearer = simulation.state.actors[2];
  const ward: BattleArt = {
    ...releaseSanctuary,
    targetting: {
      ...releaseSanctuary.targetting,
      condition: { kind: 'condition', condition: `target.id == ${bearer.id}` },
    },
  };
  seed(owner, shelterScript, 2);
  force(simulation, owner, ward);
  seed(ally, shelterScript, 2);
  force(simulation, ally, ward);
  assert.equal(bearer.resources[wardingInscription.name].stacks, 2);
  ally.hp = 0;
  simulation.advance(3);
  near(bearer.barrier, 142);
});

it('mends the weakest nearby ally using the inscriber Power rather than the bearer Power', () => {
  const { simulation, owner, ally } = setup({ martial: idle });
  ally.hp = 1000;
  seed(owner, shelterScript, 3);
  force(simulation, owner, awakeningInscription);
  assert.equal(ally.resources[mendingInscription.name].stacks, 1);
  ally.power = 900;
  simulation.advance(4);
  near(ally.hp, 1061);
  owner.hp = 500;
  simulation.advance(4);
  near(owner.hp, 561);
  assert.equal(ally.resources[mendingInscription.name].stacks, 1);
});

it('periodic rupture spells reacquire living enemies and continue after their writer dies', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: idle }, { martial: strike });
  ally.nextAction = 100;
  seed(owner, ruptureScript, 4);
  force(simulation, owner, shatterScripture);
  assert.equal(ally.resources[ruptureInscription.name].stacks, 1);
  owner.hp = 0;
  enemies[0].hp = 0;
  simulation.advance(4);
  assert(enemies[1].hp < enemies[1].maxhp);
  assert.equal(ally.resources[ruptureInscription.name].stacks, 1);
  const damage = ally.statistics.damage;
  ally.hp = 0;
  simulation.advance(5);
  near(ally.statistics.damage, damage);
});

it('uses Gold Ink even when every equipped Special only places buffs', () => {
  const { simulation, owner, ally } = setup(
    { martial: guidingStroke, special: martialEdict },
    { martial: guidingStroke, special: martialEdict },
  );
  simulation.advance(30);
  assert((owner.statistics.artUses[martialEdict.name] ?? 0) > 0);
  assert((ally.statistics.artUses[martialEdict.name] ?? 0) > 0);
  assert(owner.statistics.resourcesSpent >= 4);
  assert(ally.statistics.resourcesSpent >= 4);
  assert(ally.resources[empowermentInscription.name].stacks > 1);
  assert(simulation.state.visuals.some(event => event.kind === 'amplify'));
  assert(owner.resources[empowermentScript.name].stacks <= 4);
  assert(ally.resources[empowermentScript.name].stacks <= 4);
});

it('periodically empowers the inscribed allys attacks without requiring a damaging Special', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: idle }, { martial: strike, special: releaseSanctuary },
  );
  ally.nextAction = 100;
  seed(owner, empowermentScript, 4);
  force(simulation, owner, martialEdict);
  assert.equal(ally.resources[empowermentInscription.name].stacks, 1);
  simulation.advance(4);
  let hp = enemies[0].hp;
  force(simulation, ally, strike);
  near(hp - enemies[0].hp, 140);
  hp = enemies[0].hp;
  force(simulation, ally, strike);
  near(hp - enemies[0].hp, 100);
  assert.equal(ally.resources[empowermentInscription.name].stacks, 1);
});

it('grants the bearers own Martial resource without copying the inscribers Ink', () => {
  const { simulation, owner, ally } = setup({ martial: idle }, { martial: reflectingTouch, special: echoedIntent });
  ally.nextAction = 100;
  seed(owner, empowermentScript, 5);
  force(simulation, owner, quickeningVerse);
  assert.equal(ally.resources[flourishingInscription.name].stacks, 1);
  for (let index = 0; index < 3; index++) force(simulation, ally, reflectingTouch);
  near(ally.resources[resonantPrism.name].stacks, 4);
  assert.equal(ally.resources[empowermentScript.name], undefined);
});

it('detonates a timed mark once without waiting for incoming hits', () => {
  const { simulation, owner, enemies } = setup({ martial: idle, special: reckoningBrand });
  seed(owner, foreboding, 4);
  simulation.advance(1);
  assert.equal(enemies[0].hp, enemies[0].maxhp);
  assert(enemies[0].statuses.some((status) => status.definition.name === reckoningBrand.name));
  simulation.advance(2.7);
  const after = enemies[0].hp;
  assert(after < enemies[0].maxhp);
  simulation.advance(4);
  assert.equal(enemies[0].hp, after);
  assert(!enemies[0].statuses.some((status) => status.definition.name === reckoningBrand.name));
});






it('makes visible ally copies that shatter after one damaging hit', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: idle, special: prismaticHost });
  seed(owner, facetEchoes, 4);
  simulation.advance(0.7);
  const copies = simulation.state.actors.filter(
    (actor) => actor.ownerId === owner.id && actor.hp > 0,
  );
  assert.equal(copies.length, 2);
  assert.deepEqual(copies[0].definition.image, ally.definition.image);
  assert.equal(copies[0].reflectionOf, ally.id);
  const hit: BattleArt = {
    ...strike,
    name: 'Tiny Mirror Hit',
    targetting: {
      target: 'enemy',
      creation: attackingReflection,
      range: 'far',
      count: 1,
      selection: { lowest: 'healthPercent' },
    },
    effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
  };
  force(simulation, enemies[0], hit);
  assert.equal(copies.filter((copy) => copy.hp > 0).length, 1);
  force(simulation, enemies[0], hit);
  assert.equal(copies.filter((copy) => copy.hp > 0).length, 0);
});

it('uses two-hit guardian copies to protect and build resources for the selected ally', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: idle, special: mirageShelter }, { martial: etchingStroke });
  ally.hp = 500;
  seed(owner, veilFolds, 1);
  simulation.advance(1.2);
  owner.nextAction = 1000;
  owner.cast = undefined;
  const copies = simulation.state.actors.filter(actor => actor.creation?.name === guardianReflection.name);
  assert.equal(copies.length, 2);
  const copy = simulation.state.actors.find(
    (actor) => actor.creation?.name === guardianReflection.name,
  );
  assert(copy);
  assert.deepEqual(copy.definition.image, ally.definition.image);
  const hit: BattleArt = {
    ...strike,
    name: 'Guarded Ally Hit',
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      condition: { kind: 'condition', condition: 'target.hp < target.maxhp * 0.5' },
    },
    effects: [{ kind: 'damage', amount: { value: 10, stat: undefined } }],
  };
  const resourceBefore = ally.resources[ruptureScript.name]?.stacks ?? 0;
  ally.nextAction = 100;
  ally.cast = undefined;
  force(simulation, enemies[0], hit);
  assert.equal(ally.hp, 495);
  force(simulation, enemies[0], hit);
  assert.equal(copy.hp, 0);
  assert.equal(ally.hp, 490);
  assert.equal(ally.resources[ruptureScript.name]?.stacks, resourceBefore + 2);
  force(simulation, enemies[0], hit);
  assert.equal(ally.hp, 485);
  force(simulation, enemies[0], hit);
  assert.equal(ally.hp, 480);
  assert(copies.every(reflection => reflection.hp === 0));
  assert.equal(ally.resources[ruptureScript.name]?.stacks, resourceBefore + 4);
  force(simulation, enemies[0], hit);
  assert.equal(ally.hp, 470);
  near(copies.reduce((total, reflection) => total + reflection.statistics.damageIntercepted, 0), 20);
});

it('copies an ally’s healing Martial at reduced Power', () => {
  const heal: BattleArt = {
    ...idle,
    name: 'Mirrored Test Heal',
    targetting: {
      target: 'selfOrAlly',
      range: 'far',
      count: 1,
      selection: { lowest: 'healthPercent' },
    },
    effects: [{ kind: 'heal', amount: { value: 1, stat: 'power' } }],
  };
  const { simulation, owner, ally } = setup(
    { martial: idle, special: prismaticHost },
    { martial: heal },
  );
  ally.hp = 500;
  seed(owner, facetEchoes, 4);
  simulation.advance(1);
  const copy = simulation.state.actors.find(
    (actor) => actor.creation?.name === attackingReflection.name,
  );
  assert(copy);
  assert.deepEqual(copy.definition.image, ally.definition.image);
  near(copy.power, ally.power * attackingReflection.stats.power.value);
  assert.equal(copy.definition.arts.martial.name, heal.name);
  assert((copy.statistics.artUses[heal.name] ?? 0) > 0);
  assert(copy.statistics.healing > 0);
});

for (const martial of battleArts.filter(
  (art) =>
    art.type === 'martial' &&
    ['enlightenment', 'fate', 'illusion'].includes(art.school) &&
    !creationArts.includes(art),
)) {
  for (const special of battleArts.filter(
    (art) =>
      art.type === 'special' &&
      art.school === martial.school &&
      getBattleArtResource(art) === getBattleArtResource(martial),
  )) {
    it(`${martial.name} can build and use ${special.name} without another Special`, () => {
      const companion: BattleArtLoadout = special === quickeningVerse
        ? { martial: reflectingTouch, special: echoedIntent }
        : { martial: strike };
      const { simulation, owner, ally, enemies } = setup({ martial, special }, companion);
      ally.hp = 400;
      enemies[0].hp = 2000;
      simulation.advance(25);
      assert((owner.statistics.artUses[special.name] ?? 0) > 0, special.name);
      assert(owner.statistics.resourcesSpent > 0, special.name);
      for (const actor of simulation.state.actors)
        for (const value of [actor.hp, actor.power, actor.barrier, actor.finisherQi])
          assert(Number.isFinite(value), actor.definition.name);
    });
  }
}


it('feeds the copied ally rather than the image or the illusionist', () => {
  const { simulation, owner, ally } = setup(
    { martial: idle, special: prismaticHost }, { martial: etchingStroke },
  );
  seed(owner, facetEchoes, 4);
  simulation.advance(0.7);
  ally.cast = undefined;
  ally.nextAction = 100;
  const before = ally.resources[ruptureScript.name]?.stacks ?? 0;
  const copies = simulation.state.actors.filter(actor => actor.creation?.name === attackingReflection.name);
  assert.equal(copies.length, 2);
  for (const copy of copies) copy.nextAction = 100;
  const copy = copies[0];
  force(simulation, copy, copy.definition.arts.martial);
  assert.equal(ally.resources[ruptureScript.name]?.stacks ?? 0, before);
  force(simulation, copy, copy.definition.arts.martial);
  assert.equal(ally.resources[ruptureScript.name]?.stacks, before + 1);
  assert.equal(copy.resources[ruptureScript.name]?.stacks ?? 0, 0);
  assert.equal(owner.resources[ruptureScript.name]?.stacks ?? 0, 0);
});

it('returns mirrored Fate resources to the original caster', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: idle, special: prismaticHost }, { martial: omenNeedle },
  );
  seed(owner, facetEchoes, 4);
  simulation.advance(0.7);
  ally.cast = undefined;
  ally.nextAction = 100;
  const copy = simulation.state.actors.find(actor => actor.creation?.name === attackingReflection.name);
  assert(copy);
  const before = ally.resources[foreboding.name]?.stacks ?? 0;
  force(simulation, copy, copy.definition.arts.martial);
  force(simulation, copy, copy.definition.arts.martial);
  assert.equal(ally.resources[foreboding.name]?.stacks ?? 0, before + 1);
  assert(enemies.every(enemy => !enemy.resources[foreboding.name]?.stacks));
  assert.equal(copy.resources[foreboding.name]?.stacks ?? 0, 0);
  assert((ally.resources[foreboding.name]?.sources?.[ally.id]?.stacks ?? 0) > 0);
});

it('credits each shattered image to its own original and distributes copies among random allies', () => {
  const { simulation, owner } = setup({ martial: idle }, { martial: etchingStroke }, 2);
  for (const actor of simulation.state.actors) actor.nextAction = 100;
  const originals = new Set<number>();
  for (let i = 0; i < 12; i++) {
    seed(owner, facetEchoes, 4);
    force(simulation, owner, prismaticHost);
    const copies = simulation.state.actors.filter(actor => actor.hp > 0 && actor.ownerId === owner.id);
    assert.equal(copies.length, 2);
    const expected = new Map<number, number>();
    for (const copy of copies) {
      assert.notEqual(copy.reflectionOf, owner.id);
      assert(copy.reflectionOf !== undefined);
      const originalId = copy.reflectionOf;
      originals.add(originalId);
      const original = simulation.state.actors.find(actor => actor.id === originalId);
      assert(original);
      expected.set(originalId, (expected.get(originalId) ?? original.resources[ruptureScript.name]?.stacks ?? 0) + 2);
      copy.nextAction = 100;
    }
    seed(owner, facetEchoes, 3);
    force(simulation, owner, shatteringChorus);
    assert(copies.every(copy => copy.hp === 0));
    for (const [id, count] of expected)
      assert.equal(simulation.state.actors.find(actor => actor.id === id)?.resources[ruptureScript.name]?.stacks, count);
  }
  assert(originals.size > 1);
  assert.equal(owner.resources[ruptureScript.name]?.stacks ?? 0, 0);
});

it('cleanses several allies and gives each one evasive layer that builds a resource', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: idle, special: layeredRefuge }, { martial: etchingStroke }, 2,
  );
  const allies = simulation.state.actors.filter(actor => actor.side === owner.side && actor.id !== owner.id);
  for (const friend of allies) {
    friend.nextAction = 100;
    seed(friend, misfortune, 2);
    const resource = friend.resources[misfortune.name];
    resource.sources = { [enemies[0].id]: { stacks: 2, context: {
      caster: enemies[0].id, origin: enemies[0].id, target: friend.id, art: omenNeedle,
      release: 1, random: 0, consumed: 0, values: {}, event: {}, excludedCharge: [], visited: [],
    } } };
  }
  ally.hp = 500;
  seed(owner, veilFolds, 6);
  simulation.advance(0.7);
  for (const friend of allies) {
    assert.equal(friend.resources[misfortune.name]?.stacks ?? 0, 0);
    assert(friend.modifiers.some(modifier => modifier.kind === 'dodge' && modifier.hits === 1));
  }
  assert(!owner.modifiers.some(modifier => modifier.kind === 'dodge'));
  const before = ally.resources[ruptureScript.name]?.stacks ?? 0;
  const hit: BattleArt = {
    ...strike, targetting: { target: 'enemy', range: 'far', count: 1,
      condition: { kind: 'condition', condition: 'target.hp < target.maxhp * 0.5' } },
  };
  force(simulation, enemies[0], hit);
  assert.equal(ally.hp, 500);
  assert.equal(ally.resources[ruptureScript.name]?.stacks, before + 1);
  force(simulation, enemies[0], hit);
  assert.equal(ally.hp, 400);
  assert.equal(ally.resources[ruptureScript.name]?.stacks, before + 1);
});

it('accelerates an ally resource on Martial attacks without repeating damage', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: idle, special: resonantDouble }, { martial: etchingStroke },
  );
  seed(owner, resonantPrism, 3);
  simulation.advance(0.7);
  const before = ally.resources[ruptureScript.name]?.stacks ?? 0;
  const damageBefore = enemies.reduce((sum, enemy) => sum + enemy.hp, 0);
  const damageBoost = simulation.getStatBonuses(ally.id)?.damageBoost ?? 0;
  force(simulation, ally, etchingStroke);
  assert.equal(ally.resources[ruptureScript.name]?.stacks, before + 2);
  const attack = etchingStroke.effects.find(effect => effect.kind === 'damage');
  assert(attack?.kind === 'damage');
  near(damageBefore - enemies.reduce((sum, enemy) => sum + enemy.hp, 0),
    Math.floor(ally.power * attack.amount.value) * (1 + damageBoost / 100));
});

it('copies a summoning Martial without allowing recursive image summons', () => {
  const { simulation, owner, ally } = setup(
    { martial: idle, special: prismaticHost }, { martial: mirrorShard },
  );
  seed(owner, facetEchoes, 4);
  simulation.advance(0.7);
  ally.cast = undefined;
  ally.nextAction = 100;
  const image = simulation.state.actors.find(actor => actor.ownerId === owner.id && actor.creation?.name === attackingReflection.name);
  assert(image);
  assert.equal(image.definition.arts.martial.name, mirrorShard.name);
  const copiesBefore = simulation.state.actors.filter(actor => actor.creation?.reflection).length;
  const before = ally.resources[facetEchoes.name]?.stacks ?? 0;
  force(simulation, image, image.definition.arts.martial);
  force(simulation, image, image.definition.arts.martial);
  assert.equal(ally.resources[facetEchoes.name]?.stacks, before + 1);
  assert.equal(image.resources[facetEchoes.name]?.stacks ?? 0, 0);
  assert.equal(simulation.state.actors.filter(actor => actor.creation?.reflection).length, copiesBefore);
});

it('preserves the original link and partial attack counter when resuming a battle', () => {
  const { simulation, owner, ally } = setup(
    { martial: idle, special: prismaticHost }, { martial: etchingStroke },
  );
  seed(owner, facetEchoes, 4);
  simulation.advance(0.7);
  for (const actor of simulation.state.actors) {
    actor.cast = undefined;
    actor.nextAction = 100;
  }
  const copy = simulation.state.actors.find(actor => actor.creation?.name === attackingReflection.name);
  assert(copy);
  const before = ally.resources[ruptureScript.name]?.stacks ?? 0;
  force(simulation, copy, copy.definition.arts.martial);
  const resumed = new BattleSimulation(simulation.catalogue, simulation.snapshot());
  const resumedCopy = resumed.state.actors.find(actor => actor.id === copy.id);
  const resumedAlly = resumed.state.actors.find(actor => actor.id === ally.id);
  assert(resumedCopy && resumedAlly);
  assert.equal(resumedCopy.reflectionOf, ally.id);
  force(resumed, resumedCopy, resumedCopy.definition.arts.martial);
  assert.equal(resumedAlly.resources[ruptureScript.name]?.stacks, before + 1);
});

it('dismisses reflections when their original ally dies', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: idle, special: prismaticHost }, { martial: etchingStroke },
  );
  seed(owner, facetEchoes, 4);
  simulation.advance(0.7);
  const copy = simulation.state.actors.find(actor => actor.creation?.name === attackingReflection.name);
  assert(copy?.hp);
  ally.hp = 1;
  force(simulation, enemies[0], {
    ...strike, targetting: { target: 'enemy', range: 'far', count: 1,
      condition: { kind: 'condition', condition: 'target.hp < 2' } },
  });
  assert.equal(ally.hp, 0);
  assert.equal(copy.hp, 0);
});


it('Veiled Needle attacks while protecting an ally and rewarding the next hit once', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: { ...veiledNeedle, cooldown: 100 } }, { martial: etchingStroke },
  );
  simulation.advance(0.4);
  assert(enemies[0].hp < enemies[0].maxhp);
  assert.equal(owner.resources[veilFolds.name]?.stacks, 1);
  assert(ally.statuses.some(status => status.definition.name === veiledResolve.name));
  ally.nextAction = 100;
  ally.cast = undefined;
  const before = ally.resources[ruptureScript.name]?.stacks ?? 0;
  ally.hp = 500;
  const hit: BattleArt = { ...strike, targetting: { target: 'enemy', range: 'far', count: 1,
    condition: { kind: 'condition', condition: 'target.hp < target.maxhp * 0.5' } } };
  force(simulation, enemies[0], hit);
  near(ally.hp, 405.03);
  assert.equal(ally.resources[ruptureScript.name]?.stacks, before + 1);
  assert(!ally.statuses.some(status => status.definition.name === veiledResolve.name));
  force(simulation, enemies[0], hit);
  near(ally.hp, 305.03);
  assert.equal(ally.resources[ruptureScript.name]?.stacks, before + 1);
});

it('Echoed Intent rebates only two actual Special payments, not Martial attacks', () => {
  const { simulation, owner, ally } = setup(
    { martial: idle, special: echoedIntent },
    { martial: etchingStroke, special: { ...executionPassage, castTime: 0 } },
  );
  ally.nextAction = 100;
  seed(owner, resonantPrism, 5);
  simulation.advance(0.7);
  assert(ally.statuses.some(status => status.definition.name === echoedIntentBuff.name));
  // Ordinary Martial attacks do not consume either rebate.
  force(simulation, ally, etchingStroke);
  assert.equal(ally.statuses.find(status => status.definition.name === echoedIntentBuff.name)?.variables.echoes, 2);
  ally.definition = { ...ally.definition, arts: {
    martial: { ...etchingStroke, cooldown: 100 }, special: { ...executionPassage, castTime: 0 },
  } };
  for (let i = 0; i < 3; i++) {
    seed(ally, ruptureScript, 3);
    ally.nextAction = simulation.time;
    ally.cast = undefined;
    simulation.advance(0.05);
    near(ally.resources[ruptureScript.name]?.stacks ?? 0, i < 2 ? 1 : 0);
  }
  assert(!ally.statuses.some(status => status.definition.name === echoedIntentBuff.name));
  assert.equal(ally.statistics.artUses[executionPassage.name], 3);
});

it('Echoed Intent rebates Fate resources on their caster and expires without a Special', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: idle, special: echoedIntent }, { martial: omenNeedle, special: reckoningBrand },
  );
  ally.nextAction = 100;
  seed(owner, resonantPrism, 5);
  simulation.advance(0.7);
  owner.nextAction = 1000;
  owner.cast = undefined;
  seed(ally, foreboding, 3);
  ally.nextAction = simulation.time;
  simulation.advance(0.6);
  near(ally.resources[foreboding.name]?.stacks ?? 0, 1);
  assert(enemies.every(enemy => !enemy.resources[foreboding.name]?.stacks));
  ally.cast = undefined;
  ally.nextAction = 100;
  simulation.advance(8);
  assert(!ally.statuses.some(status => status.definition.name === echoedIntentBuff.name));
});


it('pauses a paid Special during a stun and refunds only after its eventual release', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: idle, special: echoedIntent },
    { martial: etchingStroke, special: { ...executionPassage, castTime: 1 } },
  );
  ally.nextAction = 100;
  seed(owner, resonantPrism, 5);
  simulation.advance(0.7);
  ally.hp = 500;
  seed(ally, ruptureScript, 3);
  ally.nextAction = simulation.time;
  simulation.advance(0.05);
  assert.equal(ally.cast?.context.art.name, executionPassage.name);
  near(ally.resources[ruptureScript.name]?.stacks ?? 0, 0);
  force(simulation, enemies[0], {
    ...strike, targetting: { target: 'enemy', range: 'far', count: 1,
      condition: { kind: 'condition', condition: 'target.hp < target.maxhp * 0.5' } },
    effects: [{ kind: 'stun', duration: { value: 1, stat: undefined } }],
  });
  assert(ally.cast?.context.art.name === executionPassage.name);
  assert(ally.stunUntil > simulation.time);
  assert.equal(ally.statistics.artUses[executionPassage.name] ?? 0, 0);
  near(ally.resources[ruptureScript.name]?.stacks ?? 0, 0);
  assert.equal(ally.statuses.find(status => status.definition.name === echoedIntentBuff.name)?.variables.echoes, 2);
  owner.nextAction = 1000;
  owner.cast = undefined;
  simulation.advance(2.1);
  assert.equal(ally.statistics.artUses[executionPassage.name], 1);
  near(ally.resources[ruptureScript.name]?.stacks ?? 0, 1);
  assert.equal(ally.statuses.find(status => status.definition.name === echoedIntentBuff.name)?.variables.echoes, 1);
});


it('waits before replacing a destroyed Martial image instead of continuously blocking attacks', () => {
  const { simulation, owner, enemies } = setup({ martial: mirrorShard }, { martial: etchingStroke });
  simulation.advance(0.4);
  const image = simulation.state.actors.find(actor => actor.ownerId === owner.id && actor.creation?.reflection);
  assert(image);
  const hit: BattleArt = {
    ...strike, targetting: { target: 'enemy', creation: attackingReflection, range: 'far', count: 1 },
    effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
  };
  force(simulation, enemies[0], hit);
  assert.equal(image.hp, 0);
  simulation.advance(3.4);
  assert(!simulation.state.actors.some(actor => actor.ownerId === owner.id && actor.hp > 0));
  simulation.advance(2);
  assert(simulation.state.actors.some(actor => actor.ownerId === owner.id && actor.hp > 0));
});

it('can build two hosts but does not pay for another when its images fill the limit', () => {
  const { simulation, owner } = setup({ martial: idle, special: prismaticHost }, { martial: etchingStroke });
  seed(owner, facetEchoes, 4);
  simulation.advance(0.7);
  assert.equal(simulation.state.actors.filter(actor => actor.ownerId === owner.id && actor.hp > 0).length, 2);
  owner.nextAction = simulation.time;
  seed(owner, facetEchoes, 8);
  simulation.advance(0.7);
  assert.equal(simulation.state.actors.filter(actor => actor.ownerId === owner.id && actor.hp > 0).length, 4);
  const uses = owner.statistics.artUses[prismaticHost.name];
  const unspent = owner.resources[facetEchoes.name].stacks;
  simulation.advance(1.5);
  assert.equal(owner.statistics.artUses[prismaticHost.name], uses);
  assert.equal(owner.resources[facetEchoes.name].stacks, unspent);
  assert.equal(simulation.state.actors.filter(actor => actor.ownerId === owner.id && actor.hp > 0).length, 4);
});

it('cannot use a fragile guardian to nullify a heavy attack', () => {
  const { simulation, owner, ally, enemies } = setup(
    { martial: idle, special: mirageShelter }, { martial: etchingStroke },
  );
  ally.hp = 500;
  seed(owner, veilFolds, 4);
  simulation.advance(1.2);
  const guardian = simulation.state.actors.find(actor => actor.creation?.name === guardianReflection.name);
  assert(guardian);
  const capacity = guardian.hp;
  const hit: BattleArt = {
    ...strike, targetting: { target: 'enemy', range: 'far', count: 1,
      condition: { kind: 'condition', condition: 'target.hp > 100 && target.hp < target.maxhp * 0.5' } },
    effects: [{ kind: 'damage', amount: { value: 300, stat: undefined } }],
  };
  force(simulation, enemies[0], hit);
  near(500 - ally.hp, 300 - capacity);
  near(guardian.statistics.damageIntercepted, capacity);
  assert.equal(guardian.hp, 0);
});




it('Reckoning Brand accumulates incoming damage and pays it out after its short countdown', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: idle, special: reckoningBrand });
  seed(owner, foreboding, 3);
  simulation.advance(0.7);
  const before = enemies[0].hp;
  force(simulation, ally, strike);
  force(simulation, ally, strike);
  simulation.advance(2);
  const [base, bonus] = reckoningBrandStatus.intervalEffects?.[0].effects ?? [];
  assert(base?.kind === 'damage' && bonus?.kind === 'damage');
  near(before - enemies[0].hp, 200 + Math.floor(base.amount.value * owner.power) + Math.floor(200 * bonus.amount.value));
  assert.equal(owner.statistics.artUses[reckoningBrand.name], 1);
});

it('Reckoning Brand limits its stored bonus without feeding its own detonation back into the mark', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: idle, special: reckoningBrand });
  seed(owner, foreboding, 3);
  simulation.advance(0.7);
  const before = enemies[0].hp;
  force(simulation, ally, { ...strike, effects: [{ kind: 'damage', amount: { value: 2000, stat: undefined } }] });
  simulation.advance(2);
  const [base, bonus] = reckoningBrandStatus.intervalEffects?.[0].effects ?? [];
  assert(base?.kind === 'damage' && bonus?.kind === 'damage' && bonus.amount.max);
  near(before - enemies[0].hp, 2000 + Math.floor(base.amount.value * owner.power) + Math.floor(bonus.amount.max.value * owner.power));
  const after = enemies[0].hp;
  simulation.advance(3);
  near(enemies[0].hp, after);
});





it('recovers the saved curse targeting mismatch without mutating the replay input', () => {
  const broken: BattleArt = {
    ...reckoningBrand,
    effects: reckoningBrand.effects.map(effect => effect.kind === 'createBuff'
      ? { ...effect, targetting: 'enemies', linked: true } : effect),
  };
  const { simulation } = setup({ martial: omenNeedle, special: broken });
  const initial = createBattleStart(simulation.catalogue, simulation.state.encounter,
    simulation.state.roster, simulation.state.formation, 42);
  const replay = replayBattle(simulation.catalogue, initial);
  const enemy = replay.state.actors.find(actor => actor.side === 'enemy');
  assert(enemy);
  seed(replay.state.actors[0], foreboding, 3);
  replay.advance(2);
  assert((replay.state.actors[0].statistics.artUses[reckoningBrand.name] ?? 0) > 0);
  assert(enemy.statuses.some(status => status.definition.name === reckoningBrand.name));
  assert.equal(initial.roster[0].unit.arts.special?.effects[0].targetting, 'enemies');
});

it('preserves valid captured techniques when the catalogue changes', () => {
  const captured: BattleArt = {
    ...reckoningBrand, castTime: 0.8,
    effects: [{ kind: 'damage', amount: { value: 123, stat: undefined } }],
  };
  const { simulation } = setup({ martial: omenNeedle, special: captured });
  const initial = createBattleStart(simulation.catalogue, simulation.state.encounter,
    simulation.state.roster, simulation.state.formation, 42);
  const replay = replayBattle(simulation.catalogue, initial);
  assert.deepEqual(replay.state.actors[0].definition.arts.special, captured);
});
