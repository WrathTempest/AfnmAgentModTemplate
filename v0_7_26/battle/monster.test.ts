import assert from 'node:assert/strict';
import { it } from 'vitest';
import { BattleSimulation } from './simulation';
import { battleArtMap } from '../data/battleArts/battleArts';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { monsterLoadouts } from '../data/battleArts/monster/monsterLoadouts';
import { rakingClaw } from '../data/battleArts/monster/rakingClaw';
import { barbSpit } from '../data/battleArts/monster/barbSpit';
import { piercingBarb } from '../data/battleArts/monster/piercingBarb';
import { venomBurst } from '../data/battleArts/monster/venomBurst';
import { feralDrive } from '../data/battleArts/monster/feralDrive/feralDrive';
import { quarryScent } from '../data/battleArts/monster/quarryScent/quarryScent';
import { stampedingRuin } from '../data/battleArts/monster/finisher/stampedingRuin';
import { huntingCry, huntingCryBuff, hunted } from '../data/battleArts/monster/finisher/huntingCry';
import type { BattleArt } from '../types/battleArt';
import type { BattleArtLoadout, BattleRosterUnit, BattleUnitDefinition } from '../types/battle';

const idle: BattleArt = {
  name: 'Monster Test Idle',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'protector',
  targetting: { target: 'self' },
  castTime: 0,
  cooldown: 100,
  effects: [],
};

function setup(arts: BattleArtLoadout, companion: BattleArtLoadout = { martial: idle }) {
  const stats = { maxhp: 2000, power: 100, maxbarrier: 600, speed: 0 };
  const unit: BattleUnitDefinition = {
    name: 'Monster Test Unit',
    image: {},
    realm: 'qiCondensation',
    primarySchool: 'none',
    stats,
    arts,
  };
  const roster: BattleRosterUnit[] = [unit, { ...unit, arts: companion }].map((entry, index) => ({
    id: String(index),
    source: 'sectMember',
    sourceId: String(index),
    unit: entry,
    availability: 'available',
    unlockedSlots: ['martial', 'special', 'utility', 'finisher', 'lifesaving'],
    knownArts: Object.values(entry.arts).map((art) => art.name),
  }));
  const simulation = BattleSimulation.create(
    {
      arts: battleArtMap,
      buffs: battleBuffMap,
      enemies: {
        idle: { ...unit, stats: { ...stats, maxhp: 10000 }, arts: { martial: idle } },
      },
    },
    {
      name: 'Monster Test',
      description: '',
      background: '',
      width: 22,
      depth: 12,
      deploymentArea: { x: 0, y: 0, width: 6, depth: 12 },
      capacity: 2,
      enemies: [
        { unit: 'idle', position: { x: 5, y: 6 } },
        { unit: 'idle', position: { x: 9, y: 6 } },
        { unit: 'idle', position: { x: 10, y: 9 } },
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
  return { simulation, owner, ally, enemies };
}

it('keeps banked monster resources through inactivity while limiting their passive benefit', () => {
  const { simulation, owner, ally, enemies } = setup({ martial: rakingClaw }, { martial: barbSpit });
  simulation.advance(12);
  const drive = owner.resources[feralDrive.name].stacks;
  const scent = enemies[0].resources[quarryScent.name].stacks;
  assert(drive > 10 && scent > 10);
  for (const actor of [owner, ally]) {
    actor.definition = { ...actor.definition, arts: { martial: idle } };
    actor.cast = undefined;
  }
  simulation.advance(12);
  assert.equal(owner.resources[feralDrive.name].stacks, drive);
  assert.equal(enemies[0].resources[quarryScent.name].stacks, scent);
  assert.equal(simulation.getStatBonuses(owner.id)?.actionSpeed, 20);
  assert.equal(simulation.getStatBonuses(enemies[0].id)?.vulnerability, 20);
});

it('lets barb hunters cooperate on scented prey and spend its pool without following unrelated resources', () => {
  const arts: BattleArtLoadout = {
    martial: { ...barbSpit, cooldown: 100 },
    special: piercingBarb,
  };
  const { simulation, owner, ally, enemies } = setup(arts, arts);
  enemies[0].resources['Solar Crown'] = { stacks: 100 };
  enemies[1].resources[quarryScent.name] = { stacks: 3 };
  simulation.advance(2);
  const uses =
    (owner.statistics.artUses[piercingBarb.name] ?? 0) +
    (ally.statistics.artUses[piercingBarb.name] ?? 0);
  assert.equal(uses, 1);
  assert.equal(enemies[1].resources[quarryScent.name].stacks, 1);
  assert.equal(enemies[0].resources['Solar Crown'].stacks, 100);
  assert.equal(enemies[0].hp, enemies[0].maxhp);
  assert.equal(enemies[2].hp, enemies[2].maxhp);
});

it('deals doubled Barrier damage with the piercing shot without consuming another enemy’s scent', () => {
  const { simulation, owner, enemies } = setup({ martial: idle, special: piercingBarb });
  enemies[0].resources[quarryScent.name] = { stacks: 1 };
  enemies[1].resources[quarryScent.name] = { stacks: 4 };
  enemies[1].barrier = 500;
  simulation.advance(0.7);
  assert.equal(owner.statistics.artUses[piercingBarb.name], 1);
  assert.equal(enemies[1].resources[quarryScent.name].stacks, 0);
  assert.equal(enemies[0].resources[quarryScent.name].stacks, 1);
  assert.equal(enemies[1].barrier, 348);
  assert.equal(enemies[1].hp, enemies[1].maxhp);
});

it('inflicts venom on the prey’s nearby allies and damages them on later ticks', () => {
  const { simulation, enemies } = setup({ martial: idle, special: venomBurst });
  enemies[1].resources[quarryScent.name] = { stacks: 5 };
  enemies[2].position = { x: 10, y: 7 };
  simulation.advance(0.7);
  const afterImpact = enemies.map((enemy) => enemy.hp);
  simulation.advance(1);
  assert.equal(enemies[1].resources[quarryScent.name].stacks, 0);
  assert.equal(enemies[0].hp, enemies[0].maxhp);
  for (const index of [1, 2]) {
    assert(afterImpact[index] < enemies[index].maxhp);
    assert(enemies[index].hp < afterImpact[index]);
  }
});

it('tramples enemies along the charge before landing and displacing the backline', () => {
  const { simulation, owner, enemies } = setup({ martial: idle, finisher: stampedingRuin });
  enemies[0].position = { x: 6, y: 6 };
  enemies[1].position = { x: 10, y: 6 };
  enemies[2].position = { x: 10, y: 7 };
  owner.finisherQi = 100;
  simulation.advance(0.9);
  assert(owner.position.x > 8);
  assert(enemies[0].hp < enemies[0].maxhp);
  assert(enemies[1].hp < enemies[0].hp);
  assert(enemies[2].hp < enemies[2].maxhp);
  assert(enemies[1].position.x > 10);
  assert.equal(owner.finisherQi, 0);
});

it('exposes scented prey and accelerates only the nearby pack without funding its own Finisher', () => {
  for (const close of [true, false]) {
    const { simulation, owner, ally, enemies } = setup({ martial: idle, finisher: huntingCry });
    if (!close) ally.position = { x: 1, y: 1 };
    enemies[1].resources[quarryScent.name] = { stacks: 2 };
    owner.finisherQi = 100;
    simulation.advance(0.9);
    assert.equal(owner.markedEnemy, enemies[1].id);
    assert(enemies[1].statuses.some((status) => status.definition.name === hunted.name));
    assert(!enemies[0].statuses.some((status) => status.definition.name === hunted.name));
    assert(owner.statuses.some((status) => status.definition.name === huntingCryBuff.name));
    assert.equal(
      ally.statuses.some((status) => status.definition.name === huntingCryBuff.name),
      close,
    );
    assert.equal(owner.finisherQi, 0);
  }
});

for (const [name, arts] of Object.entries(monsterLoadouts)) {
  it(`builds and spends its resource repeatedly with the ${name} loadout`, () => {
    const { simulation, owner } = setup(arts);
    simulation.advance(18);
    assert(arts.special);
    assert((owner.statistics.artUses[arts.special.name] ?? 0) > 1);
    assert(owner.statistics.resourcesBuilt > 0);
    assert(owner.statistics.resourcesSpent > 0);
  });
}
