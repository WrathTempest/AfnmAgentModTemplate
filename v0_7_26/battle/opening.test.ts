import { describe, expect, it } from 'vitest';
import type { BattleArt } from '../types/battleArt';
import type { BattleRosterUnit, BattleUnitDefinition } from '../types/battle';
import { soaringLeap } from '../data/battleArts/none/utility/soaringLeap';
import { flankingStep } from '../data/battleArts/none/utility/flankingStep';
import { BattleSimulation } from './simulation';
import { createBattleStart, replayBattle } from './replay';

const martial: BattleArt = {
  name: 'Opening test attack',
  icon: '',
  type: 'martial',
  school: 'fist',
  role: 'striker',
  castTime: 0.2,
  cooldown: 0,
  targetting: { target: 'enemy', range: 'touch', count: 1, selection: 'closest' },
  effects: [{ kind: 'damage', amount: { value: 1, stat: undefined } }],
};

function fixture(utility: BattleArt, separation: number) {
  const unit: BattleUnitDefinition = {
    name: 'disciple',
    realm: 'meridianOpening',
    primarySchool: 'fist',
    image: {},
    arts: { martial, utility },
    stats: { maxhp: 1000, maxbarrier: 600, power: 100, speed: 2 },
  };
  const roster: BattleRosterUnit[] = [
    {
      id: 'ally',
      source: 'sectMember',
      sourceId: 'ally',
      unit,
      availability: 'available',
      knownArts: [martial.name, utility.name],
      unlockedSlots: ['martial', 'utility'],
    },
  ];
  const catalogue = {
    arts: { [martial.name]: martial, [utility.name]: utility },
    buffs: {},
    enemies: { enemy: { ...unit, name: 'enemy', arts: { martial } } },
  };
  const initial = createBattleStart(
    catalogue,
    {
      name: 'opening test',
      description: '',
      background: '',
      width: 26,
      depth: 10,
      deploymentArea: { x: 1, y: 1, width: 8, depth: 8 },
      capacity: 1,
      enemies: [{ unit: 'enemy', position: { x: 8 + separation, y: 5 } }],
    },
    roster,
    {
      name: 'opening test',
      units: [{ rosterUnitId: 'ally', position: { x: 8, y: 5 } }],
      treasures: [],
    },
    42,
  );
  return { simulation: replayBattle(catalogue, initial), catalogue, initial };
}

describe('opening movement arts', () => {
  it.each([soaringLeap, flankingStep])(
    'approaches before using $name once across a normal starting gap',
    (utility) => {
      const { simulation, catalogue, initial } = fixture(utility, 12);
      simulation.advance(0.5);
      const ally = simulation.state.actors[0];
      expect(ally.openingChecked).toBe(utility.trigger !== 'battleStart');
      expect(ally.statistics.artUses[utility.name]).toBeUndefined();
      expect(ally.position.x).toBeGreaterThan(8);
      const resumed = new BattleSimulation(catalogue, simulation.snapshot());
      simulation.advance(10);
      resumed.advance(10);
      expect(ally.statistics.artUses[utility.name]).toBe(1);
      expect(resumed.snapshot()).toEqual(simulation.snapshot());
      const replay = replayBattle(catalogue, initial);
      replay.advance(0.5);
      replay.advance(10);
      expect(replay.snapshot()).toEqual(simulation.snapshot());
    },
  );

  it('uses Flanking Step immediately and repeats after its 15-second cooldown', () => {
    const { simulation } = fixture(flankingStep, 6);
    simulation.advance(0.2);
    const ally = simulation.state.actors[0];
    expect(ally.statistics.artUses[flankingStep.name]).toBe(1);
    expect(ally.statistics.artUses[martial.name]).toBeUndefined();
    simulation.advance(14.7);
    expect(ally.statistics.artUses[flankingStep.name]).toBe(1);
    simulation.advance(1);
    expect(ally.statistics.artUses[flankingStep.name]).toBe(2);
  });

  it('uses an in-range leap before the first Martial', () => {
    const { simulation } = fixture(soaringLeap, 6);
    simulation.advance(0.2);
    expect(simulation.state.actors[0].statistics.artUses[soaringLeap.name]).toBe(1);
    expect(simulation.state.actors[0].statistics.artUses[martial.name]).toBeUndefined();
  });

  it('skips a leap when already in contact without blocking Martial attacks', () => {
    const { simulation } = fixture(soaringLeap, 0.9);
    simulation.advance(2);
    const ally = simulation.state.actors[0];
    expect(ally.openingChecked).toBe(true);
    expect(ally.statistics.artUses[soaringLeap.name]).toBeUndefined();
    expect(ally.statistics.artUses[martial.name]).toBeGreaterThan(0);
  });
});
