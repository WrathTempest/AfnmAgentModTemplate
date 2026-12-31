import { Check, Close } from '@mui/icons-material';
import { cssVariableStyle } from '../../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { GameButton } from '../../../components/mui/GameButton';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../../components/tooltip/GameTooltipBox';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { ResponsiveTypography } from '../../../components/mui/ResponsiveTypography';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../../../data/items/breakthrough/bottleneck';
import type { RootState } from '../../../store';
import {
  Realm,
  RealmProgress,
  realmProgress,
  realmToName,
  realmToTier,
} from '../../../types/realm';
import { getBottleneckPill } from '../../../util/getBottleneckPill';
import { formatNumber } from '../../../util/formatNumber';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';
import { t } from '../../../util/translation';

interface BottleneckBreakthroughButtonProps {
  tier: RealmProgress;
  realm: Realm;
  hasRequiredQi: boolean;
  doBottleneckBreakthrough: boolean;
  keepVisible?: boolean;
  onBottleneckBreakthrough: (tier: RealmProgress) => void;
}

export const BottleneckBreakthroughButton: React.FC<BottleneckBreakthroughButtonProps> = ({
  tier,
  realm,
  hasRequiredQi,
  doBottleneckBreakthrough,
  keepVisible = false,
  onBottleneckBreakthrough,
}) => {
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);

  const tierIndex = realmProgress.indexOf(tier);
  const bottleneckStage = realmProgress[tierIndex - 1];
  const playerIndex = realmProgress.indexOf(player.realmProgress);

  let border = '5px outset darkgrey';

  const pill = getBottleneckPill(realm, tier, inventory.items, breakthrough);
  const requiredPill =
    pill ??
    (tier === 'Middle'
      ? bottleneckBreakthroughPillMap[realm]
      : bottleneckBreakthroughPillPlusMap[realm]);
  const hasPill = Boolean(pill);
  const isCurrentTier = tierIndex === playerIndex + 1;
  const [currentTierBeforeAnimation, setCurrentTierBeforeAnimation] = useState(isCurrentTier);
  useEffect(() => {
    if (!keepVisible) setCurrentTierBeforeAnimation(isCurrentTier);
  }, [isCurrentTier, keepVisible]);
  const showCurrentTier = keepVisible ? currentTierBeforeAnimation : isCurrentTier;
  const isPreviousBottleneck = tierIndex <= playerIndex;
  const requiredQi = getBreakthroughQi(realm, bottleneckStage);
  const hasRequiredQiForTier = player.qi >= requiredQi;
  const metRequirements = Number(hasRequiredQiForTier) + Number(hasPill);

  const tooltipProvider = () => (
    <GameTooltipBox>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography
          style={{
            fontWeight: isPreviousBottleneck ? undefined : 600,
          }}
          sx={{
            fontSize: '120%',
          }}
        >
          {t(`${realmToName[realm]} (${realmToTier[realm]}) {tier} Bottleneck`, {
            tier: bottleneckStage,
          })}
        </Typography>
        {!isPreviousBottleneck && (
          <>
            <Typography
              sx={{
                lineHeight: '0px',
                mt: 2,
              }}
            >
              {t('Requirements:')}
            </Typography>
            <ul>
              <li>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography sx={{ flexGrow: 1 }}>
                    {parseTooltipLine(
                      t('<num>{qi}</num> Qi', {
                        qi: `${formatNumber(player.qi)} / ${formatNumber(requiredQi)}`,
                      }),
                    )}
                  </Typography>
                  {hasRequiredQiForTier ? (
                    <Check aria-hidden="true" sx={{ color: 'green', ml: 1 }} />
                  ) : (
                    <Close aria-hidden="true" sx={{ color: 'red', ml: 1 }} />
                  )}
                </Box>
              </li>
              <li>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography sx={{ flexGrow: 1 }}>
                    {parseTooltipLine(
                      t('<itm>{item}</itm> x1', {
                        item: t(requiredPill.displayName ?? requiredPill.name),
                      }),
                    )}
                  </Typography>
                  {hasPill ? (
                    <Check aria-hidden="true" sx={{ color: 'green', ml: 1 }} />
                  ) : (
                    <Close aria-hidden="true" sx={{ color: 'red', ml: 1 }} />
                  )}
                </Box>
              </li>
            </ul>
            <Typography sx={{ textAlign: 'right', fontWeight: 600 }}>
              {metRequirements} / 2
            </Typography>
          </>
        )}
      </Box>
    </GameTooltipBox>
  );

  if (isPreviousBottleneck) {
    border = '5px outset goldenrod';
  }

  const handleBottleneckBreakthrough = () => {
    onBottleneckBreakthrough(tier);
    playSfx('Confirm');
  };

  return (
    <Box
      sx={{
        position: 'relative',
      }}
    >
      {showCurrentTier && (!doBottleneckBreakthrough || keepVisible) && (
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            top: -115,
            transform: 'translate3d(-50%, 0, 0)',
          }}
        >
          <GameButton
            disabled={doBottleneckBreakthrough}
            onClick={handleBottleneckBreakthrough}
            selected={hasRequiredQi && hasPill}
            data-controller-default="true"
            fancyBorder
            sx={{
              whiteSpace: 'nowrap',
              fontSize: '120%',
              background: 'rgb(25,25,25)',
              color: 'gold',
              border: '5px outset black',
              '&:hover': {
                background: 'rgb(45,45,45)',
              },
            }}
          >
            {t('Pass Bottleneck')}
          </GameButton>
          <Box
            sx={{
              position: 'relative',
              alignSelf: 'center',
              width: '0px',
              height: '0px',
              border: '15px solid transparent',
              borderBottom: 0,
              borderTop: '40px solid goldenrod',
            }}
          />
        </Box>
      )}
      <GameTooltip provider={tooltipProvider}>
        <Box
          sx={{
            position: 'absolute',
            bottom: -2,
            left: -30,
            width: '60px',
            height: '60px',
            pointerEvents: 'all',
            zIndex: 10,
          }}
        >
          <Box
            style={cssVariableStyle({
              '--afnm-bottleneckbreakthroughbutton-27-0': border,
            })}
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',

              background: `
                  radial-gradient(
                    ellipse at center,
                    rgba(0, 0, 0, 0.98) 0%,
                    rgba(5, 5, 5, 0.95) 30%,
                    rgba(10, 10, 10, 0.93) 50%,
                    rgba(15, 15, 15, 0.91) 70%,
                    rgba(20, 20, 20, 0.9) 100%
                  ),
                  linear-gradient(180deg,
                    rgba(10, 10, 10, 0.95) 0%,
                    rgba(5, 5, 5, 0.97) 100%
                  )
                `,

              borderRadius: '50%',

              boxShadow: `
                  inset 0 2px 4px rgba(0, 0, 0, 0.3),
                  inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                  inset 2px 0 4px rgba(0, 0, 0, 0.2),
                  inset -2px 0 4px rgba(0, 0, 0, 0.2),
                  0 2px 4px rgba(0, 0, 0, 0.3),
                  0 0 12px rgba(212, 175, 55, 0.25)
                `,

              border: 'var(--afnm-bottleneckbreakthroughbutton-27-0)',
              position: 'relative',
              overflow: 'hidden',

              '&::after': {
                content: '""',
                position: 'absolute',
                top: '3px',
                left: '3px',
                right: '3px',
                bottom: '3px',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                borderRadius: '50%',
                pointerEvents: 'none',
              },
            }}
          >
            <ResponsiveTypography
              sx={{
                textAlign: 'center',
                fontWeight: 600,
                color: 'gold',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t(bottleneckStage)}
            </ResponsiveTypography>
          </Box>
        </Box>
      </GameTooltip>
    </Box>
  );
};
