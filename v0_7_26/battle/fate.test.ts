import assert from 'node:assert/strict';
import { it } from 'vitest';
import { BattleSimulation } from './simulation';
import { battleArtMap } from '../data/battleArts/battleArts';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { omenNeedle } from '../data/battleArts/fate/doom/omenNeedle';
import { foreboding } from '../data/battleArts/fate/doom/foreboding';
import { reckoningBrand } from '../data/battleArts/fate/doom/reckoningBrand';
import { tormentingOmen, tormentingOmenStatus } from '../data/battleArts/fate/doom/tormentingOmen';
import { fateStitch } from '../data/battleArts/fate/substitution/fateStitch';
import { fateThreads } from '../data/battleArts/fate/substitution/fateThreads';
import { scapegoat } from '../data/battleArts/fate/substitution/scapegoat';
import { borrowedLife } from '../data/battleArts/fate/substitution/borrowedLife';
import { hexNeedle } from '../data/battleArts/fate/affliction/hexNeedle';
import { malice } from '../data/battleArts/fate/affliction/malice';
import { misfortune, direMisfortune } from '../data/battleArts/fate/affliction/misfortune';
import { spreadingMisfortune } from '../data/battleArts/fate/affliction/spreadingMisfortune';
import { direOmen } from '../data/battleArts/fate/affliction/direOmen';
import { createBattleStart, replayBattle } from './replay';
import { getBattleRoster } from './roster';
import type { BattleArt, BattleBuff } from '../types/battleArt';
import type { BattleArtLoadout, BattleRosterUnit, BattleUnitDefinition } from '../types/battle';
import type { BattleActor } from '../types/battleSimulation';

const idle: BattleArt = {
  name: 'Fate Test Idle',
  icon: '',
  school: 'none',
  type: 'martial',
  role: 'protector',
  targetting: { target: 'self' },
  castTime: 0,
  cooldown: 1000,
  effects: [],
};
const strike: BattleArt = {
  ...idle,
  name: 'Fate Test Strike',
  targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
  effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
};
function setup(arts: BattleArtLoadout = { martial: idle }) {
  const stats = { maxhp: 2000, maxbarrier: 600, power: 100, speed: 0 };
  const unit: BattleUnitDefinition = {
    name: 'Fate Test',
    image: {},
    realm: 'qiCondensation',
    primarySchool: 'fate',
    stats,
    arts,
  };
  const roster: BattleRosterUnit[] = [
    unit,
    { ...unit, arts: { martial: idle } },
    { ...unit, arts: { martial: idle } },
  ].map((entry, index) => ({
    id: String(index),
    source: 'sectMember',
    sourceId: String(index),
    unit: entry,
    availability: 'available',
    unlockedSlots: ['martial', 'special'],
    knownArts: Object.values(entry.arts).map((art) => art.name),
  }));
  const simulation = BattleSimulation.create(
    {
      arts: battleArtMap,
      buffs: battleBuffMap,
      enemies: { idle: { ...unit, stats: { ...stats, maxhp: 10000 }, arts: { martial: idle } } },
    },
    {
      name: 'Fate Test',
      description: '',
      background: '',
      width: 22,
      depth: 12,
      capacity: 3,
      deploymentArea: { x: 0, y: 0, width: 6, depth: 12 },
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
        { rosterUnitId: '2', position: { x: 2, y: 6 } },
      ],
    },
    42,
  );
  const [owner, ally] = simulation.state.actors;
  for (const actor of simulation.state.actors) actor.nextAction = 1000;
  const enemies = simulation.state.actors.filter((actor) => actor.side !== owner.side);
  return { simulation, owner, ally, enemies };
}
function seed(actor: BattleActor, buff: BattleBuff, stacks: number) {
  actor.resources[buff.name] = { stacks };
}
function force(simulation: BattleSimulation, actor: BattleActor, art: BattleArt) {
  const definition = actor.definition;
  actor.definition = { ...definition, arts: { martial: { ...art, castTime: 0 } } };
  actor.nextAction = simulation.time;
  actor.cast = undefined;
  actor.cooldowns[art.name] = 0;
  simulation.advance(0.05);
  actor.definition = definition;
  actor.nextAction = 1000;
}
function near(actual: number, expected: number) {
  assert(Math.abs(actual - expected) < 0.00001, `${actual} should equal ${expected}`);
}

it('each Fate martial attacks and builds only its own caster-held resource', () => {
  const paths: [BattleArt, BattleBuff][] = [
    [omenNeedle, foreboding],
    [fateStitch, fateThreads],
    [hexNeedle, malice],
  ];
  for (const [martial, resource] of paths) {
    const { simulation, owner, enemies } = setup({ martial });
    force(simulation, owner, martial);
    assert(enemies[0].hp < enemies[0].maxhp);
    assert.equal(owner.resources[resource.name]?.stacks, 1);
    assert(enemies.every((enemy) => !enemy.resources[resource.name]?.stacks));
  }
});

it('spending Foreboding leaves existing curses active and records indirect damage too', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: omenNeedle });
  seed(owner, foreboding, 3);
  force(simulation, owner, reckoningBrand);
  assert.equal(owner.resources[foreboding.name].stacks, 0);
  const mark = enemies[0].statuses.find((status) => status.definition.name === reckoningBrand.name);
  assert(mark);
  const periodic: BattleBuff = {
    name: 'Fate Test Periodic',
    icon: '',
    canStack: false,
    targetting: { target: 'self' },
    intervalEffects: [{ interval: 0.1, once: true, effects: strike.effects }],
  };
  force(simulation, ally, {
    ...strike,
    effects: [{ kind: 'createBuff', buff: periodic, amount: { value: 1, stat: undefined } }],
  });
  simulation.advance(0.2);
  assert.equal(mark.variables.damage, 100);
  seed(owner, foreboding, 4);
  force(simulation, owner, tormentingOmen);
  assert(enemies[0].statuses.includes(mark));
  owner.hp = 0;
  owner.defeated = true;
  const before = enemies[0].hp;
  simulation.advance(2);
  assert(enemies[0].hp < before);
  assert(!enemies[0].statuses.includes(mark));
});

it('Tormenting Omen pays out each second and never charges the same outgoing hit twice', () => {
  const { simulation, owner, enemies } = setup({ martial: omenNeedle });
  seed(owner, foreboding, 4);
  force(simulation, owner, tormentingOmen);
  force(simulation, enemies[0], strike);
  near(owner.maxhp - owner.hp, 100);
  const before = enemies[0].hp;
  const [base, bonus] = tormentingOmenStatus.intervalEffects?.[0].effects ?? [];
  assert(base?.kind === 'damage' && bonus?.kind === 'damage' && bonus.amount.max);
  const tick = Math.floor(base.amount.value * owner.power);
  const recorded = Math.floor(Math.min(100 * bonus.amount.value, bonus.amount.max.value * owner.power));
  simulation.advance(1);
  near(before - enemies[0].hp, tick + recorded);
  simulation.advance(1);
  near(before - enemies[0].hp, 2 * tick + recorded);
  simulation.advance(2.1);
  near(before - enemies[0].hp, 4 * tick + recorded);
  assert(!enemies[0].statuses.some((status) => status.definition.name === tormentingOmen.name));
});

it('Fate Stitch redirects real incoming damage onto the attacked enemy with correct credit', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: fateStitch });
  ally.hp = 500;
  force(simulation, owner, fateStitch);
  const before = enemies[0].hp;
  const hit: BattleArt = {
    ...strike,
    targetting: { target: 'enemy', range: 'far', count: 1, selection: { lowest: 'healthPercent' } },
  };
  force(simulation, enemies[1], hit);
  const redirected = before - enemies[0].hp;
  assert(redirected > 0);
  near(500 - ally.hp + redirected, 100);
  near(owner.statistics.damageIntercepted, redirected);
  assert(owner.statistics.damage >= redirected);
  assert.equal(owner.resources[fateThreads.name]?.stacks, 1);
});

it('Scapegoat replaces a weaker link and respects its damage budget', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: fateStitch });
  ally.hp = 1000;
  force(simulation, owner, fateStitch);
  const weak = ally.modifiers.find((modifier) => modifier.kind === 'intercept');
  assert(weak?.kind === 'intercept');
  seed(owner, fateThreads, 4);
  force(simulation, owner, scapegoat);
  const strong = ally.modifiers.find(
    (modifier) => modifier.kind === 'intercept' && modifier.context.art.name === scapegoat.name,
  );
  assert(strong?.kind === 'intercept' && strong.budget !== undefined);
  assert(strong.percent > weak.percent);
  const budget = strong.budget;
  const donor = enemies.find((enemy) => enemy.id === strong.interceptor);
  assert(donor);
  const before = donor.hp;
  const hit: BattleArt = {
    ...strike,
    targetting: { target: 'enemy', range: 'far', count: 1, selection: { lowest: 'healthPercent' } },
    effects: [{ kind: 'damage', amount: { value: 1000, stat: undefined } }],
  };
  force(simulation, enemies[0], hit);
  near(1000 - ally.hp + before - donor.hp, 1000);
  near(before - donor.hp, budget);
  simulation.advance(5.1);
  assert(!ally.modifiers.some((modifier) => modifier.kind === 'intercept'));
});

it('redirects enemy area damage without carrying the enemy art target groups into the Fate art', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: fateStitch });
  ally.hp = 500;
  force(simulation, owner, fateStitch);
  const before = enemies[0].hp;
  const cleave: BattleArt = {
    ...strike,
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: 'closest',
      named: {
        nearbyEnemies: { target: 'enemy', type: 'circle', center: 'target', range: 'close' },
      },
    },
    effects: [
      { kind: 'damage', targetting: 'nearbyEnemies', amount: { value: 100, stat: undefined } },
    ],
  };
  force(simulation, enemies[1], cleave);
  const redirected = before - enemies[0].hp;
  assert(redirected > 0);
  near(500 - ally.hp + redirected, 100);
});

it('Borrowed Life conserves Health, leaves Barrier alone, and stops at equal percentages', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: fateStitch });
  owner.base.power = 1000;
  owner.power = 1000;
  for (const enemy of enemies) {
    enemy.base.maxhp = 1000;
    enemy.maxhp = 1000;
    enemy.hp = 100;
  }
  enemies[1].hp = 900;
  enemies[1].barrier = 500;
  ally.hp = 200;
  ally.barrier = 200;
  const before = enemies[1].hp + ally.hp;
  seed(owner, fateThreads, 5);
  force(simulation, owner, borrowedLife);
  near(enemies[1].hp + ally.hp, before);
  near(enemies[1].hp / enemies[1].maxhp, ally.hp / ally.maxhp);
  near(enemies[1].barrier, 500);
  near(ally.barrier, 200);
  assert.equal(owner.resources[fateThreads.name].stacks, 0);
});

it('Borrowed Life uses its Power budget and refuses a harmful or unnecessary pairing', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: fateStitch });
  ally.hp = 500;
  seed(owner, fateThreads, 5);
  force(simulation, owner, borrowedLife);
  const effect = borrowedLife.effects[0];
  assert(effect.kind === 'transferHealth');
  const budget = effect.amount.value * owner.power;
  near(ally.hp - 500, budget);
  near(enemies[0].maxhp - enemies[0].hp, budget);
  for (const enemy of enemies) enemy.hp = 10;
  seed(owner, fateThreads, 5);
  force(simulation, owner, borrowedLife);
  assert.equal(owner.resources[fateThreads.name].stacks, 5);
  near(ally.hp, 500 + budget);
});

it('Misfortune applies both penalties in one debuff and loses stacks without refreshing its decay timer', () => {
  const { simulation, owner, enemies } = setup({ martial: hexNeedle });
  force(simulation, owner, hexNeedle);
  const penalties = simulation.getStatBonuses(enemies[0].id);
  assert(penalties && penalties.weakness > 0);
  near(penalties.weakness, penalties.vulnerability);
  simulation.advance(2.7);
  force(simulation, owner, hexNeedle);
  assert.equal(enemies[0].resources[misfortune.name].stacks, 2);
  simulation.advance(0.4);
  assert.equal(enemies[0].resources[misfortune.name].stacks, 1);
  simulation.advance(3);
  assert.equal(enemies[0].resources[misfortune.name].stacks, 0);
});

it('Spreading Misfortune copies both variants without consuming or multiplying existing stacks', () => {
  const { simulation, owner, enemies } = setup({ martial: hexNeedle });
  seed(enemies[0], misfortune, 6);
  seed(enemies[0], direMisfortune, 4);
  seed(enemies[1], misfortune, 2);
  seed(owner, malice, 4);
  force(simulation, owner, spreadingMisfortune);
  assert.equal(enemies[0].resources[misfortune.name].stacks, 6);
  assert.equal(enemies[0].resources[direMisfortune.name].stacks, 4);
  assert.equal(enemies[1].resources[misfortune.name].stacks, 6);
  assert.equal(enemies[1].resources[direMisfortune.name].stacks, 4);
  assert(!enemies[2].resources[misfortune.name]?.stacks);
  seed(owner, malice, 4);
  force(simulation, owner, spreadingMisfortune);
  assert.equal(owner.resources[malice.name].stacks, 4);
});

it('Dire Omen adds a stronger curse without spending the original Misfortune', () => {
  const { simulation, owner, enemies } = setup({ martial: hexNeedle });
  seed(enemies[0], misfortune, 3);
  const regular = simulation.getStatBonuses(enemies[0].id)?.weakness ?? 0;
  seed(owner, malice, 5);
  force(simulation, owner, direOmen);
  assert.equal(enemies[0].resources[misfortune.name].stacks, 3);
  assert.equal(enemies[0].resources[direMisfortune.name].stacks, 6);
  const penalties = simulation.getStatBonuses(enemies[0].id);
  assert(penalties && regular > 0);
  near(penalties.weakness, penalties.vulnerability);
  assert((penalties.weakness - regular) / 6 > regular / 3);
  simulation.advance(3.1);
  assert.equal(enemies[0].resources[direMisfortune.name].stacks, 5);
});

it('Dire Omen skips capped enemies instead of spending Malice on a full curse', () => {
  const { simulation, owner, enemies } = setup({ martial: hexNeedle });
  for (const enemy of enemies) seed(enemy, direMisfortune, 6);
  seed(owner, malice, 5);
  force(simulation, owner, direOmen);
  assert.equal(owner.resources[malice.name].stacks, 5);
  enemies[1].resources[direMisfortune.name].stacks = 0;
  force(simulation, owner, direOmen);
  assert.equal(owner.resources[malice.name].stacks, 4);
  assert.equal(enemies[1].resources[direMisfortune.name].stacks, 6);
});

it('migrates retired Fate definitions and preserves saved deployment identifiers', () => {
  const legacy: BattleArt = {
    ...omenNeedle,
    effects: [
      {
        kind: 'createBuff',
        buff: { ...foreboding, name: 'Foretold Debt' },
        amount: { value: 1, stat: undefined },
      },
    ],
  };
  const { simulation } = setup({
    martial: legacy,
    special: { ...tormentingOmen, name: 'Counted Sentence' },
  });
  const initial = createBattleStart(
    simulation.catalogue,
    simulation.state.encounter,
    simulation.state.roster,
    simulation.state.formation,
    42,
  );
  const replay = replayBattle(simulation.catalogue, initial);
  assert.equal(replay.state.actors[0].definition.arts.martial.effects[1].targetting, 'self');
  assert.equal(replay.state.actors[0].definition.arts.special?.name, tormentingOmen.name);
  const roster = getBattleRoster({});
  const saved = roster.find((entry) => entry.id === 'battle-test-Tipping Scales-Misfortune Pact-0');
  assert.equal(saved?.unit.arts.martial.name, fateStitch.name);
  assert.equal(saved?.unit.arts.special?.name, scapegoat.name);
});
