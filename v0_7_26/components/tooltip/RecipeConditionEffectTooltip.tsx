import React from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { Box, Typography, useTheme } from '@mui/material';
import { parseTooltipLine } from './tooltipUtils';
import { TooltipLine } from './TooltipLine';
import { t } from '../../util/translation';
import {
  craftingConditionToIcon,
  craftingConditionToColour,
  craftingConditionToName,
} from '../../types/crafting';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { pathOfSublimeCraftingComplete } from '../../data/quests/pathOfSublimeCrafting';
import { getIconStroke } from '../../util/getIconStroke';
import type { RecipeConditionEffectTooltipProps } from '../../types/components';

export const RecipeConditionEffectTooltip: React.FC<RecipeConditionEffectTooltipProps> = ({
  conditionType,
}) => {
  const theme = useTheme();
  const flags = useSelector((state: RootState) => state.gameData.flags);

  const canSublime = flags[pathOfSublimeCraftingComplete] === 1;

  const harmonySentence = canSublime
    ? t('How beneficial the conditions are is influenced by your current <name>Harmony</name>.')
    : '';

  return (
    <GameTooltipBox>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}
      >
        <Typography
          sx={{
            fontSize: '200%',
            fontWeight: 600,
            ml: 2,
          }}
        >
          {t(conditionType.displayName ?? conditionType.name)}
        </Typography>
        <TooltipLine
          sx={{
            fontSize: '120%',
            ml: 2,
            mb: 2,
          }}
        >
          {parseTooltipLine(
            t(
              'Crafting conditions provide a variety of effects that can help or hinder the craft. {harmonySentence} The current recipe has the following effects:',
              { harmonySentence },
            ),
          )}
        </TooltipLine>
        {['neutral', 'positive', 'veryPositive', 'negative', 'veryNegative'].map((condition) => {
          const effect = conditionType.conditionEffects[condition];
          const Icon = craftingConditionToIcon[condition];
          const conditionColour = Object.entries(craftingConditionToColour).find(
            ([key]) => key === condition,
          )?.[1];
          return (
            <Box
              sx={{
                display: 'flex',
                gap: 2,
              }}
            >
              <Typography
                style={{
                  color: conditionColour,
                }}
                sx={{
                  fontWeight: 600,
                  fontSize: '120%',
                  minWidth: '150px',
                  textAlign: 'right',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  flexShrink: 0,
                }}
              >
                {t(craftingConditionToName[condition], {}, 'craftingCondition')}
              </Typography>
              <Box
                style={{
                  background: conditionColour,
                }}
                sx={{
                  display: 'flex',
                  alignSelf: 'center',
                  border: '3px outset gold',
                  borderRadius: '50%',
                }}
              >
                <Icon
                  sx={{}}
                  style={{
                    color: conditionColour,
                    ...{
                      stroke: getIconStroke(theme),
                    },
                  }}
                />
              </Box>
              <TooltipLine
                sx={{
                  fontSize: '120%',
                }}
              >
                {parseTooltipLine(t(effect.tooltip))}
              </TooltipLine>
            </Box>
          );
        })}
      </Box>
    </GameTooltipBox>
  );
};
