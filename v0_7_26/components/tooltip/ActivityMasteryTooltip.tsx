import { bigSpender } from '../../data/auction/auctionResources';
import type { ActivityTechnique, ResolvedActivityMastery } from '../../util/activityMastery';
import {
  getActivityMasteryTooltipString,
  masteryResource,
} from '../../util/getActivityMasteryTooltipString';
import { t } from '../../util/translation';
import { AuctionResourceTooltip } from './AuctionResourceTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { IntimateResourceTooltip } from './IntimateResourceTooltip';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';

export function ActivityMasteryTooltip({
  entry,
  technique,
}: {
  entry: ResolvedActivityMastery;
  technique: ActivityTechnique;
}) {
  const { mastery } = entry;
  const resource = masteryResource(entry);
  const buff =
    mastery?.kind === 'effect'
      ? mastery.effects.find((e) => e.kind === 'createBuff')?.buff
      : undefined;
  const usesBigSpender =
    mastery?.kind === 'bigSpender' ||
    (mastery?.kind === 'upgrade' && mastery.upgradeKey === 'riskyGamble');
  return (
    <>
      <GameTooltipBox>
        <TooltipLine>
          {parseTooltipLine(getActivityMasteryTooltipString(entry, technique))}
        </TooltipLine>
        {buff && (
          <TooltipLine>
            {t(
              'The effect starts on this turn. Using it again while active does not stack or refresh it.',
            )}
          </TooltipLine>
        )}
      </GameTooltipBox>
      {resource && <IntimateResourceTooltip resource={resource} aux />}
      {usesBigSpender && <AuctionResourceTooltip resource={bigSpender} aux />}
    </>
  );
}
