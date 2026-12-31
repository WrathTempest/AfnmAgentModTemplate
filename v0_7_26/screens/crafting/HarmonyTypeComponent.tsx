import { Box } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { harmonyConfigs } from '../../harmony';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { harmonyUI } from '../../data/tutorial/tutorialIds';
import { t } from '../../util/translation';

export const HarmonyTypeComponent: React.FC = () => {
  const harmonyData = useSelector(
    (state: RootState) => state.crafting.progressState?.harmonyTypeData,
  );
  const harmonyType = useSelector((state: RootState) => state.crafting.recipeStats?.harmonyType);
  const isSublimeCraft = useSelector((state: RootState) => state.crafting.recipe?.isSublimeCraft);

  if (!harmonyData || !harmonyType || !isSublimeCraft) {
    return null;
  }

  const renderHarmonyType = () => {
    if (!harmonyType) return null;
    const harmonyConfig = harmonyConfigs[harmonyType];
    return harmonyConfig.renderComponent(harmonyData);
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        top: 0,
        left: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        pointerEvents: 'none',
      }}
    >
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <TooltipLine>
              {parseTooltipLine(t(harmonyConfigs[harmonyType].description))}
            </TooltipLine>
          </GameTooltipBox>
        )}
      >
        <TutorialWrapper elementId={harmonyUI}>
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              pointerEvents: 'auto',
            }}
          >
            {renderHarmonyType()}
          </Box>
        </TutorialWrapper>
      </GameTooltip>
    </Box>
  );
};
