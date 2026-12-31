import { selectGemUsage } from '../../util/attunementGems';
import { vesselTrophy } from '../../data/items/trophies/vesselTrophy';
import { blessings } from '../../data/mysticalRegion/blessings/blessings';
import { BlessingPortal } from './BlessingPortal';
import { CursePortal } from './CursePortal';
import { CombatEntity, MysticalKeyItem, RewardPool, RootState } from '../../types';
import Prando from 'prando';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  selectMysticalRegionBlessingChoices,
  selectMysticalRegionCurseChoices,
} from '../../util/mysticalRegionCurseChoices';
import { trophyRewardPool } from './trophyRewardPool';

interface BlessingStepProps {
  mysticalKey: MysticalKeyItem;
  rngSeed: string;
  playerEntity: CombatEntity;
  curseEntity: CombatEntity;
  rewardPools: RewardPool[];
}

export const BlessingStep: React.FC<BlessingStepProps> = ({
  mysticalKey,
  rngSeed,
  playerEntity,
  curseEntity,
  rewardPools,
}) => {
  const inventory = useSelector((state: RootState) => state.inventory);
  const usage = useSelector(selectGemUsage);
  const region = useSelector((state: RootState) => state.mysticalRegion);
  const { curseChoices, blessingChoices } = useMemo(() => {
    const choiceRng = new Prando(rngSeed);
    const pickIndex = (poolLength: number) => choiceRng.nextInt(0, poolLength - 1);
    const bonusRewardPool =
      mysticalKey.name.includes('Corrupt') &&
      !inventory.items.some((item) => item.name === vesselTrophy.name && item.stacks > 0) &&
      !inventory.storage?.some((item) => item.name === vesselTrophy.name && item.stacks > 0) &&
      !region.rewards.includes(vesselTrophy.name)
        ? [trophyRewardPool]
        : [];
    const curseChoices =
      choiceRng.nextInt(0, 3) === 0
        ? selectMysticalRegionCurseChoices({
            cursePool: blessings,
            rewardPool: rewardPools,
            usage,
            bonusRewardPool,
            alreadyChosenCurseNames: region.curses,
            count: 1,
            pickIndex,
          })
        : [];
    const blessingChoices = selectMysticalRegionBlessingChoices({
      blessingPool: blessings,
      alreadyChosenBlessingNames: [
        ...region.blessings,
        ...curseChoices.map((choice) => choice.curse.buff.name),
      ],
      count: 3 - curseChoices.length,
      pickIndex,
    });

    return { curseChoices, blessingChoices };
  }, [
    inventory.items,
    inventory.storage,
    mysticalKey.name,
    region.blessings,
    region.curses,
    region.rewards,
    rewardPools,
    rngSeed,
    usage,
  ]);

  return (
    <>
      {/* A blessing step can offer a curse too. Curse effects target enemies, while
          the blessing portals below still preview against the player. */}
      {curseChoices.map(({ curse, reward }) => (
        <CursePortal
          key={curse.buff.name}
          curse={curse}
          reward={reward}
          rng={new Prando(`${rngSeed}:cursePortal:${curse.buff.name}`)}
          curseEntity={curseEntity}
        />
      ))}
      {blessingChoices.map((blessing) => (
        <BlessingPortal
          key={blessing.buff.name}
          blessing={blessing}
          rng={new Prando(`${rngSeed}:blessingPortal:${blessing.buff.name}`)}
          playerEntity={playerEntity}
        />
      ))}
    </>
  );
};
