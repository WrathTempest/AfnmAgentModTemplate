import { expect, it } from 'vitest';
import type { BattleArt } from '../types/battleArt';
import type {
  BattleEncounter,
  BattleFormation,
  BattleRosterUnit,
  BattleUnitDefinition,
} from '../types/battle';
import type { BattleCatalogue } from '../types/battleSimulation';
import type { BattleTreasureItem } from '../types/item';
import { BattleSimulation } from './simulation';

const martial: BattleArt = {
  name: 'Preview Martial',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'striker',
  castTime: 0,
  cooldown: 1,
  targetting: { target: 'self' },
  effects: [],
};
const definition: BattleUnitDefinition = {
  name: 'Preview Unit',
  realm: 'meridianOpening',
  primarySchool: 'none',
  image: {},
  arts: { martial },
  stats: { maxhp: 1000, maxbarrier: 600, power: 100, speed: 2 },
};
const treasure: BattleTreasureItem = {
  name: 'Preview Treasure',
  description: '',
  icon: '',
  kind: 'battle_treasure',
  rarity: 'empowered',
  realm: 'any',
  stacks: 1,
  colour: '#ffffff',
  stats: {
    maxhp: { value: 200, stat: undefined },
    power: { value: 40, stat: undefined },
    damageReduction: { value: 10, stat: undefined },
  },
  conditionalStats: [
    {
      condition: { kind: 'condition', condition: 'side == 0 && target.side == side' },
      stats: { actionSpeed: { value: 25, stat: undefined } },
    },
  ],
  intervalEffects: [
    {
      interval: 1,
      start: 0,
      effects: [{ kind: 'damage', amount: { value: 100, stat: undefined }, targetting: 'self' }],
    },
  ],
};
const catalogue: BattleCatalogue = {
  arts: { [martial.name]: martial },
  buffs: {},
  enemies: { enemy: definition },
  treasures: { [treasure.name]: treasure },
};
const encounter: BattleEncounter = {
  name: 'Preview',
  description: '',
  background: '',
  capacity: 1,
  width: 26,
  depth: 10,
  deploymentArea: { x: 1, y: 1, width: 8, depth: 8 },
  enemies: [{ unit: 'enemy', position: { x: 20, y: 5 } }],
};
const formation: BattleFormation = {
  name: 'Preview',
  units: [{ rosterUnitId: 'unit', position: { x: 5, y: 5 } }],
  treasures: [],
};
const roster: BattleRosterUnit[] = [
  {
    id: 'unit',
    source: 'sectMember',
    sourceId: 'unit',
    unit: definition,
    availability: 'available',
    knownArts: [martial.name],
    unlockedSlots: ['martial'],
  },
];

it.each([false, true])(
  'matches initial deployed attributes and modifiers with treasures=%s',
  (equipped) => {
    const prepared = { ...formation, treasures: equipped ? [treasure.name] : [] };
    const snapshot = BattleSimulation.previewDeployment(
      catalogue,
      encounter,
      definition,
      'ally',
      { x: 5, y: 5 },
      prepared,
    );
    const deployed = BattleSimulation.create(catalogue, encounter, roster, prepared, 1);
    const actor = snapshot.actors[0];
    const actual = deployed.state.actors[0];
    for (const stat of ['hp', 'maxhp', 'power', 'maxbarrier', 'speed'] as const)
      expect(actor[stat]).toBe(actual[stat]);
    const inspected = new BattleSimulation(catalogue, snapshot);
    expect(inspected.getStatBonuses(actor.id)).toEqual(deployed.getStatBonuses(actual.id));
    expect(actor.power).toBe(equipped ? 140 : 100);
    expect(actor.speed).toBe(equipped ? 2.5 : 2);
    expect(snapshot.tick).toBe(0);
    expect(snapshot.visuals).toEqual([]);
    expect(snapshot.effects).toEqual([]);
    expect(actor.statistics.artUses).toEqual({});
  },
);

it('previews incomplete deployment and evaluates only the inspected side treasures', () => {
  const snapshot = BattleSimulation.previewDeployment(
    catalogue,
    { ...encounter, treasures: [treasure.name] },
    definition,
    'enemy',
    { x: 20, y: 5 },
    { ...formation, units: [] },
  );
  const actor = snapshot.actors[0];
  expect(actor.power).toBe(140);
  expect(actor.maxhp).toBe(1200);
  expect(actor.hp).toBe(1200);
  expect(actor.speed).toBe(2);
  expect(new BattleSimulation(catalogue, snapshot).getStatBonuses(actor.id)?.damageReduction).toBe(
    10,
  );
  expect(formation.units).toHaveLength(1);
  expect(definition.stats?.maxhp).toBe(1000);
});

it('leaves frozen preparation inputs unchanged and detaches its inspection snapshot', () => {
  const frozenEncounter: BattleEncounter = {
    ...encounter,
    rewards: { victory: { items: [{ name: 'Original reward' }] } },
  };
  const frozenFormation = { ...formation, treasures: [treasure.name] };
  const inputs = { catalogue, encounter: frozenEncounter, definition, formation: frozenFormation };
  const original = JSON.stringify(inputs);
  const freeze = (value: unknown): void => {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return;
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  };
  freeze(inputs);
  const snapshot = BattleSimulation.previewDeployment(
    catalogue,
    frozenEncounter,
    definition,
    'ally',
    { x: 5, y: 5 },
    frozenFormation,
    'player',
  );
  expect(snapshot.actors[0].rosterUnitId).toBe('player');
  const rewards = snapshot.encounter.rewards?.victory;
  if (!rewards) throw new Error('Missing captured reward');
  rewards.items[0].name = 'Changed inspection reward';
  snapshot.actors[0].definition.name = 'Changed inspection unit';
  snapshot.formation.treasures.push('Changed inspection treasure');
  expect(JSON.stringify(inputs)).toBe(original);
});
