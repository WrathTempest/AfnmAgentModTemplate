import {
  getActivityMasteryTooltipString,
  getIntimateLossTooltip,
} from '../../util/getActivityMasteryTooltipString';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { activityMasteries } from '../../util/activityMastery';
import React from 'react';
import { Avatar, Box, Typography } from '@mui/material';
import { intimateTechniqueTypeToName, intimateResourceToName } from '../../types/dualCultivation';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { IntimateResourceTooltip } from './IntimateResourceTooltip';
import { t } from '../../util/translation';
import { getIntimateTechniqueTooltipString } from '../../util/getIntimateTechniqueTooltipString';
import type { IntimateTechniqueTooltipProps } from '../../types/components';

export const IntimateTechniqueTooltip: React.FC<IntimateTechniqueTooltipProps> = ({
  technique,
  resources,
  typeMultiplier,
  satisfactionMultiplier,
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  const masteries = activityMasteries(player, technique);
  const adjustedEnergyCost = Math.floor(
    technique.energyCost * (1 - Math.min(0.5, resources.rhythm * 0.1)),
  );

  const effectsDescription = getIntimateTechniqueTooltipString(technique, {
    resources,
    typeMultiplier,
    satisfactionMultiplier,
  });

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              mb: 1,
            }}
          >
            <Avatar
              sx={{
                width: '48px',
                height: '48px',
                mr: 1,
                border: '1px outset gold',
                background: 'rgb(50,50,50)',
              }}
              src={technique.icon}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t(technique.displayName ?? technique.name)}
            </Typography>
          </Box>

          <TooltipLine
            sx={{
              my: 1,
            }}
          >
            {parseTooltipLine(t('Consumes <num>{cost}</num> Energy', { cost: adjustedEnergyCost }))}
          </TooltipLine>

          {technique.resourceCosts &&
            technique.resourceCosts.map((cost) => (
              <TooltipLine
                key={cost.resource}
                sx={{
                  my: 1,
                }}
              >
                {parseTooltipLine(
                  t('Requires <num>{amount}</num> {resource}', {
                    amount: cost.amount,
                    resource: t(intimateResourceToName[cost.resource], {}, 'intimateResource'),
                  }),
                )}
              </TooltipLine>
            ))}

          <TooltipLine>{parseTooltipLine(effectsDescription)}</TooltipLine>
          {getIntimateLossTooltip(technique) && (
            <TooltipLine>{parseTooltipLine(getIntimateLossTooltip(technique))}</TooltipLine>
          )}
          {masteries.map((m, i) => (
            <TooltipLine key={i}>
              {parseTooltipLine(getActivityMasteryTooltipString(m, technique))}
            </TooltipLine>
          ))}

          <Box
            sx={{
              display: 'flex',
              mt: 2,
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography>
              {t('{techniqueType} Technique', {
                techniqueType: t(intimateTechniqueTypeToName[technique.type]),
              })}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {technique.effects
        .filter((e) => e.kind !== 'satisfaction')
        .map((e) => (
          <IntimateResourceTooltip resource={e.kind} value={e.amount} aux />
        ))}
    </>
  );
};
