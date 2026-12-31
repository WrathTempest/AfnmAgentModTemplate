import { describe, it, expect } from 'vitest';
import { PendingReward, allDelveRewardsCollected, getDelveRewardRarity } from './soulShardDelve';

const reward = (): PendingReward => ({ pool: 'pool', increasedRarity: false });

describe('getDelveRewardRarity', () => {
  it('threshold 0 base delve → mundane to empowered', () => {
    expect(getDelveRewardRarity(0)).toEqual({ base: 'mundane', cap: 'empowered' });
  });

  it('threshold 1 base delve → qitouched to resplendent', () => {
    expect(getDelveRewardRarity(1)).toEqual({ base: 'qitouched', cap: 'resplendent' });
  });

  it('increasedRarity raises the floor but never the delve cap', () => {
    // Delve max at threshold 0 is empowered (what the enter dialog shows). An
    // increased-rarity reward room must not roll above that cap.
    expect(getDelveRewardRarity(0, true)).toEqual({ base: 'qitouched', cap: 'empowered' });
  });

  it('the cap is identical with and without increasedRarity for every threshold', () => {
    for (let t = 0; t < 6; t++) {
      expect(getDelveRewardRarity(t, true).cap).toBe(getDelveRewardRarity(t, false).cap);
    }
  });

  it('base never exceeds cap', () => {
    for (let t = 0; t < 8; t++) {
      for (const inc of [false, true]) {
        const { base, cap } = getDelveRewardRarity(t, inc);
        const order = ['mundane', 'qitouched', 'empowered', 'resplendent', 'incandescent', 'transcendent'];
        expect(order.indexOf(base)).toBeLessThanOrEqual(order.indexOf(cap));
      }
    }
  });

  it('clamps to transcendent at high thresholds', () => {
    expect(getDelveRewardRarity(10, true)).toEqual({ base: 'transcendent', cap: 'transcendent' });
  });
});

describe('allDelveRewardsCollected', () => {
  it('a run with no rewards counts as collected (go straight to leave)', () => {
    expect(allDelveRewardsCollected([], [])).toBe(true);
  });

  it('rewards present and none opened → not yet collected', () => {
    expect(allDelveRewardsCollected([reward(), reward()], [false, false])).toBe(false);
  });

  it('rewards present and only some opened → not yet collected', () => {
    expect(allDelveRewardsCollected([reward(), reward()], [true, false])).toBe(false);
  });

  // Repro for the soul shard delve completion bug: when the completion step mounts
  // on a run whose remnants were all already opened (the vision event unmounts and
  // remounts the delve screen, or the run is restored from a save), every reward is
  // flagged opened. The screen must report the run collected so it can show the leave
  // portal, rather than stranding the player on an Open All button with nothing to open.
  it('rewards present and all opened → collected (must allow leaving)', () => {
    expect(allDelveRewardsCollected([reward(), reward()], [true, true])).toBe(true);
  });

  it('treats a missing openedRewards entry as not opened', () => {
    expect(allDelveRewardsCollected([reward(), reward()], [true])).toBe(false);
  });
});
