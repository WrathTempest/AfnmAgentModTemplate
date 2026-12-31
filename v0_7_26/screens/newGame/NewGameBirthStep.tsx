import type { Dispatch, SetStateAction } from 'react';
import { PhysicalStatPicker } from '../../components/game/PhysicalStatPicker';
import { physicalStatToName } from '../../types/stat';
import {
  adjustStartingStat,
  initialStartingStats,
  maximumStartingStat,
  minimumStartingStat,
  pointBuyBudget,
  remainingStatPoints,
  StartingStats,
  startingStatCosts,
} from '../../util/newGamePointBuy';
import { t } from '../../util/translation';

interface NewGameBirthStepProps {
  startingStats: StartingStats;
  setStartingStats: Dispatch<SetStateAction<StartingStats>>;
}

export const NewGameBirthStep = ({ startingStats, setStartingStats }: NewGameBirthStepProps) => {
  const points = remainingStatPoints(startingStats);
  return (
    <PhysicalStatPicker
      points={points}
      budget={pointBuyBudget}
      onReset={() => setStartingStats(initialStartingStats)}
      resetDisabled={points === pointBuyBudget}
      onAdjust={(stat, change) =>
        setStartingStats((stats) => adjustStartingStat(stats, stat, change))
      }
      getRow={(stat) => {
        const value = startingStats[stat];
        const cost =
          value < maximumStartingStat ? startingStatCosts[value + 1] - startingStatCosts[value] : 0;
        return {
          name: t(physicalStatToName[stat], {}, 'physicalStat'),
          value,
          minimum: minimumStartingStat,
          canIncrease: value < maximumStartingStat && points >= cost,
          hint:
            value === maximumStartingStat
              ? t('Maximum')
              : t('Next: {cost} [[{cost} | 1 : point | points]]', { cost }),
        };
      }}
    />
  );
};
