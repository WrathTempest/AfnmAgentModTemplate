import { describe, expect, it } from 'vitest';
import type { BattleEncounter, BattleRosterUnit, BattleUnitDefinition } from '../types/battle';
import type { BattleArt } from '../types/battleArt';
import { BattleSimulation } from './simulation';
import { BATTLE_STEP } from './rules';

const idle: BattleArt = {
  name: 'Reinforcement test idle',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'striker',
  castTime: 1,
  cooldown: 1,
  targetting: { target: 'self' },
  effects: [],
};
const unit: BattleUnitDefinition = {
  name: 'beast',
  image: {},
  realm: 'bodyForging',
  primarySchool: 'none',
  arts: { martial: idle },
  stats: { maxhp: 1000, power: 100, maxbarrier: 600, speed: 0 },
};
const placements = (name: string, count: number) =>
  Array.from({ length: count }, (_, index) => ({
    unit: name,
    position: { x: 15 + Math.floor(index / 4), y: 1 + (index % 4) * 2 },
  }));

function fixture(waves?: BattleEncounter['waves']) {
  const catalogue = {
    arts: { [idle.name]: idle },
    buffs: {},
    enemies: { beast: unit, alpha: { ...unit, name: 'alpha', scale: 1.75 } },
  };
  const roster: BattleRosterUnit[] = [
    {
      id: 'ally',
      source: 'sectMember',
      sourceId: 'ally',
      unit,
      availability: 'available',
      knownArts: [idle.name],
      unlockedSlots: ['martial'],
    },
  ];
  const simulation = BattleSimulation.create(
    catalogue,
    {
      name: 'reinforcements',
      description: '',
      background: '',
      width: 26,
      depth: 10,
      deploymentArea: { x: 1, y: 1, width: 8, depth: 8 },
      capacity: 1,
      enemies: placements('beast', 8),
      waves: waves ?? [
        { enemiesBelow: 4, units: placements('beast', 8) },
        { enemiesBelow: 4, units: placements('beast', 8) },
        { enemiesBelow: 4, units: placements('alpha', 2) },
      ],
    },
    roster,
    { name: '', treasures: [], units: [{ rosterUnitId: 'ally', position: { x: 3, y: 4 } }] },
    42,
  );
  return { simulation, catalogue };
}

function livingEnemies(simulation: BattleSimulation) {
  return simulation.state.actors.filter(
    (actor) => actor.side === 'enemy' && actor.hp > 0 && !actor.defeated,
  );
}

function leaveEnemies(simulation: BattleSimulation, count: number) {
  for (const actor of livingEnemies(simulation).slice(count)) {
    actor.hp = 0;
    actor.defeated = true;
  }
}

describe('reinforcement bursts', () => {
  it('waits at half strength, then sends one whole group immediately below half', () => {
    const { simulation } = fixture();
    leaveEnemies(simulation, 4);
    simulation.advance(20);
    expect(simulation.state.waves).toEqual([]);
    expect(livingEnemies(simulation)).toHaveLength(4);
    leaveEnemies(simulation, 3);
    simulation.advance(BATTLE_STEP);
    expect(simulation.state.waves).toEqual([0]);
    expect(livingEnemies(simulation)).toHaveLength(11);
    simulation.advance(5);
    expect(simulation.state.waves).toEqual([0]);
  });

  it('keeps the alphas last and waits for them to die before awarding victory', () => {
    const { simulation } = fixture();
    for (let index = 0; index < 3; index++) {
      leaveEnemies(simulation, 0);
      simulation.advance(BATTLE_STEP);
      expect(simulation.state.waves).toEqual(Array.from({ length: index + 1 }, (_, i) => i));
      expect(livingEnemies(simulation)).toHaveLength(index < 2 ? 8 : 2);
      expect(livingEnemies(simulation).every((actor) => actor.definition.name === 'alpha')).toBe(
        index === 2,
      );
      expect(simulation.state.result).toBeUndefined();
    }
    expect(simulation.state.desperationStartTime).toBe(simulation.time);
    leaveEnemies(simulation, 0);
    simulation.advance(BATTLE_STEP);
    expect(simulation.state.result?.outcome).toBe('victory');
  });

  it('does not count summoned enemies towards the reinforcement threshold', () => {
    const { simulation } = fixture();
    for (const actor of livingEnemies(simulation).slice(3))
      actor.ownerId = simulation.state.actors[0].id;
    simulation.advance(BATTLE_STEP);
    expect(simulation.state.waves).toEqual([0]);
    expect(livingEnemies(simulation)).toHaveLength(16);
  });

  it('preserves burst order and alpha definitions across a JSON snapshot restore', () => {
    const { simulation, catalogue } = fixture();
    leaveEnemies(simulation, 0);
    simulation.advance(BATTLE_STEP);
    const resumed = new BattleSimulation(
      catalogue,
      JSON.parse(JSON.stringify(simulation.snapshot())),
    );
    for (let index = 0; index < 2; index++) {
      leaveEnemies(simulation, 0);
      leaveEnemies(resumed, 0);
      simulation.advance(BATTLE_STEP);
      resumed.advance(BATTLE_STEP);
      expect(resumed.snapshot()).toEqual(simulation.snapshot());
    }
    expect(livingEnemies(resumed).every((actor) => actor.definition.scale === 1.75)).toBe(true);
  });

  it('preserves scheduled arrivals and individual top-ups for existing timed encounters', () => {
    const { simulation } = fixture([
      { delay: 1, units: placements('beast', 4) },
      { delay: 30, units: placements('beast', 4) },
    ]);
    simulation.advance(1);
    expect(simulation.state.waves).toEqual([0]);
    expect(livingEnemies(simulation)).toHaveLength(12);
    leaveEnemies(simulation, 1);
    simulation.advance(BATTLE_STEP);
    expect(livingEnemies(simulation)).toHaveLength(2);
    expect(simulation.state.reinforcementUsed).toEqual({ 1: 1 });
  });

  it('sends a full burst before its fallback time without pulling alphas out of reserve', () => {
    const { simulation } = fixture([
      { delay: 15, enemiesBelow: 4, units: placements('beast', 8) },
      { delay: 30, enemiesBelow: 4, units: placements('alpha', 2) },
    ]);
    leaveEnemies(simulation, 1);
    simulation.advance(BATTLE_STEP);
    expect(simulation.state.waves).toEqual([0]);
    expect(livingEnemies(simulation)).toHaveLength(9);
    expect(livingEnemies(simulation).every((actor) => actor.definition.name === 'beast')).toBe(
      true,
    );
    expect(simulation.state.reinforcementUsed).toBeUndefined();
  });

  it('uses timed whole groups to prevent stalled fights from blocking the finale indefinitely', () => {
    const { simulation } = fixture([
      { delay: 1, enemiesBelow: 4, units: placements('beast', 8) },
      { delay: 2, enemiesBelow: 4, units: placements('alpha', 2) },
    ]);
    simulation.advance(1);
    expect(simulation.state.waves).toEqual([0]);
    expect(livingEnemies(simulation)).toHaveLength(16);
    simulation.advance(1);
    expect(simulation.state.waves).toEqual([0, 1]);
    expect(
      livingEnemies(simulation).filter((actor) => actor.definition.name === 'alpha'),
    ).toHaveLength(2);
    expect(simulation.state.desperationStartTime).toBeCloseTo(2);
  });
});
