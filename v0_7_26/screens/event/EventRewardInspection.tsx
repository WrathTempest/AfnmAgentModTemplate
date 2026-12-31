import type { RefObject } from 'react';
import { Typography } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import type { HistoryItem } from '../../types/reduxState';
import { t } from '../../util/translation';
import EventHistoryComponent from './EventHistoryComponent';

export function EventRewardInspection({
  target,
  rewards,
}: {
  target: RefObject<HTMLDivElement | null>;
  rewards: readonly HistoryItem[];
}) {
  return (
    <GameTooltip
      controllerTarget={target}
      disabled={!rewards.length}
      provider={() => (
        <GameTooltipBox>
          <Typography sx={{ fontSize: '140%', fontWeight: 600 }}>{t('Rewards')}</Typography>
          <EventHistoryComponent historyItems={rewards} />
        </GameTooltipBox>
      )}
    >
      <span hidden>{t('Rewards')}</span>
    </GameTooltip>
  );
}
