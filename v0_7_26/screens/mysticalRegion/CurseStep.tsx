import { selectGemUsage } from '../../util/attunementGems';
import { vesselTrophy } from '../../data/items/trophies/vesselTrophy';
import { blessings } from '../../data/mysticalRegion/blessings/blessings';
import { CombatEntity, MysticalKeyItem, RewardPool, RootState } from '../../types';
import { selectMysticalRegionCurseChoices } from '../../util/mysticalRegionCurseChoices';
import { CursePortal } from './CursePortal';
import Prando from 'prando';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { trophyRewardPool } from './trophyRewardPool';

interface CurseStepProps {
  mysticalKey: MysticalKeyItem;
  rngSeed: string;
  curseEntity: CombatEntity;
  rewardPools: RewardPool[];
}

export const CurseStep: React.FC<CurseStepProps> = ({
  mysticalKey,
  rngSeed,
  curseEntity,
  rewardPools,
}) => {
  const inventory = useSelector((state: RootState) => state.inventory);
  const usage = useSelector(selectGemUsage);
  const region = useSelector((state: RootState) => state.mysticalRegion);

  const choices = useMemo(() => {
    const choiceRng = new Prando(rngSeed);
    const bonusRewardPool =
      mysticalKey.name.includes('Corrupt') &&
      !inventory.items.some((item) => item.name === vesselTrophy.name && item.stacks > 0) &&
      !inventory.storage?.some((item) => item.name === vesselTrophy.name && item.stacks > 0) &&
      !region.rewards.includes(vesselTrophy.name)
        ? [trophyRewardPool]
        : [];

    return selectMysticalRegionCurseChoices({
      cursePool: blessings,
      rewardPool: rewardPools,
      usage,
      bonusRewardPool,
      alreadyChosenCurseNames: region.curses,
      count: 3,
      pickIndex: (poolLength) => choiceRng.nextInt(0, poolLength - 1),
    });
  }, [
    inventory.items,
    inventory.storage,
    mysticalKey.name,
    region.curses,
    region.rewards,
    rewardPools,
    rngSeed,
    usage,
  ]);

  return choices.map(({ curse, reward }) => (
    <CursePortal
      key={curse.buff.name}
      curse={curse}
      reward={reward}
      rng={new Prando(`${rngSeed}:cursePortal:${curse.buff.name}`)}
      curseEntity={curseEntity}
    />
  ));
};
