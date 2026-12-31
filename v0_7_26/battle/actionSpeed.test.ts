import { describe, expect, it } from 'vitest';
import type { BattleArt, BattleArtTargetting, BattleBuff } from '../types/battleArt';
import { BattleSimulation } from './simulation';
import { BATTLE_STEP, RECOVERY } from './rules';

const idle: BattleArt = {
  name: 'Synthetic Idle',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'striker',
  targetting: { target: 'self' },
  castTime: 0.6,
  cooldown: 0,
  effects: [],
};

function fixture(
  bonus: number,
  targetting: BattleArtTargetting = { target: 'self' },
  type: 'martial' | 'special' = 'martial',
): BattleSimulation {
  const art: BattleArt = {
    ...idle,
    name: 'Synthetic Action',
    targetting,
    type,
    cooldown: type === 'special' ? 4 : 0,
    effects: [
      {
        kind: 'setState',
        key: 'syntheticActionCount',
        value: { value: 1, stat: undefined },
        mode: 'add',
      },
    ],
  };
  const haste: BattleBuff = {
    name: 'Synthetic Action Speed',
    icon: '',
    canStack: true,
    stats: { actionSpeed: { value: bonus, stat: undefined, scaling: 'stacks' } },
  };
  const unit = {
    name: 'Synthetic Unit',
    image: {},
    realm: 'qiCondensation' as const,
    primarySchool: 'none' as const,
    arts: type === 'martial' ? { martial: art } : { martial: idle, special: art },
    stats: { maxhp: 1000, maxbarrier: 0, power: 100, speed: 2 },
  };
  const simulation = BattleSimulation.create(
    {
      arts: { [idle.name]: idle, [art.name]: art },
      buffs: { [haste.name]: haste },
      enemies: { enemy: { ...unit, arts: { martial: idle } } },
    },
    {
      name: 'Synthetic Speed Arena',
      description: '',
      background: '',
      width: 20,
      depth: 8,
      deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
      capacity: 1,
      enemies: [{ unit: 'enemy', position: { x: 12, y: 4 } }],
    },
    [
      {
        id: 'ally',
        source: 'sectMember',
        sourceId: 'ally',
        unit,
        availability: 'available',
        knownArts: [idle.name, art.name],
        unlockedSlots: ['martial', 'special'],
      },
    ],
    {
      name: '',
      treasures: [],
      units: [{ rosterUnitId: 'ally', position: { x: 4, y: 4 } }],
    },
    42,
  );
  simulation.state.actors[0].resources[haste.name] = { stacks: 1 };
  return simulation;
}

describe('unified action speed', () => {
  it('accumulates a persistent self buff while capping only its speed benefit', () => {
    const simulation = fixture(5);
    const owner = simulation.state.actors[0];
    const buff = Object.values(simulation.catalogue.buffs)[0];
    buff.stats = {
      actionSpeed: {
        value: 5,
        stat: undefined,
        scaling: 'stacks',
        max: { value: 30, stat: undefined },
      },
    };
    owner.definition.arts.martial.effects.push({
      kind: 'createBuff',
      targetting: 'self',
      buff,
      amount: { value: 1, stat: undefined },
    });
    simulation.advance(12);
    const stacks = owner.resources[buff.name].stacks;
    expect(stacks).toBeGreaterThan(6);
    expect(simulation.getStatBonuses(owner.id)?.actionSpeed).toBe(30);
    expect(owner.speed).toBeCloseTo(2.6);
    owner.definition.arts.martial.effects = [];
    simulation.advance(3);
    expect(owner.resources[buff.name].stacks).toBe(stacks);
    expect(simulation.getStatBonuses(owner.id)?.actionSpeed).toBe(30);
    expect(simulation.getStatBonuses(simulation.state.actors[1].id)?.actionSpeed).toBe(0);
  });

  it.each([0, 50, -50, -200])(
    'scales movement, casting, martial cadence and recovery with bonus %s',
    (bonus) => {
      const multiplier = Math.max(0.1, 1 + bonus / 100);
      const simulation = fixture(bonus);
      const [ally, enemy] = simulation.state.actors;
      simulation.advance(BATTLE_STEP);
      const cast = ally.cast;
      expect(cast).toBeDefined();
      if (!cast) throw new Error('Expected a synthetic action to start');
      expect(ally.speed).toBeCloseTo(2 * multiplier);
      expect(enemy.speed).toBe(2);
      expect(cast.ends - cast.starts).toBeCloseTo(idle.castTime / multiplier);
      expect(simulation.getStatBonuses(ally.id)?.actionSpeed).toBe(bonus);
      simulation.advance(idle.castTime / multiplier + BATTLE_STEP);
      const release = simulation.state.visuals.find(
        (entry) => entry.kind === 'release' && entry.caster === ally.id,
      );
      expect(release).toBeDefined();
      expect(ally.nextAction).toBeCloseTo(
        Math.max((release?.time ?? 0) + RECOVERY / multiplier, cast.starts + 1 / multiplier),
      );
    },
  );

  it('scales actual movement and restores baseline speed when the buff is gone', () => {
    const targetting: BattleArtTargetting = { target: 'enemy', range: 'touch', count: 1 };
    const normal = fixture(0, targetting);
    const faster = fixture(100, targetting);
    normal.advance(0.3);
    faster.advance(0.3);
    const baseline = normal.state.actors[0];
    const boosted = faster.state.actors[0];
    expect(boosted.position.x - 4).toBeCloseTo(2 * (baseline.position.x - 4));
    boosted.resources = {};
    faster.advance(BATTLE_STEP);
    expect(boosted.speed).toBe(2);
  });

  it('scales special casting and recovery without changing its cooldown', () => {
    const simulation = fixture(100, { target: 'self' }, 'special');
    const ally = simulation.state.actors[0];
    simulation.advance(0.4);
    const release = simulation.state.visuals.find(
      (entry) => entry.kind === 'release' && entry.caster === ally.id,
    );
    expect(release).toBeDefined();
    expect(ally.nextAction).toBeCloseTo((release?.time ?? 0) + RECOVERY / 2);
    expect(ally.definition.arts.special?.cooldown).toBe(4);
    expect(ally.cooldowns['Synthetic Action']).toBeCloseTo(BATTLE_STEP + 4);
  });
});
