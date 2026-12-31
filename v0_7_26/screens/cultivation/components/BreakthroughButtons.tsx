import { cssVariableStyle } from '../../../util/inlineStyles';
import { LockOutlined } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GameButton } from '../../../components/mui/GameButton';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../../components/tooltip/TooltipLine';
import TutorialWrapper from '../../../components/tutorial/TutorialWrapper';
import { usePlaySfx } from '../../../components/audio/usePlaySfx';
import { useGameFlags } from '../../../components/hooks/useGameFlags';
import {
  breakthroughButtonsList,
  selectBreakthroughButton,
} from '../../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../../store';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { Breakthrough, RequirementArgs } from '../../../types/breakthrough';
import { Realm } from '../../../types/realm';
import { usePlayerCombatEntities } from '../../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../../components/hooks/usePlayerCraftingEntities';
import { evalExp } from '../../../util/evalExpNoFloor';
import { getBreakthroughNumDone } from '../../../util/getBreakthroughNumDone';
import { t } from '../../../util/translation';

interface BreakthroughButtonsProps {
  breakthroughs: Breakthrough[];
  realm: Realm;
  hasRequiredQi: boolean;
  doBreakthrough: boolean;
  onBreakthroughSelect: (breakthrough: Breakthrough) => void;
}

// Helper function to resolve totalRequirements (either static number or dynamic function)
const getTotalRequirements = (breakthrough: Breakthrough, args: RequirementArgs): number => {
  return typeof breakthrough.totalRequirements === 'function'
    ? breakthrough.totalRequirements(args)
    : breakthrough.totalRequirements;
};

// Helper function to calculate the actual maximum requirement display needed
const getActualMaxRequirementDisplay = (
  breakthroughs: Breakthrough[],
  args: RequirementArgs,
): string => {
  let maxTotal = 0;

  for (const breakthrough of breakthroughs) {
    const totalRequirements = getTotalRequirements(breakthrough, args);
    const maxDisplay = totalRequirements + 2; // +2 for the bonuses
    maxTotal = Math.max(maxTotal, maxDisplay);
  }

  // Return the actual maximum possible display string for these specific breakthroughs
  return `${maxTotal}/${maxTotal}`;
};

export const BreakthroughButtons: React.FC<BreakthroughButtonsProps> = ({
  breakthroughs,
  realm: _realm,
  hasRequiredQi,
  doBreakthrough,
  onBreakthroughSelect,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { flags } = useGameFlags();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const requirementArgs = {
    player,
    combatEntity: getPlayerCombatEntity(),
    craftingEntity: getPlayerCraftingEntity(),
    breakthrough,
  };

  // Only show breakthroughs whose showCondition is met
  const visibleBreakthroughs = breakthroughs.filter((b) => {
    if (b.showCondition && !evalExp(b.showCondition, flags)) {
      return false;
    }
    return true;
  });

  // Calculate the actual maximum requirement display for these specific breakthroughs
  const maxRequirementDisplay = getActualMaxRequirementDisplay(
    visibleBreakthroughs,
    requirementArgs,
  );
  const fixedRequirementWidth = `${maxRequirementDisplay.length}ch`;
  const defaultBreakthrough = visibleBreakthroughs
    .filter((entry) => !entry.unlocked || entry.unlocked(flags, requirementArgs))
    .at(-1);

  const handleBreakthroughSelect = (selectedBreakthrough: Breakthrough) => {
    onBreakthroughSelect(selectedBreakthrough);
    playSfx('Learn');
    dispatch(advanceTutorial(selectBreakthroughButton));
  };

  return (
    <Box
      data-controller-region="breakthrough-methods"
      sx={{
        display: 'flex',
        flexDirection: 'column-reverse',
        zIndex: 3,
        pointerEvents: 'none',
      }}
    >
      <TutorialWrapper elementId={breakthroughButtonsList}>
        <Box
          sx={{
            p: 1,
            pointerEvents: 'auto',
            display: 'flex',
            flexDirection: 'column-reverse',
            gap: '10px',
            border: '1px solid black',
          }}
        >
          {visibleBreakthroughs.map((e) => {
            const numDone = getBreakthroughNumDone(e, requirementArgs);
            const totalRequirements = getTotalRequirements(e, requirementArgs);
            const ready =
              numDone === totalRequirements && hasRequiredQi && player.realmProgress === 'Late';

            // Calculate current and maximum requirement display values
            const currentDisplay =
              numDone +
              (hasRequiredQi && player.realmProgress === 'Late' ? 1 : 0) +
              (player.realmProgress === 'Late' ? 1 : 0);
            const maxDisplay = totalRequirements + 2;

            if (e.unlocked && !e.unlocked(flags, requirementArgs)) {
              return (
                <GameTooltip
                  key={e.name}
                  provider={() => (
                    <GameTooltipBox>
                      {e.hint?.() ?? (
                        <TooltipLine>
                          {t(
                            'This breakthrough is currently locked. Explore the world to discover the method to unlock it.',
                          )}
                        </TooltipLine>
                      )}
                    </GameTooltipBox>
                  )}
                >
                  <Box>
                    <GameButton
                      disabled={true}
                      sx={{
                        textTransform: 'none',
                        fontSize: '100%',
                        fontWeight: 400,
                        color: 'white',
                        border: '5px outset black',
                        minWidth: '200px',
                        width: '100%',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          width: '100%',
                        }}
                      >
                        <LockOutlined />
                        <Typography sx={{ flexGrow: 1 }}>{t('Locked')}</Typography>
                        <LockOutlined />
                      </Box>
                    </GameButton>
                  </Box>
                </GameTooltip>
              );
            }

            return (
              <TutorialWrapper key={e.name} elementId={selectBreakthroughButton} enabled={ready}>
                <GameButton
                  data-controller-default={
                    player.realmProgress === 'Late' && e === defaultBreakthrough
                      ? 'true'
                      : undefined
                  }
                  disabled={Boolean(doBreakthrough)}
                  onClick={() => handleBreakthroughSelect(e)}
                  fancyBorder={ready}
                  sx={{
                    textTransform: 'none',
                    fontSize: '100%',
                    fontWeight: 400,
                    color: 'var(--afnm-breakthroughbuttons-13-0)',
                    border: 'var(--afnm-breakthroughbuttons-13-1)',
                    // Interpolating the outset border colour makes its highlight pulse.
                    transitionProperty: 'background-color, box-shadow, color, text-shadow',
                  }}
                  style={cssVariableStyle({
                    '--afnm-breakthroughbuttons-13-0': ready ? 'gold' : 'white',
                    '--afnm-breakthroughbuttons-13-1': ready
                      ? '5px outset gold'
                      : '5px outset black',
                  })}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      width: '100%',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Typography sx={{ flexGrow: 1, textAlign: 'left' }}>{t(e.name)}</Typography>
                    <Typography
                      sx={{
                        textAlign: 'right',
                        overflow: 'visible',
                        whiteSpace: 'nowrap',
                      }}
                      style={{
                        width: fixedRequirementWidth,
                        maxWidth: fixedRequirementWidth,
                      }}
                    >
                      {t('{current}/{max}', {
                        current: currentDisplay,
                        max: maxDisplay,
                      })}
                    </Typography>
                  </Box>
                </GameButton>
              </TutorialWrapper>
            );
          })}
        </Box>
      </TutorialWrapper>
      <Typography
        sx={{
          ml: 1,
          fontSize: '120%',
        }}
      >
        {t('{count} [[{count} | 1 : Method | Methods]]', {
          count: visibleBreakthroughs.length,
        })}
      </Typography>
    </Box>
  );
};
