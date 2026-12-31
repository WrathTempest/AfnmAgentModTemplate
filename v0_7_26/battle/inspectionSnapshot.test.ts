import { describe, expect, it } from 'vitest';
import type { BattleArt } from '../types/battleArt';
import type { BattleEncounter, BattleUnitDefinition } from '../types/battle';
import { BattleSimulation } from './simulation';
import { BattleInspectionSnapshots } from './inspectionSnapshot';

function fixture() {
  const art: BattleArt = {
    name: 'test',
    icon: '',
    type: 'martial',
    school: 'none',
    role: 'striker',
    targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
    castTime: 0.2,
    cooldown: 1,
    effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
  };
  const definition: BattleUnitDefinition = {
    name: 'test',
    realm: 'meridianOpening',
    primarySchool: 'none',
    image: { idle: 'test.png' },
    stats: { maxhp: 1000, maxbarrier: 600, power: 100, speed: 2 },
    arts: { martial: art },
  };
  const encounter: BattleEncounter = {
    name: 'test',
    description: '',
    background: '',
    width: 20,
    depth: 8,
    capacity: 1,
    deploymentArea: { x: 1, y: 1, width: 8, depth: 6 },
    enemies: [{ unit: 'enemy', position: { x: 12, y: 4 } }],
  };
  const catalogue = { arts: { test: art }, buffs: {}, enemies: { enemy: definition } };
  const simulation = BattleSimulation.create(
    catalogue,
    encounter,
    [
      {
        id: 'ally',
        sourceId: 'ally',
        source: 'sectMember',
        availability: 'available',
        unit: definition,
        knownArts: ['test'],
        unlockedSlots: ['martial'],
      },
    ],
    { name: 'test', treasures: [], units: [{ rosterUnitId: 'ally', position: { x: 8, y: 4 } }] },
    42,
  );
  return { simulation, catalogue, snapshots: new BattleInspectionSnapshots() };
}

describe('battle inspector snapshots', () => {
  it('preserves the complete snapshot and replay state without advancing the simulation', () => {
    const { simulation, catalogue, snapshots } = fixture();
    simulation.advance(2);
    const before = simulation.snapshot();
    const view = snapshots.capture(simulation.state);
    expect(view).toEqual(before);
    expect(simulation.snapshot()).toEqual(before);
    const original = new BattleSimulation(catalogue, before);
    const restored = new BattleSimulation(catalogue, view);
    original.advance(3);
    restored.advance(3);
    expect(restored.snapshot()).toEqual(original.snapshot());
  });

  it('detaches mutable positions, resources, casts and statistics across inspector frames', () => {
    const { simulation, snapshots } = fixture();
    simulation.advance(0.1);
    const actor = simulation.state.actors[0];
    actor.resources.test = { stacks: 2 };
    const first = snapshots.capture(simulation.state);
    const saved = structuredClone(first);
    actor.hp -= 10;
    actor.position.x += 1;
    actor.resources.test.stacks += 1;
    actor.statistics.artUses.test = 4;
    if (actor.cast) actor.cast.context.values.test = 5;
    const second = snapshots.capture(simulation.state);
    expect(first).toEqual(saved);
    expect(second).toEqual(simulation.snapshot());
    second.actors[0].variables.test = 7;
    expect(actor.variables.test).toBeUndefined();
    expect(first.actors[0].variables.test).toBeUndefined();
  });

  it('shares only detached, deeply frozen definitions and observes replacement definitions', () => {
    const { simulation, snapshots } = fixture();
    const actor = simulation.state.actors[0];
    const first = snapshots.capture(simulation.state);
    const second = snapshots.capture(simulation.state);
    expect(first.actors[0].definition).toBe(second.actors[0].definition);
    expect(first.actors[0].definition).not.toBe(actor.definition);
    expect(Object.isFrozen(first.actors[0].definition.arts.martial.effects)).toBe(true);
    expect(() => {
      first.actors[0].definition.name = 'changed';
    }).toThrow();
    actor.definition = { ...actor.definition, name: 'replacement' };
    const third = snapshots.capture(simulation.state);
    expect(third.actors[0].definition.name).toBe('replacement');
    expect(first.actors[0].definition.name).toBe('test');
    expect(Object.isFrozen(actor.definition)).toBe(false);
  });

  it('preserves shared runtime references without retaining live context data', () => {
    const { simulation, snapshots } = fixture();
    simulation.advance(0.1);
    const actor = simulation.state.actors[0];
    if (!actor.cast) throw new Error('Expected an active cast');
    actor.cast.context.event = actor.variables;
    actor.variables.test = 12;
    const view = snapshots.capture(simulation.state);
    expect(view.actors[0].cast?.context.event).toBe(view.actors[0].variables);
    expect(view.actors[0].variables).not.toBe(actor.variables);
    actor.variables.test = 20;
    expect(view.actors[0].cast?.context.event.test).toBe(12);
  });

  it('copies prototype-named variables as data without changing the output prototype', () => {
    const { simulation, snapshots } = fixture();
    const variables = simulation.state.actors[0].variables;
    Object.defineProperty(variables, '__proto__', { value: 5, enumerable: true });
    const copy = snapshots.capture(simulation.state).actors[0].variables;
    expect(Object.hasOwn(copy, '__proto__')).toBe(true);
    expect(copy.__proto__).toBe(5);
    expect(Object.getPrototypeOf(copy)).toBe(Object.prototype);
  });

  it('resolves cached actor references after reordering or replacing replay actors', () => {
    const { simulation, catalogue } = fixture();
    simulation.advance(0.1);
    // The running simulation has already resolved ids. A restored simulation
    // starts with an empty lookup cache and must reach exactly the same state.
    simulation.state.actors.reverse();
    simulation.state.actors[0] = structuredClone(simulation.state.actors[0]);
    const restored = new BattleSimulation(catalogue, simulation.snapshot());
    simulation.advance(2);
    restored.advance(2);
    expect(simulation.snapshot()).toEqual(restored.snapshot());
  });
});
