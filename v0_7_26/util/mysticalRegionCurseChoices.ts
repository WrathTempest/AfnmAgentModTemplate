import { Blessing, rarities, RewardPool } from '../types';

import { chooseWithCombatBias } from './combatUsageBias';
import { getGemPoolScore } from './attunementGems';
import type { GameDataState } from '../types/reduxState';

interface SelectMysticalRegionCurseChoicesArgs {
  usage?: Pick<GameDataState, 'combatUsageBias' | 'craftingActionUses'>;
  cursePool: readonly Blessing[];
  rewardPool: readonly RewardPool[];
  bonusRewardPool?: readonly RewardPool[];
  alreadyChosenCurseNames: readonly string[];
  count: number;
  pickIndex: (poolLength: number) => number;
}

interface SelectMysticalRegionBlessingChoicesArgs {
  blessingPool: readonly Blessing[];
  alreadyChosenBlessingNames: readonly string[];
  count: number;
  pickIndex: (poolLength: number) => number;
}

export interface MysticalRegionCurseChoice {
  curse: Blessing;
  reward: RewardPool;
}

const getWeight = (rarity: Blessing['rarity'] | RewardPool['rarity']): number =>
  rarities.length - rarities.indexOf(rarity);

const getWeightedPool = <T extends Blessing | RewardPool>(pool: readonly T[]): T[] =>
  pool.flatMap((entry) => Array<T>(getWeight(entry.rarity)).fill(entry));

const pickFromPool = <T>(pool: readonly T[], pickIndex: (poolLength: number) => number): T => {
  const index = Math.max(0, Math.min(pool.length - 1, pickIndex(pool.length)));
  return pool[index];
};

export function selectMysticalRegionCurseChoices({
  cursePool,
  rewardPool,
  bonusRewardPool = [],
  usage,
  alreadyChosenCurseNames,
  count,
  pickIndex,
}: SelectMysticalRegionCurseChoicesArgs): MysticalRegionCurseChoice[] {
  if (count <= 0 || (rewardPool.length === 0 && bonusRewardPool.length === 0)) return [];

  const selectedNames = new Set(alreadyChosenCurseNames);
  const offeredGemPools = new Set<string>();
  const weightedRewards = [...getWeightedPool(rewardPool), ...bonusRewardPool];
  const choices: MysticalRegionCurseChoice[] = [];

  while (choices.length < count) {
    const availableCurses = cursePool.filter(
      (curse) =>
        curse.restriction !== 'player' &&
        curse.restriction !== 'custom' &&
        !selectedNames.has(curse.buff.name),
    );
    const weightedCurses = getWeightedPool(availableCurses);
    if (weightedCurses.length === 0) break;

    const curse = pickFromPool(weightedCurses, pickIndex);
    const reward = pickFromPool(weightedRewards, pickIndex);
    const poolOptions = reward.attunementPools;
    if (poolOptions?.length) {
      const remaining = poolOptions.filter((pool) => !offeredGemPools.has(pool.name));
      const selectedPool = chooseWithCombatBias(
        remaining.length ? remaining : poolOptions,
        (pool) => getGemPoolScore(pool, usage),
        () => pickIndex(1000000) / 1000000,
      );
      if (selectedPool) {
        choices.push({ curse, reward: selectedPool });
        offeredGemPools.add(selectedPool.name);
      }
    } else {
      choices.push({ curse, reward });
    }
    selectedNames.add(curse.buff.name);
  }

  return choices;
}

export function selectMysticalRegionBlessingChoices({
  blessingPool,
  alreadyChosenBlessingNames,
  count,
  pickIndex,
}: SelectMysticalRegionBlessingChoicesArgs): Blessing[] {
  if (count <= 0) return [];

  const selectedNames = new Set(alreadyChosenBlessingNames);
  const choices: Blessing[] = [];

  while (choices.length < count) {
    const availableBlessings = blessingPool.filter(
      (blessing) =>
        blessing.restriction !== 'enemy' &&
        blessing.restriction !== 'custom' &&
        !selectedNames.has(blessing.buff.name),
    );
    const weightedBlessings = getWeightedPool(availableBlessings);
    if (weightedBlessings.length === 0) break;

    const blessing = pickFromPool(weightedBlessings, pickIndex);
    choices.push(blessing);
    selectedNames.add(blessing.buff.name);
  }

  return choices;
}
