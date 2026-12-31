import { DrinkElixirRow } from '../../../components/game/DrinkElixirRow';
import { getEffectivePhysicalStats } from '../../../util/getEffectivePhysicalStats';
import { ArrowRightAlt, Check, Close } from '@mui/icons-material';
import { Box, Divider, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { GameDialog } from '../../../components/game/GameDialog';
import { GameButton } from '../../../components/mui/GameButton';
import { PhysicalStatPickerButton } from '../../../components/game/PhysicalStatPickerButton';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import {
  Realm,
  RealmProgress,
  realmProgress,
  realmToName,
  realmToTier,
} from '../../../types/realm';
import type { PhysicalStatistic } from '../../../types/stat';
import { getCurrentForgedStatName } from '../../../util/getMeridianEffects';
import { physicalStatistics, physicalStatToName } from '../../../types/stat';
import { t } from '../../../util/translation';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../../../data/items/breakthrough/bottleneck';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { formatNumber } from '../../../util/formatNumber';
import { getBottleneckPill } from '../../../util/getBottleneckPill';

interface MinorBreakthroughDialogProps {
  realm: Realm;
  currentProgress: RealmProgress;
  selectedProgress: RealmProgress | undefined;
  onClose: () => void;
  onBegin: (stat: PhysicalStatistic) => void;
}

export const MinorBreakthroughDialog: React.FC<MinorBreakthroughDialogProps> = ({
  realm,
  currentProgress,
  selectedProgress,
  onClose,
  onBegin,
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);
  const [selectedStat, setSelectedStat] = useState<PhysicalStatistic | undefined>(undefined);

  useEffect(() => {
    setSelectedStat(undefined);
  }, [selectedProgress]);

  if (!selectedProgress) {
    return null;
  }

  const pill = getBottleneckPill(realm, selectedProgress, inventory.items, breakthrough);
  const requiredPill =
    pill ??
    (selectedProgress === 'Middle'
      ? bottleneckBreakthroughPillMap[realm]
      : bottleneckBreakthroughPillPlusMap[realm]);
  const requiredQi = getBreakthroughQi(realm, currentProgress);
  const hasRequiredQi = player.qi >= requiredQi;
  const hasPill = Boolean(pill);
  const isNextBottleneck =
    realm === player.realm &&
    currentProgress === player.realmProgress &&
    realmProgress.indexOf(selectedProgress) === realmProgress.indexOf(currentProgress) + 1;
  const canBegin = isNextBottleneck && hasRequiredQi && hasPill && Boolean(selectedStat);
  const blockingReason =
    !isNextBottleneck || !hasRequiredQi || !hasPill
      ? t('Missing requirements')
      : !selectedStat
        ? t('Choose a physical statistic')
        : '';

  return (
    <GameDialog
      id="minor-breakthrough"
      onClose={onClose}
      showBackdrop
      width="sm"
      height="90vh"
      removePad
      title={t('{tier} bottleneck', { tier: currentProgress })}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          p: 3,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mt: 2,
            mb: 4,
            flexWrap: 'wrap',
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
              color: 'rgba(255, 174, 0, 1)',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t(`${realmToName[realm]} (${realmToTier[realm]}) {progress}`, {
              progress: currentProgress,
            })}
          </Typography>
          <ArrowRightAlt sx={{ mx: 1 }} />
          <Typography
            sx={{
              color: 'rgba(255, 230, 0, 1)',
              fontSize: '120%',
              fontWeight: 600,
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t(`${realmToName[realm]} (${realmToTier[realm]}) {progress}`, {
              progress: selectedProgress,
            })}
          </Typography>
        </Box>
        <Box
          sx={{
            flexGrow: 1,
            overflowY: 'auto',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ my: 'auto', flexShrink: 0 }}>
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '140%',
                fontWeight: 600,
                mb: 1,
              }}
            >
              {t('Choose one physical statistic to improve.')}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 2,
              }}
            >
              {physicalStatistics.map((stat) => {
                const currentValue = player.physicalStats[stat] ?? 10;
                const isForged = breakthrough.bodyForging?.forging?.forgedStats[stat];
                const statName = isForged
                  ? t(
                      getCurrentForgedStatName(
                        breakthrough,
                        stat,
                        getEffectivePhysicalStats(player.physicalStats, breakthrough)[stat],
                      ),
                    )
                  : t(physicalStatToName[stat], {}, 'physicalStat');
                return (
                  <PhysicalStatPickerButton
                    key={stat}
                    stat={stat}
                    statName={statName}
                    currentValue={currentValue}
                    bonus={selectedStat === stat ? 1 : undefined}
                    selected={selectedStat === stat}
                    isForged={isForged}
                    breakthrough={breakthrough}
                    player={player}
                    onClick={() => setSelectedStat(stat)}
                  />
                );
              })}
            </Box>
          </Box>
        </Box>
        <Box sx={{ flexShrink: 0, pt: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Divider sx={{ flexGrow: 1 }} />
            <Typography sx={{ fontSize: '150%', fontWeight: 600, mx: 1 }}>
              {t('Requirements')} {Number(hasRequiredQi) + Number(hasPill)} / 2
            </Typography>
            <Divider sx={{ flexGrow: 1 }} />
          </Box>
          <Box component="ul" sx={{ m: 0, pl: 3, pr: 1 }}>
            <li>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  sx={{ flexGrow: 1, color: hasRequiredQi ? 'success.main' : 'error.main' }}
                >
                  {t('Qi: {current} / {required}', {
                    current: formatNumber(player.qi),
                    required: formatNumber(requiredQi),
                  })}
                </Typography>
                {hasRequiredQi ? (
                  <Check aria-label={t('Requirement met')} sx={{ color: 'success.main' }} />
                ) : (
                  <Close aria-label={t('Requirement not met')} sx={{ color: 'error.main' }} />
                )}
              </Box>
            </li>
            <li>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography>
                    {parseTooltipLine(
                      t('<itm>{item}</itm> x1', {
                        item: t(requiredPill.displayName ?? requiredPill.name),
                      }),
                    )}
                  </Typography>
                  <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
                    {hasPill
                      ? t('Consumed when you begin the breakthrough.')
                      : t('No suitable Bottleneck Pill in your inventory.')}
                  </Typography>
                </Box>
                {hasPill ? (
                  <Check aria-label={t('Requirement met')} sx={{ color: 'success.main' }} />
                ) : (
                  <Close aria-label={t('Requirement not met')} sx={{ color: 'error.main' }} />
                )}
              </Box>
            </li>
          </Box>
        </Box>
        {!hasRequiredQi && (
          <Box sx={{ mt: 2 }}>
            <DrinkElixirRow />
          </Box>
        )}
        <Typography
          id="minor-breakthrough-blocker"
          role="status"
          sx={{
            textAlign: 'center',
            color: 'text.secondary',
            mt: 2,
            minHeight: '1.5em',
            flexShrink: 0,
          }}
        >
          {blockingReason}
        </Typography>
        <GameButton
          fancyBorder
          disabled={!canBegin}
          aria-describedby="minor-breakthrough-blocker"
          onClick={() => {
            if (canBegin && selectedStat) {
              onBegin(selectedStat);
            }
          }}
          sx={{ mt: 1, flexShrink: 0 }}
        >
          {t('Begin Breakthrough')}
        </GameButton>
      </Box>
    </GameDialog>
  );
};
