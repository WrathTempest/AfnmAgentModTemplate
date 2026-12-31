import { expect, it, vi } from 'vitest';
import { masteryFlow } from './masteryFlow';
import type { RolledMasteryBase } from '../components/game/techniques/MasteryRollDialog';

it('validates the whole roll and calculates upgrades from rolled rarity without mutation', () => {
  const roll: RolledMasteryBase = {
    rarity: 'empowered',
    rolledRarity: 'qitouched',
    realm: 'bodyForging',
    usedMasteryPoints: 2,
  };
  const commit = vi.fn();
  const flow = masteryFlow({
    rolls: [roll, roll],
    originals: ['old'],
    reverted: [false, false],
    totalPoints: 6,
    maxRealm: 'bodyForging',
    getUpgradeCost: () => 2,
    commit,
  });
  expect(() => flow.plan({ choices: [] })).toThrow('every');
  expect(() =>
    flow.plan({
      choices: [
        { revert: false, rarity: 'qitouched' },
        { revert: true, rarity: 'qitouched' },
      ],
    }),
  ).toThrow('original');
  expect(() =>
    flow.plan({
      choices: [
        { revert: false, rarity: 'incandescent' },
        { revert: false, rarity: 'incandescent' },
      ],
    }),
  ).toThrow('points');
  expect(() =>
    flow.plan({
      choices: [
        { revert: false, rarity: 'mundane' },
        { revert: false, rarity: 'qitouched' },
      ],
    }),
  ).toThrow('below');
  const plan = flow.plan({
    choices: [
      { revert: true, rarity: 'qitouched' },
      { revert: false, rarity: 'resplendent' },
    ],
  });
  expect(plan.summary.points).toBe(4);
  expect(roll.usedMasteryPoints).toBe(2);
  expect(commit).not.toHaveBeenCalled();
  plan.commit();
  expect(commit).toHaveBeenCalledWith(
    [
      { ...roll, rarity: 'qitouched', usedMasteryPoints: 0 },
      { ...roll, rarity: 'resplendent', usedMasteryPoints: 4 },
    ],
    [true, false],
  );
});
