import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EnemyEntity } from '../types/entity';
import { buildEnemyFromBuilder } from './buildEnemyFromBuilder';

const phase = (name: string): EnemyEntity => ({
  name,
  image: '',
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [
    {
      item: {
        kind: 'material',
        name: `${name} reward`,
        description: '',
        icon: '',
        stacks: 1,
        rarity: 'mundane',
        realm: 'bodyForging',
        valueTier: 1,
      },
      amount: 2,
      chance: 0.5,
      condition: 'rewardUnlocked',
    },
  ],
});

afterEach(() => vi.restoreAllMocks());

describe('buildEnemyFromBuilder', () => {
  it('keeps the required opening and final phases fixed while shuffling the middle', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const opening = phase('Opening');
    const middleOne = phase('Middle one');
    const middleTwo = phase('Middle two');
    const finale = phase('Finale');
    const built = buildEnemyFromBuilder({
      kind: 'randomPhases',
      options: [opening, middleOne, middleTwo, finale],
      phaseCount: 4,
      firstPool: [opening],
      finalPool: [finale],
    });

    const phases = [built.name, ...(built.phases?.map((entry) => entry.name) ?? [])];
    expect(phases[0]).toBe('Opening');
    expect(phases.at(-1)).toBe('Finale');
    expect(phases.slice(1, -1)).toHaveLength(2);
    expect(phases.slice(1, -1)).toEqual(expect.arrayContaining(['Middle one', 'Middle two']));
  });

  it.each([0, 0.999])(
    'collects drops from every selected phase on the root at random=%s',
    (random) => {
      vi.spyOn(Math, 'random').mockReturnValue(random);
      const options = [phase('One'), phase('Two'), phase('Three')];
      const built = buildEnemyFromBuilder({
        kind: 'randomPhases',
        options,
        phaseCount: 2,
      });
      const selected = [built.name, ...(built.phases?.map((entry) => entry.name) ?? [])];

      expect(built.drops).toEqual(
        selected.flatMap((name) => options.find((entry) => entry.name === name)?.drops ?? []),
      );
      expect(built.drops).toHaveLength(2);
      expect(options.every((entry) => entry.drops.length === 1 && entry.phases === undefined)).toBe(
        true,
      );
    },
  );

  it('reserves phase slots for both the opening and final pools', () => {
    const options = [phase('Opening'), phase('Required'), phase('Finale')];
    expect(() =>
      buildEnemyFromBuilder({
        kind: 'randomPhases',
        options,
        phaseCount: 2,
        firstPool: [options[0]],
        requiredPools: [[options[1]]],
        finalPool: [options[2]],
      }),
    ).toThrow();
  });
});
