import { describe, expect, it } from 'vitest';
import Prando from 'prando';
import { blessings } from '../data/mysticalRegion/blessings/blessings';
import { corruptVoidKeyIII } from '../data/mysticalRegion/keys/voidKey';
import { rewardPoolMap } from '../data/mysticalRegion/keys/rewardPools/rewardsPools';
import { Blessing, RewardPool } from '../types';
import {
  selectMysticalRegionBlessingChoices,
  selectMysticalRegionCurseChoices,
} from './mysticalRegionCurseChoices';

const curse = (name: string, restriction?: Blessing['restriction']): Blessing => ({
  buff: {
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
  },
  stacks: 1,
  rarity: 'mundane',
  restriction,
});

const reward = (name: string): RewardPool => ({
  name,
  rarity: 'mundane',
  rewards: [],
});

const pickFirst = () => 0;

describe('selectMysticalRegionCurseChoices', () => {
  it('returns three portals for the corrupted Void Key state from issue 9610', () => {
    const rng = new Prando(`2${corruptVoidKeyIII.name}25region0`);
    const choices = selectMysticalRegionCurseChoices({
      cursePool: blessings,
      rewardPool: corruptVoidKeyIII.rewardPools.map((name) => rewardPoolMap[name]),
      alreadyChosenCurseNames: [],
      count: 3,
      pickIndex: (poolLength) => rng.nextInt(0, poolLength - 1),
    });

    expect(choices).toHaveLength(3);
    expect(new Set(choices.map((choice) => choice.curse.buff.name)).size).toBe(3);
  });

  it('selects distinct curses without leaking exclusions between renders', () => {
    const args = {
      cursePool: [curse('First'), curse('Second'), curse('Third')],
      rewardPool: [reward('Reward')],
      alreadyChosenCurseNames: [],
      count: 3,
      pickIndex: pickFirst,
    };

    const firstRender = selectMysticalRegionCurseChoices(args);
    const secondRender = selectMysticalRegionCurseChoices(args);

    expect(firstRender.map((choice) => choice.curse.buff.name)).toEqual([
      'First',
      'Second',
      'Third',
    ]);
    expect(secondRender).toEqual(firstRender);
  });

  it('excludes curses that cannot be offered to enemies', () => {
    const choices = selectMysticalRegionCurseChoices({
      cursePool: [
        curse('Already chosen'),
        curse('Player only', 'player'),
        curse('Custom', 'custom'),
        curse('Enemy curse', 'enemy'),
      ],
      rewardPool: [reward('Reward')],
      alreadyChosenCurseNames: ['Already chosen'],
      count: 3,
      pickIndex: pickFirst,
    });

    expect(choices.map((choice) => choice.curse.buff.name)).toEqual(['Enemy curse']);
  });
});

describe('selectMysticalRegionBlessingChoices', () => {
  it('selects distinct blessings without retaining render-local choices', () => {
    const args = {
      blessingPool: [curse('First'), curse('Second'), curse('Third')],
      alreadyChosenBlessingNames: [],
      count: 3,
      pickIndex: pickFirst,
    };

    const firstRender = selectMysticalRegionBlessingChoices(args);
    const secondRender = selectMysticalRegionBlessingChoices(args);

    expect(firstRender.map((blessing) => blessing.buff.name)).toEqual(['First', 'Second', 'Third']);
    expect(secondRender).toEqual(firstRender);
  });
});
