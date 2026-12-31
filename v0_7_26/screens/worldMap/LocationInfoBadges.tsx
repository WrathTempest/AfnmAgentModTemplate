import { cssVariableStyle } from '../../util/inlineStyles';
import { Typography, Box } from '@mui/material';
import React from 'react';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { createGoldenCrosshatchPreset } from '../../util/crosshatchPatterns';
import { getReputationTierName } from '../../util/getReputationTierName';
import {
  GameLocation,
  realmToName,
  realmToTier,
  reputationTierToReputation,
  reputationPerTier,
  reputationTierToName,
} from '../../types';
import { t } from '../../util/translation';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { evalExp } from '../../util/evalExpNoFloor';

interface LocationInfoBadgesProps {
  selected: GameLocation;
  reputation: number;
}

export const LocationInfoBadges: React.FC<LocationInfoBadgesProps> = ({ selected, reputation }) => {
  const { flags } = useGameFlags();
  const showReputation =
    selected.reputationName &&
    (!selected.reputationCondition || evalExp(selected.reputationCondition, flags) > 0);

  return (
    <>
      {showReputation && (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <TooltipLine>{t(selected.reputationName!)}</TooltipLine>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {reputation < reputationTierToReputation.exalted
                    ? t('{amount} more to {tier}.', {
                        amount: reputationPerTier - (reputation % reputationPerTier),
                        tier: t(
                          reputationTierToName[
                            getReputationTierName(reputation + reputationPerTier)
                          ],
                          {},
                          'reputationTier',
                        ),
                      })
                    : t('Max')}
                </Typography>
              </Box>
            </GameTooltipBox>
          )}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              position: 'absolute',
              width: '100%',
              top: '-10px',
            }}
          >
            <Box
              style={cssVariableStyle({
                '--afnm-finish-locationinfobadges-6-0': createGoldenCrosshatchPreset('smallBox'),
              })}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                background: 'rgb(10,10,10)',
                borderRadius: '5px',
                border: '2px solid gold',
                position: 'relative',

                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: '0',
                  right: '0',
                  bottom: '0',
                  width: '50%',
                  background: 'var(--afnm-finish-locationinfobadges-6-0)',
                  mask: 'linear-gradient(90deg, transparent 0%, transparent 40%, black 100%)',
                  WebkitMask: 'linear-gradient(90deg, transparent 0%, transparent 40%, black 100%)',
                  pointerEvents: 'none',
                },

                '& > *': { position: 'relative', zIndex: 1 },
              }}
            >
              <Typography
                sx={{
                  pr: 2,
                  lineHeight: '5px',
                  fontSize: '110%',
                  color: 'gold',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t(selected.reputationName!, {}, 'relationship')}
              </Typography>
              <Typography
                aria-label={t('Reputation: {tier}', {
                  tier: t(
                    reputationTierToName[getReputationTierName(reputation)],
                    {},
                    'reputationTier',
                  ),
                })}
                sx={{
                  px: 2,
                  fontSize: '150%',
                  color: 'white',
                  textAlign: 'center',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t(reputationTierToName[getReputationTierName(reputation)], {}, 'reputationTier')}
              </Typography>
            </Box>
          </Box>
        </GameTooltip>
      )}

      {selected.realm && (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <TooltipLine>
                  {t('The strength of the enemies present in this location.')}
                </TooltipLine>
              </Box>
            </GameTooltipBox>
          )}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              position: 'absolute',
              width: '100%',
              top: '-10px',
            }}
          >
            <Box
              style={cssVariableStyle({
                '--afnm-finish-locationinfobadges-14-0': createGoldenCrosshatchPreset('smallBox'),
              })}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                background: 'rgb(10,10,10)',
                borderRadius: '5px',
                border: '2px solid gold',
                position: 'relative',

                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: '0',
                  right: '0',
                  bottom: '0',
                  width: '50%',
                  background: 'var(--afnm-finish-locationinfobadges-14-0)',
                  mask: 'linear-gradient(90deg, transparent 0%, transparent 40%, black 100%)',
                  WebkitMask: 'linear-gradient(90deg, transparent 0%, transparent 40%, black 100%)',
                  pointerEvents: 'none',
                },

                '& > *': { position: 'relative', zIndex: 1 },
              }}
            >
              <Typography
                sx={{
                  pr: 2,
                  lineHeight: '5px',
                  fontSize: '110%',
                  color: 'gold',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t('Danger')}
              </Typography>
              <Typography
                aria-label={t(
                  `Danger: ${realmToName[selected.realm]} (${realmToTier[selected.realm]}) ${selected.realmProgress ?? ''}`,
                )}
                sx={{
                  px: 2,
                  fontSize: '150%',
                  color: 'white',
                  textAlign: 'center',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t(
                  `${realmToName[selected.realm]} (${realmToTier[selected.realm]}) ${selected.realmProgress ?? ''}`,
                )}
              </Typography>
            </Box>
          </Box>
        </GameTooltip>
      )}
    </>
  );
};
